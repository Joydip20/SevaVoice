import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn, type ChildProcess} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {once} from 'node:events';
import {randomBytes} from 'node:crypto';
import net from 'node:net';
const dir=mkdtempSync(path.join(tmpdir(),'sevavoice-test-'));
async function freePort(){const socket=net.createServer();socket.listen(0,'127.0.0.1');await once(socket,'listening');const port=(socket.address() as net.AddressInfo).port;await new Promise<void>(r=>socket.close(()=>r()));return port;}
test('key-free HTTP API: validation, confirmation, duplicate protection, persistence, isolation and reset',async()=>{
 const port=await freePort();let child:ChildProcess|undefined;const url=`http://127.0.0.1:${port}`;const sid=randomBytes(32).toString('hex'), other=randomBytes(32).toString('hex');
 const start=async()=>{child=spawn(process.execPath,['--experimental-strip-types','server.ts'],{env:{...process.env,NODE_ENV:'production',API_ONLY:'1',GEMINI_API_KEY:'',PORT:String(port),DATA_FILE:path.join(dir,'sessions.json')},stdio:['ignore','pipe','pipe']});for(let i=0;i<100;i++){try{if((await fetch(url+'/api/health')).ok)return;}catch{}await new Promise(r=>setTimeout(r,40));}throw Error('Server did not start');};
 const stop=async()=>{if(child&&child.exitCode===null){child.kill();await once(child,'exit');}child=undefined;};
 const call=async(p:string,body?:object,id=sid)=>{const r=await fetch(url+p,{headers:{'Content-Type':'application/json','X-Demo-Session':id},...(body===undefined?{}:{method:'POST',body:JSON.stringify(body)})});return {status:r.status,data:await r.json()};};
 const assist=(utterance:string,selection?:object)=>call('/api/assist',{utterance,language:'en',selection});
 try{await start();assert.equal((await call('/api/health')).data.geminiAvailable,false);assert.equal((await call('/api/clinics')).data.clinics.length,3);assert.equal((await call('/api/clinics',undefined,'invalid')).status,400);
  assert.equal((await call('/api/transcribe',{audioBase64:'aaa',mimeType:'audio/webm',consent:true})).status,503);
  assert.equal((await call('/api/appointments',{clinicId:'bad'})).status,405);
  assert.equal((await assist('',{clinicId:'bad',slotTime:'10:30 AM'})).status,400);
  assert.equal((await assist('yes')).data.appointment,undefined);
  await assist('find a clinic');await assist('clinic one');let pending=await assist('first slot');assert.equal(pending.data.bookingPending,true);assert.equal((await call('/api/appointments')).data.appointments.length,0);
  assert.equal((await assist('no')).data.appointment,undefined);assert.equal((await call('/api/appointments')).data.appointments.length,0);
  await assist('first slot');const booking=await assist('yes');assert.equal(booking.data.nextStep,6);assert.match(booking.data.appointment.tokenId,/^SV-/);assert.equal(booking.data.reminders[0].active,false);
  const reminderId=booking.data.reminders[0].id;assert.equal((await call('/api/reminders',{id:reminderId,active:true},other)).status,404);assert.equal((await assist('set reminder')).data.reminders[0].active,true);assert.equal((await call('/api/reminders',{id:reminderId,active:false})).data.reminders[0].active,false);
  assert.equal((await assist('yes')).data.appointment,undefined);
  assert.equal((await assist('',{clinicId:'shanti-nagar-phc',slotTime:'10:30 AM'})).data.intentLabel,'Unavailable');
  assert.equal((await call('/api/appointments',undefined,other)).data.appointments.length,0);
  await assist('',{clinicId:'shanti-nagar-phc',slotTime:'02:00 PM'});assert.equal((await assist('severe chest pain')).data.isEmergency,true);assert.equal((await assist('yes')).data.appointment,undefined);
  await stop();await start();assert.equal((await call('/api/appointments')).data.appointments.length,1);assert.equal((await call('/api/reset',{},other)).status,200);assert.equal((await call('/api/appointments')).data.appointments.length,1);assert.equal((await call('/api/reset',{})).status,200);assert.equal((await call('/api/appointments')).data.appointments.length,0);
 }finally{await stop();rmSync(dir,{recursive:true,force:true});}
});
