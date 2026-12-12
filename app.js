/* تُب إلى الله — Privacy-first PWA demonstration. No analytics or account required. */
'use strict';
const $ = id => document.getElementById(id);
const base = 'https://api.alquran.cloud/v1';
const cityNames = {Makkah:'مكة المكرمة',Jeddah:'جدة',Riyadh:'الرياض',Madinah:'المدينة المنورة',Abha:'أبها',Dammam:'الدمام',Taif:'الطائف',Tabuk:'تبوك', 'Al Kharj':'الخرج','Wadi Al Dawasir':'وادي الدواسر','Rabigh':'رابغ','Al Qunfudhah':'القنفذة','Yanbu':'ينبع','Al Ula':'العلا','Buraidah':'بريدة','Unaizah':'عنيزة','Al Khobar':'الخبر','Jubail':'الجبيل','Al Hofuf':'الهفوف','Khamis Mushait':'خميس مشيط','Bisha':'بيشة','Al Wajh':'الوجه','Duba':'ضباء','Umluj':'أملج','Hail':'حائل','Arar':'عرعر','Rafha':'رفحاء','Jizan':'جازان','Sabya':'صبيا','Najran':'نجران','Sharurah':'شرورة','Al Bahah':'الباحة','Baljurashi':'بلجرشي','Sakaka':'سكاكا','Al Qurayyat':'القريات'};
const prayerNames = {Fajr:'الفجر',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'};
const prayerKeys = ['Fajr','Dhuhr','Asr','Maghrib','Isha'];
const defaultTasks = [
 {id:'fajr',label:'صلاة الفجر'}, {id:'dhuhr',label:'صلاة الظهر'}, {id:'asr',label:'صلاة العصر'},
 {id:'maghrib',label:'صلاة المغرب'}, {id:'isha',label:'صلاة العشاء'},
 {id:'quran',label:'قراءة الورد القرآني'}, {id:'adhkar',label:'أذكار الصباح والمساء'},
 {id:'rest',label:'وقت هادئ بعيدًا عن المشتتات'}
];
const fallbackAdhkar = [
 {id:1,category:'أذكار الصباح والمساء',array:[{id:1,text:'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',count:100},{id:2,text:'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',count:3}]},
 {id:2,category:'ذكر الاستيقاظ',array:[{id:3,text:'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',count:1}]},
 {id:3,category:'الذكر بعد الصلاة',array:[{id:4,text:'أَسْتَغْفِرُ اللَّهَ',count:3},{id:5,text:'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',count:1}]},
 {id:4,category:'ذكر النوم',array:[{id:6,text:'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',count:1}]},
 {id:5,category:'أذكار عامة',array:[{id:7,text:'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ',count:1}]}
];
const PATHS = {
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 book:'<path d="M12 7v14M3 18V5a2 2 0 0 1 2-2h4c1.2 0 2.3.4 3 1.3A4.5 4.5 0 0 1 15 3h4a2 2 0 0 1 2 2v13h-6c-1.2 0-2.3.4-3 1.4A4.5 4.5 0 0 0 9 18z"/>',
 spark:'<path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5zM19 17v4M17 19h4M4 17l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>',
 check:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m7 12 3 3 7-7"/>',
 settings:'<path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l-2.9 2.9a1.7 1.7 0 0 0-1.8-.3l-1.1.5H10l-1.1-.5a1.7 1.7 0 0 0-1.8.3l-2.9-2.9a1.7 1.7 0 0 0 .3-1.8L4 14v-4l.5-1a1.7 1.7 0 0 0-.3-1.8l2.9-2.9a1.7 1.7 0 0 0 1.8.3L10 4h4l1 .5a1.7 1.7 0 0 0 1.8-.3l2.9 2.9a1.7 1.7 0 0 0-.3 1.8l.5 1.1v4z"/>',
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
 arrow:'<path d="M19 12H5m7-7-7 7 7 7"/>',
 map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 heart:'<path d="M20.8 4.6a5.6 5.6 0 0 0-7.9 0L12 5.5l-.9-.9a5.6 5.6 0 0 0-7.9 7.9l8.8 8.7 8.8-8.7a5.6 5.6 0 0 0 0-7.9z"/>',
 shield:'<path d="m12 22 7-3V5l-7-3-7 3v14zM9 12l2 2 4-4"/>',
 search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 bookmark:'<path d="M5 3h14v18l-7-5-7 5z"/>',
 play:'<path d="m8 5 11 7-11 7z"/>',
 pause:'<path d="M8 5v14M16 5v14"/>',
 volume:'<path d="M11 5 6 9H3v6h3l5 4zM15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>',
 'chevron-left':'<path d="m15 18-6-6 6-6"/>',
 'chevron-right':'<path d="m9 18 6-6-6-6"/>'
};
const icon = (name) => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${PATHS[name] || PATHS.spark}</svg>`;
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
const getState = () => { try { return JSON.parse(localStorage.getItem('tub-state') || '{}') || {}; }catch{return {};} };
const state = Object.assign({city:'Makkah',reminder:false,voice:false,page:1,surah:1,customTasks:[],done:{},adhkarCount:{},timedReminders:[],iqama:{},minuteCountdown:false,focusMinutes:5,profile:{name:'',bio:'',photo:'',background:'',theme:'emerald'},reflections:[],onboarded:false,encouragement:true,adhanOn:false,quranFont:0}, getState());
const save = () => { try{localStorage.setItem('tub-state',JSON.stringify(state));}catch{} };
const safe = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const numAr = n => String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[Number(d)]);
const $all = sel => [...document.querySelectorAll(sel)];
function notify(text){const t=$('toast');t.textContent=text;t.classList.add('show');clearTimeout(notify.timeout);notify.timeout=setTimeout(()=>t.classList.remove('show'),3100);}
function openRoute(route){if(!['home','quran','adhkar','routine','study','settings','profile','community','protection'].includes(route))return; $all('.view').forEach(el=>el.classList.toggle('active',el.id===`view-${route}`)); $all('[data-route]').forEach(el=>el.classList.toggle('active',el.dataset.route===route)); window.scrollTo({top:0,behavior:'smooth'}); if(route==='quran'&&!quranLoaded)loadPage(state.page);if(route==='adhkar')initAdhkar();}
document.addEventListener('click',e=>{const nav=e.target.closest('[data-route],[data-go]');if(nav)openRoute(nav.dataset.route||nav.dataset.go);});
$('notificationButton').addEventListener('click',()=>openRoute('settings'));
function riyadhParts(dt=new Date()){const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(dt);return Object.fromEntries(parts.map(p=>[p.type,p.value]));}
function riyadhISO(dt=new Date()){const p=riyadhParts(dt);return `${p.year}-${p.month}-${p.day}`;}
function dateInRiyadh(iso,hm){const [h,m] = hm.slice(0,5).split(':').map(Number); return new Date(`${iso}T${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:00+03:00`);}
function dayKey(){return riyadhISO();}
function dailyDone(){return state.done[dayKey()]||{};}
function todayTasks(){return [...defaultTasks,...state.customTasks];}
function renderTasks(){const done=dailyDone(),tasks=todayTasks();const count=tasks.filter(t=>done[t.id]).length;const pct=tasks.length?Math.round(count/tasks.length*100):0;
 $('progressRatio').textContent=`${numAr(count)} من ${numAr(tasks.length)}`;$('routineRatio').textContent=`${numAr(count)}/${numAr(tasks.length)}`;$('progressPercent').textContent=`${numAr(pct)}%`;$('progressRing').style.setProperty('--pct',`${pct}%`);
 $('progressMessage').textContent=pct===100?'أحسنت، تقبّل الله منك':pct>0?'استمر على مهلك':'البداية الطيبة تكفي';
 document.dispatchEvent(new Event('tub-progress'));$('taskList').innerHTML=tasks.map(t=>`<div class="task ${done[t.id]?'done':''}"><input type="checkbox" id="task-${safe(t.id)}" data-task="${safe(t.id)}" ${done[t.id]?'checked':''}><label for="task-${safe(t.id)}">${safe(t.label)}</label>${t.custom?`<button aria-label="حذف المهمة" data-delete-task="${safe(t.id)}">حذف</button>`:''}</div>`).join('');}
$('taskList').addEventListener('change',e=>{if(!e.target.matches('[data-task]'))return;const key=dayKey();state.done[key]=state.done[key]||{};state.done[key][e.target.dataset.task]=e.target.checked;save();renderTasks();});
$('taskList').addEventListener('click',e=>{const del=e.target.closest('[data-delete-task]');if(!del)return;state.customTasks=state.customTasks.filter(t=>t.id!==del.dataset.deleteTask);save();renderTasks();});
$('newTaskForm').addEventListener('submit',e=>{e.preventDefault();const label=$('newTaskInput').value.trim();if(!label)return;state.customTasks.push({id:'t'+Date.now(),label,custom:true});$('newTaskInput').value='';save();renderTasks();notify('تمت إضافة المهمة إلى جدولك');});
$('resetToday').addEventListener('click',()=>{state.done[dayKey()]={};save();renderTasks();notify('تمت إعادة تعيين علامات اليوم');});
$('dhikrCopy').addEventListener('click',async()=>{const s='سُبْحَانَ اللَّهِ وَبِحَمْدِهِ';try{await navigator.clipboard.writeText(s);notify('تم نسخ الذكر');}catch{notify(s);}});
$('continueQuran').addEventListener('click',()=>openRoute('quran'));
function updateClock(){const now=new Date();const p=riyadhParts(now);$('liveClock').textContent=`${p.hour}:${p.minute}`;const formatted=new Intl.DateTimeFormat('ar-SA-u-ca-gregory',{timeZone:'Asia/Riyadh',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now);$('currentDate').textContent=formatted;let hour=Number(p.hour);$('topGreeting').textContent=hour<11?'صباح الخير، والسلام عليكم':hour<17?'نهارك طيب، والسلام عليكم':'مساء الخير، والسلام عليكم';if(dayKey()!==lastRenderedDay){lastRenderedDay=dayKey();renderTasks();renderReminders();}}
let lastRenderedDay='';
let prayerData=null,prayerNextDay=null,prayerLastRefresh='';let fired=new Set();
function prayerTimeText(api){return String(api||'').match(/\b\d{1,2}:\d{2}\b/)?.[0]||null;}
async function requestPrayerTimes(){const city=state.city in cityNames?state.city:'Makkah';const today=dayKey();$('homeCity').textContent=cityNames[city];prayerData=null;prayerNextDay=null;showPrayerTimes();
 try{const url=`https://api.aladhan.com/v1/timingsByCity/${today.split('-').reverse().join('-')}?city=${encodeURIComponent(city)}&country=Saudi%20Arabia&method=4`;
 const rsp=await fetch(url);if(!rsp.ok)throw Error('Network');const json=await rsp.json();if(json.code!==200||!json.data?.timings)throw Error('Prayer data');prayerData={iso:today,timings:json.data.timings};prayerLastRefresh=today;showPrayerTimes();
 }catch{$('prayerSlots').innerHTML='<p class="muted">تعذّر جلب المواقيت. تأكد من الإنترنت، ثم أعد المحاولة من إعدادات المدينة.</p>';$('nextPrayerName').textContent='المواقيت غير متاحة';$('nextPrayerCountdown').textContent='--:--:--';}}
