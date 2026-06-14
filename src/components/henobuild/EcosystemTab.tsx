'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Language, t } from '@/lib/i18n';
import { X, BarChart3, Code2, Server, ShoppingCart, Leaf, Church, Brain } from 'lucide-react';
import { useState } from 'react';

interface EcosystemTabProps {
  lang: Language;
}

interface Product {
  id: string;
  icon: React.ElementType;
  titleKey: 'eco.vservices.title' | 'eco.ecordc.title' | 'eco.mychurch.title' | 'eco.henockia.title';
  descKey: 'eco.vservices.desc' | 'eco.ecordc.desc' | 'eco.mychurch.desc' | 'eco.henockia.desc';
  stat1Key: 'eco.vservices.stat1' | 'eco.ecordc.stat1' | 'eco.mychurch.stat1' | 'eco.henockia.stat1';
  stat2Key: 'eco.vservices.stat2' | 'eco.ecordc.stat2' | 'eco.mychurch.stat2' | 'eco.henockia.stat2';
  stackKey: 'eco.vservices.stack' | 'eco.ecordc.stack' | 'eco.mychurch.stack' | 'eco.henockia.stack';
  gradient: string;
  glowClass: string;
  borderClass: string;
  iconColor: string;
  archDiagram: string[];
}

const products: Product[] = [
  {
    id: 'vservices',
    icon: ShoppingCart,
    titleKey: 'eco.vservices.title',
    descKey: 'eco.vservices.desc',
    stat1Key: 'eco.vservices.stat1',
    stat2Key: 'eco.vservices.stat2',
    stackKey: 'eco.vservices.stack',
    gradient: 'from-cyan-500/20 to-blue-500/20',
    glowClass: 'glow-cyan',
    borderClass: 'border-glow-cyan',
    iconColor: 'text-neon-cyan',
    archDiagram: ['Load Balancer', 'API Gateway', 'Microservices', 'Service Mesh', 'Database Cluster', 'CDN Edge'],
  },
  {
    id: 'ecordc',
    icon: Leaf,
    titleKey: 'eco.ecordc.title',
    descKey: 'eco.ecordc.desc',
    stat1Key: 'eco.ecordc.stat1',
    stat2Key: 'eco.ecordc.stat2',
    stackKey: 'eco.ecordc.stack',
    gradient: 'from-emerald-500/20 to-green-500/20',
    glowClass: 'glow-emerald',
    borderClass: 'border-glow-emerald',
    iconColor: 'text-neon-emerald',
    archDiagram: ['Solar Panel Array', 'Power Controller', 'IoT Sensor Mesh', 'Edge Analytics', 'ML Optimizer', 'Dashboard API'],
  },
  {
    id: 'mychurch',
    icon: Church,
    titleKey: 'eco.mychurch.title',
    descKey: 'eco.mychurch.desc',
    stat1Key: 'eco.mychurch.stat1',
    stat2Key: 'eco.mychurch.stat2',
    stackKey: 'eco.mychurch.stack',
    gradient: 'from-violet-500/20 to-purple-500/20',
    glowClass: 'glow-violet',
    borderClass: 'border-glow-violet',
    iconColor: 'text-neon-violet',
    archDiagram: ['Mobile App (Flutter)', 'Firebase Auth', 'Cloud Functions', 'GraphQL API', 'BigQuery Analytics', 'Push Service'],
  },
  {
    id: 'henockia',
    icon: Brain,
    titleKey: 'eco.henockia.title',
    descKey: 'eco.henockia.desc',
    stat1Key: 'eco.henockia.stat1',
    stat2Key: 'eco.henockia.stat2',
    stackKey: 'eco.henockia.stack',
    gradient: 'from-cyan-500/20 via-violet-500/20 to-emerald-500/20',
    glowClass: 'glow-cyan',
    borderClass: 'border-glow-cyan',
    iconColor: 'text-neon-cyan',
    archDiagram: ['Input Encoder', 'Transformer Blocks', 'Attention Heads', 'Feed-Forward Net', 'Output Decoder', 'RLHF Module'],
  },
];

