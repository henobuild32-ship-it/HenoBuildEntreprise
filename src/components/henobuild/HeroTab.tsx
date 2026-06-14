'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Language, t } from '@/lib/i18n';
import { ChevronRight, Zap, Cpu, Globe, Cog, Globe2 } from 'lucide-react';
import { useEffect, useState, useCallback } from 'react';

interface HeroTabProps {
  lang: Language;
  onNavigate: (tab: number) => void;
  onOpenGeoSphere: () => void;
}

const skillIcons = [Cog, Globe, Cpu, Zap];

export default function HeroTab({ lang, onNavigate, onOpenGeoSphere }: HeroTabProps) {
  const [currentSkill, setCurrentSkill] = useState(0);
  const skills = [
    t(lang, 'hero.skill.1'),
    t(lang, 'hero.skill.2'),
    t(lang, 'hero.skill.3'),
    t(lang, 'hero.skill.4'),
  ];

  const nextSkill = useCallback(() => {
    setCurrentSkill((prev) => (prev + 1) % skills.length);
  }, [skills.length]);

  useEffect(() => {
    const interval = setInterval(nextSkill, 3000);
    return () => clearInterval(interval);
  }, [nextSkill]);

  const CurrentIcon = skillIcons[currentSkill];

  return (
    <div className="relative z-10 flex flex-col items-center justify-center min-h-[80vh] sm:min-h-[85vh] px-4 sm:px-6 lg:px-8 text-center safe-bottom">
      {/* Logo */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, type: 'spring', stiffness: 100 }}
        className="mb-4 sm:mb-8"
      >
        <div className="relative w-20 h-20 sm:w-28 sm:h-28 lg:w-32 lg:h-32 mx-auto">
          <div className="absolute inset-0 rounded-2xl gradient-cyan-violet opacity-20 blur-xl animate-pulse" />
          <img
            src="/henobuild-logo.png"
            alt="HenoBuild Logo"
            className="relative w-full h-full object-contain drop-shadow-[0_0_30px_rgba(0,245,255,0.4)]"
          />
        </div>
      </motion.div>

      {/* Company name */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <h2 className="fluid-text-lg sm:fluid-text-xl font-mono tracking-[0.2em] sm:tracking-[0.3em] text-neon-cyan uppercase mb-3 sm:mb-4">
          HenoBuild
        </h2>
      </motion.div>

      {/* Main headline */}
      <motion.h1
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="fluid-text-2xl sm:fluid-text-4xl lg:fluid-text-5xl font-bold max-w-4xl leading-tight mb-4 sm:mb-6"
      >
        <span className="bg-clip-text text-transparent gradient-tricolor bg-[length:200%_200%] animate-[gradientShift_4s_ease_infinite]">
          {t(lang, 'hero.headline')}
        </span>
      </motion.h1>

      {/* Sub-headline */}
      <motion.p
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        className="fluid-text-sm sm:fluid-text-lg text-muted-foreground max-w-2xl mb-6 sm:mb-8 leading-relaxed"
      >
        {t(lang, 'hero.subheadline')}
      </motion.p>

      {/* Dynamic text morphing */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.5 }}
        className="h-10 sm:h-14 flex items-center justify-center mb-6 sm:mb-8"
      >
        <div className="glass rounded-full px-4 sm:px-6 py-2 flex items-center gap-2 sm:gap-3 border-glow-cyan">
          <motion.div
            key={currentSkill}
            initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.4 }}
          >
            <CurrentIcon className="w-4 h-4 sm:w-5 sm:h-5 text-neon-cyan" />
          </motion.div>
          <AnimatePresence mode="wait">
            <motion.span
              key={currentSkill}
              initial={{ y: 20, opacity: 0, filter: 'blur(10px)' }}
              animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
              exit={{ y: -20, opacity: 0, filter: 'blur(10px)' }}
              transition={{ duration: 0.4 }}
              className="fluid-text-sm sm:fluid-text-lg font-semibold text-neon-cyan glow-cyan-text"
            >
              {skills[currentSkill]}
            </motion.span>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* CTA Buttons */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1, duration: 0.5 }}
        className="flex flex-col items-center gap-3 sm:gap-6"
      >
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-6 w-full sm:w-auto">
          <button
            onClick={() => onNavigate(3)}
            className="group relative px-6 sm:px-8 py-3 sm:py-3.5 rounded-xl font-semibold fluid-text-sm sm:fluid-text-base overflow-hidden transition-all duration-300"
          >
            <div className="absolute inset-0 gradient-cyan-violet opacity-90 group-hover:opacity-100 transition-opacity" />
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl gradient-cyan-violet" />
            <span className="relative z-10 flex items-center justify-center gap-2 text-background">
              {t(lang, 'hero.cta.builder')}
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </button>

          <button
            onClick={() => onNavigate(1)}
            className="group px-6 sm:px-8 py-3 sm:py-3.5 rounded-xl font-semibold fluid-text-sm sm:fluid-text-base glass border-glow-cyan hover:bg-white/5 transition-all duration-300 text-neon-cyan"
          >
            <span className="flex items-center justify-center gap-2">
              {t(lang, 'hero.cta.explore')}
              <Globe className="w-4 h-4 group-hover:rotate-12 transition-transform" />
            </span>
          </button>
        </div>

        {/* GeoSphere Button — Premium floating, responsive */}
        <motion.button
          onClick={onOpenGeoSphere}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.3, duration: 0.6 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          className="group relative px-5 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-semibold fluid-text-sm sm:fluid-text-base overflow-hidden transition-all duration-500 animate-pulse"
          style={{
            animationDuration: '3s',
          }}
        >
          {/* Animated gradient background */}
          <div className="absolute inset-0 bg-gradient-to-r from-neon-cyan via-neon-violet to-neon-emerald opacity-80 group-hover:opacity-100 transition-opacity" 
            style={{ backgroundSize: '200% 100%', animation: 'gradientShift 3s ease infinite' }} />
          
          {/* Glass overlay */}
          <div className="absolute inset-0 backdrop-blur-sm bg-white/5" />
          
          {/* Floating glow */}
          <div className="absolute -inset-2 rounded-xl sm:rounded-3xl opacity-40 group-hover:opacity-80 transition-opacity duration-500 blur-xl bg-gradient-to-r from-neon-cyan via-neon-violet to-neon-emerald" />
          
          <span className="relative z-10 flex items-center gap-2 sm:gap-3 text-background font-bold">
            <Globe2 className="w-4 h-4 sm:w-5 sm:h-5 group-hover:rotate-[360deg] transition-transform duration-1000" />
            <span className="hidden sm:inline">View HenoBuild Competency Level</span>
            <span className="sm:hidden">GeoSphere</span>
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform" />
          </span>
        </motion.button>
      </motion.div>

      {/* Founder credit */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.8 }}
        className="mt-8 sm:mt-12 text-muted-foreground fluid-text-xs font-mono tracking-wider"
      >
        {t(lang, 'hero.founder')}
      </motion.div>
    </div>
  );
}
