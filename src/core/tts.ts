import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { LanguageCode } from '../types.ts';
const run = promisify(execFile);
const languages = new Set(['bn','hi','ta','te','mr','en']);
export function speechSegments(text: string, preferred: LanguageCode) {
  const segments: {text:string; lang:LanguageCode}[] = [];
  let pending = '';
  for (const char of text) {
    const lang = /\p{Script=Bengali}/u.test(char) ? 'bn' : /\p{Script=Tamil}/u.test(char) ? 'ta' : /\p{Script=Telugu}/u.test(char) ? 'te' : /\p{Script=Devanagari}/u.test(char) ? (preferred === 'mr' ? 'mr' : 'hi') : /\p{Script=Latin}/u.test(char) ? 'en' : null;
    if (!lang) { if (segments.length) segments[segments.length-1].text += char; else pending += char; continue; }
    const last = segments[segments.length-1];
    if (last?.lang === lang) last.text += char;
    else segments.push({text:pending+char,lang});
    pending = '';
  }
  if (!segments.length && pending.trim()) segments.push({text:pending,lang:preferred});
  return segments.filter(s=>s.text.trim());
}
function pcm(wav: Buffer) {
  if(wav.length<44 || wav.toString('ascii',0,4)!=='RIFF' || wav.toString('ascii',8,12)!=='WAVE') throw Error('Invalid WAV');
  let format: Buffer|undefined, data: Buffer|undefined;
  for(let i=12;i+8<=wav.length;) {
    const name=wav.toString('ascii',i,i+4), size=wav.readUInt32LE(i+4), end=i+8+size;
    if(end>wav.length) throw Error('Truncated WAV');
    if(name==='fmt ') format=wav.subarray(i+8,end);
    if(name==='data') data=wav.subarray(i+8,end);
    i=end+(size%2);
  }
  if(!format||format.length<16||format.readUInt16LE(0)!==1||format.readUInt16LE(2)!==1||format.readUInt16LE(14)!==16||!data?.length) throw Error('Unsupported WAV');
  return {format:format.subarray(0,16),data};
}
let active=0;
export async function synthesize(text:string, preferred:LanguageCode):Promise<Buffer> {
  if(!languages.has(preferred)||!text.trim()||text.length>1500) throw Error('Invalid speech request');
  const segments=speechSegments(text,preferred);
  if(segments.length>80||active>=2) throw Error('Speech engine busy or text too complex');
  active++;
  let dir:string|undefined;
  try {
    dir=await mkdtemp(join(tmpdir(),'sevavoice-'));
    const input=join(dir,'speech.txt'), output=join(dir,'speech.wav');
    const chunks:Buffer[]=[];let format:Buffer|undefined;
    const deadline=Date.now()+20000;
    for(const segment of segments) {
      await writeFile(input,segment.text,'utf8');
      // No shell: language is from a fixed whitelist and text is passed via a UTF-8 file.
      await run(process.env.ESPEAK_NG_PATH||'espeak-ng',['-v',segment.lang==='en'?'en':segment.lang,'-b','1','-s','145','-f',input,'-w',output],{timeout:Math.max(1,deadline-Date.now()),windowsHide:true,maxBuffer:65536});
      const part=pcm(await readFile(output));
      if(format&&!format.equals(part.format))throw Error('Inconsistent WAV format');
      format=part.format;chunks.push(part.data);
      await rm(output,{force:true});
    }
    if(!format)throw Error('No audio');
    const data=Buffer.concat(chunks),header=Buffer.alloc(44);
    header.write('RIFF',0);header.writeUInt32LE(36+data.length,4);header.write('WAVEfmt ',8);header.writeUInt32LE(16,16);format.copy(header,20);header.write('data',36);header.writeUInt32LE(data.length,40);
    return Buffer.concat([header,data]);
  } finally {try{if(dir)await rm(dir,{recursive:true,force:true});}finally{active--;}}
}
