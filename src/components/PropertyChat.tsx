import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { usePublishedProperties } from '../store/useStore';
import { formatPrice } from '../lib/utils';
import { CHAT_PROMPTS, answerPropertyQuestion } from '../lib/propertyChat';
import type { Property } from '../data/types';

interface Msg {
  id: number;
  role: 'bot' | 'user';
  text: string;
  properties: Property[];
}

const welcome = (): Msg => ({
  id: 1,
  role: 'bot',
  text: 'Ask me about a property. I can share type, location, price, status and a short description for the listings on this site — in Hyderabad and Nirmal.',
  properties: [],
});

export const PropertyChat = ({ onClose }: { onClose: () => void }) => {
  const properties = usePublishedProperties();
  const [messages, setMessages] = useState<Msg[]>([welcome()]);
  const [draft, setDraft] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(2);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const ask = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = answerPropertyQuestion(trimmed, properties);
    const userId = nextId.current++;
    const botId = nextId.current++;
    setMessages((prev) => [
      ...prev,
      { id: userId, role: 'user', text: trimmed, properties: [] },
      { id: botId, role: 'bot', text: reply.text, properties: reply.properties },
    ]);
    setDraft('');
  };

  return (
    <section
      className="flex h-[min(28rem,calc(100svh-8rem))] w-full flex-col border border-gold/40 bg-ivory shadow-2xl"
      role="dialog"
      aria-label="Chat now about properties"
    >
      <header className="flex items-start justify-between gap-3 bg-ink px-4 py-3.5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">Chat now</p>
          <p className="font-serif text-xl leading-none text-ivory">Property details</p>
        </div>
        <button type="button" onClick={onClose} className="text-ivory/70 hover:text-gold-bright" aria-label="Close chat">
          <X size={18} strokeWidth={1.25} />
        </button>
      </header>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.map((m) => (
          <div key={m.id} className={m.role === 'user' ? 'flex justify-end' : ''}>
            <div className={m.role === 'user' ? 'max-w-[85%] bg-ink px-3.5 py-2.5 text-[14px] leading-relaxed text-ivory' : 'max-w-full text-[14px] leading-relaxed text-charcoal'}>
              <p className="whitespace-pre-wrap">{m.text}</p>
              {m.properties.map((p) => (
                <Link
                  key={p.id}
                  to={`/projects/${p.slug}`}
                  onClick={onClose}
                  className="mt-2 block border border-stone-dark bg-white px-3 py-2.5 transition-colors hover:border-gold"
                >
                  <p className="font-serif text-lg leading-tight text-ink">{p.name}</p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-dim">{p.type}</p>
                  <p className="mt-1 text-[13px] text-charcoal-soft">{p.area}, {p.city}</p>
                  <p className="mt-1 text-[13px] text-ink">From {formatPrice(p.priceFrom)} · {p.status}</p>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-stone-dark px-3 py-3">
        <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
          {CHAT_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => ask(prompt)}
              className="shrink-0 border border-stone-dark px-2.5 py-1 text-[11px] text-charcoal-soft hover:border-gold hover:text-ink"
            >
              {prompt}
            </button>
          ))}
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            ask(draft);
          }}
        >
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask about a property…"
            className="input-field py-2.5 text-[14px]"
            aria-label="Ask about a property"
          />
          <button type="submit" className="bg-gold px-4 text-[11px] font-bold uppercase tracking-[0.14em] text-ink hover:bg-gold-bright">
            Send
          </button>
        </form>
      </div>
    </section>
  );
};
