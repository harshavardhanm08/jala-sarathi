const g=globalThis; if(!g.__jalaTickets) g.__jalaTickets=new Map();
export const tickets=g.__jalaTickets;
export function makeTicket(data){const id='JS-'+Math.random().toString(36).slice(2,8).toUpperCase();const t={id,status:'Submitted for officer review',createdAt:new Date().toISOString(),...data};tickets.set(id,t);return t;}
