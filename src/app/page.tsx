'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Language, t, languageNames, languageFlags } from '@/lib/i18n';
import ParticleCanvas from '@/components/henobuild/ParticleCanvas';
import SplashScreen from '@/components/henobuild/SplashScreen';
import HeroTab from '@/components/henobuild/HeroTab';
import EcosystemTab from '@/components/henobuild/EcosystemTab';
import BiographyTab from '@/components/henobuild/BiographyTab';
import BlueprintTab from '@/components/henobuild/BlueprintTab';
import ContactTab from '@/components/henobuild/ContactTab';
import AiAssistant from '@/components/henobuild/AiAssistant';
import dynamic from 'next/dynamic';

const GeoSphereSystem = dynamic(() => import('@/components/henobuild/geosphere/GeoSphereSystem'), { ssr: false });
import {
  Zap, Globe, User, FileCode, Phone, ChevronDown, Menu, X, Languages
} from 'lucide-react';

const tabConfig = [
  { key: 'nav.home', icon: Zap, color: 'text-neon-cyan' },
  { key: 'nav.ecosystem', icon: Globe, color: 'text-neon-emerald' },
  { key: 'nav.biography', icon: User, color: 'text-neon-violet' },
  { key: 'nav.blueprint', icon: FileCode, color: 'text-neon-cyan' },
  { key: 'nav.contact', icon: Phone, color: 'text-neon-emerald' },
];

const languages: Language[] = ['en', 'fr', 'ln', 'sw'];