async function loadTomorrowPrayer(){if(!prayerData)return;const iso=riyadhISO(new Date(dateInRiyadh(prayerData.iso,'12:00').getTime()+86400000));try{const url=`https://api.aladhan.com/v1/timingsByCity/${iso.split('-').reverse().join('-')}?city=${encodeURIComponent(state.city)}&country=Saudi%20Arabia&method=4`;const rsp=await fetch(url);if(!rsp.ok)throw Error();const d=await rsp.json();prayerNextDay={iso,timings:d.data.timings};}catch{prayerNextDay=null;}}
function upcomingPrayer(){if(!prayerData)return null;const now=new Date();for(const key of prayerKeys){const t=prayerTimeText(prayerData.timings[key]);if(t){const instant=dateInRiyadh(prayerData.iso,t);if(instant>now)return {key,date:instant,label:prayerNames[key]};}}
 if(prayerNextDay){const t=prayerTimeText(prayerNextDay.timings.Fajr);if(t)return {key:'Fajr',date:dateInRiyadh(prayerNextDay.iso,t),label:'الفجر'};}return null;}
function showPrayerTimes(){if(!prayerData){$('prayerSlots').innerHTML='<p class="muted">يتم جلب أوقات الصلاة...</p>';return;}const next=upcomingPrayer();$('prayerSlots').innerHTML=prayerKeys.map(k=>`<div class="prayer-slot ${next?.key===k?'current':''}"><strong>${prayerNames[k]}</strong><span>${prayerTimeText(prayerData.timings[k])||'--:--'}</span></div>`).join('');updateCountdown();loadTomorrowPrayer().then(updateCountdown);}
function updateCountdown(){if(!prayerData)return;const next=upcomingPrayer();if(!next){$('nextPrayerName').textContent='بانتظار موعد الفجر';$('nextPrayerCountdown').textContent='--:--:--';return;}const rem=Math.max(0,next.date-new Date());const h=Math.floor(rem/3600000),m=Math.floor(rem%3600000/60000),s=Math.floor(rem%60000/1000);$('nextPrayerName').textContent=`صلاة ${next.label}`;$('nextPrayerCountdown').textContent=[h,m,s].map(n=>String(n).padStart(2,'0')).join(':');$('nextPrayerNote').textContent=`توقيت ${cityNames[state.city]||'المدينة المحددة'} · أم القرى`;}
function speak(text){if(!('speechSynthesis'in window)){notify('النطق العربي غير متوفر على هذا الجهاز');return;}try{speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(text);utter.lang='ar-SA';utter.rate=.87;utter.volume=.95;const voices=speechSynthesis.getVoices();utter.voice=voices.find(v=>v.lang?.toLowerCase().startsWith('ar'))||null;speechSynthesis.speak(utter);}catch{notify('تعذّر تشغيل النطق العربي');}}
function foregroundNotification(title,body,voiceText){notify(`${title} — ${body}`);if(state.reminder&&'Notification'in window&&Notification.permission==='granted'){try{new Notification(title,{body,icon:'assets/icon-192.png',tag:`tub-${dayKey()}-${title}`});}catch{}}if(state.voice&&voiceText)speak(voiceText);if(title.startsWith('دخل وقت صلاة')&&state.adhanOn&&document.visibilityState==='visible'){const player=document.getElementById('adhanAudio');if(player){player.currentTime=0;player.play().catch(()=>notify('اضغط تشغيل الأذان من الإعدادات لتفعيل تشغيل الصوت.'));}}}
function checkReminders(){
  if(!state.reminder && !state.voice && !state.adhanOn)return;
  const now=new Date(),today=dayKey();
  if(prayerData?.iso===today){
    for(const p of prayerKeys){
      const hm=prayerTimeText(prayerData.timings[p]);if(!hm)continue;
      const adhan=dateInRiyadh(today,hm).getTime();
      const remaining=adhan-now.getTime();
      // Trigger in narrow windows to avoid old alerts when the app resumes.
      if(remaining>4*60000+15000 && remaining<=5*60000+15000){
        emitReminderOnce(`${today}-${p}-before`, `اقترب وقت صلاة ${prayerNames[p]}`, 'تبقّى نحو خمس دقائق للأذان.', `اقترب موعد صلاة ${prayerNames[p]}، تبقّى نحو خمس دقائق.`);
      }
      if(Math.abs(remaining)<23000){
        emitReminderOnce(`${today}-${p}-adhan`, `دخل وقت صلاة ${prayerNames[p]}`, 'حان وقت الصلاة حسب التوقيت الحسابي لمدينتك.', `دخل وقت صلاة ${prayerNames[p]}، حيّ على الصلاة.`);
      }
      const offset=Number(state.iqama?.[p]);
      if(Number.isFinite(offset) && offset>=1 && offset<=90){
        const iqama=adhan+offset*60000;
        const rem=iqama-now.getTime();
        if(state.minuteCountdown){
          for(const minutes of [5,4,3,2,1]){
            if(rem>(minutes*60000-23000) && rem<=(minutes*60000+23000)){
              emitReminderOnce(`${today}-${p}-iqama-${minutes}`, `اقتربت إقامة ${prayerNames[p]}`, `تبقّى ${numAr(minutes)} ${minutes===1?'دقيقة':'دقائق'} للإقامة وفق إعداداتك.`, `اذهب إلى المسجد إن استطعت، تبقّى ${minutes===1?'دقيقة واحدة':minutes+' دقائق'} لإقامة صلاة ${prayerNames[p]}.`);
            }
          }
        }else if(rem>4*60000+15000 && rem<=5*60000+15000){
          emitReminderOnce(`${today}-${p}-iqama`, `اقتربت إقامة ${prayerNames[p]}`, 'تبقّى نحو خمس دقائق للإقامة حسب مدتك المحددة.', `اذهب إلى المسجد إن استطعت، تبقّى نحو خمس دقائق لإقامة صلاة ${prayerNames[p]}.`);
        }
      }
    }
  }
  const p=riyadhParts(now),cur=Number(p.hour)*60+Number(p.minute);
  for(const rem of state.timedReminders||[]){
    if(typeof rem.time!=='string'||!/^[0-2]\d:[0-5]\d$/.test(rem.time))continue;
    const [h,m]=rem.time.split(':').map(Number);
    if(h*60+m===cur){emitReminderOnce(`${today}-custom-${rem.id}`,'تذكير يومي',rem.label,rem.label);}
  }
}
function emitReminderOnce(key,title,body,voice){
  if(fired.has(key))return;
  fired.add(key);
  foregroundNotification(title,body,voice);
}
$('citySelect').value=state.city;$('citySelect').addEventListener('change',e=>{state.city=e.target.value;save();requestPrayerTimes();notify('تم تحديث مدينتك');});
$('reminderToggle').checked=state.reminder;$('voiceToggle').checked=state.voice;
$('reminderToggle').addEventListener('change',e=>{state.reminder=e.target.checked;save();notify('التذكيرات تعمل أثناء فتح التطبيق في هذه النسخة');});
$('voiceToggle').addEventListener('change',e=>{state.voice=e.target.checked;save();});
$('permissionBtn').addEventListener('click',async()=>{if(!('Notification'in window)){notify('هذا المتصفح لا يدعم إشعارات الويب');return;}try{const p=await Notification.requestPermission();$('permissionStatus').textContent=p==='granted'?'الإذن مُفعّل. إشعارات هذه النسخة تظهر فقط أثناء تشغيل التطبيق.':p==='denied'?'الإشعارات مرفوضة من إعدادات المتصفح.':'لم يتم تفعيل الإشعارات.';notify($('permissionStatus').textContent);}catch{notify('تعذّر طلب إذن الإشعارات');}});
$('testVoice').addEventListener('click',()=>speak('السلام عليكم، حان وقت الاهتمام بيومك. أسأل الله أن يوفقك لكل خير.'));
$('eraseData').addEventListener('click',()=>{if(!confirm('هل تريد حذف جميع بيانات جدولك وإعداداتك من هذا الجهاز؟'))return;localStorage.removeItem('tub-state');location.reload();});
let quranLoaded=false, currentAyahs=[],audioQueue=[],audioIndex=0;
const audio=$('recitationAudio');
const namesFallback={1:'الفاتحة',2:'البقرة',3:'آل عمران',4:'النساء',5:'المائدة',18:'الكهف',36:'يس',55:'الرحمن',67:'الملك',112:'الإخلاص',113:'الفلق',114:'الناس'};
let surahMeta=[];
async function loadSurahMeta(){try{const rsp=await fetch(base+'/surah');if(!rsp.ok)throw Error();const json=await rsp.json();surahMeta=json.data||[]; $('surahSelect').innerHTML=surahMeta.map(s=>`<option value="${Number(s.number)}">${numAr(s.number)} · ${safe(s.name)}</option>`).join('');$('surahSelect').value=String(state.surah);}catch{surahMeta=Object.entries(namesFallback).map(([number,name])=>({number:Number(number),name}));$('surahSelect').innerHTML=surahMeta.map(s=>`<option value="${s.number}">${numAr(s.number)} · ${safe(s.name)}</option>`).join('');}}
function renderQuranPage(data){currentAyahs=Array.isArray(data.ayahs)?data.ayahs:[];const seen=[...new Set(currentAyahs.map(a=>a.surah?.name))].filter(Boolean);$('mushafSurah').textContent=seen.join('، ')||`الصفحة ${state.page}`;$('mushafPage').textContent=`الصفحة ${numAr(state.page)}`;$('pageInput').value=state.page;
 const first=currentAyahs[0];if(first?.surah?.number){state.surah=first.surah.number;$('surahSelect').value=String(state.surah);} $('ayahs').innerHTML=currentAyahs.map(a=>`<span class="verse"><span>${safe(a.text)}</span><span class="verse-number">﴿${numAr(a.numberInSurah)}﴾</span> </span>`).join('')||'<p class="muted">لم تصل معلومات هذه الصفحة.</p>';save();quranLoaded=true;requestAnimationFrame(()=>{if(window.fitMushaf)window.fitMushaf();});}
