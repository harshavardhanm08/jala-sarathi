import {NextResponse} from 'next/server';
export async function GET(){return NextResponse.json({ok:true,app:'Jala Sarathi',version:'1.0.0',demoMode:!process.env.SARVAM_API_KEY_1,voice:process.env.SARVAM_API_KEY_1?'sarvam':'browser-fallback'});}
