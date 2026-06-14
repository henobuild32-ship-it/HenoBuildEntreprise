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
  ArrowLeft, TrendingUp, Activity, Target, Radio, ChevronDown,
  Layers, Building2, Users, Wifi, Rocket, Shield, Monitor,
  Smartphone, Cloud, Database, Lock, CircuitBoard, Maximize2
} from 'lucide-react';
import dynamic from 'next/dynamic';

const Globe3D = dynamic(() => import('./Globe3D'), { ssr: false });

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────
type GeoMode = 'world' | 'africa' | 'drc';
type ZoomLevel = 'planet' | 'continent' | 'country' | 'province' | 'city' | 'detail';

interface GeoSphereSystemProps {
  lang: Language;
  onBack: () => void;
}

interface SearchResult {
  name: string;
  type: 'country' | 'province' | 'capital' | 'city';
  coords: [number, number];
  data: CountryData | DRCProvince;
  emoji?: string;
}

// ─────────────────────────────────────────────────────────────
// Deep Zoom Level Labels
// ─────────────────────────────────────────────────────────────
const zoomLevelLabels: Record<ZoomLevel, string> = {
  planet: 'Level 1 — Planet Earth',
  continent: 'Level 2 — Continents',
  country: 'Level 3 — Countries',
  province: 'Level 4 — Provinces',
  city: 'Level 5 — Major Cities',
  detail: 'Level 6 — Detail View',
};

// ─────────────────────────────────────────────────────────────
// HenoBuild network cities for search
// ─────────────────────────────────────────────────────────────
const HENOBUILD_CITIES: { name: string; country: string; coords: [number, number]; type: 'active' | 'expanding' | 'target' }[] = [
  { name: 'Kinshasa', country: 'DRC', coords: [-4.4419, 15.2663], type: 'active' },
  { name: 'Lubumbashi', country: 'DRC', coords: [-11.6600, 27.4800], type: 'active' },
  { name: 'Goma', country: 'DRC', coords: [-1.6833, 29.2333], type: 'active' },
  { name: 'Nairobi', country: 'Kenya', coords: [-1.2921, 36.8219], type: 'expanding' },
  { name: 'Lagos', country: 'Nigeria', coords: [6.5244, 3.3792], type: 'expanding' },
  { name: 'Johannesburg', country: 'South Africa', coords: [-26.2041, 28.0473], type: 'expanding' },
  { name: 'Kigali', country: 'Rwanda', coords: [-1.9403, 29.8739], type: 'expanding' },
  { name: 'Paris', country: 'France', coords: [48.8566, 2.3522], type: 'target' },
  { name: 'London', country: 'UK', coords: [51.5074, -0.1278], type: 'target' },
  { name: 'New York', country: 'USA', coords: [40.7128, -74.0060], type: 'target' },
  { name: 'Dubai', country: 'UAE', coords: [25.2048, 55.2708], type: 'target' },
  { name: 'Tokyo', country: 'Japan', coords: [35.6762, 139.6503], type: 'target' },
];