export default function EcosystemTab({ lang }: EcosystemTabProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div className="relative z-10 min-h-[80vh] sm:min-h-[85vh] px-4 sm:px-6 lg:px-8 py-6 sm:py-12 safe-bottom">
      {/* Header */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-8 sm:mb-12"
      >
        <h2 className="fluid-text-3xl sm:fluid-text-4xl font-bold mb-4">
          <span className="bg-clip-text text-transparent gradient-cyan-emerald">
            {t(lang, 'eco.title')}
          </span>
        </h2>
        <p className="fluid-text-base text-muted-foreground max-w-2xl mx-auto">
          {t(lang, 'eco.subtitle')}
        </p>
      </motion.div>

      {/* Product Grid */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {products.map((product, idx) => {
          const Icon = product.icon;
          return (
            <motion.div
              key={product.id}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: idx * 0.15, duration: 0.5 }}
              onMouseEnter={() => setHoveredId(product.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => setSelectedProduct(product)}
              className={`group relative rounded-2xl glass ${product.borderClass} cursor-pointer overflow-hidden transition-all duration-500 hover:scale-[1.02] ${
                hoveredId === product.id ? product.glowClass : ''
              }`}
            >
              {/* Gradient overlay */}
              <div className={`absolute inset-0 bg-gradient-to-br ${product.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
              
              <div className="relative p-5 sm:p-6">
                {/* Icon & Title */}
                <div className="flex items-start gap-4 mb-4">
                  <div className={`p-3 rounded-xl glass ${product.borderClass}`}>
                    <Icon className={`w-6 h-6 sm:w-7 sm:h-7 ${product.iconColor}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className={`fluid-text-xl font-bold ${product.iconColor}`}>
                      {t(lang, product.titleKey)}
                    </h3>
                  </div>
                </div>

                {/* Description */}
                <p className="fluid-text-sm text-muted-foreground leading-relaxed mb-4">
                  {t(lang, product.descKey)}
                </p>

                {/* Stats */}
                <div className="flex gap-4 mb-4">
                  <div className={`glass rounded-lg px-3 py-1.5 ${product.borderClass}`}>
                    <span className={`fluid-text-xs font-mono ${product.iconColor}`}>
                      {t(lang, product.stat1Key)}
                    </span>
                  </div>
                  <div className={`glass rounded-lg px-3 py-1.5 ${product.borderClass}`}>
                    <span className={`fluid-text-xs font-mono ${product.iconColor}`}>
                      {t(lang, product.stat2Key)}
                    </span>
                  </div>
                </div>

                {/* View details link */}
                <div className={`flex items-center gap-1 fluid-text-xs font-medium ${product.iconColor} group-hover:gap-2 transition-all`}>
                  {t(lang, 'eco.viewDetails')}
                  <ChevronRight className="w-3 h-3" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Slide-over Panel */}
      <AnimatePresence>
        {selectedProduct && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />

            {/* Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 h-full w-full sm:w-[480px] lg:w-[540px] glass-strong z-50 overflow-y-auto custom-scrollbar safe-top"
            >
              <div className="p-6 sm:p-8">
                {/* Close button */}
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="absolute top-4 right-4 p-2 rounded-xl glass hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                {/* Product header */}
                <div className="flex items-center gap-4 mb-6 mt-2">
                  <div className={`p-4 rounded-2xl glass ${selectedProduct.borderClass} ${selectedProduct.glowClass}`}>
                    <selectedProduct.icon className={`w-8 h-8 ${selectedProduct.iconColor}`} />
                  </div>
                  <div>
                    <h3 className={`fluid-text-2xl font-bold ${selectedProduct.iconColor}`}>
                      {t(lang, selectedProduct.titleKey)}
                    </h3>
                    <p className="fluid-text-sm text-muted-foreground mt-1">
                      {t(lang, selectedProduct.descKey)}
                    </p>
                  </div>
                </div>

                {/* Analytics Section */}
                <div className="mb-6">
                  <h4 className="fluid-text-sm font-semibold text-neon-cyan mb-3 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" />
                    {t(lang, 'eco.analytics')}
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className={`glass rounded-xl p-4 ${selectedProduct.borderClass}`}>
                      <div className={`fluid-text-lg font-bold ${selectedProduct.iconColor}`}>
                        {t(lang, selectedProduct.stat1Key)}
                      </div>
                    </div>
                    <div className={`glass rounded-xl p-4 ${selectedProduct.borderClass}`}>
                      <div className={`fluid-text-lg font-bold ${selectedProduct.iconColor}`}>
                        {t(lang, selectedProduct.stat2Key)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Architecture Diagram */}
                <div className="mb-6">
                  <h4 className="fluid-text-sm font-semibold text-neon-cyan mb-3 flex items-center gap-2">
                    <Server className="w-4 h-4" />
                    {t(lang, 'eco.architecture')}
                  </h4>
                  <div className="glass rounded-xl p-4 space-y-2">
                    {selectedProduct.archDiagram.map((node, i) => (
                      <motion.div
                        key={node}
                        initial={{ x: 20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-center gap-2"
                      >
                        <div className={`w-2 h-2 rounded-full ${i % 2 === 0 ? 'bg-neon-cyan' : 'bg-neon-violet'}`} />
                        <div className={`glass rounded-lg px-3 py-1.5 fluid-text-xs font-mono flex-1 ${i % 2 === 0 ? 'border-glow-cyan' : 'border-glow-violet'}`}>
                          {node}
                        </div>
                        {i < selectedProduct.archDiagram.length - 1 && (
                          <div className="absolute left-[21px] mt-6 w-px h-4 bg-border" />
                        )}
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Tech Stack */}
                <div>
                  <h4 className="fluid-text-sm font-semibold text-neon-cyan mb-3 flex items-center gap-2">
                    <Code2 className="w-4 h-4" />
                    {t(lang, 'eco.techStack')}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {t(lang, selectedProduct.stackKey).split(', ').map((tech) => (
                      <span
                        key={tech}
                        className={`glass rounded-lg px-3 py-1.5 fluid-text-xs font-mono ${selectedProduct.borderClass} ${selectedProduct.iconColor}`}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function ChevronRight({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m9 18 6-6-6-6"/>
    </svg>
  );
}