async function loadPage(page=state.page){page=Math.min(604,Math.max(1,Number(page)||1));state.page=page;$('pageInput').value=page;$('mushafPage').textContent=`الصفحة ${numAr(page)}`;$('ayahs').innerHTML='<p class="muted">يتم تحميل صفحة القرآن...</p>';try{const rsp=await fetch(`${base}/page/${page}/quran-uthmani`);if(!rsp.ok)throw Error();const json=await rsp.json();if(!json.data?.ayahs)throw Error();renderQuranPage(json.data);}catch{$('ayahs').innerHTML='<p class="muted">تعذّر تحميل النص القرآني. تأكد من اتصال الإنترنت ثم اضغط «افتح الصفحة» للمحاولة مجددًا.</p>';quranLoaded=false;}}
$('loadPageBtn').addEventListener('click',()=>loadPage($('pageInput').value));$('pageInput').addEventListener('keydown',e=>{if(e.key==='Enter')loadPage(e.target.value);});
$('pageNext').addEventListener('click',()=>loadPage(state.page+1));$('pagePrev').addEventListener('click',()=>loadPage(state.page-1));
$('surahSelect').addEventListener('change',async e=>{const surah=Number(e.target.value);state.surah=surah;const meta=surahMeta.find(x=>x.number===surah);if(meta?.number){try{const rsp=await fetch(`${base}/surah/${surah}`);const json=await rsp.json();if(json.data?.ayahs?.[0]?.page){loadPage(json.data.ayahs[0].page);return;}}catch{}}notify('تعذّر الانتقال للسورة حاليًا');});
$('bookmarkPage').addEventListener('click',()=>{save();document.dispatchEvent(new Event('tub-progress'));notify(`حُفظ موضعك عند الصفحة ${numAr(state.page)}`);});
function listenAyahNums(nums,label){if(!nums.length){notify('افتح صفحة القرآن أولًا');return;}audioQueue=nums;audioIndex=0;$('audioStatus').textContent=label||'التلاوة بصوت الشيخ مشاري العفاسي';$('audioDock').hidden=false;playFromQueue();}
async function playFromQueue(){const n=audioQueue[audioIndex];if(!n){$('audioDock').hidden=true;return;}const selected=window.tubReciterConfig||{edition:'ar.alafasy',bitrate:128};audio.src=`https://cdn.islamic.network/quran/audio/${selected.bitrate}/${selected.edition}/${n}.mp3`;try{await audio.play();}catch{notify('تعذّر تشغيل التلاوة. تأكد من اتصال الإنترنت أو إعدادات الصوت.');}}
audio.addEventListener('ended',()=>{audioIndex++;if(audioIndex<audioQueue.length)playFromQueue();else{$('audioDock').hidden=true;audioQueue=[];}});
$('listenPage').addEventListener('click',()=>listenAyahNums(currentAyahs.map(a=>a.number),'تلاوة الصفحة بصوت القارئ المختار'));
$('ayahs').addEventListener('click',e=>{const b=e.target.closest('[data-play-ayah]');if(b)listenAyahNums([Number(b.dataset.playAyah)],'الاستماع إلى الآية');});
$('stopAudio').addEventListener('click',()=>{audio.pause();audio.removeAttribute('src');audioQueue=[];$('audioDock').hidden=true;});
let adhkarData=fallbackAdhkar,adhkarLoaded=false,chosenCategory='الكل',adhkarLimit=10;
async function initAdhkar(){if(adhkarLoaded)return;adhkarLoaded=true;renderAdhkar();try{const url='https://raw.githubusercontent.com/YousefAsalya/Islamic-Pro-azkar-API/main/data/ar.json';const rsp=await fetch(url);if(!rsp.ok)throw Error();const data=await rsp.json();if(!Array.isArray(data)||data.length<20)throw Error();adhkarData=data.filter(c=>Array.isArray(c.array)&&c.array.length);$('adhkarStatus').textContent=`${numAr(adhkarData.length)} بابًا من الأذكار`;renderAdhkar();}catch{$('adhkarStatus').textContent='مجموعة مختارة — وضع محدود';renderAdhkar();}}
function adhkarPopular(){const priority=['الصباح','المساء','النوم','الاستيقاظ','الصلاة','المسجد','الاستغفار'];const groups=priority.map(word=>adhkarData.find(c=>c.category?.includes(word))?.category).filter(Boolean);return ['الكل',...new Set(groups)].slice(0,8);}
function itemCountKey(cat,item){return `${cat.id}-${item.id}`;}
function renderAdhkar(){const categories=adhkarPopular();if(!categories.includes(chosenCategory))chosenCategory='الكل';$('adhkarCategories').innerHTML=categories.map(c=>`<button class="pill ${chosenCategory===c?'selected':''}" data-adhkar-category="${safe(c)}">${safe(c)}</button>`).join('');
 const keyword=$('adhkarSearch').value.trim();let found=adhkarData.flatMap(c=>(c.array||[]).map(a=>({cat:c,item:a}))).filter(({cat,item})=>(chosenCategory==='الكل'||cat.category===chosenCategory)&&(!keyword||`${cat.category} ${item.text}`.includes(keyword)));
 const shown=found.slice(0,adhkarLimit);$('adhkarItems').innerHTML=shown.map(({cat,item})=>{const key=itemCountKey(cat,item),count=Math.max(1,Number(item.count)||1),done=Number(state.adhkarCount[`${dayKey()}-${key}`])||0;return `<article class="dhikr-item"><span class="dhikr-count">${safe(cat.category)} · ${numAr(count)} ${count===1?'مرة':'مرات'}</span><p class="dhikr-text" lang="ar">${safe(item.text)}</p><div class="dhikr-bottom"><span>حصن المسلم</span><button class="count-btn ${done>=count?'done':''}" data-dhikr-counter="${safe(key)}" data-max="${count}">${done>=count?'أكملت الذكر ✓':`${numAr(Math.min(done,count))} / ${numAr(count)} · تسبيح`}</button></div></article>`;}).join('')+(found.length>adhkarLimit?`<button class="small-button" id="moreAdhkar" style="min-height:48px">عرض المزيد (${numAr(found.length-adhkarLimit)})</button>`:''); if(!found.length)$('adhkarItems').innerHTML='<p class="muted">لم نعثر على ذكر بهذه الكلمات. جرّب بحثًا مختلفًا.</p>';}
