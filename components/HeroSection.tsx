'use client';

import { HARBOURS } from '../lib/core';
import type { Language } from '../lib/types';

interface HeroSectionProps {
  online: boolean;
  dateLabel: string;
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  harbour: string;
  onHarbourChange: (id: string) => void;
  departure: string;
  onDepartureChange: (val: string) => void;
  ret: string;
  onReturnChange: (val: string) => void;
}

const LANGUAGES: { id: Language; label: string }[] = [
  { id: 'Telugu', label: 'తెలుగు' },
  { id: 'Tenglish', label: 'Tenglish' },
  { id: 'English', label: 'English' },
];

export function HeroSection({
  online,
  dateLabel,
  language,
  onSelectLanguage,
  harbour,
  onHarbourChange,
  departure,
  onDepartureChange,
  ret,
  onReturnChange,
}: HeroSectionProps) {
  return (
    <header className="hero">
      <div className="heroTop">
        <div className="brand">
          <img src="/icon.svg" alt="Jala Sarathi logo" />
          <div>
            <strong>Jala Sarathi</strong>
            <span>Voice companion for fisherfolk</span>
          </div>
        </div>
        <div className="net">
          {online ? '● Online' : '○ Offline — cached shell'} · {dateLabel}
        </div>
      </div>

      <div className="langChips" role="group" aria-label="Answer language">
        {LANGUAGES.map((l) => (
          <button
            key={l.id}
            type="button"
            className={language === l.id ? 'chip active' : 'chip'}
            onClick={() => onSelectLanguage(l.id)}
            aria-pressed={language === l.id}
          >
            {l.label}
          </button>
        ))}
      </div>

      <h1>
        Can I go to sea today?
        <br />
        <em>Ask by voice.</em>
      </h1>
      <p className="heroSub">
        One voice agent, three specialists — marine advisory, fish reference price and scheme
        guidance for Andhra Pradesh fisherfolk.
      </p>

      <div className="controls">
        <label>
          Harbour
          <select value={harbour} onChange={(e) => onHarbourChange(e.target.value)}>
            {HARBOURS.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Departure
          <input
            type="datetime-local"
            value={departure}
            onChange={(e) => onDepartureChange(e.target.value)}
          />
        </label>
        <label>
          Return
          <input
            type="datetime-local"
            value={ret}
            onChange={(e) => onReturnChange(e.target.value)}
          />
        </label>
      </div>

      <svg className="waves" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
        <path
          className="wave wave1"
          d="M0 70 Q150 30 300 70 T600 70 T900 70 T1200 70 V120 H0 Z"
        />
        <path
          className="wave wave2"
          d="M0 90 Q150 55 300 90 T600 90 T900 90 T1200 90 V120 H0 Z"
        />
      </svg>
    </header>
  );
}
