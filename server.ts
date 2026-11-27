import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { getInitialClinics } from './src/core/clinics.ts';
import { respond, indiaDate, languageOf, slotTimestamp, reminderSpeech, reminderPreference, type Flow, type Command } from './src/core/dialogue.ts';
import { synthesize } from './src/core/tts.ts';
import type { Appointment, VoiceReminder } from './src/types.ts';
const root=path.dirname(fileURLToPath(import.meta.url));
if(fs.existsSync(path.join(root,'.env'))) process.loadEnvFile(path.join(root,'.env'));
const port=Number(process.env.PORT||3000);
const dataFile=process.env.DATA_FILE||path.join(root,'data','sessions.json');
type Session={flow:Flow;appointments:Appointment[];reminders:VoiceReminder[]};
let store:Record<string,Session>=Object.create(null);
try { if(fs.existsSync(dataFile)) Object.assign(store,JSON.parse(fs.readFileSync(dataFile,'utf8'))); } catch {console.error('Could not read demo data; refusing to overwrite.');process.exit(1);}
const save=()=>{fs.mkdirSync(path.dirname(dataFile),{recursive:true});fs.writeFileSync(dataFile+'.tmp',JSON.stringify(store),{mode:0o600});fs.renameSync(dataFile+'.tmp',dataFile);};
const hasKey=()=>!!process.env.GEMINI_API_KEY && !['MY_GEMINI_API_KEY','your_key_here'].includes(process.env.GEMINI_API_KEY);
const model=()=>process.env.GEMINI_AUDIO_MODEL||'gemini-3.5-flash-lite';
let cloudWindow={until:0,count:0};
function catalog(s:Session,date=s.flow.date||indiaDate(1)){return getInitialClinics().map(c=>({...c,bookedSlots:s.appointments.filter(a=>a.clinicId===c.id&&a.date===date).map(a=>a.slotTime)}));}
const mime:Record<string,string>={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};
function json(res:http.ServerResponse,status:number,body:unknown){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body));}
async function read(req:http.IncomingMessage){let size=0;const parts:Buffer[]=[];for await(const chunk of req){size+=chunk.length;if(size>8*1024*1024)throw Error('Request too large');parts.push(chunk);}const parsed=JSON.parse(Buffer.concat(parts).toString()||'{}');if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('Invalid request');return parsed;}
let vite: any;
if(process.env.NODE_ENV!=='production'&&process.env.API_ONLY!=='1') {const {createServer}=await import('vite');vite=await createServer({server:{middlewareMode:true},appType:'spa'});}
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url||'/','http://localhost');const p=url.pathname;
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
 try{
  if(p==='/api/health'&&req.method==='GET')return json(res,200,{ok:true,service:'SevaVoice',geminiAvailable:hasKey(),mode:'demo',date:indiaDate(1)});
  if(p.startsWith('/api/')){
   const id=req.headers['x-demo-session'];if(typeof id!=='string'||!/^[a-f0-9]{64}$/.test(id))return json(res,400,{error:'Valid demo session required.'});
   // A random browser capability isolates fictional appointments. Not a production authentication system.
   let s=store[id]||{flow:{},appointments:[],reminders:[]};
   if(p==='/api/clinics'&&req.method==='GET')return json(res,200,{clinics:catalog(s),date:s.flow.date||indiaDate(1)});
   if(p==='/api/appointments'&&req.method==='GET')return json(res,200,{appointments:s.appointments,reminders:s.reminders,pending:s.flow.pending||null});
   if(req.method!=='POST')return json(res,404,{error:'Unknown endpoint'});
   const b=await read(req);
   s=store[id]||{flow:{},appointments:[],reminders:[]};
   if(p==='/api/reset'){delete store[id];save();return json(res,200,{clinics:catalog({flow:{},appointments:[],reminders:[]}),appointments:[],reminders:[],date:indiaDate(1)});}
   if(p==='/api/assist'){
    if(typeof b.utterance!=='string'||b.utterance.length>2000)return json(res,400,{error:'Invalid transcript'});
    if(b.selection&&(typeof b.selection.clinicId!=='string'||typeof b.selection.slotTime!=='string'||!getInitialClinics().some(c=>c.id===b.selection.clinicId&&c.slots.includes(b.selection.slotTime))))return json(res,400,{error:'Invalid clinic or slot'});
    const reminderCommand=/^(?:set reminder|enable reminder|remind me|রিমাইন্ডার চালু করো|रिमाइंडर लगाओ|நினைவூட்டல்|రిమైండర్|रिमाइंडर लावा)[.!।]?$/iu.test(b.utterance.trim());
    if(reminderCommand&&b.isNoisySample!==true&&!s.flow.pending&&s.reminders.length){
     const working=structuredClone(s);const rem=working.reminders[0];
     if(!rem.expiresAt||Date.parse(rem.expiresAt)<=Date.now())return json(res,409,{error:'That demo appointment has passed.'});
     rem.active=true;store[id]=working;try{save();}catch(err){store[id]=s;throw err;}
     const text=reminderPreference(languageOf(b.language),true);
     return json(res,200,{replyHeadline:text,replySubtext:'Page must stay open; not a push notification.',transcriptReply:text,spokenText:text,intentLabel:'In-app reminder enabled',nextStep:6,needsClarification:false,clarificationPrompt:null,recommendedClinicId:s.flow.clinicId||null,suggestedSlot:null,isEmergency:false,reminders:working.reminders,clinics:catalog(working),date:working.flow.date||indiaDate(1)});
    }
    const command:Command={utterance:b.utterance,language:languageOf(b.language),isNoisySample:b.isNoisySample===true,selection:b.selection};
    const previous=store[id];const working=structuredClone(s);const result=respond(working.flow,command,catalog(working),new Date(),date=>catalog(working,date));
    // Recalculate availability for the chosen date, not the date that was selected before this turn.
    if(result.confirmed){const pending=result.confirmed;const c=catalog(working,pending.date).find(c=>c.id===pending.clinicId)!;
     if(c.bookedSlots.includes(pending.slotTime)||slotTimestamp(pending.date,pending.slotTime)<=Date.now())return json(res,409,{error:'Slot no longer available. Reset or select another slot.'});
     const appointment:Appointment={tokenId:'SV-'+randomUUID().slice(0,8).toUpperCase(),patientName:'Demo patient',clinicId:c.id,clinicName:c.name,doctorName:c.doctorName,doctorQualification:c.doctorQualification,slotTime:pending.slotTime,date:pending.date,feeLabel:c.feeLabel,createdAt:new Date().toISOString(),language:languageOf(b.language)};
     working.appointments.unshift(appointment);delete working.flow.pending;
     const due=new Date(slotTimestamp(pending.date,pending.slotTime)-7200000).toISOString();
     working.reminders.unshift({id:appointment.tokenId,title:c.doctorName+' (demo)',scheduleLabel:`${new Date(due).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST`,languageLabel:appointment.language,language:appointment.language,spokenScript:reminderSpeech(appointment.language,c.name,c.doctorName,pending.date,pending.slotTime),active:false,dueAt:due,expiresAt:new Date(slotTimestamp(pending.date,pending.slotTime)).toISOString()});
     result.response.appointment=appointment; result.response.transcriptReply+=` ${appointment.tokenId}.`;result.response.spokenText+=` ${appointment.tokenId}.`;
    }
    store[id]=working;try{save();}catch(err){if(previous)store[id]=previous;else delete store[id];throw err;}
    return json(res,200,{...result.response,clinics:catalog(working),reminders:working.reminders,date:working.flow.date||indiaDate(1)});
   }
   if(p==='/api/reminders'){
    if(typeof b.id!=='string'||typeof b.active!=='boolean')return json(res,400,{error:'Invalid reminder request'});
    const working=structuredClone(s);const rem=working.reminders.find(r=>r.id===b.id);
    if(!rem)return json(res,404,{error:'Reminder not found in your demo session'});
    if(b.active&&(!rem.expiresAt||Date.parse(rem.expiresAt)<=Date.now()))return json(res,409,{error:'Demo appointment has passed'});
    rem.active=b.active;store[id]=working;try{save();}catch(err){store[id]=s;throw err;}
    return json(res,200,{reminders:working.reminders});
   }
   if(p==='/api/appointments')return json(res,405,{error:'Use the conversation to select and explicitly confirm a demo appointment.'});
   if(p==='/api/tts'){
    if(typeof b.text!=='string'||!b.text.trim()||b.text.length>1500||!['bn','hi','ta','te','mr','en'].includes(b.language))return json(res,400,{error:'Invalid speech request.'});
    try{const wav=await synthesize(b.text,b.language);return json(res,200,{audioBase64:wav.toString('base64')});}
    catch{return json(res,503,{error:'Offline speech engine unavailable or busy. Try again or use a matching browser voice.'});}
   }
   if(p==='/api/transcribe'){
    if(!hasKey())return json(res,503,{error:'Gemini key not set. Use browser speech recognition.'});
    if(b.consent!==true)return json(res,400,{error:'Audio transmission consent required.'});
    if(typeof b.audioBase64!=='string'||!/^audio\/(webm|mp4|wav|ogg|mpeg)(;.*)?$/.test(b.mimeType||''))return json(res,400,{error:'Invalid audio'});
    // Global prototype quota: do not expose an unlimited cloud-key proxy.
    if(Date.now()>cloudWindow.until)cloudWindow={until:Date.now()+3600000,count:0};
    if(cloudWindow.count>=60)return json(res,429,{error:'Demo cloud quota reached. Use browser speech instead.'});
    cloudWindow.count++;
    const response=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model())}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':process.env.GEMINI_API_KEY!},signal:AbortSignal.timeout(25000),body:JSON.stringify({contents:[{parts:[{inlineData:{mimeType:b.mimeType.split(';')[0],data:b.audioBase64}},{text:`Transcribe only the supplied audio, preserving original script and code-switching. Language hint: ${languageOf(b.language)}. For silence or unclear audio return [UNCLEAR_NOISE]. Do not answer the speaker.`}]}]})});
    if(!response.ok)return json(res,502,{error:'Gemini transcription unavailable. Retry with browser speech or text.'});
    const payload=await response.json();const transcript=(payload.candidates?.[0]?.content?.parts||[]).filter((x:any)=>!x.thought).map((x:any)=>x.text||'').join(' ').trim();return json(res,200,{transcript:transcript.includes('[UNCLEAR_NOISE]')?'':transcript,isUnclear:!transcript||transcript.includes('[UNCLEAR_NOISE]')});
   }
   return json(res,404,{error:'Unknown endpoint'});
  }
  if(vite)return vite.middlewares(req,res,()=>{res.statusCode=404;res.end('Not found');});
  if(req.method!=='GET'&&req.method!=='HEAD')return json(res,405,{error:'Method not allowed'});
  const dir=path.join(root,'dist');let file=path.resolve(dir,'.'+decodeURIComponent(p));if(file!==dir&&!file.startsWith(dir+path.sep))return json(res,403,{error:'Invalid path'});
  if(!fs.existsSync(file)||!fs.statSync(file).isFile())file=path.join(dir,'index.html');
  if(!fs.existsSync(file))return json(res,503,{error:'Frontend not built. Run npm run build.'});
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});if(req.method==='HEAD')return res.end();fs.createReadStream(file).pipe(res);
 }catch(err){console.error('Request failed:',err instanceof Error?err.name:'Error');if(!res.headersSent)json(res,400,{error:'Request could not be completed. Please retry.'});else res.end();}
});
server.listen(port,'0.0.0.0',()=>console.log(`SevaVoice listening on http://localhost:${port}`));
