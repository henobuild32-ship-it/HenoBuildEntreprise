'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { Bot, Send, X, Sparkles, Loader2 } from 'lucide-react';
import { Language, t } from '@/lib/i18n';

interface AiAssistantProps {
  lang: Language;
}

export default function AiAssistant({ lang }: AiAssistantProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const langRef = useRef(lang);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/chat',
        prepareSendMessagesRequest: ({ messages }) => ({
          body: { messages, lang: langRef.current },
        }),
      }),
    [],
  );

  const { messages, sendMessage, status, error } = useChat({ transport });

  const isBusy = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = input.trim();
    if (!value || isBusy) return;
    sendMessage({ text: value });
    setInput('');
  };

  return (
    <>
      {/* Floating toggle button */}
      <motion.button
        onClick={() => setOpen(o => !o)}
        aria-label={t(lang, 'assistant.open')}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-5 right-5 z-40 flex items-center justify-center w-14 h-14 rounded-full gradient-cyan-violet text-background shadow-[0_0_30px_rgba(0,245,255,0.35)]"
      >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="w-6 h-6" />
            </motion.span>
          ) : (
            <motion.span key="bot" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <Bot className="w-6 h-6" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: 'spring', duration: 0.4, bounce: 0.2 }}
            className="fixed bottom-24 right-3 sm:right-5 z-40 w-[calc(100vw-1.5rem)] sm:w-96 h-[70vh] sm:h-[540px] max-h-[600px] flex flex-col glass-strong rounded-2xl overflow-hidden border-glow-cyan shadow-[0_0_50px_rgba(0,245,255,0.18)]"
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 shrink-0">
              <div className="p-2 rounded-xl glass border-glow-cyan glow-cyan">
                <Sparkles className="w-4 h-4 text-neon-cyan" />
              </div>
              <div className="min-w-0">
                <p className="fluid-text-sm font-semibold text-foreground truncate">{t(lang, 'assistant.title')}</p>
                <p className="fluid-text-xs text-muted-foreground truncate">{t(lang, 'assistant.subtitle')}</p>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
              {/* Greeting bubble */}
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm glass px-3.5 py-2.5 fluid-text-sm text-foreground/90">
                  {t(lang, 'assistant.greeting')}
                </div>
              </div>

              {messages.map(message => {
                const text = message.parts
                  .filter(p => p.type === 'text')
                  .map(p => (p as { text: string }).text)
                  .join('');
                if (!text) return null;
                const isUser = message.role === 'user';
                return (
                  <div key={message.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[85%] px-3.5 py-2.5 fluid-text-sm whitespace-pre-wrap ${
                        isUser
                          ? 'rounded-2xl rounded-tr-sm gradient-cyan-violet text-background'
                          : 'rounded-2xl rounded-tl-sm glass text-foreground/90'
                      }`}
                    >
                      {text}
                    </div>
                  </div>
                );
              })}

              {status === 'submitted' && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-tl-sm glass px-3.5 py-2.5">
                    <Loader2 className="w-4 h-4 text-neon-cyan animate-spin" />
                  </div>
                </div>
              )}

              {error && (
                <div className="flex justify-start">
                  <div className="max-w-[85%] rounded-2xl rounded-tl-sm glass border border-red-500/40 px-3.5 py-2.5 fluid-text-sm text-red-400">
                    {t(lang, 'assistant.error')}
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="flex items-center gap-2 p-3 border-t border-border/50 shrink-0">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                    handleSubmit(e);
                  }
                }}
                placeholder={t(lang, 'assistant.placeholder')}
                className="flex-1 bg-secondary/50 border border-border rounded-xl px-4 py-2.5 fluid-text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-neon-cyan/50 transition-all"
              />
              <button
                type="submit"
                disabled={isBusy || !input.trim()}
                aria-label={t(lang, 'assistant.title')}
                className="flex items-center justify-center w-10 h-10 rounded-xl gradient-cyan-violet text-background disabled:opacity-40 transition-opacity"
              >
                {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
