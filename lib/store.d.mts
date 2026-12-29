export interface Ticket{id:string;status:string;createdAt:string;[key:string]:unknown}
export const tickets:Map<string,Ticket>;
export function makeTicket(data:Record<string,unknown>):Ticket;
