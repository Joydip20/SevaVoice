import type { Clinic, LanguageCode, VoiceAssistResponse } from '../types.ts';
export const LANGS = ['bn','hi','ta','te','mr','en'] as const;
export const languageOf = (v: unknown): LanguageCode => LANGS.includes(v as LanguageCode) ? v as LanguageCode : 'en';
export type Pending = {clinicId: string; slotTime: string; date: string};
export type Flow = { clinicId?: string; date?: string; pending?: Pending };
export type Command = { utterance?: string; language?: LanguageCode; isNoisySample?: boolean; selection?: {clinicId:string;slotTime:string} };
type Words = {intro:string; choose:string; slots:string; ask:string; yes:string; no:string; done:string; retry:string; emergency:string; unknown:string; unavailable:string};
const words: Record<LanguageCode, Words> = {
 en:{intro:'I can help you find a demo clinic or book a demo appointment.',choose:'Say a clinic number, for example clinic one.',slots:'Say a slot number or the displayed time. Say today or tomorrow to change the date.',ask:'This is a simulated appointment. Say yes to confirm, or no to cancel:',yes:'yes',no:'no',done:'Demo appointment confirmed. No real clinic has been contacted.',retry:'I could not understand clearly. Please repeat in a quieter place.',emergency:'This may be an emergency. Call 112 now or seek immediate medical help. Do not wait for an appointment. No call has been placed.',unknown:'I can help with clinic appointments only, not diagnosis or medicine. Say find a clinic or book an appointment.',unavailable:'That slot is unavailable or already passed. Choose another slot.'},
 bn:{intro:'আমি নমুনা ক্লিনিক খুঁজতে বা ডেমো অ্যাপয়েন্টমেন্ট বুক করতে সাহায্য করতে পারি।',choose:'ক্লিনিকের নম্বর বলুন, যেমন এক নম্বর ক্লিনিক।',slots:'সময়ের নম্বর বা সময় বলুন। তারিখ বদলাতে আজ বা কাল বলুন।',ask:'এটি ডেমো অ্যাপয়েন্টমেন্ট। নিশ্চিত করতে হ্যাঁ, বাতিল করতে না বলুন:',yes:'হ্যাঁ',no:'না',done:'ডেমো অ্যাপয়েন্টমেন্ট নিশ্চিত হয়েছে। বাস্তবে কোনো ক্লিনিকের সাথে যোগাযোগ করা হয়নি।',retry:'ঠিক বুঝতে পারিনি। একটু শান্ত জায়গায় আবার বলুন।',emergency:'এটি জরুরি অবস্থা হতে পারে। এখনই ১১২ নম্বরে ফোন করুন বা জরুরি চিকিৎসা নিন। কোনো ফোন করা হয়নি।',unknown:'আমি রোগ নির্ণয় বা ওষুধের পরামর্শ দিই না। ক্লিনিক বা অ্যাপয়েন্টমেন্ট খুঁজতে বলুন।',unavailable:'এই সময়টি পাওয়া যাচ্ছে না। অন্য সময় বলুন।'},
 hi:{intro:'मैं डेमो क्लिनिक खोजने या अपॉइंटमेंट बुक करने में मदद कर सकता हूँ।',choose:'क्लिनिक का नंबर बोलें, जैसे पहला क्लिनिक।',slots:'समय का नंबर या समय बोलें। तारीख बदलने के लिए आज या कल बोलें।',ask:'यह डेमो अपॉइंटमेंट है। पुष्टि के लिए हाँ या रद्द करने के लिए नहीं बोलें:',yes:'हाँ',no:'नहीं',done:'डेमो अपॉइंटमेंट पक्का हुआ। किसी वास्तविक क्लिनिक से संपर्क नहीं हुआ।',retry:'ठीक से समझ नहीं आया। शांत जगह पर फिर बोलें।',emergency:'यह आपात स्थिति हो सकती है। अभी 112 पर कॉल करें या तुरंत चिकित्सा सहायता लें। कोई कॉल नहीं की गई है।',unknown:'मैं निदान या दवा नहीं बता सकता। क्लिनिक या अपॉइंटमेंट खोजने के लिए बोलें।',unavailable:'यह समय उपलब्ध नहीं है। दूसरा समय चुनें।'},
 ta:{intro:'மாதிரி மருத்துவமனையைத் தேட அல்லது முன்பதிவு செய்ய உதவுகிறேன்.',choose:'மருத்துவமனையின் எண்ணைச் சொல்லுங்கள், உதாரணமாக ஒன்று.',slots:'நேரத்தின் எண் அல்லது நேரத்தைச் சொல்லுங்கள். இன்று அல்லது நாளை எனத் தேதியை மாற்றலாம்.',ask:'இது மாதிரி முன்பதிவு. உறுதி செய்ய ஆம், ரத்து செய்ய இல்லை என்று சொல்லுங்கள்:',yes:'ஆம்',no:'இல்லை',done:'மாதிரி முன்பதிவு உறுதியானது. உண்மையான மருத்துவமனையைத் தொடர்பு கொள்ளவில்லை.',retry:'தெளிவாகப் புரியவில்லை. அமைதியான இடத்தில் மீண்டும் சொல்லுங்கள்.',emergency:'இது அவசரநிலையாக இருக்கலாம். உடனே 112 ஐ அழைக்கவும் அல்லது அவசர மருத்துவ உதவி பெறவும். அழைப்பு செய்யப்படவில்லை.',unknown:'நோய் கண்டறிதல் அல்லது மருந்து ஆலோசனை வழங்க முடியாது. மருத்துவமனை அல்லது முன்பதிவு பற்றி கேளுங்கள்.',unavailable:'இந்த நேரம் கிடைக்கவில்லை. வேறு நேரத்தைத் தேர்ந்தெடுக்கவும்.'},
 te:{intro:'నమూనా క్లినిక్ లేదా అపాయింట్‌మెంట్ కోసం సహాయం చేస్తాను.',choose:'క్లినిక్ సంఖ్య చెప్పండి, ఉదాహరణకు ఒకటి.',slots:'సమయ సంఖ్య లేదా సమయం చెప్పండి. తేదీ మార్చడానికి ఈరోజు లేదా రేపు చెప్పండి.',ask:'ఇది డెమో అపాయింట్‌మెంట్. నిర్ధారించడానికి అవును, రద్దు చేయడానికి కాదు అని చెప్పండి:',yes:'అవును',no:'కాదు',done:'డెమో అపాయింట్‌మెంట్ నిర్ధారించబడింది. నిజమైన క్లినిక్‌ను సంప్రదించలేదు.',retry:'స్పష్టంగా అర్థం కాలేదు. నిశ్శబ్ద ప్రదేశంలో మళ్లీ చెప్పండి.',emergency:'ఇది అత్యవసర పరిస్థితి కావచ్చు. వెంటనే 112కు కాల్ చేయండి లేదా వైద్య సహాయం పొందండి. కాల్ చేయలేదు.',unknown:'వ్యాధి నిర్ధారణ లేదా మందుల సలహా ఇవ్వను. క్లినిక్ లేదా అపాయింట్‌మెంట్ కోసం అడగండి.',unavailable:'ఈ సమయం అందుబాటులో లేదు. వేరే సమయాన్ని ఎంచుకోండి.'},
 mr:{intro:'मी नमुना दवाखाना शोधण्यासाठी किंवा अपॉइंटमेंट बुक करण्यासाठी मदत करतो.',choose:'दवाखान्याचा क्रमांक सांगा, उदाहरणार्थ एक.',slots:'वेळेचा क्रमांक किंवा वेळ सांगा. तारीख बदलण्यासाठी आज किंवा उद्या म्हणा.',ask:'ही डेमो अपॉइंटमेंट आहे. पुष्टीसाठी हो किंवा रद्द करण्यासाठी नाही म्हणा:',yes:'हो',no:'नाही',done:'डेमो अपॉइंटमेंट निश्चित झाली. खऱ्या दवाखान्याशी संपर्क झालेला नाही.',retry:'स्पष्ट समजले नाही. शांत ठिकाणी पुन्हा सांगा.',emergency:'ही आपत्कालीन स्थिती असू शकते. त्वरित 112 वर फोन करा किंवा वैद्यकीय मदत घ्या. फोन केलेला नाही.',unknown:'मी निदान किंवा औषधांचा सल्ला देत नाही. दवाखाना किंवा अपॉइंटमेंटबद्दल विचारा.',unavailable:'ही वेळ उपलब्ध नाही. दुसरी वेळ निवडा.'}
};
export const emergencyText = (lang: LanguageCode) => words[lang].emergency;
const emergency = /(?:chest pain|(?:can't|cannot|can not|unable to|difficulty|trouble) breathe|breathing difficulty|shortness of breath|not breathing|unconscious|heavy bleeding|stroke|poison|snakebite|snake bite|বুকে ব্যথা|শ্বাস নিতে পারছি না|শ্বাসকষ্ট|অজ্ঞান|রক্তপাত|বিষ|सीने में दर्द|सांस नहीं|साँस नहीं|सांस लेने में|बेहोश|खून बह|ज़हर|மார்பு வலி|மூச்சு|மயக்கம்|రొమ్ము నొప్పి|ఛాతీ నొప్పి|శ్వాస|స్పృహ|छातीत दुख|श्वास|बेशुद्ध|रक्तस्राव)/iu;
const care = /doctor|clinic|hospital|appointment|book|fever|consult|health|ডাক্তার|ক্লিনিক|হাসপাতাল|জ্বর|অ্যাপয়েন্টমেন্ট|বুক|डॉक्टर|क्लिनिक|अस्पताल|बुखार|अपॉइंटमेंट|बुक|மருத்துவர்|மருத்துவமனை|காய்ச்சல்|முன்பதிவு|డాక్టర్|క్లినిక్|జ్వరం|అపాయింట్|दवाखाना|डॉक्टर|ताप|अपॉइंटमेंट/iu;
const yes = /^(?:yes|yes confirm|yes book it|confirm|confirm booking|হ্যাঁ|হ্যা|হ্যাঁ বুক করে দাও|হ্যাঁ নিশ্চিত করুন|हाँ|हां|हाँ बुक करो|जी हाँ|ஆம்|ஆமாம்|అవును|हो|होय)$/iu;
const no = /^(?:no|no cancel|cancel|cancel booking|না|বাতিল|नहीं|नही|रद्द|இல்லை|ரத்து|కాదు|రద్దు|नाही|नको)$/iu;
const numerals = ['০১২৩৪৫৬৭৮৯','०१२३४५६७८९','௦௧௨௩௪௫௬௭௮௯','౦౧౨౩౪౫౬౭౮౯'];
function normalize(v:string) {return v.normalize('NFKC').replace(/[০-৯०-९௦-௯౦-౯]/g,c=>String(numerals.find(s=>s.includes(c))!.indexOf(c))).toLowerCase().replace(/[.!?,।;]+/g,' ').trim().replace(/\s+/g,' ');}
const nums = [/(?:^|\s)(?:1|one|first|এক|প্রথম|पहला|एक|ஒன்று|முதல்|ఒకటి|మొదటి|पहिली)(?:\s|$)/u,/(?:^|\s)(?:2|two|second|দুই|দ্বিতীয়|दो|दूसरा|இரண்டு|இரண்டாவது|రెండు|రెండవ|दोन|दुसरा)(?:\s|$)/u,/(?:^|\s)(?:3|three|third|তিন|তৃতীয়|तीन|तीसरा|மூன்று|మూడు|तिसरा)(?:\s|$)/u];
function number(v:string) { return nums.findIndex(r=>r.test(v)); }
// Match whole date words, not substrings such as Bengali সকাল (morning).
function requestedDateOffset(text:string, lang:LanguageCode):0|1|undefined {
 const tokens = text.match(/[\p{L}\p{M}]+/gu) || [];
 const tomorrow = ['tomorrow','কাল','কালকে','আগামীকাল','कल','நாளை','రేపు','उद्या'];
 const today = ['today','আজ','আজকে','आज','இன்று','ఈరోజు'];
 if(lang==='bn'||lang==='hi'){tomorrow.push('kal','agamikal');today.push('aaj','aj');}
 if(tokens.some(token=>tomorrow.includes(token)))return 1;
 if(tokens.some(token=>today.includes(token)))return 0;
 return undefined;
}
const dateAcknowledgement: Record<LanguageCode, [string,string]> = {
 en:['Today selected.','Tomorrow selected.'],
 bn:['আজকের তারিখ নির্বাচন করা হয়েছে।','আগামীকালের তারিখ নির্বাচন করা হয়েছে।'],
 hi:['आज की तारीख चुनी गई है।','कल की तारीख चुनी गई है।'],
 ta:['இன்றைய தேதி தேர்ந்தெடுக்கப்பட்டது.','நாளைய தேதி தேர்ந்தெடுக்கப்பட்டது.'],
 te:['ఈరోజు తేదీ ఎంచుకోబడింది.','రేపటి తేదీ ఎంచుకోబడింది.'],
 mr:['आजची तारीख निवडली आहे.','उद्याची तारीख निवडली आहे.']
};
export function indiaDate(offset=0, now=new Date()) { const local = new Date(now.getTime()+330*60000+offset*86400000); return local.toISOString().slice(0,10); }
export function slotTimestamp(date:string,slot:string) { const m=slot.match(/^(\d{1,2}):(\d\d) (AM|PM)$/); if(!m)return NaN; const h=Number(m[1])%12+(m[3]==='PM'?12:0); return Date.parse(`${date}T${String(h).padStart(2,'0')}:${m[2]}:00+05:30`); }
export function slotAvailable(clinic:Clinic,slot:string,date:string,now=new Date()) {return clinic.slots.includes(slot)&&!clinic.bookedSlots.includes(slot)&&slotTimestamp(date,slot)>now.getTime();}
export function respond(flow:Flow, command:Command, clinics:Clinic[], now=new Date(), catalogForDate?: (date:string)=>Clinic[]): {response:VoiceAssistResponse; confirmed?:Pending} {
 const lang=languageOf(command.language), w=words[lang], t=normalize(command.utterance||'');
 const make=(text:string,step:number,intent:string,extra:Partial<VoiceAssistResponse>={}):VoiceAssistResponse=>({replyHeadline:text,replySubtext:'Simulation only • No medical advice • Times in IST',transcriptReply:text,spokenText:text,intentLabel:intent,nextStep:step,needsClarification:false,clarificationPrompt:null,recommendedClinicId:flow.clinicId||null,suggestedSlot:null,isEmergency:false,...extra});
 const result=(text:string,step:number,intent:string,extra:Partial<VoiceAssistResponse>={})=>({response:make(text,step,intent,extra)});
 if(emergency.test(t)){delete flow.pending; delete flow.clinicId;return result(w.emergency,2,'Emergency safety',{isEmergency:true});}
 if(command.isNoisySample||(!t&&!command.selection))return result(w.retry,2,'Speech unclear',{needsClarification:true,clarificationPrompt:w.retry,bookingPending:!!flow.pending});
 if(/^(?:start over|new appointment|find another clinic|নতুন অ্যাপয়েন্টমেন্ট|नई अपॉइंटमेंट)$/u.test(t)){delete flow.pending;delete flow.clinicId;delete flow.date;return result(`${w.intro} ${w.choose} ${clinics.map((c,i)=>`${i+1}. ${c.name}`).join('. ')}.`,4,'New appointment');}
 if(flow.pending&&!command.selection){
  if(no.test(t)){delete flow.pending;return result(w.choose,4,'Cancelled');}
  if(yes.test(t)){const p=flow.pending,c=clinics.find(c=>c.id===p.clinicId);if(!c||!slotAvailable(c,p.slotTime,p.date,now)){delete flow.pending;return result(w.unavailable,4,'Unavailable');}return {response:make(w.done,6,'Demo booking confirmed'),confirmed:p};}
  const p=flow.pending,c=clinics.find(c=>c.id===p.clinicId);return result(`${w.ask} ${c?.name}, ${c?.doctorName}, ${p.date}, ${p.slotTime} IST.`,5,'Awaiting explicit confirmation',{suggestedSlot:p.slotTime,bookingPending:true});
 }
 const dateOffset=requestedDateOffset(t,lang);
 if(dateOffset!==undefined)flow.date=indiaDate(dateOffset,now);
 flow.date ||= indiaDate(1,now);
 if(flow.date<indiaDate(0,now))flow.date=indiaDate(1,now);
 if(catalogForDate)clinics=catalogForDate(flow.date);
 const idx=number(t);
 let clinic=clinics.find(c=>c.id===flow.clinicId);
 let slot:string|undefined;
 if(command.selection){clinic=clinics.find(c=>c.id===command.selection!.clinicId);slot=command.selection.slotTime;delete flow.pending;}
 else if(!clinic || /clinic|ক্লিনিক|क्लिनिक|दवाखाना|கிளினிக்|క్లినిక్|மருத்துவமனை|hospital|doctor|ডাক্তার|डॉक्टर/u.test(t)){
  const match=clinics.find(c=>t.includes(c.name.toLowerCase())||t.includes(c.doctorName.toLowerCase().replace('dr. ',''))||t.includes(c.id.split('-')[0]));
  if(match)clinic=match;else if(idx>=0&&clinics[idx])clinic=clinics[idx];
 } else if(clinic){
  const exact=clinic.slots.find(s=>t.includes(s.toLowerCase())||t.includes(s.split(' ')[0]));
  if(exact)slot=exact; else if(idx>=0)slot=clinic.slots[idx];
 }
 if(!clinic){delete flow.clinicId; const list=clinics.map((c,i)=>`${i+1}. ${c.name}, ${c.doctorName}, ${c.feeLabel}`).join('. ');return result(`${care.test(t)?w.intro:w.unknown} ${w.choose} ${list}.`,4,'Demo clinic choices');}
 flow.clinicId=clinic.id;
 if(!slot){const list=clinic.slots.map((s,i)=>`${i+1}. ${s}${slotAvailable(clinic!,s,flow.date!,now)?'':' (unavailable)'}`).join('. ');return result(`${dateOffset===undefined?'':dateAcknowledgement[lang][dateOffset]+' '}${clinic.name}, ${clinic.doctorName}. ${flow.date}. ${w.slots} ${list}.`,4,dateOffset===undefined?'Select a time':'Date selected — select a time');}
 if(!slotAvailable(clinic,slot,flow.date,now))return result(w.unavailable,4,'Unavailable');
 flow.pending={clinicId:clinic.id,slotTime:slot,date:flow.date};
 return result(`${w.ask} ${clinic.name}, ${clinic.doctorName}, ${flow.date}, ${slot} IST.`,5,'Awaiting explicit confirmation',{suggestedSlot:slot,bookingPending:true});
}

export function reminderSpeech(lang:LanguageCode,clinic:string,doctor:string,date:string,slot:string){
 const intro:Record<LanguageCode,string>={en:'Reminder for your demo appointment:',bn:'আপনার ডেমো অ্যাপয়েন্টমেন্টের রিমাইন্ডার:',hi:'आपके डेमो अपॉइंटमेंट की याद दिलाते हैं:',ta:'உங்கள் மாதிரி முன்பதிவு நினைவூட்டல்:',te:'మీ డెమో అపాయింట్‌మెంట్ గుర్తుచేస్తున్నాం:',mr:'तुमच्या डेमो अपॉइंटमेंटची आठवण:'};
 return `${intro[lang]} ${clinic}, ${doctor}, ${date}, ${slot} IST.`;
}
export function reminderPreference(lang:LanguageCode,active:boolean){
 const on:Record<LanguageCode,string>={en:'In-app reminder enabled. Keep this page open and audio on. No background or phone alert is sent.',bn:'অ্যাপের রিমাইন্ডার চালু হয়েছে। এই পেজ খোলা ও অডিও চালু রাখুন। ফোনে আলাদা নোটিফিকেশন যাবে না।',hi:'ऐप में रिमाइंडर चालू है। पेज खुला और ऑडियो चालू रखें। फोन पर अलग सूचना नहीं भेजी जाएगी।',ta:'பக்கத்திலுள்ள நினைவூட்டல் இயக்கப்பட்டது. பக்கத்தையும் ஒலியையும் இயக்கி வைக்கவும். தனியாக அறிவிப்பு அனுப்பப்படாது.',te:'యాప్ రిమైండర్ ఆన్ అయింది. పేజీ తెరిచి ఆడియో ఆన్ ఉంచండి. ప్రత్యేక నోటిఫికేషన్ పంపబడదు.',mr:'अ‍ॅपमधील रिमाइंडर सुरू आहे. पेज उघडे आणि ऑडिओ चालू ठेवा. फोनवर वेगळी सूचना पाठवली जाणार नाही.'};
 const off:Record<LanguageCode,string>={en:'In-app reminder disabled.',bn:'অ্যাপের রিমাইন্ডার বন্ধ হয়েছে।',hi:'ऐप रिमाइंडर बंद है।',ta:'நினைவூட்டல் நிறுத்தப்பட்டது.',te:'రిమైండర్ ఆఫ్ అయింది.',mr:'रिमाइंडर बंद केला.'};
 return active?on[lang]:off[lang];
}
