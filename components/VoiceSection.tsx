'use client';

import type { Language } from '../lib/types';

interface VoiceSectionProps {
  listening: boolean;
  busy: boolean;
  status: string;
  language: Language;
  samples: string[];
  placeholder: string;
  query: string;
  onQueryChange: (val: string) => void;
  onMicClick: () => void;
  onAsk: (text: string) => void;
}

export function VoiceSection({
  listening,
  busy,
  status,
  samples,
  placeholder,
  query,
  onQueryChange,
  onMicClick,
  onAsk,
}: VoiceSectionProps) {
  return (
    <section className="voice card">
      <button
        type="button"
        className={listening ? 'mic listening' : 'mic'}
        onClick={onMicClick}
        aria-label={listening ? 'Stop listening' : 'Speak to Jala Sarathi'}
        aria-pressed={listening}
      >
        🎙
      </button>
      <p className="status" role="status" aria-live="polite" aria-busy={busy}>
        {status}
      </p>
      <p className="consent">
        Voice is transcribed to answer your question; raw voice is not stored. Demo mode works
        without keys.
      </p>
      <div className="samples">
        {samples.map((s) => (
          <button key={s} type="button" disabled={busy} onClick={() => onAsk(s)}>
            {s}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onAsk(query);
        }}
        className="ask"
      >
        <input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={placeholder}
          aria-label="Type your question"
        />
        <button type="submit" disabled={busy}>
          {busy ? 'Checking…' : 'Ask'}
        </button>
      </form>
    </section>
  );
}
