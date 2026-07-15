'use client';

import { motion } from 'framer-motion';
import { Language, t } from '@/lib/i18n';
import { Phone, Mail, Send, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { submitContact } from '@/app/actions/contact';

interface ContactTabProps {
  lang: Language;
}

export default function ContactTab({ lang }: ContactTabProps) {
  const [formState, setFormState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormState('sending');

    const result = await submitContact({ ...form, lang });

    if (result.ok) {
      setFormState('sent');
      setTimeout(() => {
        setFormState('idle');
        setForm({ name: '', email: '', subject: '', message: '' });
      }, 3000);
    } else {
      setFormState('error');
      setTimeout(() => setFormState('idle'), 3500);
    }
  };

  const updateField = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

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
            {t(lang, 'contact.title')}
          </span>
        </h2>
        <p className="fluid-text-base text-muted-foreground max-w-xl mx-auto">
          {t(lang, 'contact.subtitle')}
        </p>
      </motion.div>

      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {/* Left: Direct credentials */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          {/* Phone */}
          <a
            href="tel:+243990601417"
            className="group block glass rounded-2xl p-6 border-glow-cyan hover:bg-neon-cyan/5 transition-all duration-300"
          >
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-xl glass border-glow-cyan glow-cyan group-hover:scale-110 transition-transform">
                <Phone className="w-6 h-6 text-neon-cyan" />
              </div>
              <div>
                <div className="fluid-text-xs font-mono text-muted-foreground mb-1">
                  {t(lang, 'contact.phone')}
                </div>
                <div className="fluid-text-xl font-semibold text-neon-cyan glow-cyan-text">
                  099 060 1417
                </div>
                <div className="fluid-text-xs text-muted-foreground font-mono">+243 990 601 417</div>
              </div>
            </div>
          </a>

          {/* Email */}
          <a
            href="mailto:henockaduma2@gmail.com?subject=[HenoBuild Contact]"
            className="group block glass rounded-2xl p-6 border-glow-violet hover:bg-neon-violet/5 transition-all duration-300"
          >
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-xl glass border-glow-violet glow-violet group-hover:scale-110 transition-transform">
                <Mail className="w-6 h-6 text-neon-violet" />
              </div>
              <div>
                <div className="fluid-text-xs font-mono text-muted-foreground mb-1">
                  {t(lang, 'contact.email')}
                </div>
                <div className="fluid-text-base font-semibold text-neon-violet glow-violet-text break-all">
                  henockaduma2@gmail.com
                </div>
              </div>
            </div>
          </a>

          {/* Decorative terminal block */}
          <div className="glass rounded-2xl p-5 border-glow-emerald">
            <div className="fluid-text-xs font-mono text-neon-emerald mb-2">{'>'} HenoBuild Secure Channel</div>
            <div className="fluid-text-xs font-mono text-muted-foreground space-y-1">
              <div>{'>'} Status: <span className="text-neon-emerald">ONLINE</span></div>
              <div>{'>'} Encryption: <span className="text-neon-cyan">AES-256</span></div>
              <div>{'>'} Response Time: <span className="text-neon-violet">&lt; 24h</span></div>
            </div>
          </div>
        </motion.div>

        {/* Right: Contact form */}
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-2xl p-5 sm:p-6 border-glow-cyan"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="fluid-text-xs font-mono text-muted-foreground">{t(lang, 'contact.form.name')}</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={e => updateField('name', e.target.value)}
                className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-2.5 fluid-text-sm text-foreground placeholder:text-muted-foreground/50 transition-all"
                placeholder="Henock Aduma"
              />
            </div>

            <div className="space-y-1">
              <label className="fluid-text-xs font-mono text-muted-foreground">{t(lang, 'contact.form.email')}</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={e => updateField('email', e.target.value)}
                className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-2.5 fluid-text-sm text-foreground placeholder:text-muted-foreground/50 transition-all"
                placeholder="contact@example.com"
              />
            </div>

            <div className="space-y-1">
              <label className="fluid-text-xs font-mono text-muted-foreground">{t(lang, 'contact.form.subject')}</label>
              <input
                type="text"
                required
                value={form.subject}
                onChange={e => updateField('subject', e.target.value)}
                className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-2.5 fluid-text-sm text-foreground placeholder:text-muted-foreground/50 transition-all"
                placeholder="Project Inquiry"
              />
            </div>

            <div className="space-y-1">
              <label className="fluid-text-xs font-mono text-muted-foreground">{t(lang, 'contact.form.message')}</label>
              <textarea
                required
                rows={4}
                value={form.message}
                onChange={e => updateField('message', e.target.value)}
                className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-2.5 fluid-text-sm text-foreground placeholder:text-muted-foreground/50 transition-all resize-none"
                placeholder="Your message..."
              />
            </div>

            <button
              type="submit"
              disabled={formState === 'sending' || formState === 'sent'}
              className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold fluid-text-base transition-all duration-300 ${
                formState === 'idle'
                  ? 'gradient-cyan-violet text-background hover:opacity-90'
                  : formState === 'sending'
                  ? 'glass border-glow-cyan text-neon-cyan'
                  : formState === 'error'
                  ? 'glass border border-red-500/50 text-red-400'
                  : 'gradient-cyan-emerald text-background'
              }`}
            >
              {formState === 'idle' && (
                <>
                  {t(lang, 'contact.form.send')}
                  <Send className="w-4 h-4" />
                </>
              )}
              {formState === 'sending' && (
                <>
                  {t(lang, 'contact.form.sending')}
                  <Loader2 className="w-4 h-4 animate-spin" />
                </>
              )}
              {formState === 'sent' && (
                <>
                  {t(lang, 'contact.form.sent')}
                  <CheckCircle className="w-4 h-4" />
                </>
              )}
              {formState === 'error' && (
                <>
                  {t(lang, 'contact.form.error')}
                  <AlertCircle className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
