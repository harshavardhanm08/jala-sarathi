const g=globalThis; if(!g.__jalaTickets) g.__jalaTickets=new Map();
export const tickets=g.__jalaTickets;
// Prototype only: in-memory store, tickets reset when the server restarts.
export function makeTicket(data){
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 let id;
 do{
  const bytes=new Uint8Array(6); globalThis.crypto.getRandomValues(bytes);
  id='JS-'+[...bytes].map(b=>alphabet[b%alphabet.length]).join('');
 }while(tickets.has(id));
 const t={id,status:'Submitted for officer review',createdAt:new Date().toISOString(),...data};
 tickets.set(id,t); return t;
}
