import './globals.css';
import {Poppins,Fraunces} from 'next/font/google';
const p=Poppins({subsets:['latin'],weight:['400','500','600','700'],variable:'--f',display:'swap'});
const fr=Fraunces({subsets:['latin'],variable:'--fd',display:'swap'});
export const metadata={title:'Bonite-se: Redirecionando',description:'Oi, Bonita! — Quatiguá'};
export const viewport={themeColor:'#ffd3e6',width:'device-width',initialScale:1};
export default function L({children}){return <html lang="pt-BR"><body className={p.variable+' '+fr.variable}>{children}</body></html>}