export default function Home() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [lang, setLang] = useState<Language>('en');
  const [mounted, setMounted] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showGeoSphere, setShowGeoSphere] = useState(false);

  // Load saved language after mount to avoid hydration mismatch
  useEffect(() => {
    const saved = localStorage.getItem('henobuild-lang') as Language | null;
    if (saved && languages.includes(saved)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLang(saved);
      localStorage.setItem('henobuild-lang', saved);
    }
     
    setMounted(true);
  }, []);

  const changeLang = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('henobuild-lang', newLang);
    setShowLangMenu(false);
  };

  const navigateTo = (tab: number) => {
    setActiveTab(tab);
    setShowMobileMenu(false);
  };

  return (
    <>
      {/* Splash Screen */}
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

      <div className="min-h-screen flex flex-col bg-background cyber-grid">
        {/* Particle Background */}
        <ParticleCanvas />

        {/* Navigation Header */}
        <header className="relative z-20 glass-strong border-b border-border/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16 sm:h-18">
              {/* Logo */}
              <button
                onClick={() => navigateTo(0)}
                className="flex items-center gap-3 group"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg overflow-hidden border border-neon-cyan/30 group-hover:border-neon-cyan/60 transition-colors">
                  <img
                    src="/henobuild-logo.png"
                    alt="HenoBuild"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="fluid-text-lg font-bold bg-clip-text text-transparent gradient-cyan-violet hidden sm:inline">
                  HenoBuild
                </span>
              </button>

              {/* Desktop Nav */}
              <nav className="hidden lg:flex items-center gap-1">
                {tabConfig.map((tab, idx) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => navigateTo(idx)}
                      className={`relative px-4 py-2 rounded-xl fluid-text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                        isActive
                          ? 'text-neon-cyan'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? tab.color : ''}`} />
                      {t(lang, tab.key)}
                      {isActive && (
                        <motion.div
                          layoutId="activeTab"
                          className="absolute inset-0 glass rounded-xl border-glow-cyan"
                          transition={{ type: 'spring', duration: 0.5, bounce: 0.2 }}
                        />
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Right side: Language Selector + Mobile Menu */}
              <div className="flex items-center gap-2">
                {/* Language Selector - PROMINENT */}
                <div className="relative">
                  <button
                    onClick={() => setShowLangMenu(!showLangMenu)}
                    className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl transition-all duration-300 fluid-text-sm ${
                      showLangMenu
                        ? 'glass border-glow-cyan glow-cyan'
                        : 'glass hover:border-neon-cyan/40 hover:glow-cyan'
                    }`}
                  >
                    <Languages className="w-4 h-4 text-neon-cyan" />
                    <span className="text-lg leading-none">{languageFlags[lang]}</span>
                    <span className="hidden sm:inline font-medium text-foreground">{languageNames[lang]}</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-neon-cyan transition-transform duration-300 ${showLangMenu ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {showLangMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 mt-3 w-52 glass-strong rounded-2xl overflow-hidden border-glow-cyan z-50 shadow-[0_0_40px_rgba(0,245,255,0.15)]"
                      >
                        <div className="px-4 py-2 border-b border-border/50">
                          <p className="fluid-text-xs font-mono text-neon-cyan tracking-wider uppercase">Select Language</p>
                        </div>
                        {languages.map(l => (
                          <button
                            key={l}
                            onClick={() => changeLang(l)}
                            className={`w-full flex items-center gap-3 px-4 py-3 fluid-text-sm transition-all duration-200 ${
                              lang === l
                                ? 'text-neon-cyan bg-neon-cyan/10'
                                : 'text-foreground hover:bg-white/5'
                            }`}
                          >
                            <span className="text-xl leading-none">{languageFlags[l]}</span>
                            <span className="font-medium">{languageNames[l]}</span>
                            {lang === l && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="ml-auto w-2 h-2 rounded-full bg-neon-cyan shadow-[0_0_8px_rgba(0,245,255,0.8)]"
                              />
                            )}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Mobile menu button */}
                <button
                  onClick={() => setShowMobileMenu(!showMobileMenu)}
                  className="lg:hidden p-2 rounded-xl glass hover:bg-white/5 transition-colors"
                >
                  {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Nav */}
          <AnimatePresence>
            {showMobileMenu && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="lg:hidden border-t border-border/50 overflow-hidden"
              >
                <div className="px-4 py-3 space-y-1">
                  {tabConfig.map((tab, idx) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => navigateTo(idx)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl fluid-text-sm font-medium transition-all ${
                          isActive
                            ? 'glass border-glow-cyan text-neon-cyan'
                            : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isActive ? tab.color : ''}`} />
                        {t(lang, tab.key)}
                      </button>
                    );
                  })}

                  {/* Mobile Language Options */}
                  <div className="mt-3 pt-3 border-t border-border/50">
                    <p className="px-4 py-1 fluid-text-xs font-mono text-muted-foreground tracking-wider uppercase">Language</p>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {languages.map(l => (
                        <button
                          key={l}
                          onClick={() => changeLang(l)}
                          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl fluid-text-sm transition-all ${
                            lang === l
                              ? 'glass border-glow-cyan text-neon-cyan'
                              : 'glass hover:bg-white/5 text-foreground'
                          }`}
                        >
                          <span className="text-base">{languageFlags[l]}</span>
                          <span className="font-medium">{languageNames[l]}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Main Content */}
        <main className="flex-1 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
              className="relative z-10"
            >
              {activeTab === 0 && <HeroTab lang={lang} onNavigate={navigateTo} onOpenGeoSphere={() => setShowGeoSphere(true)} />}
              {activeTab === 1 && <EcosystemTab lang={lang} />}
              {activeTab === 2 && <BiographyTab lang={lang} />}
              {activeTab === 3 && <BlueprintTab lang={lang} />}
              {activeTab === 4 && <ContactTab lang={lang} />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="relative z-20 glass-strong border-t border-border/50 mt-auto safe-bottom">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-1.5 sm:gap-2 text-center sm:text-left">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded overflow-hidden border border-neon-cyan/30">
                  <img src="/henobuild-logo.png" alt="HenoBuild" className="w-full h-full object-contain" />
                </div>
                <div>
                  <p className="fluid-text-xs font-mono text-muted-foreground">
                    &copy; 2025 HenoBuild. {t(lang, 'footer.rights')}
                  </p>
                  <p className="fluid-text-xs font-mono text-neon-cyan/60">
                    {t(lang, 'footer.founder')}
                  </p>
                </div>
              </div>
              <p className="fluid-text-xs font-mono text-muted-foreground italic">
                {t(lang, 'footer.tagline')}
              </p>
            </div>
          </div>
        </footer>

        {/* GeoSphere Intelligence System */}
      <AnimatePresence>
        {showGeoSphere && (
          <GeoSphereSystem lang={lang} onBack={() => setShowGeoSphere(false)} />
        )}
      </AnimatePresence>

      {/* Click-away handler for language menu */}
        {showLangMenu && (
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowLangMenu(false)}
          />
        )}
      </div>
    </>
  );
}