$('adhkarCategories').addEventListener('click',e=>{const b=e.target.closest('[data-adhkar-category]');if(!b)return;chosenCategory=b.dataset.adhkarCategory;adhkarLimit=10;renderAdhkar();});
$('adhkarSearch').addEventListener('input',()=>{adhkarLimit=10;renderAdhkar();});
$('adhkarItems').addEventListener('click',e=>{if(e.target.closest('#moreAdhkar')){adhkarLimit+=10;renderAdhkar();return;}const b=e.target.closest('[data-dhikr-counter]');if(!b)return;const k=`${dayKey()}-${b.dataset.dhikrCounter}`,max=Math.max(1,Number(b.dataset.max)||1),v=Number(state.adhkarCount[k])||0;state.adhkarCount[k]=v>=max?0:v+1;save();renderAdhkar();});
/* Optional custom reminders and optional, user-supplied estimated iqama intervals. */
function renderReminders(){const host=$('timedRemindersList');if(!host)return;host.innerHTML=(state.timedReminders||[]).map(r=>`<div class="reminder-item"><span>${safe(r.time)} · ${safe(r.label)}</span><button type="button" data-remove-reminder="${safe(r.id)}">إزالة</button></div>`).join('')||'<p class="muted" style="text-align:right">لا توجد تذكيرات شخصية حتى الآن.</p>';}
const remForm=$('reminderForm');if(remForm)remForm.addEventListener('submit',e=>{e.preventDefault();const label=$('reminderText').value.trim(),time=$('reminderTime').value;if(!label||!time)return;state.timedReminders.push({id:'r'+Date.now(),label,time});save();renderReminders();remForm.reset();notify('تم حفظ التذكير، ويعمل أثناء فتح التطبيق');});
$('timedRemindersList')?.addEventListener('click',e=>{const b=e.target.closest('[data-remove-reminder]');if(!b)return;state.timedReminders=state.timedReminders.filter(x=>x.id!==b.dataset.removeReminder);save();renderReminders();});
for(const key of prayerKeys){const el=$(`iqama-${key}`);if(!el)continue;el.value=state.iqama[key]||'';el.addEventListener('change',e=>{let value=e.target.value.trim();if(value&&!/^\d+$/.test(value)){notify('أدخل رقمًا صحيحًا بالدقائق');return;}state.iqama[key]=value?Math.min(90,Math.max(1,Number(value))):null;save();});}
renderTasks();updateClock();requestPrayerTimes();loadSurahMeta();renderReminders();
setInterval(()=>{updateClock();if(prayerLastRefresh!==dayKey())requestPrayerTimes();updateCountdown();checkReminders();},20*1000);
if('serviceWorker' in navigator && location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});


