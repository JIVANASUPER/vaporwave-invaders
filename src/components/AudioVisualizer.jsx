import React, { useRef, useEffect } from 'react';
import { synthEngine } from '../audio/synthEngine';

export const AudioVisualizer = ({ isPlaying, height = 48, barCount = 24, mode = 'bars' }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    const dataArray = new Uint8Array(64);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (synthEngine) {
        synthEngine.getFrequencyData(dataArray);
      }

      const w = canvas.width;
      const h = canvas.height;

      if (mode === 'bars') {
        const barWidth = (w / barCount) - 2;

        for (let i = 0; i < barCount; i++) {
          // Sample frequencies (spread over 0..48)
          const dataIndex = Math.floor((i / barCount) * 44);
          let rawVal = dataArray[dataIndex] || 0;

          // If not playing, give gentle idle breathing animation
          if (!isPlaying) {
            rawVal = Math.sin(Date.now() / 300 + i * 0.3) * 6 + 8;
          }

          const barHeight = Math.max(4, (rawVal / 255) * h);
          const x = i * (barWidth + 2);
          const y = h - barHeight;

          // Gradient color: Cyan -> Magenta -> Sun Orange
          const grad = ctx.createLinearGradient(0, y, 0, h);
          grad.addColorStop(0, '#ff2a85'); // pink top
          grad.addColorStop(0.5, '#9d4edd'); // purple mid
          grad.addColorStop(1, '#00f5d4'); // cyan base

          ctx.fillStyle = grad;
          ctx.shadowColor = '#ff2a85';
          ctx.shadowBlur = isPlaying ? 8 : 2;
          ctx.fillRect(x, y, barWidth, barHeight);

          // Top peak cap
          ctx.fillStyle = '#f8e8ff';
          ctx.fillRect(x, y, barWidth, 2);
        }
      } else if (mode === 'mirror') {
        // Mirrored center spectrum
        const halfBars = Math.floor(barCount / 2);
        const barWidth = (w / barCount) - 2;

        for (let i = 0; i < halfBars; i++) {
          const dataIndex = Math.floor((i / halfBars) * 36);
          let val = (dataArray[dataIndex] || 0) / 255;
          if (!isPlaying) val = 0.08 + Math.sin(Date.now() / 400 + i * 0.4) * 0.05;

          const bh = Math.max(3, val * (h / 2));

          // Draw left half
          const lx = (halfBars - 1 - i) * (barWidth + 2);
          // Draw right half
          const rx = (halfBars + i) * (barWidth + 2);

          ctx.fillStyle = '#00f5d4';
          ctx.shadowColor = '#00f5d4';
          ctx.shadowBlur = isPlaying ? 6 : 1;
          // Top & bottom mirror
          ctx.fillRect(lx, h / 2 - bh, barWidth, bh * 2);
          ctx.fillRect(rx, h / 2 - bh, barWidth, bh * 2);
        }
      }

      ctx.shadowBlur = 0;
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isPlaying, barCount, mode]);

  return (
    <canvas
      ref={canvasRef}
      width={barCount * 8}
      height={height}
      className="w-full h-full block rounded"
    />
  );
};

export default AudioVisualizer;
