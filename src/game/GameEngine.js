// Vaporwave Space Invaders Canvas Game Engine
import confetti from 'canvas-confetti';
import { synthEngine } from '../audio/synthEngine';

export class GameEngine {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks; // onScoreUpdate, onLivesUpdate, onGameOver, onWaveClear, onHighScoreUpdate

    // Virtual Internal Resolution
    this.width = 640;
    this.height = 720;
    this.canvas.width = this.width;
    this.canvas.height = this.height;

    // Game state: 'START', 'PLAYING', 'PAUSED', 'WAVECLEAR', 'GAMEOVER'
    this.state = 'START';
    this.score = 0;
    this.highScore = parseInt(localStorage.getItem('vaporwave_invaders_highscore') || '2500', 10);
    this.wave = 1;
    this.lives = 3;
    this.isNewHighScore = false;

    // Input state
    this.keys = {
      left: false,
      right: false,
      shoot: false,
    };

    // Entities
    this.player = null;
    this.bullets = []; // Player bullets
    this.enemyBullets = []; // Alien bullets
    this.invaders = [];
    this.bunkers = [];
    this.particles = [];
    this.floatingTexts = [];
    this.ufo = null;

    // Invader armada control
    this.invaderDirection = 1; // 1 = right, -1 = left
    this.invaderStepTimer = 0;
    this.invaderStepInterval = 650; // ms per step (decreases as count decreases)
    this.invaderAnimFrame = 0;
    this.invaderShootTimer = 0;
    this.ufoTimer = 0;

    // Timing
    this.lastTime = 0;
    this.animFrameId = null;
    this.screenShake = 0;

