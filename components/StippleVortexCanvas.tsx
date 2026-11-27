"use client";

import React, { useEffect, useRef } from "react";

interface Particle {
  ring: number;
  angle: number;
  speed: number;
  radiusJitter: number;
  size: number;
  alpha: number;
  color: string;
}

export function StippleVortexCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const palette = ["#171717", "#3D3D3A", "#6E6D66", "#5E7361", "#89978A"];
    const particles: Particle[] = [];
    const totalRings = 14;

    // Deterministic pseudo-random for crisp initial layout
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let r = 0; r < totalRings; r++) {
      const count = 90 + r * 36;
      for (let i = 0; i < count; i++) {
        particles.push({
          ring: r,
          angle: (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.25,
          speed: (0.00055 + (totalRings - r) * 0.00008) * (r % 2 === 0 ? 1 : 0.72),
          radiusJitter: (rand() - 0.5) * 26,
          size: rand() < 0.75 ? 1.35 : 2.1,
          alpha: 0.28 + rand() * 0.62,
          color: palette[Math.floor(rand() * palette.length)],
        });
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const onPointerMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      pointerRef.current.targetX = nx;
      pointerRef.current.targetY = ny;
    };

    window.addEventListener("mousemove", onPointerMove, { passive: true });

    let time = 0;
    const render = () => {
      time += 0.012;
      pointerRef.current.x +=
        (pointerRef.current.targetX - pointerRef.current.x) * 0.04;
      pointerRef.current.y +=
        (pointerRef.current.targetY - pointerRef.current.y) * 0.04;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5 + pointerRef.current.x * 16;
      const cy = height * 0.62 + pointerRef.current.y * 8;
      const maxRx = Math.max(width * 0.56, 460);
      const maxRy = height * 0.42;

      // Subtle concentric stippled currents
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.angle += p.speed;

        const normR = (p.ring + 0.6) / totalRings;
        const wave = Math.sin(p.angle * 3 + time + p.ring * 0.4) * 6;
        const rx = normR * maxRx + p.radiusJitter + wave;
        const ry = normR * maxRy + p.radiusJitter * 0.35 + wave * 0.3;

        const x = cx + Math.cos(p.angle) * rx;
        const y = cy + Math.sin(p.angle) * ry;

        if (x < -10 || x > width + 10 || y < -10 || y > height + 10) continue;

        // Fade slightly toward edges for paper-like stipple depth
        const edgeFade = Math.max(0, 1 - Math.pow(normR, 2.2) * 0.45);
        ctx.globalAlpha = p.alpha * edgeFade;
        ctx.fillStyle = p.color;
        ctx.fillRect(x, y, p.size, p.size);
      }

      // Minimalist central observer silhouette / coordinate marker (inspired by reference)
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = "#0D1B2A";
      ctx.beginPath();
      ctx.arc(cx, cy - 11, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(cx - 2.4, cy - 7.5, 4.8, 12);
      ctx.fillRect(cx - 1.8, cy + 4.5, 1.4, 7);
      ctx.fillRect(cx + 0.4, cy + 4.5, 1.4, 7);

      // Subtle coordinate crosshairs around center
      ctx.globalAlpha = 0.25;
      ctx.strokeStyle = "#0A369D";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 26, cy + 12);
      ctx.lineTo(cx + 26, cy + 12);
      ctx.stroke();

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onPointerMove);
    };
  }, []);

  return (
    <div className="relative w-full h-[280px] sm:h-[340px] md:h-[380px] overflow-hidden select-none mt-auto">
      {/* Curved warm paper horizon rising at the bottom of the hero */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(130% 95% at 50% 100%, #F5F2EA 0%, #F5F2EA 72%, rgba(245,242,234,0.92) 79%, transparent 80%)",
        }}
      />
      <canvas
        ref={canvasRef}
        className="relative z-10 w-full h-full block"
        aria-label="Interactive stippled ocean current visualization representing labour market flows"
      />
    </div>
  );
}
