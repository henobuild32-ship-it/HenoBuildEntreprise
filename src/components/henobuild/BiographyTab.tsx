'use client';

import { motion } from 'framer-motion';
import { Language, t } from '@/lib/i18n';
import { Award, Code2, Wrench, ChevronRight } from 'lucide-react';

interface BiographyTabProps {
  lang: Language;
}

const timelineKeys = [
  { yearKey: 'bio.timeline.founded' as const, descKey: 'bio.timeline.founded.desc' as const, color: 'cyan' },
  { yearKey: 'bio.timeline.expansion' as const, descKey: 'bio.timeline.expansion.desc' as const, color: 'violet' },
  { yearKey: 'bio.timeline.ai' as const, descKey: 'bio.timeline.ai.desc' as const, color: 'emerald' },
  { yearKey: 'bio.timeline.hardware' as const, descKey: 'bio.timeline.hardware.desc' as const, color: 'cyan' },
  { yearKey: 'bio.timeline.vision' as const, descKey: 'bio.timeline.vision.desc' as const, color: 'violet' },
];

const roles = [
  { icon: Award, key: 'bio.role1' as const, color: 'text-neon-cyan' },
  { icon: Code2, key: 'bio.role2' as const, color: 'text-neon-violet' },
  { icon: Wrench, key: 'bio.role3' as const, color: 'text-neon-emerald' },
];

export default function BiographyTab({ lang }: BiographyTabProps) {
  return (
    <div className="relative z-10 min-h-[80vh] sm:min-h-[85vh] px-4 sm:px-6 lg:px-8 py-6 sm:py-12 safe-bottom">
      {/* Header */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-8 sm:mb-12"
      >
        <h2 className="fluid-text-3xl sm:fluid-text-4xl font-bold mb-2">
          <span className="bg-clip-text text-transparent gradient-cyan-violet">
            {t(lang, 'bio.title')}
          </span>
        </h2>
        <p className="fluid-text-2xl font-semibold text-neon-cyan glow-cyan-text">
          {t(lang, 'bio.subtitle')}
        </p>
      </motion.div>

      {/* Split layout */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Left: Portrait & Bio */}
        <motion.div
          initial={{ x: -40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          {/* Founder Portrait */}
          <div className="relative mx-auto w-56 h-56 sm:w-64 sm:h-64 lg:w-72 lg:h-72">
            {/* Animated glow rings */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="absolute -inset-3 rounded-full border-2 border-neon-cyan/30 animate-pulse"
            />
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="absolute -inset-1.5 rounded-full border border-neon-violet/20 animate-pulse"
              style={{ animationDelay: '1s' }}
            />
            
            {/* Photo container */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.6, type: 'spring', stiffness: 120 }}
              className="absolute inset-0 rounded-full overflow-hidden border-2 border-neon-cyan/40"
              style={{
                boxShadow: '0 0 30px rgba(0,245,255,0.2), 0 0 60px rgba(139,92,246,0.1), inset 0 0 30px rgba(0,245,255,0.05)',
              }}
            >
              <img
                src="/henock-portrait.jpg"
                alt="Henock Aduma Omokoko - Founder & CEO of HenoBuild"
                className="w-full h-full object-cover"
                style={{
                  filter: 'contrast(1.1) brightness(0.95)',
                }}
              />
              {/* Scanline overlay for futuristic feel */}
              <div className="absolute inset-0 bg-gradient-to-b from-neon-cyan/5 via-transparent to-neon-violet/5 pointer-events-none" />
            </motion.div>

            {/* Orbiting neon dot */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              className="absolute -inset-4"
            >
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-neon-cyan shadow-[0_0_12px_rgba(0,245,255,0.9)]" />
            </motion.div>

            {/* Secondary orbiting dot */}
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
              className="absolute -inset-6"
            >
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-neon-violet shadow-[0_0_10px_rgba(139,92,246,0.8)]" />
            </motion.div>
          </div>

          {/* Name & Roles */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-center lg:text-left"
          >
            <h3 className="fluid-text-2xl font-bold text-foreground mb-1">
              Henock Aduma Omokoko
            </h3>
            <p className="fluid-text-sm text-neon-violet font-mono mb-4">
              {t(lang, 'bio.roles')}
            </p>

            <div className="flex flex-wrap justify-center lg:justify-start gap-3 mb-6">
              {roles.map((role) => {
                const Icon = role.icon;
                return (
                  <motion.div
                    key={role.key}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="glass rounded-xl px-4 py-2 border-glow-cyan flex items-center gap-2"
                  >
                    <Icon className={`w-4 h-4 ${role.color}`} />
                    <span className="fluid-text-sm font-medium">{t(lang, role.key)}</span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Bio text */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="glass rounded-2xl p-5 sm:p-6 border-glow-violet"
          >
            <p className="fluid-text-sm sm:fluid-text-base text-muted-foreground leading-relaxed">
              {t(lang, 'bio.description')}
            </p>
          </motion.div>
        </motion.div>

        {/* Right: Animated Timeline */}
        <motion.div
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="relative"
        >
          <h3 className="fluid-text-lg font-semibold text-neon-cyan mb-6 flex items-center gap-2">
            <ChevronRight className="w-5 h-5" />
            Timeline
          </h3>

          {/* Timeline line */}
          <div className="absolute left-[15px] top-12 bottom-0 w-px bg-gradient-to-b from-neon-cyan via-neon-violet to-neon-emerald opacity-30" />

          <div className="space-y-6">
            {timelineKeys.map((item, idx) => {
              const colorMap: Record<string, string> = {
                cyan: 'bg-neon-cyan border-neon-cyan',
                violet: 'bg-neon-violet border-neon-violet',
                emerald: 'bg-neon-emerald border-neon-emerald',
              };
              const textColorMap: Record<string, string> = {
                cyan: 'text-neon-cyan',
                violet: 'text-neon-violet',
                emerald: 'text-neon-emerald',
              };

              return (
                <motion.div
                  key={idx}
                  initial={{ x: 30, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.6 + idx * 0.15 }}
                  className="relative pl-10"
                >
                  {/* Timeline dot */}
                  <div className={`absolute left-[8px] top-1.5 w-[15px] h-[15px] rounded-full border-2 ${colorMap[item.color]} shadow-[0_0_10px_rgba(0,245,255,0.3)]`} />

                  {/* Content */}
                  <div className="glass rounded-xl p-4 border-glow-cyan hover:border-glow-violet transition-all duration-300">
                    <h4 className={`fluid-text-base font-semibold ${textColorMap[item.color]} mb-2`}>
                      {t(lang, item.yearKey)}
                    </h4>
                    <p className="fluid-text-sm text-muted-foreground leading-relaxed">
                      {t(lang, item.descKey)}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