    this.initEntities();
  }

  initEntities() {
    // Player
    this.player = {
      x: this.width / 2 - 20,
      y: this.height - 65,
      w: 40,
      h: 24,
      speed: 340,
      shootCooldown: 0,
      invulnerableTimer: 0,
    };

    this.bullets = [];
    this.enemyBullets = [];
    this.particles = [];
    this.floatingTexts = [];
    this.ufo = null;
    this.ufoTimer = 12 + Math.random() * 10;

    // Build Invaders Grid (5 rows x 10 columns)
    this.invaders = [];
    const rows = 5;
    const cols = 10;
    const invW = 32;
    const invH = 22;
    const padX = 18;
    const padY = 16;
    const startX = (this.width - (cols * (invW + padX) - padX)) / 2;
    const startY = 105;

    for (let r = 0; r < rows; r++) {
      let type = 'squid';
      let pts = 30;
      let color = '#ff2a85'; // neon pink
      if (r === 1 || r === 2) {
        type = 'crab';
        pts = 20;
        color = '#b5179e'; // neon purple
      } else if (r === 3 || r === 4) {
        type = 'octopus';
        pts = 10;
        color = '#00f5d4'; // neon cyan
      }

      for (let c = 0; c < cols; c++) {
        this.invaders.push({
          x: startX + c * (invW + padX),
          y: startY + r * (invH + padY),
          w: invW,
          h: invH,
          row: r,
          col: c,
          type,
          points: pts,
          color,
          alive: true,
        });
      }
    }

    this.invaderDirection = 1;
    this.invaderStepInterval = Math.max(200, 650 - (this.wave - 1) * 60);
    this.invaderStepTimer = 0;
    this.invaderShootTimer = 0;

    // Build 4 Bunkers
    this.bunkers = [];
    const bunkerCount = 4;
    const bunkerW = 54;
    const bunkerH = 40;
    const spacing = (this.width - (bunkerCount * bunkerW)) / (bunkerCount + 1);

    for (let i = 0; i < bunkerCount; i++) {
      const bx = spacing + i * (bunkerW + spacing);
      const by = this.height - 150;
      // Pixel grid for destructible shield (9 cols x 7 rows blocks)
      const grid = [];
      const cellW = bunkerW / 9;
      const cellH = bunkerH / 7;

      for (let gy = 0; gy < 7; gy++) {
        for (let gx = 0; gx < 9; gx++) {
          // Carve archway at bottom center
          if (gy >= 4 && gx >= 3 && gx <= 5) continue;
          // Carve top corners for rounded look
          if (gy === 0 && (gx === 0 || gx === 8)) continue;

          grid.push({
            x: bx + gx * cellW,
            y: by + gy * cellH,
            w: cellW,
            h: cellH,
            health: 3, // takes 3 hits to destroy
          });
        }
      }

      this.bunkers.push({
        x: bx,
        y: by,
        w: bunkerW,
        h: bunkerH,
        blocks: grid,
      });
    }
  }

  start() {
    this.score = 0;
    this.lives = 3;
    this.wave = 1;
    this.isNewHighScore = false;
    this.state = 'PLAYING';
    this.initEntities();
    this.updateHUD();
    synthEngine.ensureContext();
  }

  restart() {
    this.start();
  }

  nextWave() {
    this.wave++;
    this.state = 'PLAYING';
    this.initEntities();
    this.updateHUD();
    synthEngine.playSfx('levelClear');
  }

  togglePause() {
    if (this.state === 'PLAYING') {
      this.state = 'PAUSED';
    } else if (this.state === 'PAUSED') {
      this.state = 'PLAYING';
      this.lastTime = performance.now();
    }
    if (this.callbacks.onStateChange) {
      this.callbacks.onStateChange(this.state);
    }
  }

  updateHUD() {
    if (this.callbacks.onScoreUpdate) this.callbacks.onScoreUpdate(this.score);
    if (this.callbacks.onLivesUpdate) this.callbacks.onLivesUpdate(this.lives);
    if (this.callbacks.onWaveUpdate) this.callbacks.onWaveUpdate(this.wave);
    if (this.callbacks.onHighScoreUpdate) this.callbacks.onHighScoreUpdate(this.highScore);
    if (this.callbacks.onStateChange) this.callbacks.onStateChange(this.state);
  }

  addScore(pts, x, y) {
    this.score += pts;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('vaporwave_invaders_highscore', this.highScore.toString());
      if (!this.isNewHighScore) {
        this.isNewHighScore = true;
        try {
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#ff2a85', '#00f5d4', '#e0aaff', '#ff6d00']
          });
        } catch (e) {}
      }
    }

    if (x !== undefined && y !== undefined) {
      this.floatingTexts.push({
        text: `+${pts}`,
        x,
        y,
        life: 0.8,
        maxLife: 0.8,
      });
    }

    this.updateHUD();
  }

  spawnParticles(x, y, color, count = 12, speed = 120) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const vel = (Math.random() * 0.8 + 0.2) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * vel,
        vy: Math.sin(angle) * vel,
        size: Math.random() * 3.5 + 1.5,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
      });
    }
  }

  // --- Main Loop ---
  run() {
    const loop = (timestamp) => {
      if (!this.lastTime) this.lastTime = timestamp;
      const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
      this.lastTime = timestamp;

      this.update(dt);
      this.draw();

      this.animFrameId = requestAnimationFrame(loop);
    };
    this.animFrameId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  // --- Game State Update ---
  update(dt) {
    if (this.screenShake > 0) {
      this.screenShake -= dt * 14;
      if (this.screenShake < 0) this.screenShake = 0;
    }

    // Update floating score texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y -= dt * 35;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    if (this.state !== 'PLAYING') return;

    // --- Player Movement & Shoot ---
    if (this.keys.left) {
      this.player.x -= this.player.speed * dt;
      if (this.player.x < 15) this.player.x = 15;
    }
    if (this.keys.right) {
      this.player.x += this.player.speed * dt;
      if (this.player.x + this.player.w > this.width - 15) {
        this.player.x = this.width - 15 - this.player.w;
      }
    }

    if (this.player.shootCooldown > 0) {
      this.player.shootCooldown -= dt;
    }
    if (this.player.invulnerableTimer > 0) {
      this.player.invulnerableTimer -= dt;
    }

    if (this.keys.shoot && this.player.shootCooldown <= 0) {
      // Fire bullet (limit max 3 on screen)
      if (this.bullets.length < 3) {
        this.bullets.push({
          x: this.player.x + this.player.w / 2 - 2,
          y: this.player.y - 4,
          w: 4,
          h: 14,
          speed: 620,
        });
        this.player.shootCooldown = 0.22;
        synthEngine.playSfx('shoot');
      }
    }

    // --- Update Player Bullets ---
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.y -= b.speed * dt;

      // Check collision with UFO
      if (this.ufo && this.ufo.alive) {
        if (
          b.x + b.w >= this.ufo.x &&
          b.x <= this.ufo.x + this.ufo.w &&
          b.y <= this.ufo.y + this.ufo.h &&
          b.y + b.h >= this.ufo.y
        ) {
          const ufoPts = [100, 150, 200, 300][Math.floor(Math.random() * 4)];
          this.addScore(ufoPts, this.ufo.x + this.ufo.w / 2, this.ufo.y);
          this.spawnParticles(this.ufo.x + this.ufo.w / 2, this.ufo.y + this.ufo.h / 2, '#ff6d00', 25, 200);
          synthEngine.playSfx('ufoHit');
          this.ufo = null;
          this.bullets.splice(i, 1);
          continue;
        }
      }

      // Check collision with Invaders
      let bulletHit = false;
      for (const inv of this.invaders) {
        if (!inv.alive) continue;
        if (
          b.x + b.w >= inv.x &&
          b.x <= inv.x + inv.w &&
          b.y <= inv.y + inv.h &&
          b.y + b.h >= inv.y
        ) {
          inv.alive = false;
          bulletHit = true;
          this.addScore(inv.points, inv.x + inv.w / 2, inv.y);
          this.spawnParticles(inv.x + inv.w / 2, inv.y + inv.h / 2, inv.color, 16, 150);
          synthEngine.playSfx('invaderKill');
          break;
        }
      }

      if (bulletHit) {
        this.bullets.splice(i, 1);
        continue;
      }

      // Check collision with Bunkers
      for (const bunker of this.bunkers) {
        for (let bi = bunker.blocks.length - 1; bi >= 0; bi--) {
          const block = bunker.blocks[bi];
          if (
            b.x + b.w >= block.x &&
            b.x <= block.x + block.w &&
            b.y <= block.y + block.h &&
            b.y + b.h >= block.y
          ) {
            block.health--;
            this.spawnParticles(b.x, b.y, '#9d4edd', 4, 60);
            if (block.health <= 0) {
              bunker.blocks.splice(bi, 1);
            }
            bulletHit = true;
            break;
          }
        }
        if (bulletHit) break;
      }

      if (bulletHit) {
        this.bullets.splice(i, 1);
        continue;
      }

      // Out of bounds
      if (b.y + b.h < 0) {
        this.bullets.splice(i, 1);
      }
    }

    // --- Update Enemy Bullets ---
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const eb = this.enemyBullets[i];
      eb.y += eb.speed * dt;

      // Collision with Bunker
      let ebHit = false;
      for (const bunker of this.bunkers) {
        for (let bi = bunker.blocks.length - 1; bi >= 0; bi--) {
          const block = bunker.blocks[bi];
          if (
            eb.x + eb.w >= block.x &&
            eb.x <= block.x + block.w &&
            eb.y + eb.h >= block.y &&
            eb.y <= block.y + block.h
          ) {
            block.health--;
            this.spawnParticles(eb.x, eb.y, '#f72585', 6, 80);
            if (block.health <= 0) {
              bunker.blocks.splice(bi, 1);
            }
            ebHit = true;
            break;
          }
        }
        if (ebHit) break;
      }

      if (ebHit) {
        this.enemyBullets.splice(i, 1);
        continue;
      }

      // Collision with Player
      if (
        this.player.invulnerableTimer <= 0 &&
        eb.x + eb.w >= this.player.x + 4 &&
        eb.x <= this.player.x + this.player.w - 4 &&
        eb.y + eb.h >= this.player.y &&
        eb.y <= this.player.y + this.player.h
      ) {
        this.lives--;
        this.screenShake = 12;
        this.spawnParticles(this.player.x + this.player.w / 2, this.player.y + this.player.h / 2, '#ff2a85', 30, 220);
        synthEngine.playSfx('playerHit');
        this.player.invulnerableTimer = 2.0; // 2 seconds blink invulnerability
        this.enemyBullets.splice(i, 1);
        this.updateHUD();

        if (this.lives <= 0) {
          this.gameOver();
          return;
        }
        continue;
      }

      // Out of bounds
      if (eb.y > this.height) {
        this.enemyBullets.splice(i, 1);
      }
    }

    // --- Invaders Armada Logic ---
    const aliveInvaders = this.invaders.filter(inv => inv.alive);
    if (aliveInvaders.length === 0) {
      // Wave complete!
      this.state = 'WAVECLEAR';
      this.addScore(500 * this.wave);
      synthEngine.playSfx('levelClear');
      try {
        confetti({
          particleCount: 80,
          spread: 75,
          origin: { y: 0.5 },
          colors: ['#00f5d4', '#ff2a85', '#e0aaff', '#9d4edd']
        });
      } catch (e) {}
      setTimeout(() => {
        if (this.state === 'WAVECLEAR') {
          this.nextWave();
        }
      }, 2400);
      return;
    }

    // Dynamic speed up: step interval scales down with fewer remaining invaders
    const ratio = aliveInvaders.length / this.invaders.length;
    const baseInterval = Math.max(100, (650 - (this.wave - 1) * 60) * ratio);
    this.invaderStepInterval = baseInterval;

    this.invaderStepTimer += dt * 1000;
    if (this.invaderStepTimer >= this.invaderStepInterval) {
      this.invaderStepTimer = 0;
      this.invaderAnimFrame = (this.invaderAnimFrame + 1) % 2;

      // Check if any alive invader hit boundary
      let hitEdge = false;
      const stepDistanceX = 14 * this.invaderDirection;

      for (const inv of aliveInvaders) {
        const nextX = inv.x + stepDistanceX;
        if (nextX <= 15 || nextX + inv.w >= this.width - 15) {
          hitEdge = true;
          break;
        }
      }

      if (hitEdge) {
        // Reverse direction and drop down
        this.invaderDirection *= -1;
        const dropAmount = 22;
        for (const inv of aliveInvaders) {
          inv.y += dropAmount;
          // Check if invaders reached bunker or player line
          if (inv.y + inv.h >= this.player.y) {
            this.gameOver();
            return;
          }
        }
      } else {
        // Normal horizontal step
        for (const inv of aliveInvaders) {
          inv.x += stepDistanceX;
        }
      }
    }

    // Invaders firing bullets
    this.invaderShootTimer += dt;
    const shootThreshold = Math.max(0.6, 2.0 - this.wave * 0.2);
    if (this.invaderShootTimer >= shootThreshold) {
      this.invaderShootTimer = 0;
      if (this.enemyBullets.length < 4 + this.wave) {
        // Pick bottom-most invader from a random column
        const aliveCols = {};
        aliveInvaders.forEach(inv => {
          if (!aliveCols[inv.col] || inv.y > aliveCols[inv.col].y) {
            aliveCols[inv.col] = inv;
          }
        });

        const activeShooters = Object.values(aliveCols);
        if (activeShooters.length > 0) {
          const shooter = activeShooters[Math.floor(Math.random() * activeShooters.length)];
          this.enemyBullets.push({
            x: shooter.x + shooter.w / 2 - 2,
            y: shooter.y + shooter.h + 2,
            w: 4,
            h: 12,
            speed: 210 + this.wave * 25,
          });
        }
      }
    }

    // --- Mystery UFO Spawning & Movement ---
    if (!this.ufo) {
      this.ufoTimer -= dt;
      if (this.ufoTimer <= 0) {
        const dir = Math.random() > 0.5 ? 1 : -1;
        const ufoW = 46;
        const ufoH = 20;
        this.ufo = {
          x: dir === 1 ? -ufoW : this.width,
          y: 65,
          w: ufoW,
          h: ufoH,
          vx: dir * 140,
          alive: true,
        };
        this.ufoTimer = 16 + Math.random() * 14;
        synthEngine.playSfx('ufo');
      }
    } else {
      this.ufo.x += this.ufo.vx * dt;
      // Despawn when out of screen
      if (this.ufo.vx > 0 && this.ufo.x > this.width + 10) {
        this.ufo = null;
      } else if (this.ufo.vx < 0 && this.ufo.x + this.ufo.w < -10) {
        this.ufo = null;
      }
    }
  }

  gameOver() {
    this.state = 'GAMEOVER';
    synthEngine.playSfx('gameOver');
    this.updateHUD();
  }

  // --- Rendering ---
  draw() {
    const ctx = this.ctx;
    ctx.save();

    // Screen Shake offset
    if (this.screenShake > 0) {
      const ox = (Math.random() * 2 - 1) * this.screenShake;
      const oy = (Math.random() * 2 - 1) * this.screenShake;
      ctx.translate(ox, oy);
    }

    // Clear background
    ctx.fillStyle = '#0c021e';
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle background neon stars / grid dust
    this.drawArcadeStarfield(ctx);

    // Draw Destructible Bunkers
    this.drawBunkers(ctx);

    // Draw Invaders
    this.drawInvaders(ctx);

    // Draw Mystery UFO
    this.drawUFO(ctx);

    // Draw Player Ship
    this.drawPlayer(ctx);

    // Draw Bullets
    this.drawBullets(ctx);

    // Draw Particles
    this.drawParticles(ctx);

    // Draw Floating Texts
    this.drawFloatingTexts(ctx);

    // Draw In-Game Top HUD (Score, High Score, Wave, Lives)
    this.drawGameHUD(ctx);

    // Draw Overlays according to state
    if (this.state === 'START') {
      this.drawStartScreen(ctx);
    } else if (this.state === 'PAUSED') {
      this.drawPauseScreen(ctx);
    } else if (this.state === 'WAVECLEAR') {
      this.drawWaveClearScreen(ctx);
    } else if (this.state === 'GAMEOVER') {
      this.drawGameOverScreen(ctx);
    }

    ctx.restore();
  }

  drawArcadeStarfield(ctx) {
    // Top border neon line
    ctx.strokeStyle = '#9d4edd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(15, 52);
    ctx.lineTo(this.width - 15, 52);
    ctx.stroke();

    // Bottom baseline neon barrier
    ctx.strokeStyle = '#ff2a85';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#ff2a85';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(15, this.height - 35);
    ctx.lineTo(this.width - 15, this.height - 35);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  drawPlayer(ctx) {
    if (!this.player) return;
    const p = this.player;

    // Blink if invulnerable
    if (p.invulnerableTimer > 0 && Math.floor(p.invulnerableTimer * 10) % 2 === 0) {
      return;
    }

    ctx.save();
    ctx.translate(p.x, p.y);

    // Thruster exhaust flame
    const flameH = 6 + Math.random() * 6;
    ctx.fillStyle = '#ff6d00';
    ctx.beginPath();
    ctx.moveTo(p.w / 2 - 5, p.h);
    ctx.lineTo(p.w / 2 + 5, p.h);
    ctx.lineTo(p.w / 2, p.h + flameH);
    ctx.closePath();
    ctx.fill();

    // Player Neon Tank/Starfighter
    ctx.shadowColor = '#00f5d4';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#00f5d4';

    // Base body
    ctx.fillRect(4, 14, p.w - 8, 10);
    // Center turret cockpit
    ctx.fillStyle = '#ff2a85';
    ctx.shadowColor = '#ff2a85';
    ctx.fillRect(12, 6, p.w - 24, 8);
    // Laser cannon nozzle
    ctx.fillStyle = '#f8e8ff';
    ctx.fillRect(p.w / 2 - 2, 0, 4, 6);

    // Wing accents
    ctx.fillStyle = '#e0aaff';
    ctx.fillRect(0, 18, 5, 6);
    ctx.fillRect(p.w - 5, 18, 5, 6);

    ctx.restore();
  }

  drawInvaders(ctx) {
    const f = this.invaderAnimFrame;

    for (const inv of this.invaders) {
      if (!inv.alive) continue;

      ctx.save();
      ctx.translate(inv.x, inv.y);
      ctx.shadowColor = inv.color;
      ctx.shadowBlur = 6;
      ctx.fillStyle = inv.color;

      const w = inv.w;
      const h = inv.h;

      if (inv.type === 'squid') {
        // Squid top row (30 pts)
        // Head
        ctx.fillRect(w * 0.35, 0, w * 0.3, h * 0.35);
        ctx.fillRect(w * 0.2, h * 0.3, w * 0.6, h * 0.35);
        // Eyes
        ctx.fillStyle = '#0c021e';
        ctx.fillRect(w * 0.3, h * 0.4, w * 0.12, h * 0.15);
        ctx.fillRect(w * 0.58, h * 0.4, w * 0.12, h * 0.15);
        // Tentacles (2 animation frames)
        ctx.fillStyle = inv.color;
        if (f === 0) {
          ctx.fillRect(w * 0.1, h * 0.65, w * 0.2, h * 0.35);
          ctx.fillRect(w * 0.4, h * 0.65, w * 0.2, h * 0.35);
          ctx.fillRect(w * 0.7, h * 0.65, w * 0.2, h * 0.35);
        } else {
          ctx.fillRect(w * 0.2, h * 0.65, w * 0.25, h * 0.35);
          ctx.fillRect(w * 0.55, h * 0.65, w * 0.25, h * 0.35);
        }
      } else if (inv.type === 'crab') {
        // Crab middle rows (20 pts)
        ctx.fillRect(w * 0.25, 0, w * 0.5, h * 0.3);
        ctx.fillRect(w * 0.1, h * 0.3, w * 0.8, h * 0.4);
        // Eyes
        ctx.fillStyle = '#0c021e';
        ctx.fillRect(w * 0.25, h * 0.35, w * 0.12, h * 0.15);
        ctx.fillRect(w * 0.63, h * 0.35, w * 0.12, h * 0.15);
        // Claws & legs
        ctx.fillStyle = inv.color;
        if (f === 0) {
          ctx.fillRect(0, h * 0.2, w * 0.12, h * 0.5);
          ctx.fillRect(w * 0.88, h * 0.2, w * 0.12, h * 0.5);
          ctx.fillRect(w * 0.15, h * 0.7, w * 0.15, h * 0.3);
          ctx.fillRect(w * 0.7, h * 0.7, w * 0.15, h * 0.3);
        } else {
          ctx.fillRect(0, h * 0.5, w * 0.12, h * 0.5);
          ctx.fillRect(w * 0.88, h * 0.5, w * 0.12, h * 0.5);
          ctx.fillRect(w * 0.3, h * 0.7, w * 0.15, h * 0.3);
          ctx.fillRect(w * 0.55, h * 0.7, w * 0.15, h * 0.3);
        }
      } else {
        // Octopus bottom rows (10 pts)
        ctx.fillRect(w * 0.2, 0, w * 0.6, h * 0.4);
        ctx.fillRect(w * 0.1, h * 0.35, w * 0.8, h * 0.35);
        // Eyes
        ctx.fillStyle = '#0c021e';
        ctx.fillRect(w * 0.3, h * 0.35, w * 0.1, h * 0.12);
        ctx.fillRect(w * 0.6, h * 0.35, w * 0.1, h * 0.12);
        // Legs
        ctx.fillStyle = inv.color;
        if (f === 0) {
          ctx.fillRect(w * 0.05, h * 0.7, w * 0.15, h * 0.3);
          ctx.fillRect(w * 0.35, h * 0.7, w * 0.12, h * 0.3);
          ctx.fillRect(w * 0.53, h * 0.7, w * 0.12, h * 0.3);
          ctx.fillRect(w * 0.8, h * 0.7, w * 0.15, h * 0.3);
        } else {
          ctx.fillRect(w * 0.15, h * 0.7, w * 0.2, h * 0.3);
          ctx.fillRect(w * 0.45, h * 0.7, w * 0.1, h * 0.3);
          ctx.fillRect(w * 0.65, h * 0.7, w * 0.2, h * 0.3);
        }
      }

      ctx.restore();
    }
  }

  drawUFO(ctx) {
    if (!this.ufo || !this.ufo.alive) return;
    const u = this.ufo;

    ctx.save();
    ctx.translate(u.x, u.y);
    ctx.shadowColor = '#ff007f';
    ctx.shadowBlur = 12;

    // Glowing Flying Saucer dome
    ctx.fillStyle = '#00f5d4';
    ctx.beginPath();
    ctx.arc(u.w / 2, 8, 9, Math.PI, 0, false);
    ctx.fill();

    // Saucer middle rim
    ctx.fillStyle = '#ff2a85';
    ctx.fillRect(4, 8, u.w - 8, 6);

    // Saucer lights
    const lightPhase = Math.floor(Date.now() / 150) % 3;
    const lightColors = ['#ff6d00', '#00f5d4', '#e0aaff'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = lightColors[(i + lightPhase) % 3];
      ctx.fillRect(10 + i * 12, 10, 4, 3);
    }

    // Saucer base
    ctx.fillStyle = '#7b2cbf';
    ctx.fillRect(12, 14, u.w - 24, 4);

    ctx.restore();
  }

  drawBunkers(ctx) {
    for (const bunker of this.bunkers) {
      for (const block of bunker.blocks) {
        ctx.save();
        let color = '#00f5d4'; // full health cyan
        if (block.health === 2) color = '#9d4edd'; // damaged purple
        if (block.health === 1) color = '#ff2a85'; // critical pink

        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 4;
        ctx.fillRect(block.x, block.y, block.w - 0.5, block.h - 0.5);
        ctx.restore();
      }
    }
  }

  drawBullets(ctx) {
    // Player bullets (neon cyan with glow)
    for (const b of this.bullets) {
      ctx.save();
      ctx.shadowColor = '#00f5d4';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#f8e8ff';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.restore();
    }

    // Alien enemy bullets (zigzag neon pink)
    for (const eb of this.enemyBullets) {
      ctx.save();
      ctx.shadowColor = '#ff2a85';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#ff2a85';
      const phase = Math.floor((eb.y + Date.now() / 20) % 8);
      ctx.fillRect(eb.x + (phase < 4 ? -2 : 2), eb.y, eb.w, eb.h);
      ctx.restore();
    }
  }

  drawParticles(ctx) {
    for (const p of this.particles) {
      ctx.save();
      const alpha = p.life / p.maxLife;
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 6;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.restore();
    }
  }

  drawFloatingTexts(ctx) {
    for (const ft of this.floatingTexts) {
      ctx.save();
      const alpha = ft.life / ft.maxLife;
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.font = 'bold 14px "Press Start 2P", monospace';
      ctx.fillStyle = '#00f5d4';
      ctx.shadowColor = '#ff2a85';
      ctx.shadowBlur = 8;
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  drawGameHUD(ctx) {
    ctx.save();
    ctx.font = '11px "Press Start 2P", monospace';

    // SCORE < 1 >
    ctx.fillStyle = '#e0aaff';
    ctx.fillText('SCORE', 20, 22);
    ctx.fillStyle = '#00f5d4';
    ctx.shadowColor = '#00f5d4';
    ctx.shadowBlur = 6;
    ctx.fillText(this.score.toString().padStart(5, '0'), 20, 42);

    // HI-SCORE
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ff2a85';
    ctx.textAlign = 'center';
    ctx.fillText('HI-SCORE', this.width / 2, 22);
    ctx.fillStyle = '#f8e8ff';
    ctx.shadowColor = '#ff2a85';
    ctx.shadowBlur = 6;
    ctx.fillText(this.highScore.toString().padStart(5, '0'), this.width / 2, 42);

    // WAVE / LEVEL
    ctx.shadowBlur = 0;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ff6d00';
    ctx.fillText(`WAVE 0${this.wave}`, this.width - 20, 22);

    // LIVES (Bottom-left mini ships)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e0aaff';
    ctx.fillText('LIVES:', 20, this.height - 14);
    for (let i = 0; i < this.lives; i++) {
      ctx.fillStyle = '#00f5d4';
      ctx.fillRect(90 + i * 22, this.height - 24, 16, 10);
      ctx.fillStyle = '#ff2a85';
      ctx.fillRect(96 + i * 22, this.height - 28, 4, 4);
    }

    // Credits / Japanese arcade text bottom-right
    ctx.textAlign = 'right';
    ctx.fillStyle = '#9d4edd';
    ctx.fillText('INSERT COIN // 1984', this.width - 20, this.height - 14);

    ctx.restore();
  }

  // --- Screens / Overlays ---
  drawStartScreen(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(12, 2, 30, 0.78)';
    ctx.fillRect(0, 55, this.width, this.height - 95);

    ctx.textAlign = 'center';

    // Title Banner
    ctx.font = 'bold 36px "Orbitron", sans-serif';
    ctx.fillStyle = '#ff2a85';
    ctx.shadowColor = '#ff2a85';
    ctx.shadowBlur = 20;
    ctx.fillText('SPACE INVADERS', this.width / 2, 210);

    ctx.font = '14px "Press Start 2P", monospace';
    ctx.fillStyle = '#00f5d4';
    ctx.shadowColor = '#00f5d4';
    ctx.shadowBlur = 10;
    ctx.fillText('// SYNTHWAVE EDITION //', this.width / 2, 245);

    // Japanese Subtitle
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#e0aaff';
    ctx.shadowBlur = 5;
    ctx.fillText('スペースインベーダー 1984', this.width / 2, 275);

    // Score Table
    ctx.font = '11px "Press Start 2P", monospace';
    const startTableY = 325;
    const tableItems = [
      { text: '= ? MYSTERY UFO', color: '#ff6d00', icon: 'ufo' },
      { text: '= 30 POINTS', color: '#ff2a85', icon: 'squid' },
      { text: '= 20 POINTS', color: '#b5179e', icon: 'crab' },
      { text: '= 10 POINTS', color: '#00f5d4', icon: 'octopus' },
    ];

    tableItems.forEach((item, idx) => {
      const y = startTableY + idx * 36;
      ctx.fillStyle = item.color;
      ctx.shadowColor = item.color;
      ctx.shadowBlur = 8;
      ctx.fillRect(this.width / 2 - 95, y - 10, 20, 14);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f8e8ff';
      ctx.shadowBlur = 0;
      ctx.fillText(item.text, this.width / 2 - 60, y + 2);
    });

    // Blinking Start Prompt
    if (Math.floor(Date.now() / 450) % 2 === 0) {
      ctx.textAlign = 'center';
      ctx.font = '13px "Press Start 2P", monospace';
      ctx.fillStyle = '#00f5d4';
      ctx.shadowColor = '#00f5d4';
      ctx.shadowBlur = 12;
      ctx.fillText('PRESS SPACEBAR TO START', this.width / 2, 515);
    }

    // Controls Help
    ctx.font = '9px "Press Start 2P", monospace';
    ctx.fillStyle = '#e0aaff';
    ctx.shadowBlur = 0;
    ctx.fillText('MOVE: [←] [→] / [A] [D]   FIRE: [SPACE] / [W]', this.width / 2, 560);
    ctx.fillText('PAUSE: [P]   RESTART: [R]', this.width / 2, 582);

    ctx.restore();
  }

  drawPauseScreen(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(12, 2, 30, 0.7)';
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.textAlign = 'center';
    ctx.font = '28px "Press Start 2P", monospace';
    ctx.fillStyle = '#00f5d4';
    ctx.shadowColor = '#00f5d4';
    ctx.shadowBlur = 15;
    ctx.fillText('PAUSED', this.width / 2, this.height / 2 - 20);

    ctx.font = '11px "Press Start 2P", monospace';
    ctx.fillStyle = '#f8e8ff';
    ctx.shadowBlur = 0;
    ctx.fillText('PRESS [P] OR CLICK RESUME', this.width / 2, this.height / 2 + 25);
    ctx.restore();
  }

  drawWaveClearScreen(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(12, 2, 30, 0.65)';
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.textAlign = 'center';
    ctx.font = '24px "Press Start 2P", monospace';
    ctx.fillStyle = '#ff2a85';
    ctx.shadowColor = '#ff2a85';
    ctx.shadowBlur = 16;
    ctx.fillText('WAVE COMPLETED!', this.width / 2, this.height / 2 - 30);

    ctx.font = '14px "Press Start 2P", monospace';
    ctx.fillStyle = '#00f5d4';
    ctx.shadowColor = '#00f5d4';
    ctx.shadowBlur = 8;
    ctx.fillText(`BONUS +${500 * this.wave} PTS`, this.width / 2, this.height / 2 + 15);

    ctx.font = '10px "Press Start 2P", monospace';
    ctx.fillStyle = '#e0aaff';
    ctx.shadowBlur = 0;
    ctx.fillText('PREPARE FOR NEXT WAVE...', this.width / 2, this.height / 2 + 55);
    ctx.restore();
  }

  drawGameOverScreen(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(12, 2, 30, 0.85)';
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.textAlign = 'center';
    ctx.font = 'bold 34px "Press Start 2P", monospace';
    ctx.fillStyle = '#ff007f';
    ctx.shadowColor = '#ff007f';
    ctx.shadowBlur = 20;
    ctx.fillText('GAME OVER', this.width / 2, 250);

    ctx.font = '14px "Press Start 2P", monospace';
    ctx.fillStyle = '#f8e8ff';
    ctx.shadowBlur = 0;
    ctx.fillText(`FINAL SCORE: ${this.score}`, this.width / 2, 310);

    if (this.isNewHighScore) {
      ctx.font = '12px "Press Start 2P", monospace';
      ctx.fillStyle = '#ff6d00';
      ctx.shadowColor = '#ff6d00';
      ctx.shadowBlur = 10;
      ctx.fillText('★ NEW HIGH SCORE RECORD! ★', this.width / 2, 350);
    } else {
      ctx.font = '11px "Press Start 2P", monospace';
      ctx.fillStyle = '#e0aaff';
      ctx.fillText(`ALL-TIME HIGH: ${this.highScore}`, this.width / 2, 350);
    }

    if (Math.floor(Date.now() / 450) % 2 === 0) {
      ctx.font = '12px "Press Start 2P", monospace';
      ctx.fillStyle = '#00f5d4';
      ctx.shadowColor = '#00f5d4';
      ctx.shadowBlur = 10;
      ctx.fillText('PRESS SPACEBAR TO RETRY', this.width / 2, 430);
    }

    ctx.font = '9px "Press Start 2P", monospace';
    ctx.fillStyle = '#9d4edd';
    ctx.shadowBlur = 0;
    ctx.fillText('CONTINUE? 9 8 7 6...', this.width / 2, 470);

    ctx.restore();
  }

  // Handle external keyboard and virtual button inputs
  setKey(key, pressed) {
    if (key === 'left') this.keys.left = pressed;
    if (key === 'right') this.keys.right = pressed;
    if (key === 'shoot') this.keys.shoot = pressed;
  }
}
