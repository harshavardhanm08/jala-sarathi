import {NextResponse} from 'next/server';
import {sarvamKeys} from '../../../lib/sarvam.mjs';
export async function GET(){
 const hasKey=sarvamKeys().length>0;
 return NextResponse.json({ok:true,app:'Jala Sarathi',version:'1.0.0',demoMode:!hasKey,voice:hasKey?'sarvam':'browser-fallback'});
}
