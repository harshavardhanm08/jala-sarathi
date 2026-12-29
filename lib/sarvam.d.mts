export function sarvamKeys():string[];
export function sarvamFetch(path:string,init?:Omit<RequestInit,'body'>&{body?:BodyInit|(()=>BodyInit)}):Promise<Response|null>;