/* V2: An optional, local-only focus break and manual backup. */
const minuteCountdownToggle=$('minuteCountdownToggle');
minuteCountdownToggle.checked=!!state.minuteCountdown;
minuteCountdownToggle.addEventListener('change',e=>{state.minuteCountdown=e.target.checked;save();notify('تم حفظ إعدادات عدّ الإقامة');});
let focusMinutes=[5,10,20].includes(Number(state.focusMinutes))?Number(state.focusMinutes):5;
let focusUntil=0,focusPaused=0,focusInterval;
function updateFocusView(){
  const active=focusUntil>0;
  const seconds=active?Math.max(0,Math.ceil((focusUntil-Date.now())/1000)):focusPaused||focusMinutes*60;
  const mm=Math.floor(seconds/60),ss=seconds%60;
  $('focusClock').textContent=`${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;
  $('focusAction').textContent=active?'إيقاف مؤقت':focusPaused?'متابعة التركيز':'ابدأ لحظة التركيز';
  $all('[data-focus-min]').forEach(b=>b.classList.toggle('selected',Number(b.dataset.focusMin)===focusMinutes));
  if(active && seconds<=0){focusUntil=0;focusPaused=0;clearInterval(focusInterval);$('focusAction').textContent='ابدأ لحظة التركيز';$('focusStatus').textContent='أحسنت! انتهت الجلسة، خذ وقتك ثم اختر خطوتك التالية.';if(state.voice)speak('انتهت جلسة التركيز، أحسنت.');}
}
$('focusDurations').addEventListener('click',e=>{
  const button=e.target.closest('[data-focus-min]');if(!button)return;
  if(focusUntil){notify('أوقف الجلسة أولًا لتغيير المدة');return;}
  focusMinutes=Number(button.dataset.focusMin);state.focusMinutes=focusMinutes;focusPaused=0;save();updateFocusView();
});
$('focusAction').addEventListener('click',()=>{
  if(focusUntil){focusPaused=Math.max(1,Math.ceil((focusUntil-Date.now())/1000));focusUntil=0;clearInterval(focusInterval);$('focusStatus').textContent='الجلسة متوقفة مؤقتًا.';}
  else{focusUntil=Date.now()+((focusPaused||focusMinutes*60)*1000);focusPaused=0;$('focusStatus').textContent='جيد. يمكنك ترك الهاتف قليلًا والاستمرار في يومك.';focusInterval=setInterval(updateFocusView,1000);}
  updateFocusView();
});
$('focusReset').addEventListener('click',()=>{focusUntil=0;focusPaused=0;clearInterval(focusInterval);$('focusStatus').textContent='ابدأ بهدوء، ويمكنك إيقاف الجلسة متى شئت.';updateFocusView();});
document.addEventListener('visibilitychange',updateFocusView);
updateFocusView();
$('exportData').addEventListener('click',()=>{
  const payload={app:'tub-ila-allah',version:2,exportedAt:new Date().toISOString(),data:state};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=`tub-ila-allah-backup-${dayKey()}.json`;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  notify('النسخة الاحتياطية جاهزة في تنزيلات جهازك');
});
$('importData').addEventListener('change',async e=>{
  const file=e.target.files?.[0];if(!file)return;
  try{
    if(file.size>200000)throw Error('large');
    const content=JSON.parse(await file.text());
    if(content?.app!=='tub-ila-allah'||typeof content.data!=='object'||!content.data)throw Error('format');
    const d=content.data;
    // Only allow safe, known app fields from our own backup files.
    const imported={
      city:cityNames[d.city]?d.city:'Makkah',reminder:!!d.reminder,voice:!!d.voice,
      minuteCountdown:!!d.minuteCountdown,focusMinutes:[5,10,20].includes(d.focusMinutes)?d.focusMinutes:5,
      page:Number.isInteger(d.page)?Math.min(604,Math.max(1,d.page)):1,
      surah:Number.isInteger(d.surah)?Math.min(114,Math.max(1,d.surah)):1,
      customTasks:Array.isArray(d.customTasks)?d.customTasks.slice(0,40).filter(t=>t&&typeof t.label==='string'&&typeof t.id==='string').map(t=>({id:t.id.slice(0,40),label:t.label.slice(0,72),custom:true})):[],
      done:d.done&&typeof d.done==='object'&&!Array.isArray(d.done)?d.done:{},
      adhkarCount:d.adhkarCount&&typeof d.adhkarCount==='object'&&!Array.isArray(d.adhkarCount)?d.adhkarCount:{},
      timedReminders:Array.isArray(d.timedReminders)?d.timedReminders.slice(0,35).filter(t=>t&&typeof t.label==='string'&&/^\d{2}:\d{2}$/.test(t.time)&&typeof t.id==='string').map(t=>({id:t.id.slice(0,40),label:t.label.slice(0,80),time:t.time})):[],
      iqama:d.iqama&&typeof d.iqama==='object'&&!Array.isArray(d.iqama)?Object.fromEntries(prayerKeys.map(k=>[k,Number(d.iqama[k])>=1&&Number(d.iqama[k])<=90?Number(d.iqama[k]):null])):{}
    };
    if(!confirm('هل تريد استبدال جدولك وإعداداتك الحالية بالنسخة الاحتياطية؟'))return;
    localStorage.setItem('tub-state',JSON.stringify(imported));location.reload();
  }catch{notify('ملف النسخة الاحتياطية غير صالح أو كبير جدًا.');}
  finally{e.target.value='';}
});
