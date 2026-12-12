/* تُب إلى الله V8 — premium, privacy-first enhancement layer. */
'use strict';
(function(){
  const by=id=>document.getElementById(id);
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  if(!state.v8||typeof state.v8!=='object')state.v8={};
  const opt=state.v8;
  const reciters=[
    {id:'ar.alafasy',name:'مشاري راشد العفاسي',bitrate:128},
    {id:'ar.husary',name:'محمود خليل الحصري',bitrate:128},
    {id:'ar.minshawi',name:'محمد صديق المنشاوي',bitrate:128},
    {id:'ar.shuraim',name:'سعود الشريم',bitrate:128},
    {id:'ar.sudais',name:'عبدالرحمن السديس',bitrate:192},
    {id:'ar.abdulbasit',name:'عبدالباسط عبدالصمد',bitrate:192}
  ];
  function reciter(){return reciters.find(r=>r.id===opt.reciter)||reciters[0];}
  function updateReciter(){
    const r=reciter();
    window.tubReciterConfig={edition:r.id,bitrate:r.bitrate};
    document.querySelectorAll('[data-v8-reciter]').forEach(sel=>{sel.value=r.id;});
  }
  // Splash is presentational only; avoid fake loading percentages and persistent blocking.
  const splash=document.createElement('div');
  splash.className='v8-splash';
  splash.setAttribute('aria-label','تُب إلى الله — جاري فتح التطبيق');
  splash.innerHTML='<div class="v8-splash-symbol" aria-hidden="true">۞</div><strong>تُب إلى الله</strong><p>رفيقك للقرآن والصلاة والذكر</p><div class="v8-splash-line" aria-hidden="true"><span></span></div><button type="button">تخطي</button>';
  document.body.prepend(splash);
  let splashGone=false;
  function dismissSplash(){if(splashGone)return;splashGone=true;splash.classList.add('v8-splash-out');setTimeout(()=>splash.remove(),380);}
  splash.querySelector('button').addEventListener('click',dismissSplash);
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  setTimeout(dismissSplash,reduced?180:1000);

  // Keep every area accessible on small screens without squeezing nine destinations.
  const mobile=document.querySelector('.bottom-nav');
  if(mobile){
    const wanted=['home','quran','adhkar','community'];
    const options=[...mobile.querySelectorAll('[data-route]')];
    if(options.length>=5){
      options.forEach(b=>{if(!wanted.includes(b.dataset.route))b.classList.add('v8-nav-hidden');});
      const more=document.createElement('button');more.type='button';more.className='nav-item v8-more-btn';more.textContent='المزيد';
      more.setAttribute('aria-expanded','false');
      const sheet=document.createElement('div');sheet.className='v8-nav-sheet';sheet.hidden=true;
      sheet.innerHTML='<div class="v8-sheet-head"><strong>استكشف التطبيق</strong><button type="button" data-v8-close aria-label="إغلاق">×</button></div>'+
        [['routine','جدولي اليومي'],['study','ركن المذاكرة'],['profile','ملفي الشخصي'],['protection','الحماية'],['settings','الإعدادات']].map(([route,name])=>'<button type="button" data-go="'+route+'">'+name+'</button>').join('');
      mobile.append(more);
      document.body.append(sheet);
      more.addEventListener('click',()=>{sheet.hidden=!sheet.hidden;more.setAttribute('aria-expanded',String(!sheet.hidden));});
      sheet.addEventListener('click',e=>{if(e.target.closest('[data-go],[data-v8-close]')){sheet.hidden=true;more.setAttribute('aria-expanded','false');}});
      document.addEventListener('keydown',e=>{if(e.key==='Escape')sheet.hidden=true;});
    }
  }

  // More cities and one clear selector per region. No precise location permission required.
  const regionCities=[
    ['الرياض',[['Al Kharj','الخرج'],['Wadi Al Dawasir','وادي الدواسر']]],
    ['مكة المكرمة',[['Rabigh','رابغ'],['Al Qunfudhah','القنفذة']]],
    ['المدينة المنورة',[['Yanbu','ينبع'],['Al Ula','العلا']]],
    ['القصيم',[['Buraidah','بريدة'],['Unaizah','عنيزة']]],
    ['المنطقة الشرقية',[['Al Khobar','الخبر'],['Jubail','الجبيل'],['Al Hofuf','الهفوف']]],
    ['عسير',[['Khamis Mushait','خميس مشيط'],['Bisha','بيشة']]],
    ['تبوك',[['Al Wajh','الوجه'],['Duba','ضباء'],['Umluj','أملج']]],
    ['حائل',[['Hail','حائل']]],
    ['الحدود الشمالية',[['Arar','عرعر'],['Rafha','رفحاء']]],
    ['جازان',[['Jizan','جازان'],['Sabya','صبيا']]],
    ['نجران',[['Najran','نجران'],['Sharurah','شرورة']]],
    ['الباحة',[['Al Bahah','الباحة'],['Baljurashi','بلجرشي']]],
    ['الجوف',[['Sakaka','سكاكا'],['Al Qurayyat','القريات']]]
  ];
  const citySelect=by('citySelect'),onboardCity=by('onboardCity');
  for(const [region,cities] of regionCities){
    for(const [code,label] of cities)cityNames[code]=label;
    for(const target of [citySelect,onboardCity]){
      if(!target)continue;
      const group=document.createElement('optgroup');group.label=region;
      for(const [code,label] of cities){if([...target.options].some(o=>o.value===code))continue;const o=document.createElement('option');o.value=code;o.textContent=label;group.appendChild(o);}
      if(group.children.length)target.appendChild(group);
    }
  }
  if(citySelect && cityNames[state.city])citySelect.value=state.city;
  if(onboardCity && cityNames[state.city])onboardCity.value=state.city;
  const cityHint=document.createElement('p');cityHint.className='v8-small-note';cityHint.textContent='مدن من المناطق الإدارية الـ١٣ · يتم حساب المواقيت بحسب المدينة المختارة، وقد تختلف عن تقويم المسجد.';
  citySelect?.closest('label')?.after(cityHint);

  // Keep the user's chosen alias on their own device; no fake global registration.
  const profileForm=by('profileForm');
  if(profileForm){
    const field=document.createElement('label');field.className='field v8-username';
    field.innerHTML='اسم المستخدم المحلي (اختياري)<input id="v8Username" autocomplete="off" maxlength="18" pattern="[a-z0-9_]{3,18}" placeholder="مثال: my_heart_1" title="من ٣ إلى ١٨ حرفًا: إنجليزي صغير أو رقم أو شرطة سفلية"><small>لا يحجز اسمًا على الإنترنت ولا ينشئ حساب مراسلة.</small>';
    by('profileName')?.closest('label')?.after(field);
    const handle=by('v8Username');handle.value=opt.username||'';
    profileForm.addEventListener('submit',()=>{opt.username=handle.value.trim().toLowerCase();save();paintOwner();});
  }
  function paintOwner(){
    const old=by('v8OwnerBadge');if(old)old.textContent=opt.username?'@'+opt.username:'ملف شخصي خاص';
  }
  const identity=by('profileDisplayName');
  if(identity){const tag=document.createElement('div');tag.id='v8OwnerBadge';tag.className='v8-user-tag';identity.after(tag);paintOwner();}

  // Officially published Al Quran Cloud audio editions, chosen per ayah.
  const quranControls=by('surahSelect')?.closest('.quran-controls');
  if(quranControls){
    const wrap=document.createElement('label');wrap.className='v8-reciter-field';
    wrap.innerHTML='القارئ<select data-v8-reciter aria-label="اختر القارئ"></select>';
    quranControls.appendChild(wrap);
    for(const choice of reciters){const option=document.createElement('option');option.value=choice.id;option.textContent=choice.name;wrap.querySelector('select').appendChild(option);}
    wrap.querySelector('select').addEventListener('change',e=>{opt.reciter=e.target.value;save();updateReciter();notify('تم اختيار '+reciter().name);});
  }
  updateReciter();

  // Daily collection: 120 actual verified Quran verses, not invented or abbreviated passages.
  const hero=by('view-home')?.querySelector('.hero');
  const longSurahs=[2,3,4,5,6,7,9,11,16,20,26,37]; // Each has at least 120 ayahs.
  if(hero){
    const section=document.createElement('section');section.className='v8-daily panel';
    section.innerHTML='<div class="v8-daily-title"><div><span class="v8-overline">رسالة اليوم</span><h2>١٢٠ آية من القرآن الكريم</h2><p>ورد متجدد يوميًا من المصحف بالرسم العثماني، دون اختصار لنص الآية.</p></div><span class="v8-ornament" aria-hidden="true">۞</span></div><div id="v8VerseStatus" class="v8-verse-status">جارٍ تحميل الورد اليومي من المصدر…</div><div id="v8DailyVerses" class="v8-verses"></div><div class="v8-daily-actions"><button type="button" id="v8MoreVerses" class="small-button" hidden>عرض المزيد</button><button type="button" id="v8DailyListen" class="small-button accent" disabled>استمع لأول آية</button><button type="button" data-go="quran" class="small-button">افتح المصحف</button></div><p class="v8-small-note">المصدر: Al Quran Cloud · يتطلب اتصالًا بالإنترنت لتحميل آيات اليوم.</p>';
    hero.after(section);
    let dailyVerses=[],visible=0;
    const timezoneParts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const dayParts=Object.fromEntries(timezoneParts.map(x=>[x.type,x.value]));
    const index=Math.floor(Date.UTC(+dayParts.year,+dayParts.month-1,+dayParts.day)/86400000);
    const surahNumber=longSurahs[((index%longSurahs.length)+longSurahs.length)%longSurahs.length];
    const list=by('v8DailyVerses'),status=by('v8VerseStatus'),more=by('v8MoreVerses'),listen=by('v8DailyListen');
    function addVerses(){
      const next=Math.min(dailyVerses.length,visible+8);
      for(let i=visible;i<next;i++){
        const ayah=dailyVerses[i];const article=document.createElement('article');article.className='v8-verse';
        const arabicText=document.createElement('p');arabicText.lang='ar';arabicText.dir='rtl';arabicText.textContent=ayah.text;
        const footer=document.createElement('div');footer.className='v8-verse-meta';footer.textContent='الآية '+ar(ayah.numberInSurah)+' · '+(ayah.surah?.name||'القرآن الكريم');
        article.append(arabicText,footer);list.appendChild(article);
      }
      visible=next;more.hidden=next>=dailyVerses.length;
      more.textContent='عرض آيات إضافية ('+ar(dailyVerses.length-next)+' متبقية)';
    }
    more.addEventListener('click',addVerses);
    listen.addEventListener('click',()=>{
      const ayah=dailyVerses[0];if(!ayah)return;
      const player=by('recitationAudio');if(!player)return;
      const r=reciter();player.src='https://cdn.islamic.network/quran/audio/'+r.bitrate+'/'+r.id+'/'+ayah.number+'.mp3';
      player.play().then(()=>notify('تلاوة أول آية بصوت '+r.name)).catch(()=>notify('تعذّر تشغيل التلاوة؛ تحقق من الإنترنت'));
    });
    (async()=>{
      try{
        const response=await fetch('https://api.alquran.cloud/v1/surah/'+surahNumber+'/quran-uthmani');
        if(!response.ok)throw Error('HTTP '+response.status);
        const json=await response.json();
        const all=json?.data?.ayahs;
        if(!Array.isArray(all)||all.length<120)throw Error('Incomplete source');
        const available=all.length-120;
        const offset=available?((Math.floor(index/longSurahs.length)*17)%(available+1)):0;
        dailyVerses=all.slice(offset,offset+120);
        status.textContent='ورد اليوم: '+(json.data.name||'سورة من القرآن')+' · '+ar(dailyVerses.length)+' آية · اسحب لعرض الآيات';
        listen.disabled=false;addVerses();
      }catch{
        status.textContent='لم نتمكن من تحميل آيات اليوم. افتح المصحف أو أعد المحاولة عند عودة الاتصال.';
      }
    })();
  }

  // A local administrative overview: no claim of controlling public accounts or messages.
  const settings=by('view-settings');
  if(settings){
    const panel=document.createElement('section');panel.className='panel v8-owner-panel';
    panel.innerHTML='<div class="v8-daily-title"><div><span class="v8-overline">إدارة المساحة الخاصة</span><h2>لوحة متابعة التطبيق</h2><p>ملخص خاص على جهازك؛ لا توجد بيانات مستخدمين آخرين هنا.</p></div><span class="v8-ornament">◈</span></div><div id="v8OwnerStats" class="v8-owner-stats"></div><button class="small-button" id="v8StatsRefresh">تحديث الإحصاءات</button>';
    settings.appendChild(panel);
    function renderStats(){
      const tasks=(state.study?.tasks||[]).length;
      const posts=(state.communityPosts||[]).length;
      const favorites=(state.communityPosts||[]).filter(p=>p.bookmarked).length;
      const name=opt.username?'@'+opt.username:'بدون اسم مستخدم';
      by('v8OwnerStats').innerHTML=[['ملفك',name],['منشورات خاصة',ar(posts)],['المفضلة',ar(favorites)],['مهام المذاكرة',ar(tasks)]].map(([title,value])=>'<div><span>'+esc(title)+'</span><strong>'+esc(value)+'</strong></div>').join('');
    }
    by('v8StatsRefresh').addEventListener('click',()=>{renderStats();notify('تم تحديث إحصاءات جهازك');});
    renderStats();
  }

  // Explicit permission-based *setup*, never falsely report an operating-system block.
  const protection=by('view-protection');
  if(protection){
    const panel=document.createElement('section');panel.className='panel v8-filter-panel';
    panel.innerHTML='<div class="v8-daily-title"><div><span class="v8-overline">حماية اختيارية</span><h2>تهيئة فلترة المواقع غير المناسبة</h2><p>إعدادات الجوال هي التي تنفذ الفلترة، وليست صفحة الموقع.</p></div><span class="v8-ornament">◈</span></div><label class="v8-consent"><input type="checkbox" id="v8Consent"><span>أوافق على عرض خطوات إعداد فلترة عائلية على جهازي.</span></label><div id="v8FilterSteps" hidden><p class="v8-small-note">أندرويد ٩ فأحدث: الإعدادات ← الاتصالات/الشبكة ← DNS خاص ← اسم مضيف مزود DNS خاص، ثم الصق العنوان واضغط حفظ.</p><code>family.cloudflare-dns.com</code><button type="button" id="v8CopyDNS" class="small-button accent">نسخ عنوان الحماية</button><p class="v8-small-note">آيفون: الإعدادات ← مدة استخدام الجهاز ← قيود المحتوى والخصوصية ← محتوى الويب ← الحد من مواقع البالغين. تختلف الأسماء قليلًا حسب إصدار النظام.</p><p class="v8-small-note">قد لا تغطي هذه الوسائل كل المواقع، وقد يغيّر VPN أو إعدادات المتصفح نتيجة الفلترة. حالة تفعيلها خارج التطبيق غير معروفة لنا.</p></div><div class="v8-filter-state" id="v8FilterState">الحماية الخارجية: غير متحقق منها</div><div class="v8-ad-preferences"><h3>تقليل الإعلانات المزعجة</h3><p>تيك توك وإنستغرام يوفّران تفضيلات للإعلانات وإخفاء بعض المعلنين. هذا لا يحذف كل الإعلانات أو يتحكم في خوادم التطبيقات.</p><a href="https://ads.us.tiktok.com/resources/help/article/transparency-and-ad-preference-tools-for-tiktok-users?lang=en" target="_blank" rel="noopener noreferrer">تفضيلات إعلانات تيك توك الرسمية</a><a href="https://help.instagram.com/" target="_blank" rel="noopener noreferrer">مساعدة إنستغرام</a></div>';
    const old=protection.querySelector('.v7-guard');
    if(old)old.after(panel);else protection.prepend(panel);
    const consent=by('v8Consent'),steps=by('v8FilterSteps');
    consent.checked=!!opt.filterConsent;steps.hidden=!consent.checked;
    consent.addEventListener('change',()=>{opt.filterConsent=consent.checked;save();steps.hidden=!consent.checked;});
    by('v8CopyDNS').addEventListener('click',async()=>{
      if(!consent.checked)return;
      try{await navigator.clipboard.writeText('family.cloudflare-dns.com');notify('تم نسخ العنوان. فعّله من إعدادات الهاتف بنفسك.');}
      catch{notify('تعذّر النسخ؛ انسخ النص الظاهر يدويًا');}
    });
  }

  // An optional local iqama spoken cue, based only on user-entered mosque intervals.
  if(settings){
    const panel=document.createElement('section');panel.className='panel v8-iqama-panel';
    panel.innerHTML='<div class="v8-daily-title"><div><span class="v8-overline">الإقامة</span><h2>تنبيه صوتي للإقامة</h2><p>يُستخدم الوقت الذي أدخلته لمسجدك، وليس تقديرًا تلقائيًا.</p></div><span class="v8-ornament">◉</span></div><label class="v8-consent"><input type="checkbox" id="v8IqamaVoice"><span>انطق تنبيه دخول وقت الإقامة أثناء فتح التطبيق</span></label><button type="button" class="small-button" id="v8IqamaTest">تجربة تنبيه الإقامة</button><p class="v8-small-note">هذا تنبيه منطوق، وليس تسجيل الإقامة الكامل، ولا يضمن التشغيل عندما يكون الهاتف مقفلًا.</p>';
    const adhan=settings.querySelector('.v7-adhan-panel');if(adhan)adhan.after(panel);else settings.appendChild(panel);
    by('v8IqamaVoice').checked=!!opt.iqamaVoice;
    by('v8IqamaVoice').addEventListener('change',e=>{opt.iqamaVoice=e.target.checked;save();});
    function speakIqama(words){
      if(!('speechSynthesis'in window)){notify('النطق العربي غير متوفر');return;}
      speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(words);u.lang='ar-SA';u.rate=.89;speechSynthesis.speak(u);
    }
    by('v8IqamaTest').addEventListener('click',()=>speakIqama('حان وقت إقامة الصلاة.'));
    const fired=new Set();
    setInterval(()=>{
      if(!opt.iqamaVoice||document.visibilityState!=='visible'||!prayerData?.timings)return;
      const now=Date.now(),today=dayKey();
      for(const key of prayerKeys){
        const offset=Number(state.iqama?.[key]);if(!(offset>=1&&offset<=90))continue;
        const at=prayerTimeText(prayerData.timings[key]);if(!at)continue;
        const target=dateInRiyadh(today,at).getTime()+offset*60000;
        const token=today+'-'+key;
        if(Math.abs(now-target)<17000&&!fired.has(token)){
          fired.add(token);speakIqama('حان وقت إقامة صلاة '+prayerNames[key]+'.');
          notify('حان وقت إقامة صلاة '+prayerNames[key]+' حسب إعدادات مسجدك.');
        }
      }
    },15000);
  }
})();