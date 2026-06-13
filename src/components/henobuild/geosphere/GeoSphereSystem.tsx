'use client';

import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Language, t } from '@/lib/i18n';
import {
  worldCountries, africanCountries, drcProvinces, competencyData, networkNodes,
  CountryData, DRCProvince
} from '@/lib/geoData';
import {
  X, Search, Globe2, MapPin, BarChart3, Cpu, Zap, ChevronRight,
  ArrowLeft, TrendingUp, Activity, Target, Radio, ChevronDown
} from 'lucide-react';
import dynamic from 'next/dynamic';

const Globe3D = dynamic(() => import('./Globe3D'), { ssr: false });

type GeoMode = 'world' | 'africa' | 'drc';

interface GeoSphereSystemProps {
  lang: Language;
  onBack: () => void;
}

export default function GeoSphereSystem({ lang, onBack }: GeoSphereSystemProps) {
  const [mode, setMode] = useState<GeoMode>('world');
  const [selectedCountry, setSelectedCountry] = useState<CountryData | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<DRCProvince | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showCompetency, setShowCompetency] = useState(false);
  const [showNetwork, setShowNetwork] = useState(false);
  const [focusCoords, setFocusCoords] = useState<[number, number] | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleCountryClick = useCallback((country: CountryData) => {
    setSelectedCountry(country);
    setFocusCoords(country.coords);
  }, []);

  const handleProvinceClick = useCallback((province: DRCProvince) => {
    setSelectedProvince(province);
  }, []);

  const enterAfrica = useCallback(() => {
    setMode('africa');
    setSelectedCountry(null);
    setFocusCoords([-2.0, 22.0]);
  }, []);

  const enterDRC = useCallback(() => {
    setMode('drc');
    setSelectedCountry(null);
    setSelectedProvince(null);
    setFocusCoords([-4.0383, 21.7587]);
  }, []);

  const goBack = useCallback(() => {
    if (mode === 'drc') {
      setMode('africa');
      setSelectedProvince(null);
      setFocusCoords([-2.0, 22.0]);
    } else if (mode === 'africa') {
      setMode('world');
      setSelectedCountry(null);
      setFocusCoords(null);
    }
  }, [mode]);

  // Search functionality
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    const results: { name: string; type: string; coords: [number, number]; data: CountryData | DRCProvince }[] = [];
    
    worldCountries.forEach(c => {
      if (c.name.toLowerCase().includes(q) || c.capital.toLowerCase().includes(q)) {
        results.push({ name: c.name, type: 'country', coords: c.coords, data: c });
      }
    });
    
    if (mode === 'drc') {
      drcProvinces.forEach(p => {
        if (p.name.toLowerCase().includes(q) || p.capital.toLowerCase().includes(q)) {
          results.push({ name: p.name, type: 'province', coords: p.coords, data: p });
        }
      });
    }
    
    return results.slice(0, 8);
  }, [searchQuery, mode]);

  const handleSearchSelect = useCallback((result: { type: string; coords: [number, number]; data: CountryData | DRCProvince }) => {
    setFocusCoords(result.coords);
    if (result.type === 'country') {
      setSelectedCountry(result.data as CountryData);
    } else {
      setSelectedProvince(result.data as DRCProvince);
    }
    setSearchQuery('');
    setShowSearch(false);
  }, []);

  // Get current display countries
  const displayCountries = useMemo(() => {
    if (mode === 'africa' || mode === 'drc') return africanCountries;
    return worldCountries;
  }, [mode]);

  return (
    <div className="fixed inset-0 z-50 bg-[#050510] overflow-hidden">
      {/* 3D Globe Background */}
      <Globe3D
        mode={mode}
        focusCoords={focusCoords}
        countries={displayCountries}
        provinces={mode === 'drc' ? drcProvinces : []}
        networkNodes={networkNodes}
        onCountryClick={handleCountryClick}
        onProvinceClick={handleProvinceClick}
        showNetwork={showNetwork}
      />

      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={mode === 'world' ? onBack : goBack}
            className="flex items-center gap-2 px-4 py-2 rounded-xl glass border-glow-cyan hover:bg-white/5 transition-all"
          >
            <ArrowLeft className="w-4 h-4 text-neon-cyan" />
            <span className="fluid-text-sm text-neon-cyan hidden sm:inline">
              {mode === 'world' ? 'Back' : 'Back'}
            </span>
          </button>

          <div className="glass rounded-xl px-4 py-2 border-glow-cyan">
            <span className="fluid-text-xs font-mono text-neon-cyan tracking-wider uppercase">
              {mode === 'world' ? 'Global View' : mode === 'africa' ? 'Africa Mode' : 'DRC Province Mode'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSearch(!showSearch)}
            className={`p-2.5 rounded-xl glass transition-all ${showSearch ? 'border-glow-cyan glow-cyan' : 'border border-border hover:border-neon-cyan/30'}`}
          >
            <Search className="w-4 h-4 text-neon-cyan" />
          </button>
          <button
            onClick={() => setShowCompetency(!showCompetency)}
            className={`p-2.5 rounded-xl glass transition-all ${showCompetency ? 'border-glow-violet glow-violet' : 'border border-border hover:border-neon-violet/30'}`}
          >
            <Cpu className="w-4 h-4 text-neon-violet" />
          </button>
          <button
            onClick={() => setShowNetwork(!showNetwork)}
            className={`p-2.5 rounded-xl glass transition-all ${showNetwork ? 'border-glow-emerald glow-emerald' : 'border border-border hover:border-neon-emerald/30'}`}
          >
            <Radio className="w-4 h-4 text-neon-emerald" />
          </button>
        </div>
      </div>

      {/* Search Panel */}
      <AnimatePresence>
        {showSearch && (
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className="absolute top-16 left-1/2 -translate-x-1/2 z-40 w-full max-w-lg px-4"
          >
            <div className="glass-strong rounded-2xl border-glow-cyan overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3">
                <Search className="w-5 h-5 text-neon-cyan" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search countries, provinces, cities..."
                  className="flex-1 bg-transparent fluid-text-sm text-foreground placeholder:text-muted-foreground outline-none"
                  autoFocus
                />
                <button onClick={() => { setShowSearch(false); setSearchQuery(''); }}>
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
              
              {searchResults.length > 0 && (
                <div className="border-t border-border/50 max-h-64 overflow-y-auto">
                  {searchResults.map((result, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSearchSelect(result)}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors"
                    >
                      <MapPin className="w-4 h-4 text-neon-cyan" />
                      <div className="text-left">
                        <div className="fluid-text-sm font-medium">{result.name}</div>
                        <div className="fluid-text-xs text-muted-foreground capitalize">{result.type}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mode Buttons (bottom center) */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3">
        {mode === 'world' && (
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            onClick={enterAfrica}
            className="flex items-center gap-2 px-6 py-3 rounded-xl gradient-cyan-violet text-background font-semibold fluid-text-sm hover:opacity-90 transition-opacity glow-cyan"
          >
            <Globe2 className="w-5 h-5" />
            Explore Africa
          </motion.button>
        )}
        {mode === 'africa' && (
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            onClick={enterDRC}
            className="flex items-center gap-2 px-6 py-3 rounded-xl gradient-cyan-emerald text-background font-semibold fluid-text-sm hover:opacity-90 transition-opacity glow-emerald"
          >
            <MapPin className="w-5 h-5" />
            Explore DRC Provinces
          </motion.button>
        )}
        {mode === 'drc' && (
          <div className="glass rounded-xl px-4 py-2 border-glow-emerald">
            <span className="fluid-text-xs font-mono text-neon-emerald">26 Provinces Active</span>
          </div>
        )}
      </div>

      {/* Country Info Panel */}
      <AnimatePresence>
        {selectedCountry && !selectedProvince && (
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute top-16 right-4 bottom-20 w-full sm:w-[400px] z-30 glass-strong rounded-2xl border-glow-cyan overflow-y-auto"
          >
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{selectedCountry.flag}</span>
                  <div>
                    <h3 className="fluid-text-lg font-bold text-neon-cyan">{selectedCountry.name}</h3>
                    <p className="fluid-text-xs text-muted-foreground">{selectedCountry.region}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedCountry(null)} className="p-2 rounded-lg hover:bg-white/5">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <InfoRow label="Capital" value={selectedCountry.capital} icon={<MapPin className="w-3.5 h-3.5" />} />
                <InfoRow label="Population" value={selectedCountry.population} icon={<Activity className="w-3.5 h-3.5" />} />
                <InfoRow label="Area" value={selectedCountry.area} icon={<Globe2 className="w-3.5 h-3.5" />} />
                <InfoRow label="Languages" value={selectedCountry.languages} icon={<BarChart3 className="w-3.5 h-3.5" />} />
                {selectedCountry.gdp && <InfoRow label="GDP" value={selectedCountry.gdp} icon={<TrendingUp className="w-3.5 h-3.5" />} />}
              </div>

              {/* Tech & HenoBuild Score */}
              {selectedCountry.techLevel !== undefined && (
                <div className="mt-4 space-y-3">
                  <div className="glass rounded-xl p-4 border-glow-violet">
                    <div className="flex justify-between mb-2">
                      <span className="fluid-text-xs text-muted-foreground">Technology Level</span>
                      <span className="fluid-text-xs text-neon-violet font-bold">{selectedCountry.techLevel}/10</span>
                    </div>
                    <div className="h-2 rounded-full bg-secondary overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${selectedCountry.techLevel * 10}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className="h-full gradient-cyan-violet rounded-full"
                      />
                    </div>
                  </div>

                  <div className="glass rounded-xl p-4 border-glow-emerald">
                    <div className="flex justify-between mb-2">
                      <span className="fluid-text-xs text-muted-foreground">HenoBuild Expansion Score</span>
                      <span className="fluid-text-xs text-neon-emerald font-bold">{selectedCountry.henobuildScore}/100</span>
                    </div>
                    <div className="h-2 rounded-full bg-secondary overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${selectedCountry.henobuildScore}%` }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className="h-full gradient-cyan-emerald rounded-full"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* DRC Entry Button */}
              {selectedCountry.name === "Democratic Republic of Congo" && mode !== 'drc' && (
                <button
                  onClick={enterDRC}
                  className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl gradient-cyan-emerald text-background font-semibold fluid-text-sm glow-emerald"
                >
                  <MapPin className="w-4 h-4" />
                  Explore 26 Provinces
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DRC Province Panel */}
      <AnimatePresence>
        {selectedProvince && (
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute top-16 right-4 bottom-20 w-full sm:w-[400px] z-30 glass-strong rounded-2xl border-glow-emerald overflow-y-auto"
          >
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="fluid-text-lg font-bold text-neon-emerald">{selectedProvince.name}</h3>
                  <p className="fluid-text-xs text-muted-foreground">Province #{selectedProvince.id} — DRC</p>
                </div>
                <button onClick={() => setSelectedProvince(null)} className="p-2 rounded-lg hover:bg-white/5">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <InfoRow label="Capital" value={selectedProvince.capital} icon={<MapPin className="w-3.5 h-3.5" />} />
                <InfoRow label="Population" value={selectedProvince.population} icon={<Activity className="w-3.5 h-3.5" />} />
                <InfoRow label="Area" value={`${selectedProvince.area} km²`} icon={<Globe2 className="w-3.5 h-3.5" />} />
                <InfoRow label="Coordinates" value={`${selectedProvince.coords[0].toFixed(2)}°, ${selectedProvince.coords[1].toFixed(2)}°`} icon={<Target className="w-3.5 h-3.5" />} />
              </div>

              {/* Economic Activities */}
              <div className="mt-4">
                <h4 className="fluid-text-xs font-mono text-muted-foreground mb-2 uppercase tracking-wider">Economic Activities</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedProvince.economicActivities.map(act => (
                    <span key={act} className="glass rounded-lg px-2.5 py-1 fluid-text-xs text-neon-cyan border-glow-cyan">
                      {act}
                    </span>
                  ))}
                </div>
              </div>

              {/* Analytics */}
              <div className="mt-4 space-y-3">
                <ScoreBar label="Infrastructure" value={selectedProvince.infrastructure} max={10} color="cyan" delay={0.1} />
                <ScoreBar label="Tech Adoption" value={selectedProvince.techAdoption} max={10} color="violet" delay={0.2} />
                <ScoreBar label="Development Potential" value={selectedProvince.developmentPotential} max={10} color="emerald" delay={0.3} />
                
                <div className="glass rounded-xl p-4 border-glow-cyan mt-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="fluid-text-xs font-mono text-muted-foreground uppercase tracking-wider">HenoBuild Score</span>
                    <span className="fluid-text-2xl font-bold text-neon-cyan glow-cyan-text">{selectedProvince.henobuildScore}</span>
                  </div>
                  <div className="h-3 rounded-full bg-secondary overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${selectedProvince.henobuildScore}%` }}
                      transition={{ duration: 1.2, delay: 0.5 }}
                      className="h-full gradient-tricolor rounded-full"
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Competency Matrix Panel */}
      <AnimatePresence>
        {showCompetency && (
          <motion.div
            initial={{ x: -400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -400, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute top-16 left-4 bottom-20 w-full sm:w-[380px] z-30 glass-strong rounded-2xl border-glow-violet overflow-y-auto"
          >
            <div className="p-5">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-neon-violet" />
                  <h3 className="fluid-text-lg font-bold text-neon-violet glow-violet-text">HenoBuild Competency Matrix</h3>
                </div>
                <button onClick={() => setShowCompetency(false)} className="p-2 rounded-lg hover:bg-white/5">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                {competencyData.map((skill, idx) => (
                  <div key={skill.name}>
                    <div className="flex justify-between mb-1.5">
                      <span className="fluid-text-xs font-medium text-foreground">{skill.name}</span>
                      <span className="fluid-text-xs font-bold" style={{ color: skill.color }}>{skill.level}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-secondary overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${skill.level}%` }}
                        transition={{ duration: 1.2, delay: idx * 0.1 }}
                        className="h-full rounded-full"
                        style={{
                          background: `linear-gradient(90deg, ${skill.color}88, ${skill.color})`,
                          boxShadow: `0 0 12px ${skill.color}66`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Overall Score */}
              <div className="mt-6 glass rounded-xl p-4 border-glow-cyan text-center">
                <p className="fluid-text-xs text-muted-foreground mb-1">Overall Competency Index</p>
                <motion.p
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1.5, type: 'spring' }}
                  className="fluid-text-4xl font-bold text-neon-cyan glow-cyan-text"
                >
                  {Math.round(competencyData.reduce((a, b) => a + b.level, 0) / competencyData.length)}%
                </motion.p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DRC Province List (when in DRC mode) */}
      <AnimatePresence>
        {mode === 'drc' && !selectedProvince && (
          <motion.div
            initial={{ x: -400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -400, opacity: 0 }}
            className="absolute top-16 left-4 bottom-20 w-full sm:w-[320px] z-20 glass-strong rounded-2xl border-glow-emerald overflow-y-auto"
          >
            <div className="p-4">
              <h3 className="fluid-text-sm font-bold text-neon-emerald mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4" /> DRC Provinces (26)
              </h3>
              <div className="space-y-1">
                {drcProvinces.map(province => (
                  <button
                    key={province.id}
                    onClick={() => handleProvinceClick(province)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors text-left group"
                  >
                    <div className="w-6 h-6 rounded-full glass border-glow-cyan flex items-center justify-center flex-shrink-0">
                      <span className="fluid-text-xs font-mono text-neon-cyan">{province.id}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="fluid-text-sm font-medium truncate group-hover:text-neon-cyan transition-colors">{province.name}</div>
                      <div className="fluid-text-xs text-muted-foreground">{province.capital}</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className={`fluid-text-xs font-bold ${province.henobuildScore >= 70 ? 'text-neon-emerald' : province.henobuildScore >= 50 ? 'text-neon-cyan' : 'text-neon-violet'}`}>
                        {province.henobuildScore}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Title overlay */}
      <div className="absolute bottom-20 left-4 z-20">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <h1 className="fluid-text-2xl sm:fluid-text-3xl font-bold mb-1">
            <span className="bg-clip-text text-transparent gradient-cyan-violet">
              HenoBuild GeoSphere
            </span>
          </h1>
          <p className="fluid-text-xs font-mono text-muted-foreground tracking-wider">INTELLIGENCE SYSTEM v2.0</p>
        </motion.div>
      </div>
    </div>
  );
}

// Helper components
function InfoRow({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 glass rounded-xl px-3 py-2.5">
      <div className="text-neon-cyan">{icon}</div>
      <div>
        <div className="fluid-text-xs text-muted-foreground">{label}</div>
        <div className="fluid-text-sm font-medium">{value}</div>
      </div>
    </div>
  );
}

function ScoreBar({ label, value, max, color, delay }: { label: string; value: number; max: number; color: string; delay: number }) {
  const pct = (value / max) * 100;
  const colorMap: Record<string, string> = {
    cyan: '#00f5ff',
    violet: '#8b5cf6',
    emerald: '#10b981',
  };
  const c = colorMap[color] || colorMap.cyan;

  return (
    <div className="glass rounded-xl p-3">
      <div className="flex justify-between mb-1.5">
        <span className="fluid-text-xs text-muted-foreground">{label}</span>
        <span className="fluid-text-xs font-bold" style={{ color: c }}>{value}/{max}</span>
      </div>
      <div className="h-2 rounded-full bg-secondary overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, delay }}
          className="h-full rounded-full"
          style={{ background: c, boxShadow: `0 0 10px ${c}66` }}
        />
      </div>
    </div>
  );
}
