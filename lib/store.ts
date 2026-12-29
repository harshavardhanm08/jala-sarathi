import crypto from 'node:crypto';
import type { Ticket } from './types';

const globalForStore = globalThis as typeof globalThis & {
  __jalaTickets?: Map<string, Ticket>;
};

if (!globalForStore.__jalaTickets) {
  globalForStore.__jalaTickets = new Map<string, Ticket>();
}

export const tickets = globalForStore.__jalaTickets;

export const ALLOWED_OFFICER_STATUSES = [
  'Submitted for officer review',
  'Verified by officer',
  'Needs document confirmation',
] as const;

export function makeTicket(data: {
  type: string;
  harbour: string;
  outcome: string;
}): Ticket {
  const id = 'JS-' + crypto.randomBytes(3).toString('hex').toUpperCase();
  const ticket: Ticket = {
    id,
    status: 'Submitted for officer review',
    createdAt: new Date().toISOString(),
    ...data,
  };
  tickets.set(id, ticket);
  return ticket;
}
