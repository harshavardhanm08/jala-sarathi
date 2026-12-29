'use client';

import type {
  GovernanceResponse,
  Language,
  MarineResponse,
  MarketResponse,
} from '../lib/types';

export type AnswerPayload =
  | ({
      type: 'marine';
      specialist: string;
      voiceText: string;
      displayLanguage: Language;
    } & MarineResponse)
  | ({
      type: 'market';
      specialist: string;
      voiceText: string;
      displayLanguage: Language;
    } & MarketResponse)
  | ({
      type: 'governance';
      specialist: string;
      voiceText: string;
      displayLanguage: Language;
    } & GovernanceResponse);

interface AnswerCardProps {
  answer: AnswerPayload;
  onHearAgain: (text: string, lang: Language) => void;
}

export function AnswerCard({ answer, onHearAgain }: AnswerCardProps) {
  const levelClass = answer.type === 'marine' ? answer.level : '';

  return (
    <section className={`card answer ${levelClass}`} aria-live="polite">
      <div className="answerHead">
        <div className="answerMeta">
          <span className="label">
            {answer.label} · {answer.displayLanguage}
          </span>
          <span className="specialistBadge">{answer.specialist}</span>
        </div>
        <button
          type="button"
          className="hearBtn"
          onClick={() => onHearAgain(answer.voiceText, answer.displayLanguage)}
        >
          🔊 Hear again
        </button>
      </div>

      <p className="voiceText">{answer.voiceText}</p>

      {answer.type === 'marine' && (
        <>
          <h2>
            {answer.level}: {answer.advice}
          </h2>
          <div className="stats">
            <div>
              <b>{answer.departure.wind} km/h</b>
              <span>Departure wind</span>
            </div>
            <div>
              <b>{answer.departure.wave} m</b>
              <span>Waves</span>
            </div>
            <div>
              <b>{answer.return.wind} km/h</b>
              <span>Return wind</span>
            </div>
            <div>
              <b>{answer.return.wave} m</b>
              <span>Return waves</span>
            </div>
          </div>
          <p>
            {answer.harbour.name}, {answer.harbour.district}. Departure{' '}
            {answer.departure.time || 'now'} · Return {answer.return.time || 'same window'}.
          </p>
          {answer.level === 'RED' && (
            <p className="alert">
              Severe-weather alert: do not venture out. Follow official cyclone/coastal warnings
              immediately.
            </p>
          )}
          <p className="source">
            Source: {answer.source} · Retrieved{' '}
            {new Date(answer.retrievedAt).toLocaleString('en-IN')} ·{' '}
            <a href="https://mausam.imd.gov.in" target="_blank" rel="noreferrer">
              IMD
            </a>{' '}
            ·{' '}
            <a href="https://incois.gov.in" target="_blank" rel="noreferrer">
              INCOIS
            </a>
          </p>
        </>
      )}

      {answer.type === 'market' && (
        <>
          <h2>
            {answer.item.name}: Rs {answer.item.price}/kg
          </h2>
          <p>
            {answer.item.centre} · {answer.date}
          </p>
          {answer.comparison && <p>{answer.comparison.text}</p>}
          <ul>
            {answer.prices.map((p) => (
              <li key={p.id}>
                {p.name} — Rs {p.price}/kg
              </li>
            ))}
          </ul>
          <p className="source">
            Source: {answer.source} · Date {answer.date}
          </p>
        </>
      )}

      {answer.type === 'governance' && (
        <>
          <h2>
            {answer.scheme}: {answer.amount}
          </h2>
          <p>
            {answer.ban}. Preliminary outcome: <b>{answer.outcome}</b>.
          </p>
          <h3>Document checklist</h3>
          <ul>
            {answer.checklist.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          {answer.missing.length > 0 && <p>Confirm: {answer.missing.join('; ')}</p>}
          {answer.ticket && (
            <p className="ticket">
              Ticket ID: <b>{answer.ticket.id}</b> · {answer.ticket.status}
            </p>
          )}
          <p className="source">
            Source: {answer.source} · Retrieved{' '}
            {new Date(answer.retrievedAt).toLocaleString('en-IN')}
          </p>
        </>
      )}

      <p className="disclaimer">{answer.disclaimer}</p>
    </section>
  );
}