// ─────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────
export default function GeoSphereSystem({ lang, onBack }: GeoSphereSystemProps) {
  const [mode, setMode] = useState<GeoMode>('world');
  const [selectedCountry, setSelectedCountry] = useState<CountryData | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<DRCProvince | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showCompetency, setShowCompetency] = useState(false);
  const [showNetwork, setShowNetwork] = useState(false);
  const [focusCoords, setFocusCoords] = useState<[number, number] | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Determine zoom level from mode and selection (derived state, no effect needed)
  const zoomLevel = useMemo<ZoomLevel>(() => {
    if (mode === 'world' && !selectedCountry) return 'planet';
    if (mode === 'world' && selectedCountry) return 'country';
    if (mode === 'africa' && !selectedCountry) return 'continent';
    if (mode === 'africa' && selectedCountry) return 'country';
    if (mode === 'drc' && !selectedProvince) return 'province';
    if (mode === 'drc' && selectedProvince) return 'city';
    return 'planet';
  }, [mode, selectedCountry, selectedProvince]);

  const handleCountryClick = useCallback((country: CountryData) => {
    setSelectedCountry(country);
    setFocusCoords(country.coords);
  }, []);

  const handleProvinceClick = useCallback((province: DRCProvince) => {
    setSelectedProvince(province);
    setFocusCoords(province.coords);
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
      setSelectedCountry(null);
      setFocusCoords([-2.0, 22.0]);
    } else if (mode === 'africa') {
      setMode('world');
      setSelectedCountry(null);
      setFocusCoords(null);
    }
  }, [mode]);

  const exitGeoSphere = useCallback(() => {
    setMode('world');
    setSelectedCountry(null);
    setSelectedProvince(null);
    setFocusCoords(null);
    onBack();
  }, [onBack]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  // ─── Search ───────────────────────────────────────────
  const searchResults = useMemo((): SearchResult[] => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    const results: SearchResult[] = [];

    // Search countries
    worldCountries.forEach(c => {
      if (c.name.toLowerCase().includes(q)) {
        results.push({ name: c.name, type: 'country', coords: c.coords, data: c, emoji: c.flag });
      } else if (c.capital.toLowerCase().includes(q)) {
        results.push({ name: `${c.capital} (${c.name})`, type: 'capital', coords: c.coords, data: c, emoji: '🏙️' });
      }
    });

    // Search DRC provinces
    drcProvinces.forEach(p => {
      if (p.name.toLowerCase().includes(q)) {
        results.push({ name: `${p.name} Province`, type: 'province', coords: p.coords, data: p, emoji: '🇨🇩' });
      } else if (p.capital.toLowerCase().includes(q)) {
        results.push({ name: `${p.capital} (${p.name})`, type: 'city', coords: p.coords, data: p, emoji: '🏙️' });
      }
    });

    // Search HenoBuild network cities
    HENOBUILD_CITIES.forEach(city => {
      if (city.name.toLowerCase().includes(q)) {
        const existing = results.find(r => r.name.toLowerCase().includes(city.name.toLowerCase()));
        if (!existing) {
          results.push({ name: `${city.name}, ${city.country}`, type: 'city', coords: city.coords, data: worldCountries[0], emoji: city.type === 'active' ? '🟢' : city.type === 'expanding' ? '🟡' : '🔵' });
        }
      }
    });

    return results.slice(0, 10);
  }, [searchQuery]);

  const handleSearchSelect = useCallback((result: SearchResult) => {
    setFocusCoords(result.coords);
    if (result.type === 'country') {
      setSelectedCountry(result.data as CountryData);
    } else if (result.type === 'province') {
      setSelectedProvince(result.data as DRCProvince);
      if (mode !== 'drc') {
        setMode('drc');
      }
    }
    setSearchQuery('');
    setShowSearch(false);
  }, [mode]);

  // Focus search input when opened
  useEffect(() => {
    if (showSearch && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [showSearch]);

  // Get current display countries
  const displayCountries = useMemo(() => {
    if (mode === 'africa' || mode === 'drc') return africanCountries;
    return worldCountries;
  }, [mode]);

  return (
    <div className="fixed inset-0 z-50 bg-[#050510] overflow-hidden safe-top">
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

      {/* ─── Top Bar ──────────────────────────────────────── */}
      <div className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-3 sm:px-6 py-2 sm:py-3 safe-top">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={mode === 'world' ? exitGeoSphere : goBack}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl glass border-glow-cyan hover:bg-white/5 transition-all"
          >
            <ArrowLeft className="w-4 h-4 text-neon-cyan" />
            <span className="fluid-text-sm text-neon-cyan hidden sm:inline">
              {mode === 'world' ? 'Exit' : 'Back'}
            </span>
          </button>

          <div className="glass rounded-xl px-3 sm:px-4 py-2 border-glow-cyan">
            <span className="fluid-text-xs font-mono text-neon-cyan tracking-wider uppercase">
              {mode === 'world' ? '🌍 Global View' : mode === 'africa' ? '🌍 Africa Mode' : '🇨🇩 DRC Province Mode'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setShowSearch(!showSearch)}
            className={`p-2.5 rounded-xl glass transition-all ${showSearch ? 'border-glow-cyan glow-cyan' : 'border border-border hover:border-neon-cyan/30'}`}
            title="Search"
          >
            <Search className="w-4 h-4 text-neon-cyan" />
          </button>
          <button
            onClick={() => setShowCompetency(!showCompetency)}
            className={`p-2.5 rounded-xl glass transition-all ${showCompetency ? 'border-glow-violet glow-violet' : 'border border-border hover:border-neon-violet/30'}`}
            title="Competency Matrix"
          >
            <Cpu className="w-4 h-4 text-neon-violet" />
          </button>
          <button
            onClick={() => setShowNetwork(!showNetwork)}
            className={`p-2.5 rounded-xl glass transition-all ${showNetwork ? 'border-glow-emerald glow-emerald' : 'border border-border hover:border-neon-emerald/30'}`}
            title="Network Routes"
          >
            <Radio className="w-4 h-4 text-neon-emerald" />
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-2.5 rounded-xl glass border border-border hover:border-neon-cyan/30 transition-all hidden sm:block"
            title="Fullscreen"
          >
            <Maximize2 className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* ─── Zoom Level Indicator ─────────────────────────── */}
      <div className="absolute top-14 sm:top-16 left-3 sm:left-4 z-20">
        <div className="glass rounded-xl px-3 py-2 border-glow-cyan">
          <div className="flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-neon-cyan" />
            <span className="fluid-text-xs font-mono text-neon-cyan tracking-wider">
              {zoomLevelLabels[zoomLevel]}
            </span>
          </div>
        </div>
      </div>

      {/* ─── Search Panel ─────────────────────────────────── */}
      <AnimatePresence>
        {showSearch && (
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className="absolute top-16 left-1/2 -translate-x-1/2 z-40 w-full max-w-lg px-4"
          >
            <div className="glass-strong rounded-2xl border-glow-cyan overflow-hidden shadow-[0_0_60px_rgba(0,245,255,0.15)]">
              <div className="flex items-center gap-3 px-4 py-3">
                <Search className="w-5 h-5 text-neon-cyan" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search countries, provinces, capitals, cities..."
                  className="flex-1 bg-transparent fluid-text-sm text-foreground placeholder:text-muted-foreground outline-none"
                />
                <button onClick={() => { setShowSearch(false); setSearchQuery(''); }}>
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>

              {searchResults.length > 0 && (
                <div className="border-t border-border/50 max-h-72 overflow-y-auto custom-scrollbar">
                  {searchResults.map((result, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSearchSelect(result)}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors"
                    >
                      <span className="text-lg">{result.emoji}</span>
                      <div className="text-left flex-1">
                        <div className="fluid-text-sm font-medium">{result.name}</div>
                        <div className="fluid-text-xs text-muted-foreground capitalize">{result.type}</div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                  ))}
                </div>
              )}

              {searchQuery.trim() && searchResults.length === 0 && (
                <div className="border-t border-border/50 px-4 py-6 text-center">
                  <p className="fluid-text-sm text-muted-foreground">No results found for &quot;{searchQuery}&quot;</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Mode Navigation Buttons ──────────────────────── */}
      <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 sm:gap-3 safe-bottom">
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
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="glass rounded-xl px-4 py-2 border-glow-emerald"
          >
            <span className="fluid-text-xs font-mono text-neon-emerald">26 Provinces Active</span>
          </motion.div>
        )}
      </div>

      {/* ─── Country Info Panel ───────────────────────────── */}
      <AnimatePresence>
        {selectedCountry && !selectedProvince && (
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute sm:top-20 sm:right-4 sm:bottom-24 sm:w-[400px] lg:sm:w-[440px] z-30 glass-strong rounded-2xl sm:rounded-2xl rounded-b-none border-glow-cyan overflow-y-auto custom-scrollbar fixed bottom-0 left-0 right-0 sm:static max-h-[70vh] sm:max-h-none sm:h-auto"
          >
            <div className="p-5">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{selectedCountry.flag}</span>
                  <div>
                    <h3 className="fluid-text-lg font-bold text-neon-cyan glow-cyan-text">{selectedCountry.name}</h3>
                    <p className="fluid-text-xs text-muted-foreground">{selectedCountry.region}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedCountry(null)} className="p-2 rounded-lg hover:bg-white/5">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Core Info */}
              <div className="space-y-2.5">
                <InfoRow label="Capital" value={selectedCountry.capital} icon={<MapPin className="w-3.5 h-3.5" />} />
                <InfoRow label="Population" value={selectedCountry.population} icon={<Users className="w-3.5 h-3.5" />} />
                <InfoRow label="Area" value={selectedCountry.area} icon={<Globe2 className="w-3.5 h-3.5" />} />
                <InfoRow label="Languages" value={selectedCountry.languages} icon={<BarChart3 className="w-3.5 h-3.5" />} />
                {selectedCountry.gdp && <InfoRow label="GDP" value={selectedCountry.gdp} icon={<TrendingUp className="w-3.5 h-3.5" />} />}
              </div>

              {/* Tech & HenoBuild Scores */}
              {selectedCountry.techLevel !== undefined && (
                <div className="mt-4 space-y-3">
                  <ScoreBar label="Technology Level" value={selectedCountry.techLevel} max={10} color="cyan" delay={0.1} />
                  <ScoreBar label="HenoBuild Expansion Score" value={selectedCountry.henobuildScore ?? 0} max={100} color="emerald" delay={0.3} />
                </div>
              )}

              {/* DRC Deep Dive Button */}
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

      {/* ─── DRC Province Panel ───────────────────────────── */}
      <AnimatePresence>
        {selectedProvince && (
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute sm:top-20 sm:right-4 sm:bottom-24 sm:w-[400px] z-30 glass-strong rounded-2xl sm:rounded-2xl rounded-b-none border-glow-emerald overflow-y-auto custom-scrollbar fixed bottom-0 left-0 right-0 sm:static max-h-[70vh] sm:max-h-none sm:h-auto"
          >
            <div className="p-5">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="fluid-text-lg font-bold text-neon-emerald glow-emerald-text">{selectedProvince.name}</h3>
                  <p className="fluid-text-xs text-muted-foreground">Province #{selectedProvince.id} — DRC 🇨🇩</p>
                </div>
                <button onClick={() => setSelectedProvince(null)} className="p-2 rounded-lg hover:bg-white/5">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Core Info */}
              <div className="space-y-2.5">
                <InfoRow label="Capital" value={selectedProvince.capital} icon={<Building2 className="w-3.5 h-3.5" />} />
                <InfoRow label="Population" value={selectedProvince.population} icon={<Users className="w-3.5 h-3.5" />} />
                <InfoRow label="Area" value={`${selectedProvince.area} km²`} icon={<Globe2 className="w-3.5 h-3.5" />} />
                <InfoRow label="Coordinates" value={`${selectedProvince.coords[0].toFixed(2)}°, ${selectedProvince.coords[1].toFixed(2)}°`} icon={<Target className="w-3.5 h-3.5" />} />
              </div>

              {/* Economic Activities */}
              <div className="mt-4">
                <h4 className="fluid-text-xs font-mono text-muted-foreground mb-2 uppercase tracking-wider">Economic Activities</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProvince.economicActivities.map(act => (
                    <span key={act} className="glass rounded-lg px-2.5 py-1 fluid-text-xs text-neon-cyan border-glow-cyan">
                      {act}
                    </span>
                  ))}
                </div>
              </div>

              {/* Analytics */}
              <div className="mt-4 space-y-2.5">
                <ScoreBar label="Infrastructure" value={selectedProvince.infrastructure} max={10} color="cyan" delay={0.1} />
                <ScoreBar label="Tech Adoption" value={selectedProvince.techAdoption} max={10} color="violet" delay={0.2} />
                <ScoreBar label="Development Potential" value={selectedProvince.developmentPotential} max={10} color="emerald" delay={0.3} />
              </div>

              {/* HenoBuild Score */}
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
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Competency Matrix Panel ──────────────────────── */}
      <AnimatePresence>
        {showCompetency && (
          <motion.div
            initial={{ x: -400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -400, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute sm:top-20 sm:left-4 sm:bottom-24 sm:w-[380px] lg:sm:w-[400px] z-30 glass-strong rounded-2xl sm:rounded-2xl rounded-b-none border-glow-violet overflow-y-auto custom-scrollbar fixed bottom-0 left-0 right-0 sm:static max-h-[70vh] sm:max-h-none sm:h-auto"
          >
            <div className="p-5">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-neon-violet" />
                  <h3 className="fluid-text-lg font-bold text-neon-violet glow-violet-text">Competency Matrix</h3>
                </div>
                <button onClick={() => setShowCompetency(false)} className="p-2 rounded-lg hover:bg-white/5">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                {competencyData.map((skill, idx) => (
                  <CompetencyBar key={skill.name} skill={skill} delay={idx * 0.08} />
                ))}
              </div>

              {/* Overall Score */}
              <div className="mt-5 glass rounded-xl p-4 border-glow-cyan text-center">
                <p className="fluid-text-xs text-muted-foreground mb-1">Overall Competency Index</p>
                <motion.p
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1, type: 'spring' }}
                  className="fluid-text-4xl font-bold text-neon-cyan glow-cyan-text"
                >
                  {Math.round(competencyData.reduce((a, b) => a + b.level, 0) / competencyData.length)}%
                </motion.p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── DRC Province List ────────────────────────────── */}
      <AnimatePresence>
        {mode === 'drc' && !selectedProvince && (
          <motion.div
            initial={{ x: -400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -400, opacity: 0 }}
            className="absolute sm:top-20 sm:left-4 sm:bottom-24 sm:w-[320px] z-20 glass-strong rounded-2xl sm:rounded-2xl rounded-b-none border-glow-emerald overflow-y-auto custom-scrollbar fixed bottom-0 left-0 right-0 sm:static max-h-[70vh] sm:max-h-none sm:h-auto"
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

      {/* ─── Network Legend (when network is visible) ─────── */}
      <AnimatePresence>
        {showNetwork && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="absolute bottom-16 sm:bottom-20 right-3 sm:right-4 z-30 glass rounded-xl p-3 border-glow-emerald"
          >
            <h4 className="fluid-text-xs font-mono text-neon-emerald mb-2 uppercase tracking-wider">HenoBuild Network</h4>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-neon-cyan shadow-[0_0_8px_rgba(0,245,255,0.8)]" />
                <span className="fluid-text-xs text-muted-foreground">Active Hub</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-neon-violet shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
                <span className="fluid-text-xs text-muted-foreground">Expanding</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-neon-emerald shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                <span className="fluid-text-xs text-muted-foreground">Target Market</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Title Overlay ────────────────────────────────── */}
      <div className="absolute bottom-16 sm:bottom-20 left-3 sm:left-4 z-20 hidden sm:block">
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

// ─────────────────────────────────────────────────────────────
// Helper Components
// ─────────────────────────────────────────────────────────────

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

function CompetencyBar({ skill, delay }: { skill: { name: string; level: number; color: string }; delay: number }) {
  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="fluid-text-xs font-medium text-foreground">{skill.name}</span>
        <span className="fluid-text-xs font-bold" style={{ color: skill.color }}>{skill.level}%</span>
      </div>
      <div className="h-2 rounded-full bg-secondary overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${skill.level}%` }}
          transition={{ duration: 1.2, delay }}
          className="h-full rounded-full"
          style={{
            background: `linear-gradient(90deg, ${skill.color}88, ${skill.color})`,
            boxShadow: `0 0 12px ${skill.color}66`,
          }}
        />
      </div>
    </div>
  );
}
