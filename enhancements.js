/* تُب إلى الله V3 — private profiles, positive progress, a fixed-reading-page experience. */
'use strict';
(function(){
  const el = id => document.getElementById(id);
  const profile = () => {
    if (!state.profile || typeof state.profile !== 'object') state.profile={};
    return state.profile;
  };
  function displayName(){return String(profile().name||'زائر الخير').trim().slice(0,32)||'زائر الخير';}
  function nameAvatar(name){return name.replace(/[\s\u200c]+/g,'').charAt(0)||'ت';}
  function applyProfile(){
    const p=profile(),name=displayName(),letter=nameAvatar(name),photo=p.photo||'';
    el('profileDisplayName').textContent=name;
    el('profileDisplayBio').textContent=String(p.bio||'كل يوم بداية جديدة.').slice(0,135);
    for(const id of ['topAvatar','profileAvatar']){
      const box=el(id);box.textContent=letter;
      if(typeof photo==='string'&&photo.startsWith('data:image/')&&photo.length<1300000){const img=new Image();img.alt='الصورة الشخصية';img.src=photo;box.replaceChildren(img);}
    }
    const bg=el('profileCover');bg.style.backgroundImage='';
    const backgrounds={emerald:'linear-gradient(120deg,#073c31,#2d6b53 70%,#bea773)',sand:'linear-gradient(120deg,#423e31,#8c8062 70%,#b9a075)',midnight:'linear-gradient(120deg,#0a1c2f,#243f55 80%,#64768d)'};
    bg.style.backgroundImage=(typeof p.background==='string'&&p.background.startsWith('data:image/')&&p.background.length<1300000)?`linear-gradient(#06251d36,#06251d36),url("${p.background}")`:(backgrounds[p.theme]||backgrounds.emerald);
    el('homeWelcome').textContent='بداية مباركة يا '+name;
    el('profileName').value=name==='زائر الخير'&&!p.name?'':name;
    el('profileBio').value=String(p.bio||'');
    document.querySelectorAll('[data-theme]').forEach(btn=>btn.classList.toggle('selected',btn.dataset.theme===(p.theme||'emerald')));
    const ua=navigator.userAgent||'';el('profileDevice').textContent=/android/i.test(ua)?'جهاز أندرويد · خصوصيتك محفوظة':/iphone|ipad|ipod/i.test(ua)?'جهاز آيفون / آيباد · خصوصيتك محفوظة':'متصفح · خصوصيتك محفوظة';
  }
  function updateBadges(){
    const totals=Object.values(state.done||{}).filter(d=>d&&typeof d==='object').reduce((a,d)=>a+Object.values(d).filter(Boolean).length,0);
    const read=Number(state.page)||1;
    const level=Math.min(50,Math.floor(totals/8)+1),current=totals%8;
    el('profileLevel').textContent=`المستوى ${numAr(level)} · ${level>=10?'ثبات':level>=5?'تقدّم':level>=2?'خطوات طيبة':'بداية'}`;
    el('profileXpText').textContent=`${numAr(totals)} خطوة أنجزتها · ${numAr(8-current)} خطوات للمستوى التالي`;
    el('levelProgress').style.width=`${Math.min(100,current/8*100)}%`;
    el('levelEmblem').textContent=numAr(level);
    const all=[['البداية','أول خطوة',totals>=1],['المثابرة','ثماني خطوات',totals>=8],['الورد','زيارة المصحف',read>1],['النمو','أربعون خطوة',totals>=40]];
    el('profileBadges').innerHTML=all.map(([title,desc,earned])=>`<div class="journey-badge" style="opacity:${earned?1:.46}"><strong>${earned?'✦':'◇'} ${safe(title)}</strong><small>${safe(desc)}</small></div>`).join('');
  }
  function readAsResizedImage(file, width,height,quality=.72){return new Promise((resolve,reject)=>{
    if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>3500000){reject(new Error('اختر صورة JPG أو PNG أو WebP أصغر من ٣ ميجابايت'));return;}
    const reader=new FileReader();reader.onerror=()=>reject(new Error('لم نتمكن من قراءة الصورة'));reader.onload=()=>{
      const im=new Image();im.onerror=()=>reject(new Error('الصورة غير صالحة'));im.onload=()=>{
        const ratio=Math.min(width/im.width,height/im.height,1);
        const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(im.width*ratio));canvas.height=Math.max(1,Math.round(im.height*ratio));
        canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);
        resolve(canvas.toDataURL('image/jpeg',quality));
      };im.src=reader.result;
    };reader.readAsDataURL(file);
  });}
  el('profileForm').addEventListener('submit',e=>{
    e.preventDefault();const p=profile();p.name=el('profileName').value.trim().slice(0,32);p.bio=el('profileBio').value.trim().slice(0,135);save();applyProfile();notify('تم حفظ ملفك على هذا الجهاز');
  });
  for(const [id,prop,width,height] of [['profilePhoto','photo',320,320],['profileBackground','background',1200,500]]){
    el(id).addEventListener('change',async e=>{
      const file=e.target.files?.[0];if(!file)return;
      try{profile()[prop]=await readAsResizedImage(file,width,height);save();applyProfile();notify('تم تحديث الصورة في ملفك المحلي');}
      catch(err){notify(err.message||'تعذّر حفظ الصورة');}finally{e.target.value='';}
    });
  }
  el('removeProfileImage').addEventListener('click',()=>{delete profile().photo;delete profile().background;save();applyProfile();notify('حُذفت الصورة والخلفية من ملفك');});
  el('profileThemes').addEventListener('click',e=>{const b=e.target.closest('[data-theme]');if(!b)return;profile().theme=b.dataset.theme;delete profile().background;save();applyProfile();});
  function reflections(){return Array.isArray(state.reflections)?state.reflections:[];}
  function renderReflections(){
    const a=reflections().slice(0,15);
    el('reflectionsList').innerHTML=a.map(r=>`<article class="reflection-item"><small>${safe(r.day||'')}</small><div>${safe(r.message||'')}</div><button type="button" data-reflection-delete="${safe(r.id)}">حذف الملاحظة</button></article>`).join('')||'<p class="muted">مساحتك خالية، اكتب ما تحب تذكّره.</p>';
  }
  el('reflectionForm').addEventListener('submit',e=>{
    e.preventDefault();const value=el('reflectionText').value.trim();if(!value)return;
    state.reflections=[{id:String(Date.now()),day:dayKey(),message:value.slice(0,360)},...reflections()].slice(0,30);
    el('reflectionText').value='';save();renderReflections();notify('ملاحظتك خاصة ومحفوظة على جهازك');
  });
  el('reflectionsList').addEventListener('click',e=>{const btn=e.target.closest('[data-reflection-delete]');if(!btn)return;state.reflections=reflections().filter(r=>r.id!==btn.dataset.reflectionDelete);save();renderReflections();});
  el('shareGood').addEventListener('click',async()=>{
    const text='رَبِّ زِدْنِي عِلْمًا — سورة طه، الآية ١١٤';
    if(navigator.share){try{await navigator.share({title:'دعاء اليوم',text});return;}catch{}}
    try{await navigator.clipboard.writeText(text);notify('تم نسخ الدعاء، شاركه مع من تحب');}catch{notify(text);}
  });
  const android=`لأندرويد:\n١. افتح الإعدادات، ثم الرفاهية الرقمية والرقابة الأبوية.\n٢. اختر مؤقتات التطبيقات وحدّد أوقات استخدام البرامج المشتتة.\n٣. للحصول على فلترة مواقع، استخدم إعدادات الرقابة الأبوية الرسمية أو DNS عائليًا موثوقًا مع أحد أفراد الأسرة.\n٤. لا يوجد حجب مضمون داخل هذا التطبيق حتى الآن.`;
  const ios=`للآيفون:\n١. افتح الإعدادات > مدة استخدام الجهاز (Screen Time).\n٢. شغّل قيود المحتوى والخصوصية، ثم إعدادات محتوى الويب المناسبة.\n٣. استخدم حدود التطبيقات لإدارة وقت مواقع التواصل.\n٤. أي حجب داخل تطبيقنا يتطلب استحقاق Family Controls من Apple وتطويرًا مستقلًا.`;
  el('androidGuide').addEventListener('click',()=>el('protectionGuide').textContent=android);
  el('iosGuide').addEventListener('click',()=>el('protectionGuide').textContent=ios);
  el('encouragementToggle').checked=state.encouragement!==false;
  el('encouragementToggle').addEventListener('change',e=>{state.encouragement=e.target.checked;save();el('homeWelcome').textContent=e.target.checked?'بداية مباركة يا '+displayName():'مرحبًا بك في مساحتك';});
  el('adhanToggle').checked=!!state.adhanOn;
  el('adhanToggle').addEventListener('change',e=>{state.adhanOn=e.target.checked;save();notify('صوت الأذان يعمل عند فتح التطبيق فقط؛ التشغيل بالخلفية يتطلب اختبار النسخة الأصلية');});
  const adhan=el('adhanAudio');
  el('previewAdhan').addEventListener('click',()=>{adhan.currentTime=0;adhan.play().then(()=>notify('بدأت تجربة الأذان')).catch(()=>notify('تعذّر تحميل التسجيل، تحقق من اتصال الإنترنت'));});
  el('stopAdhan').addEventListener('click',()=>{adhan.pause();adhan.currentTime=0;});
  // The Quran page should fit as a fixed sheet. Only if an extremely small screen cannot fit,
  // permit page scrolling to avoid clipping any verse (accessibility beats visual rigidity).
  window.fitMushaf=function(){
    const page=el('ayahs');if(!page||!page.querySelector('.verse'))return;
    const preference=Math.max(-3,Math.min(5,Number(state.quranFont)||0));
    const initial=Math.min(30,24+preference*1.4);let fontsize=initial;page.style.overflow='hidden';
    for(let i=0;i<40;i++){
      page.style.setProperty('--mushaf-font-size',`${fontsize}px`);
      if(page.scrollHeight<=page.clientHeight+2)break;
      fontsize-=.4;
      if(fontsize<13)break;
    }
    if(page.scrollHeight>page.clientHeight+2){page.style.overflowY='auto';page.dataset.scrollFallback='true';}
    else delete page.dataset.scrollFallback;
  };
  const resizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(()=>window.fitMushaf()):null;
  if(resizeObserver)resizeObserver.observe(el('mushafFrame'));
  window.addEventListener('resize',()=>window.fitMushaf());
  el('quranFontReduce').addEventListener('click',()=>{state.quranFont=Math.max(-3,(Number(state.quranFont)||0)-1);save();window.fitMushaf();});
  el('quranFontIncrease').addEventListener('click',()=>{state.quranFont=Math.min(5,(Number(state.quranFont)||0)+1);save();window.fitMushaf();});
  // In RTL: a finger swipe left moves visually to the next numbered page; easy to reverse via arrows.
  let startX=null,startY=null;
  const frame=el('mushafFrame');
  frame.addEventListener('touchstart',e=>{if(e.touches.length!==1)return;startX=e.touches[0].clientX;startY=e.touches[0].clientY;},{passive:true});
  frame.addEventListener('touchend',e=>{
    if(startX===null||!e.changedTouches.length)return;
    const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;startX=null;
    if(Math.abs(dx)<65||Math.abs(dx)<Math.abs(dy)*1.5)return;
    loadPage(state.page+(dx<0?1:-1));
  },{passive:true});
  el('onboardCity').value=state.city||'Jeddah';
  function closeOnboarding(name,city){if(name)profile().name=name.slice(0,32);if(city&&cityNames[city]){state.city=city;el('citySelect').value=city;requestPrayerTimes();}
    state.onboarded=true;save();el('onboarding').hidden=true;applyProfile();updateBadges();}
  el('onboardForm').addEventListener('submit',e=>{e.preventDefault();const n=el('onboardName').value.trim();if(!n)return;closeOnboarding(n,el('onboardCity').value);notify('أهلًا بك، يمكنك الآن تعديل ملفك من أي وقت');});
  el('skipOnboard').addEventListener('click',()=>closeOnboarding('',null));
  applyProfile();updateBadges();renderReflections();
  if(!state.onboarded)el('onboarding').hidden=false;
  document.addEventListener('tub-progress',updateBadges);
})();
