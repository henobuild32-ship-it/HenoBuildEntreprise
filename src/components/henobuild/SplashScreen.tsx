'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Particle {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  color: string;
  phase: 'wander' | 'gravitate' | 'arrived';
  delay: number;
  speed: number;
}

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const phaseRef = useRef<'particles' | 'gravitate' | 'reveal' | 'done'>('particles');
  const [showLogo, setShowLogo] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  const colors = ['#00f5ff', '#8b5cf6', '#10b981', '#00f5ffcc', '#8b5cf6cc', '#10b981cc', '#ffffff88'];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    // Create particles
    const count = Math.min(Math.floor((canvas.width * canvas.height) / 4000), 400);
    const particles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      // Start from random edges or scattered positions
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * Math.max(canvas.width, canvas.height) * 0.7;
      const x = cx + Math.cos(angle) * dist;
      const y = cy + Math.sin(angle) * dist;

      // Target: center area with some spread (logo area)
      const tAngle = Math.random() * Math.PI * 2;
      const tDist = Math.random() * 80 + 20;
      const targetX = cx + Math.cos(tAngle) * tDist;
      const targetY = cy + Math.sin(tAngle) * tDist;

      particles.push({
        x, y, targetX, targetY,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        size: Math.random() * 3 + 0.5,
        opacity: Math.random() * 0.7 + 0.3,
        color: colors[Math.floor(Math.random() * colors.length)],
        phase: 'wander',
        delay: Math.random() * 2000,
        speed: Math.random() * 0.02 + 0.01,
      });
    }
    particlesRef.current = particles;
    startTimeRef.current = performance.now();

    const animate = (now: number) => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const elapsed = now - startTimeRef.current;

      // Phase transitions
      if (elapsed > 1500 && phaseRef.current === 'particles') {
        phaseRef.current = 'gravitate';
      }
      if (elapsed > 3500 && phaseRef.current === 'gravitate') {
        phaseRef.current = 'reveal';
        setShowLogo(true);
      }
      if (elapsed > 5500 && phaseRef.current === 'reveal') {
        phaseRef.current = 'done';
        setFadeOut(true);
        setTimeout(onComplete, 800);
      }

      const currentPhase = phaseRef.current;

      for (const p of particles) {
        if (elapsed < p.delay) {
          // Not started yet — draw dimly
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = 0.1;
          ctx.fill();
          continue;
        }

        if (currentPhase === 'particles' || p.phase === 'wander') {
          // Wander freely with fluid motion
          p.vx += (Math.random() - 0.5) * 0.1;
          p.vy += (Math.random() - 0.5) * 0.1;
          p.vx *= 0.98;
          p.vy *= 0.98;
          p.x += p.vx;
          p.y += p.vy;
        } else if (currentPhase === 'gravitate' || p.phase === 'gravitate') {
          p.phase = 'gravitate';
          // Gravitate toward target
          const dx = p.targetX - p.x;
          const dy = p.targetY - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist > 2) {
            const force = p.speed * (1 + elapsed / 5000);
            p.vx += dx * force;
            p.vy += dy * force;
            p.vx *= 0.92;
            p.vy *= 0.92;
            p.x += p.vx;
            p.y += p.vy;
          } else {
            p.phase = 'arrived';
            p.x = p.targetX;
            p.y = p.targetY;
          }
        }

        // Draw particle
        const alpha = p.phase === 'arrived' ? 0.6 : p.opacity;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.fill();

        // Glow effect
        if (p.size > 1.5) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = alpha * 0.1;
          ctx.fill();
        }
      }

      // Draw connections between close particles
      ctx.globalAlpha = 0.05;
      ctx.strokeStyle = '#00f5ff';
      ctx.lineWidth = 0.3;
      const pts = particles.filter(p => elapsed >= p.delay);
      for (let i = 0; i < pts.length; i += 3) {
        for (let j = i + 1; j < pts.length; j += 3) {
          const d = Math.sqrt((pts[i].x - pts[j].x) ** 2 + (pts[i].y - pts[j].y) ** 2);
          if (d < 80) {
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!fadeOut && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="fixed inset-0 z-[100] bg-[#0a0a0f] flex items-center justify-center"
        >
          <canvas ref={canvasRef} className="absolute inset-0" />

          {/* Logo reveal */}
          <AnimatePresence>
            {showLogo && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5, filter: 'blur(20px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 flex flex-col items-center"
              >
                {/* Glow ring */}
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 1, delay: 0.3 }}
                  className="absolute -inset-8 rounded-full"
                  style={{
                    background: 'radial-gradient(circle, rgba(0,245,255,0.15) 0%, rgba(139,92,246,0.1) 40%, transparent 70%)',
                  }}
                />

                <motion.div
                  initial={{ y: 10 }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, delay: 0.5 }}
                  className="w-28 h-28 sm:w-36 sm:h-36 relative"
                >
                  <img
                    src="/henobuild-logo.png"
                    alt="HenoBuild"
                    className="w-full h-full object-contain"
                    style={{
                      filter: 'drop-shadow(0 0 30px rgba(0,245,255,0.6)) drop-shadow(0 0 60px rgba(139,92,246,0.3))',
                    }}
                  />
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 15, letterSpacing: '0.5em' }}
                  animate={{ opacity: 1, y: 0, letterSpacing: '0.3em' }}
                  transition={{ duration: 1, delay: 0.8 }}
                  className="mt-6 text-2xl sm:text-3xl font-bold tracking-[0.3em] uppercase"
                  style={{
                    background: 'linear-gradient(135deg, #00f5ff, #8b5cf6, #10b981)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    textShadow: '0 0 40px rgba(0,245,255,0.3)',
                  }}
                >
                  HenoBuild
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8, delay: 1.3 }}
                  className="mt-2 text-xs font-mono tracking-[0.2em] text-neon-cyan/50"
                >
                  SOVEREIGN TECHNOLOGY
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
