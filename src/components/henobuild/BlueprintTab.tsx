'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Language, t } from '@/lib/i18n';
import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  ChevronRight, ChevronLeft, Download, FileText, FileDown,
  Send, MessageCircle, Mail, Check, AlertCircle, Tag
} from 'lucide-react';

interface BlueprintTabProps {
  lang: Language;
}

interface FormData {
  fullName: string;
  company: string;
  email: string;
  phone: string;
  specs: string[];
  projectTitle: string;
  scope: string;
  budget: number;
  timeline: number;
}

const specOptions = [
  { key: 'bp.step2.automation', value: 'automation' },
  { key: 'bp.step2.mobile', value: 'mobile' },
  { key: 'bp.step2.desktop', value: 'desktop' },
  { key: 'bp.step2.web', value: 'web' },
  { key: 'bp.step2.hardware', value: 'hardware' },
];

const budgetLabels: Record<Language, string[]> = {
  en: ['Seed', 'Growth', 'Enterprise', 'Sovereign'],
  fr: ['Amorçage', 'Croissance', 'Entreprise', 'Souverain'],
  ln: ['Mbongo ya ebandeli', 'Kopola', 'Entreprise', 'Souverain'],
  sw: ['Chanzo', 'Kukua', 'Biashara', 'Mamlaka'],
};

