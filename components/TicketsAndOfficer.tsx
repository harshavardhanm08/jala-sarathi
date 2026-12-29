'use client';

import type { Ticket } from '../lib/types';

export interface OfficerState {
  user: string;
  password: string;
  tickets: Ticket[];
  msg: string;
}

interface TicketsAndOfficerProps {
  ticketId: string;
  onTicketIdChange: (val: string) => void;
  ticketResult: { ticket?: Ticket; error?: string } | null;
  onTrackTicket: () => void;
  officer: OfficerState;
  onOfficerChange: (next: OfficerState) => void;
  onOfficerLogin: () => void;
  onOfficerVerify: (id: string) => void;
}

export function TicketsAndOfficer({
  ticketId,
  onTicketIdChange,
  ticketResult,
  onTrackTicket,
  officer,
  onOfficerChange,
  onOfficerLogin,
  onOfficerVerify,
}: TicketsAndOfficerProps) {
  return (
    <section className="grid two">
      <article className="card">
        <h2>Track ticket</h2>
        <div className="ask">
          <input
            value={ticketId}
            onChange={(e) => onTicketIdChange(e.target.value)}
            placeholder="JS-XXXXXX"
            aria-label="Ticket ID"
          />
          <button type="button" onClick={onTrackTicket}>
            Track
          </button>
        </div>
        {ticketResult && (
          <p className="ticketResult" role="status">
            {ticketResult.ticket
              ? `${ticketResult.ticket.id}: ${ticketResult.ticket.status}`
              : ticketResult.error}
          </p>
        )}
      </article>

      <article className="card officerCard">
        <h2>Officer dashboard (demo)</h2>
        <label>
          User
          <input
            value={officer.user}
            onChange={(e) => onOfficerChange({ ...officer, user: e.target.value })}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={officer.password}
            onChange={(e) => onOfficerChange({ ...officer, password: e.target.value })}
            placeholder="Set in hosting env"
          />
        </label>
        <button type="button" onClick={onOfficerLogin}>
          View tickets
        </button>
        {officer.msg && (
          <p className="officerMsg" role="status">
            {officer.msg}
          </p>
        )}
        {officer.tickets.map((t) => (
          <div key={t.id} className="officerRow">
            <span>
              {t.id} · {t.status}
            </span>
            <button type="button" onClick={() => onOfficerVerify(t.id)}>
              Verify
            </button>
          </div>
        ))}
      </article>
    </section>
  );
}
