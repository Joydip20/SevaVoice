import test from 'node:test';
import assert from 'node:assert/strict';
import { respond, indiaDate, slotTimestamp, type Flow } from '../src/core/dialogue.ts';
import { getInitialClinics } from '../src/core/clinics.ts';
import type { LanguageCode } from '../src/types.ts';
const now=new Date('2026-11-27T03:00:00Z');
const scenarios: [LanguageCode,string,string,string,string][]=[
 ['en','I need a doctor','clinic one','first slot','yes'],
 ['bn','আমার জ্বর হয়েছে, and I need a doctor','এক নম্বর ক্লিনিক','প্রথম','হ্যাঁ'],
 ['hi','मुझे डॉक्टर चाहिए','पहला क्लिनिक','पहला','हाँ'],
 ['ta','எனக்கு காய்ச்சல்','ஒன்று','முதல்','ஆம்'],
 ['te','నాకు జ్వరం వచ్చింది','ఒకటి','మొదటి','అవును'],
 ['mr','मला ताप आला आहे','एक','पहिली','हो'],
];
for(const [language,query,clinic,slot,yes] of scenarios){test(`${language}: four-turn confirmed booking`,()=>{const f:Flow={};const c=getInitialClinics();const ask=(utterance:string)=>respond(f,{utterance,language},c,now);assert.equal(ask(query).response.nextStep,4);assert.equal(ask(clinic).response.recommendedClinicId,c[0].id);const proposal=ask(slot);assert.equal(proposal.response.bookingPending,true);assert.equal(proposal.confirmed,undefined);assert.equal(ask(yes).confirmed?.slotTime,'10:30 AM');});}
test('explicit confirmation does not infer yes from a sentence containing no',()=>{const f:Flow={};const c=getInitialClinics();respond(f,{selection:{clinicId:c[0].id,slotTime:c[0].slots[0]}},c,now);assert.equal(respond(f,{utterance:'yes but no'},c,now).confirmed,undefined);assert.equal(respond(f,{utterance:'no'},c,now).response.intentLabel,'Cancelled');assert.equal(f.pending,undefined);});
test('emergency interrupts pending booking',()=>{const f:Flow={};const c=getInitialClinics();respond(f,{selection:{clinicId:c[0].id,slotTime:c[0].slots[0]}},c,now);const r=respond(f,{utterance:'I cannot breathe'},c,now);assert.equal(r.response.isEmergency,true);assert.equal(f.pending,undefined);});
test('unclear input does not commit booking',()=>{const f:Flow={};const c=getInitialClinics();respond(f,{selection:{clinicId:c[0].id,slotTime:c[0].slots[0]}},c,now);const r=respond(f,{utterance:'yes',isNoisySample:true},c,now);assert.equal(r.confirmed,undefined);assert.equal(r.response.needsClarification,true);});
test('date and times use IST',()=>{assert.equal(indiaDate(0,new Date('2026-11-27T20:00Z')),'2026-11-28');assert.equal(new Date(slotTimestamp('2026-11-28','10:30 AM')).toISOString(),'2026-11-28T05:00:00.000Z');});
test('today past time is unavailable',()=>{const f:Flow={date:'2026-11-27'};const c=getInitialClinics();const r=respond(f,{selection:{clinicId:c[0].id,slotTime:'10:30 AM'}},c,new Date('2026-11-27T11:00Z'));assert.equal(r.confirmed,undefined);assert.equal(r.response.intentLabel,'Unavailable');});

test('Bengali tomorrow is acknowledged even if already selected',()=>{
 const f:Flow={}; const c=getInitialClinics();
 const ask=(utterance:string)=>respond(f,{utterance,language:'bn'},c,now);
 ask('এক নম্বর ক্লিনিক');
 assert.equal(f.date,'2026-11-28');
 for(const input of ['কাল','আগামীকাল','কালকে','kal']){
  const r=ask(input);assert.equal(f.date,'2026-11-28');assert.match(r.response.spokenText,/আগামীকালের তারিখ নির্বাচন করা হয়েছে/);assert.equal(r.confirmed,undefined);assert.equal(f.pending,undefined);
 }
 ask('প্রথম');assert.equal(ask('হ্যাঁ').confirmed?.date,'2026-11-28');
});
test('Bengali today and tomorrow change the selected date; সকাল does not',()=>{
 const f:Flow={};const c=getInitialClinics();
 const ask=(utterance:string)=>respond(f,{utterance,language:'bn'},c,now);
 ask('এক নম্বর ক্লিনিক');assert.match(ask('আজ').response.spokenText,/আজকের তারিখ নির্বাচন/);assert.equal(f.date,'2026-11-27');
 ask('সকাল');assert.equal(f.date,'2026-11-27');
 assert.match(ask('কাল').response.spokenText,/আগামীকালের তারিখ নির্বাচন/);assert.equal(f.date,'2026-11-28');
});
test('date acknowledgement works in six languages',()=>{
 const cases:[LanguageCode,string,string][]=[['en','today','tomorrow'],['bn','আজ','কাল'],['hi','आज','कल'],['ta','இன்று','நாளை'],['te','ఈరోజు','రేపు'],['mr','आज','उद्या']];
 for(const [language,today,tomorrow] of cases){
  const f:Flow={};const c=getInitialClinics();const ask=(utterance:string)=>respond(f,{utterance,language},c,now);
  ask('clinic one');assert.equal(ask(today).response.intentLabel,'Date selected — select a time');assert.equal(f.date,'2026-11-27');assert.equal(ask(tomorrow).response.intentLabel,'Date selected — select a time');assert.equal(f.date,'2026-11-28');
 }
});