function generateSerialNumber(): string {
  const prefix = 'HB';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

function extractKeywords(text: string): string[] {
  const techKeywords = [
    'automation', 'IoT', 'AI', 'ML', 'mobile', 'desktop', 'web', 'hardware',
    'cloud', 'API', 'database', 'microservices', 'React', 'Node', 'Python',
    'autommatisation', 'nuage', 'base de données', 'automatique',
    'Flutter', 'Firebase', 'Kubernetes', 'Docker', 'blockchain',
    'robot', 'sensor', 'capteur', 'energie', 'energy', 'solar', 'solaire',
    'marketplace', 'ecommerce', 'payment', 'paiement',
  ];
  const lower = text.toLowerCase();
  return techKeywords.filter(kw => lower.includes(kw.toLowerCase()));
}

export default function BlueprintTab({ lang }: BlueprintTabProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    company: '',
    email: '',
    phone: '',
    specs: [],
    projectTitle: '',
    scope: '',
    budget: 2,
    timeline: 6,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [serialNumber, setSerialNumber] = useState('HB-0000-0000');

  // Generate serial number after mount to avoid hydration mismatch
  useEffect(() => {
    const prefix = 'HB';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    setSerialNumber(`${prefix}-${timestamp}-${random}`);
  }, []);

  const updateField = useCallback((field: keyof FormData, value: string | number | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: '' }));
  }, []);

  const toggleSpec = useCallback((value: string) => {
    setFormData(prev => ({
      ...prev,
      specs: prev.specs.includes(value)
        ? prev.specs.filter(s => s !== value)
        : [...prev.specs, value],
    }));
  }, []);

  const validateStep = (s: number): boolean => {
    const newErrors: Record<string, string> = {};
    if (s === 1) {
      if (!formData.fullName.trim()) newErrors.fullName = t(lang, 'bp.validation.required');
      if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
        newErrors.email = t(lang, 'bp.validation.email');
      if (formData.phone && !/^(\+243|0)\d{9}$/.test(formData.phone.replace(/\s/g, '')))
        newErrors.phone = t(lang, 'bp.validation.phone');
    }
    if (s === 2) {
      if (formData.specs.length === 0) newErrors.specs = t(lang, 'bp.validation.required');
    }
    if (s === 3) {
      if (!formData.projectTitle.trim()) newErrors.projectTitle = t(lang, 'bp.validation.required');
      if (formData.scope.length < 10) newErrors.scope = t(lang, 'bp.validation.minChars');
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setStep(s => Math.min(s + 1, 4));
    }
  };

  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const keywords = useMemo(() => extractKeywords(formData.scope + ' ' + formData.projectTitle), [formData.scope, formData.projectTitle]);

  const budgetLevel = budgetLabels[lang][Math.min(formData.budget - 1, 3)] || budgetLabels.en[formData.budget - 1];

  // Build blueprint text for export
  const blueprintText = useMemo(() => {
    const specNames = formData.specs.map(s => {
      const opt = specOptions.find(o => o.value === s);
      return opt ? t(lang, opt.key) : s;
    });
    return `
${t(lang, 'bp.preview.title')}
${'='.repeat(50)}

${t(lang, 'bp.preview.serial')}: ${serialNumber}
Date: ${new Date().toISOString()}
Generated by HenoBuild Blueprint Engine

--- ${t(lang, 'bp.preview.client')} ---
${t(lang, 'bp.step1.fullName')}: ${formData.fullName}
${t(lang, 'bp.step1.company')}: ${formData.company}
${t(lang, 'bp.step1.email')}: ${formData.email}
${t(lang, 'bp.step1.phone')}: ${formData.phone}

--- ${t(lang, 'bp.preview.specs')} ---
${specNames.join(', ')}

--- ${t(lang, 'bp.preview.project')} ---
${t(lang, 'bp.step3.projectTitle')}: ${formData.projectTitle}

${t(lang, 'bp.step3.scope')}:
${formData.scope}

--- ${t(lang, 'bp.preview.constraints')} ---
${t(lang, 'bp.step4.budget')}: ${budgetLevel} (Tier ${formData.budget}/4)
${t(lang, 'bp.step4.timeline')}: ${formData.timeline} ${t(lang, 'bp.step4.months')}

${'='.repeat(50)}
HenoBuild — Sovereign Technology. African Excellence.
    `.trim();
  }, [formData, lang, serialNumber, budgetLevel]);

  const exportPDF = async () => {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    
    // Background
    doc.setFillColor(10, 10, 15);
    doc.rect(0, 0, 210, 297, 'F');
    
    // Header line
    doc.setDrawColor(0, 245, 255);
    doc.setLineWidth(0.5);
    doc.line(20, 25, 190, 25);
    
    // Title
    doc.setTextColor(0, 245, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(t(lang, 'bp.preview.title'), 105, 20, { align: 'center' });
    
    // Serial
    doc.setTextColor(139, 92, 246);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`${t(lang, 'bp.preview.serial')}: ${serialNumber}`, 20, 35);
    doc.text(`Date: ${new Date().toISOString()}`, 20, 40);
    
    // Sections
    let y = 50;
    const sections = [
      { title: t(lang, 'bp.preview.client'), lines: [
        `${t(lang, 'bp.step1.fullName')}: ${formData.fullName}`,
        `${t(lang, 'bp.step1.company')}: ${formData.company}`,
        `${t(lang, 'bp.step1.email')}: ${formData.email}`,
        `${t(lang, 'bp.step1.phone')}: ${formData.phone}`,
      ]},
      { title: t(lang, 'bp.preview.specs'), lines: [
        formData.specs.map(s => { const opt = specOptions.find(o => o.value === s); return opt ? t(lang, opt.key) : s; }).join(', '),
      ]},
      { title: t(lang, 'bp.preview.project'), lines: [
        `${t(lang, 'bp.step3.projectTitle')}: ${formData.projectTitle}`,
        '',
        formData.scope,
      ]},
      { title: t(lang, 'bp.preview.constraints'), lines: [
        `${t(lang, 'bp.step4.budget')}: ${budgetLevel} (Tier ${formData.budget}/4)`,
        `${t(lang, 'bp.step4.timeline')}: ${formData.timeline} ${t(lang, 'bp.step4.months')}`,
      ]},
    ];

    sections.forEach(section => {
      // Section header
      doc.setDrawColor(16, 185, 129);
      doc.setLineWidth(0.3);
      doc.line(20, y, 190, y);
      y += 5;
      
      doc.setTextColor(16, 185, 129);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text(section.title, 20, y);
      y += 7;
      
      doc.setTextColor(200, 200, 220);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      section.lines.forEach(line => {
        if (y > 275) {
          doc.addPage();
          doc.setFillColor(10, 10, 15);
          doc.rect(0, 0, 210, 297, 'F');
          y = 20;
        }
        const lines = doc.splitTextToSize(line, 165);
        doc.text(lines, 25, y);
        y += lines.length * 5;
      });
      y += 5;
    });
    
    // Footer
    doc.setDrawColor(0, 245, 255);
    doc.line(20, 280, 190, 280);
    doc.setTextColor(0, 245, 255);
    doc.setFontSize(8);
    doc.text('HenoBuild — Sovereign Technology. African Excellence.', 105, 287, { align: 'center' });
    
    doc.save(`HenoBuild-Blueprint-${serialNumber}.pdf`);
  };

  const exportWord = async () => {
    const { Document, Packer, Paragraph, TextRun, HeadingLevel, BorderStyle, AlignmentType } = await import('docx');
    
    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: t(lang, 'bp.preview.title'),
                bold: true,
                size: 28,
                color: '00F5FF',
              }),
            ],
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: `${t(lang, 'bp.preview.serial')}: ${serialNumber}`, size: 18, color: '8B5CF6' }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: `Date: ${new Date().toISOString()}`, size: 18, color: '8B5CF6' }),
            ],
          }),
          new Paragraph({ children: [new TextRun({ text: '' })] }),
          
          // Client Info
          new Paragraph({
            children: [new TextRun({ text: t(lang, 'bp.preview.client'), bold: true, size: 22, color: '10B981' })],
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({ children: [new TextRun({ text: `${t(lang, 'bp.step1.fullName')}: ${formData.fullName}`, size: 20 })] }),
          new Paragraph({ children: [new TextRun({ text: `${t(lang, 'bp.step1.company')}: ${formData.company}`, size: 20 })] }),
          new Paragraph({ children: [new TextRun({ text: `${t(lang, 'bp.step1.email')}: ${formData.email}`, size: 20 })] }),
          new Paragraph({ children: [new TextRun({ text: `${t(lang, 'bp.step1.phone')}: ${formData.phone}`, size: 20 })] }),
          new Paragraph({ children: [new TextRun({ text: '' })] }),
          
          // Specs
          new Paragraph({
            children: [new TextRun({ text: t(lang, 'bp.preview.specs'), bold: true, size: 22, color: '10B981' })],
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({
            children: [new TextRun({
              text: formData.specs.map(s => { const opt = specOptions.find(o => o.value === s); return opt ? t(lang, opt.key) : s; }).join(', '),
              size: 20
            })]
          }),
          new Paragraph({ children: [new TextRun({ text: '' })] }),
          
          // Project
          new Paragraph({
            children: [new TextRun({ text: t(lang, 'bp.preview.project'), bold: true, size: 22, color: '10B981' })],
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({ children: [new TextRun({ text: `${t(lang, 'bp.step3.projectTitle')}: ${formData.projectTitle}`, size: 20 })] }),
          new Paragraph({ children: [new TextRun({ text: '' })] }),
          new Paragraph({ children: [new TextRun({ text: formData.scope, size: 20 })] }),
          new Paragraph({ children: [new TextRun({ text: '' })] }),
          
          // Constraints
          new Paragraph({
            children: [new TextRun({ text: t(lang, 'bp.preview.constraints'), bold: true, size: 22, color: '10B981' })],
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({ children: [new TextRun({ text: `${t(lang, 'bp.step4.budget')}: ${budgetLevel} (Tier ${formData.budget}/4)`, size: 20 })] }),
          new Paragraph({ children: [new TextRun({ text: `${t(lang, 'bp.step4.timeline')}: ${formData.timeline} ${t(lang, 'bp.step4.months')}`, size: 20 })] }),
          new Paragraph({ children: [new TextRun({ text: '' })] }),
          
          // Footer
          new Paragraph({
            children: [new TextRun({ text: 'HenoBuild — Sovereign Technology. African Excellence.', size: 16, color: '00F5FF', italics: true })],
            alignment: AlignmentType.CENTER,
          }),
        ],
      }],
    });
    
    const blob = await Packer.toBlob(doc);
    const { saveAs } = await import('file-saver');
    saveAs(blob, `HenoBuild-Blueprint-${serialNumber}.docx`);
  };

  const openWhatsApp = () => {
    const specNames = formData.specs.map(s => {
      const opt = specOptions.find(o => o.value === s);
      return opt ? t(lang, opt.key) : s;
    });
    const message = `🔧 *HenoBuild Blueprint Submission*\n\n` +
      `📋 *Serial:* ${serialNumber}\n\n` +
      `👤 *Client:* ${formData.fullName}\n🏢 *Company:* ${formData.company}\n📧 *Email:* ${formData.email}\n📱 *Phone:* ${formData.phone}\n\n` +
      `⚙️ *Specs:* ${specNames.join(', ')}\n\n` +
      `📌 *Project:* ${formData.projectTitle}\n\n` +
      `📝 *Scope:* ${formData.scope}\n\n` +
      `💰 *Budget:* ${budgetLevel} (Tier ${formData.budget}/4)\n⏱️ *Timeline:* ${formData.timeline} ${t(lang, 'bp.step4.months')}`;
    
    window.open(`https://wa.me/243990601417?text=${encodeURIComponent(message)}`, '_blank');
    setShowSubmitModal(false);
  };

  const openEmail = () => {
    const subject = `[HenoBuild Blueprint] - New Project Submission - ${formData.projectTitle}`;
    const body = blueprintText;
    window.open(`mailto:henockaduma2@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank');
    setShowSubmitModal(false);
  };

  const stepProgress = (step / 4) * 100;

  return (
    <div className="relative z-10 min-h-[80vh] sm:min-h-[85vh] px-4 sm:px-6 lg:px-8 py-6 sm:py-12 safe-bottom">
      {/* Header */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-8"
      >
        <h2 className="fluid-text-3xl sm:fluid-text-4xl font-bold mb-2">
          <span className="bg-clip-text text-transparent gradient-tricolor">
            {t(lang, 'bp.title')}
          </span>
        </h2>
        <p className="fluid-text-base text-muted-foreground max-w-xl mx-auto">
          {t(lang, 'bp.subtitle')}
        </p>
      </motion.div>

      {/* Progress bar */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
          <motion.div
            className="h-full gradient-cyan-violet rounded-full"
            initial={{ width: '0%' }}
            animate={{ width: `${stepProgress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
        <div className="flex justify-between mt-2">
          {[1, 2, 3, 4].map(s => (
            <button
              key={s}
              onClick={() => s < step && setStep(s)}
              className={`fluid-text-xs font-mono transition-colors ${s <= step ? 'text-neon-cyan' : 'text-muted-foreground'}`}
            >
              Step {s}
            </button>
          ))}
        </div>
      </div>

      {/* Main content: form + preview */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Form */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="glass rounded-2xl p-5 sm:p-6 border-glow-cyan"
        >
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="s1" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="space-y-4">
                <h3 className="fluid-text-lg font-semibold text-neon-cyan">{t(lang, 'bp.step1')}</h3>
                
                <div className="space-y-1">
                  <label className="fluid-text-xs font-mono text-muted-foreground">{t(lang, 'bp.step1.fullName')} *</label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={e => updateField('fullName', e.target.value)}
                    className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-2.5 fluid-text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan/30 transition-all"
                    placeholder="Henock Aduma Omokoko"
                  />
                  {errors.fullName && <p className="fluid-text-xs text-destructive flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" />{errors.fullName}</p>}
                </div>

                <div className="space-y-1">
                  <label className="fluid-text-xs font-mono text-muted-foreground">{t(lang, 'bp.step1.company')}</label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={e => updateField('company', e.target.value)}
                    className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-2.5 fluid-text-sm text-foreground placeholder:text-muted-foreground/50 transition-all"
                    placeholder="HenoBuild Corp"
                  />
                </div>

                <div className="space-y-1">
                  <label className="fluid-text-xs font-mono text-muted-foreground">{t(lang, 'bp.step1.email')} *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={e => updateField('email', e.target.value)}
                    className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-2.5 fluid-text-sm text-foreground placeholder:text-muted-foreground/50 transition-all"
                    placeholder="contact@henobuild.com"
                  />
                  {errors.email && <p className="fluid-text-xs text-destructive flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" />{errors.email}</p>}
                </div>

                <div className="space-y-1">
                  <label className="fluid-text-xs font-mono text-muted-foreground">{t(lang, 'bp.step1.phone')}</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={e => updateField('phone', e.target.value)}
                    className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-2.5 fluid-text-sm text-foreground placeholder:text-muted-foreground/50 transition-all"
                    placeholder={t(lang, 'bp.step1.phonePlaceholder')}
                  />
                  {errors.phone && <p className="fluid-text-xs text-destructive flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" />{errors.phone}</p>}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="s2" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="space-y-4">
                <h3 className="fluid-text-lg font-semibold text-neon-cyan">{t(lang, 'bp.step2')}</h3>
                {errors.specs && <p className="fluid-text-xs text-destructive flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.specs}</p>}
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {specOptions.map(opt => {
                    const isSelected = formData.specs.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        onClick={() => toggleSpec(opt.value)}
                        className={`p-4 rounded-xl text-left transition-all duration-300 ${
                          isSelected
                            ? 'glass border-glow-cyan glow-cyan'
                            : 'glass border border-border hover:border-neon-cyan/30'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                            isSelected ? 'border-neon-cyan bg-neon-cyan/20' : 'border-border'
                          }`}>
                            {isSelected && <Check className="w-3 h-3 text-neon-cyan" />}
                          </div>
                          <span className={`fluid-text-sm font-medium ${isSelected ? 'text-neon-cyan' : 'text-foreground'}`}>
                            {t(lang, opt.key)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="s3" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="space-y-4">
                <h3 className="fluid-text-lg font-semibold text-neon-cyan">{t(lang, 'bp.step3')}</h3>
                
                <div className="space-y-1">
                  <label className="fluid-text-xs font-mono text-muted-foreground">{t(lang, 'bp.step3.projectTitle')} *</label>
                  <input
                    type="text"
                    value={formData.projectTitle}
                    onChange={e => updateField('projectTitle', e.target.value)}
                    className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-2.5 fluid-text-sm text-foreground placeholder:text-muted-foreground/50 transition-all"
                    placeholder="Smart Automation Grid for Kinshasa"
                  />
                  {errors.projectTitle && <p className="fluid-text-xs text-destructive flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" />{errors.projectTitle}</p>}
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="fluid-text-xs font-mono text-muted-foreground">{t(lang, 'bp.step3.scope')} *</label>
                    <span className="fluid-text-xs text-muted-foreground">{formData.scope.length} {t(lang, 'bp.step3.words')}</span>
                  </div>
                  <textarea
                    value={formData.scope}
                    onChange={e => updateField('scope', e.target.value)}
                    rows={6}
                    className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-2.5 fluid-text-sm text-foreground placeholder:text-muted-foreground/50 transition-all resize-none"
                    placeholder={t(lang, 'bp.step3.scopePlaceholder')}
                  />
                  {errors.scope && <p className="fluid-text-xs text-destructive flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" />{errors.scope}</p>}
                </div>

                {/* Keywords */}
                {keywords.length > 0 && (
                  <div>
                    <p className="fluid-text-xs font-mono text-muted-foreground flex items-center gap-1 mb-2">
                      <Tag className="w-3 h-3" /> {t(lang, 'bp.keyword.tags')}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {keywords.map(kw => (
                        <span key={kw} className="glass rounded-lg px-2 py-1 fluid-text-xs text-neon-violet border-glow-violet">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="s4" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="space-y-6">
                <h3 className="fluid-text-lg font-semibold text-neon-cyan">{t(lang, 'bp.step4')}</h3>
                
                {/* Budget slider */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <label className="fluid-text-xs font-mono text-muted-foreground">{t(lang, 'bp.step4.budget')}</label>
                    <span className="fluid-text-xs text-neon-cyan font-semibold">{budgetLevel}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={4}
                    value={formData.budget}
                    onChange={e => updateField('budget', parseInt(e.target.value))}
                    className="w-full accent-neon-cyan h-2 rounded-full bg-secondary appearance-none cursor-pointer"
                    style={{ accentColor: '#00f5ff' }}
                  />
                  <div className="flex justify-between">
                    {budgetLabels[lang].map((label, i) => (
                      <span key={i} className={`fluid-text-xs ${formData.budget === i + 1 ? 'text-neon-cyan' : 'text-muted-foreground'}`}>
                        {label}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Timeline slider */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <label className="fluid-text-xs font-mono text-muted-foreground">{t(lang, 'bp.step4.timeline')}</label>
                    <span className="fluid-text-xs text-neon-emerald font-semibold">{formData.timeline} {t(lang, 'bp.step4.months')}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={24}
                    value={formData.timeline}
                    onChange={e => updateField('timeline', parseInt(e.target.value))}
                    className="w-full accent-neon-emerald h-2 rounded-full bg-secondary appearance-none cursor-pointer"
                    style={{ accentColor: '#10b981' }}
                  />
                  <div className="flex justify-between">
                    <span className="fluid-text-xs text-muted-foreground">1 {t(lang, 'bp.step4.months')}</span>
                    <span className="fluid-text-xs text-muted-foreground">24 {t(lang, 'bp.step4.months')}</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation buttons */}
          <div className="flex justify-between mt-6 pt-4 border-t border-border">
            {step > 1 ? (
              <button
                onClick={prevStep}
                className="flex items-center gap-1 px-4 py-2 rounded-xl glass hover:bg-white/5 transition-colors fluid-text-sm"
              >
                <ChevronLeft className="w-4 h-4" />
                {t(lang, 'bp.prev')}
              </button>
            ) : <div />}
            
            {step < 4 ? (
              <button
                onClick={nextStep}
                className="flex items-center gap-1 px-6 py-2 rounded-xl gradient-cyan-violet text-background font-semibold fluid-text-sm hover:opacity-90 transition-opacity"
              >
                {t(lang, 'bp.next')}
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setShowSubmitModal(true)}
                className="flex items-center gap-1 px-6 py-2 rounded-xl gradient-cyan-violet text-background font-semibold fluid-text-sm hover:opacity-90 transition-opacity"
              >
                {t(lang, 'bp.submit')}
                <Send className="w-4 h-4" />
              </button>
            )}
          </div>
        </motion.div>

        {/* Right: Live Blueprint Preview */}
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-5 sm:p-6 border-glow-violet"
        >
          <h3 className="fluid-text-sm font-mono text-neon-violet mb-4 glow-violet-text tracking-wider">
            {t(lang, 'bp.preview.title')}
          </h3>

          <div className="space-y-4 font-mono fluid-text-xs">
            {/* Serial */}
            <div className="glass rounded-lg p-3 border-glow-cyan">
              <span className="text-muted-foreground">{t(lang, 'bp.preview.serial')}:</span>{' '}
              <span className="text-neon-cyan">{serialNumber}</span>
            </div>

            {/* Client info */}
            <div className="glass rounded-lg p-3">
              <div className="text-neon-emerald mb-2 font-semibold">{t(lang, 'bp.preview.client')}</div>
              <div className="space-y-1 text-muted-foreground">
                <div>{formData.fullName || '—'}</div>
                <div>{formData.company || '—'}</div>
                <div>{formData.email || '—'}</div>
                <div>{formData.phone || '—'}</div>
              </div>
            </div>

            {/* Specs */}
            <div className="glass rounded-lg p-3">
              <div className="text-neon-emerald mb-2 font-semibold">{t(lang, 'bp.preview.specs')}</div>
              <div className="flex flex-wrap gap-1.5">
                {formData.specs.length > 0 ? formData.specs.map(s => {
                  const opt = specOptions.find(o => o.value === s);
                  return (
                    <span key={s} className="px-2 py-0.5 rounded bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20">
                      {opt ? t(lang, opt.key) : s}
                    </span>
                  );
                }) : <span className="text-muted-foreground">—</span>}
              </div>
            </div>

            {/* Project */}
            <div className="glass rounded-lg p-3">
              <div className="text-neon-emerald mb-2 font-semibold">{t(lang, 'bp.preview.project')}</div>
              <div className="text-neon-cyan mb-1">{formData.projectTitle || '—'}</div>
              <div className="text-muted-foreground whitespace-pre-wrap max-h-32 overflow-y-auto">{formData.scope || '—'}</div>
            </div>

            {/* Constraints */}
            <div className="glass rounded-lg p-3">
              <div className="text-neon-emerald mb-2 font-semibold">{t(lang, 'bp.preview.constraints')}</div>
              <div className="flex gap-4">
                <div>
                  <span className="text-muted-foreground">{t(lang, 'bp.step4.budget')}:</span>{' '}
                  <span className="text-neon-cyan">{budgetLevel}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t(lang, 'bp.step4.timeline')}:</span>{' '}
                  <span className="text-neon-emerald">{formData.timeline} {t(lang, 'bp.step4.months')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Export Buttons */}
          <div className="mt-6 space-y-3">
            <button
              onClick={exportPDF}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl glass border-glow-cyan hover:bg-neon-cyan/10 transition-all fluid-text-sm font-semibold text-neon-cyan"
            >
              <FileDown className="w-4 h-4" />
              {t(lang, 'bp.export.pdf')}
            </button>
            <button
              onClick={exportWord}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl glass border-glow-violet hover:bg-neon-violet/10 transition-all fluid-text-sm font-semibold text-neon-violet"
            >
              <FileText className="w-4 h-4" />
              {t(lang, 'bp.export.word')}
            </button>
          </div>
        </motion.div>
      </div>

      {/* Submit Modal */}
      <AnimatePresence>
        {showSubmitModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSubmitModal(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-4"
            >
              <div className="glass-strong rounded-2xl p-6 sm:p-8 max-w-md w-full border-glow-cyan">
                <h3 className="fluid-text-xl font-bold text-neon-cyan mb-2">
                  {t(lang, 'bp.submit.title')}
                </h3>
                <p className="fluid-text-sm text-muted-foreground mb-6">
                  {t(lang, 'bp.subtitle')}
                </p>

                <div className="space-y-3">
                  {/* WhatsApp */}
                  <button
                    onClick={openWhatsApp}
                    className="w-full flex items-center gap-4 p-4 rounded-xl glass border-glow-emerald hover:bg-emerald-500/10 transition-all group"
                  >
                    <div className="p-3 rounded-xl bg-emerald-500/20">
                      <MessageCircle className="w-6 h-6 text-neon-emerald" />
                    </div>
                    <div className="text-left flex-1">
                      <div className="fluid-text-base font-semibold text-neon-emerald">
                        {t(lang, 'bp.submit.whatsapp')}
                      </div>
                      <div className="fluid-text-xs text-muted-foreground">
                        {t(lang, 'bp.submit.whatsappDesc')}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-neon-emerald group-hover:translate-x-1 transition-transform" />
                  </button>

                  {/* Email */}
                  <button
                    onClick={openEmail}
                    className="w-full flex items-center gap-4 p-4 rounded-xl glass border-glow-violet hover:bg-violet-500/10 transition-all group"
                  >
                    <div className="p-3 rounded-xl bg-violet-500/20">
                      <Mail className="w-6 h-6 text-neon-violet" />
                    </div>
                    <div className="text-left flex-1">
                      <div className="fluid-text-base font-semibold text-neon-violet">
                        {t(lang, 'bp.submit.email')}
                      </div>
                      <div className="fluid-text-xs text-muted-foreground">
                        {t(lang, 'bp.submit.emailDesc')}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-neon-violet group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>

                <button
                  onClick={() => setShowSubmitModal(false)}
                  className="mt-4 w-full py-2 rounded-xl glass hover:bg-white/5 transition-colors fluid-text-sm text-muted-foreground"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
