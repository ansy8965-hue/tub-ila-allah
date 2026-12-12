/* تُب إلى الله V5 — private writing community, study room, permission centre and favorite adhkar. */
'use strict';
(function(){
 // Keep the study route functional even while the previous app.js is cached by an older install.
 const previousRoute=window.openRoute;
 if(typeof previousRoute==='function')window.openRoute=function(route){
   if(route!=='study')return previousRoute(route);
   document.querySelectorAll('.view').forEach(el=>el.classList.toggle('active',el.id==='view-study'));
   document.querySelectorAll('[data-route]').forEach(el=>el.classList.toggle('active',el.dataset.route==='study'));
   window.scrollTo({top:0,behavior:'smooth'});
 };
 const by=id=>document.getElementById(id);
 const when=(id,type,fn)=>{const element=by(id);if(element)element.addEventListener(type,fn);return element;};
 const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
 const local=()=>{if(!state.study||typeof state.study!=='object')state.study={};return state.study;};
 const saveAndTell=msg=>{save();if(msg)notify(msg);};
 // Study area — persists the deadline so tab navigation never resets a session.
 const study=local();if(!Array.isArray(study.tasks))study.tasks=[];
 study.minutes=([15,25,45].includes(+study.minutes)?+study.minutes:25);
 if(typeof study.note!=='string')study.note='';
 if(typeof study.left!=='number')study.left=study.minutes*60;
 if(typeof study.until!=='number')study.until=0;
 if(typeof study.sessions!=='number')study.sessions=0;
 const studyClock=by('studyClock');
 const studyStatus=by('studyStatus');
 const studyStart=by('studyStart');
 const fmtTime=sec=>`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;
 function remaining(){return study.until?Math.max(0,Math.ceil((study.until-Date.now())/1000)):study.left;}
 let completedThisTick=false;
 function studyTick(){
  if(study.until&&remaining()<=0){study.until=0;study.left=study.minutes*60;study.sessions=clamp(study.sessions+1,0,9999);completedThisTick=true;save();notify('اكتملت جلسة المذاكرة، خذ استراحة طيبة.');}
  const left=clamp(remaining(),0,45*60), running=study.until>0;
  studyClock.textContent=fmtTime(left);
  studyStart.textContent=running?'إيقاف مؤقت':(left<study.minutes*60?'متابعة الجلسة':'ابدأ المذاكرة');
  studyStatus.textContent=running?'جلسة هادئة · تقدر توقف متى احتجت':left<study.minutes*60?'الجلسة متوقفة، يمكنك المتابعة':'استعد بهدوء، وخذ استراحة متى احتجت.';
  for(const b of document.querySelectorAll('[data-study-min]')){
   b.classList.toggle('selected',+b.dataset.studyMin===study.minutes);
   b.disabled=running;
  }
 }
 when('studyDurations','click',e=>{const b=e.target.closest('[data-study-min]');if(!b||study.until)return;study.minutes=+b.dataset.studyMin;study.left=study.minutes*60;save();studyTick();});
 when('studyStart','click',()=>{if(study.until){study.left=remaining();study.until=0;}else{study.until=Date.now()+clamp(study.left||study.minutes*60,1,45*60)*1000;}save();studyTick();});
 when('studyReset','click',()=>{study.until=0;study.left=study.minutes*60;save();studyTick();notify('أُعيد المؤقت إلى البداية');});
 const note=by('studyNote');note.value=study.note;
 when('saveStudyNote','click',()=>{study.note=note.value.slice(0,5000);save();by('studyNoteStatus').textContent='حُفظت على جهازك';notify('حفظنا ملاحظاتك محليًا');});
 function renderStudyTasks(){
   const today=dayKey(),items=study.tasks.filter(t=>t&&typeof t==='object').slice(-40).reverse();
   const done=items.filter(t=>t.doneOn===today).length;
   by('studyTaskList').innerHTML=items.length?items.map(t=>`<div class="v5-study-task ${t.doneOn===today?'done':''}" data-study-id="${safe(t.id)}"><label><input type="checkbox" data-study-check="${safe(t.id)}" ${t.doneOn===today?'checked':''}><span>${safe(t.title)}</span></label><button type="button" data-study-delete="${safe(t.id)}" aria-label="حذف المهمة">×</button></div>`).join(''):'<div class="v5-empty-small">ما أضفت مهام بعد. ابدأ بدرس واحد بسيط.</div>';
   by('studyDoneSummary').textContent=`${numAr(done)} من ${numAr(items.length)} مهام اليوم · لا بأس بالتقدّم على مهلك.`;
 }
 when('studyTaskForm','submit',e=>{e.preventDefault();const value=by('studyTaskInput').value.trim();if(!value)return;if(study.tasks.length>=40){notify('يمكنك حذف بعض المهام أولًا');return;}study.tasks.push({id:`s${Date.now()}${Math.random().toString(16).slice(2,7)}`,title:value.slice(0,90),doneOn:''});by('studyTaskInput').value='';save();renderStudyTasks();notify('أضفنا المهمة إلى ركن المذاكرة');});
 when('studyTaskList','change',e=>{const target=e.target.closest('[data-study-check]');if(!target)return;const t=study.tasks.find(t=>t.id===target.dataset.studyCheck);if(t){t.doneOn=target.checked?dayKey():'';save();renderStudyTasks();}});
 when('studyTaskList','click',e=>{const btn=e.target.closest('[data-study-delete]');if(!btn)return;study.tasks=study.tasks.filter(t=>t.id!==btn.dataset.studyDelete);save();renderStudyTasks();});
 setInterval(studyTick,1000);studyTick();renderStudyTasks();

 // Mini writing community: no backend and no fictitious public accounts.
 const posts=()=>{if(!Array.isArray(state.communityPosts))state.communityPosts=[];return state.communityPosts;};
 const profileName=()=>String(state.profile?.name||'زائر الخير').trim().slice(0,32)||'زائر الخير';
 const categoryList=new Set(['فائدة','دعاء','تجربة','إنجاز']);
 const friendlyDate=stamp=>{try{return new Date(stamp).toLocaleDateString('ar-SA',{year:'numeric',month:'short',day:'numeric'});}catch{return 'اليوم';}};
 function renderPosts(){
  by('v5CommunityName').textContent=profileName();
  const photo=state.profile?.photo;
  const avatar=by('v5CommunityAvatar');avatar.textContent=profileName().charAt(0);
  if(typeof photo==='string'&&/^data:image\//.test(photo)&&photo.length<1300000){const im=new Image();im.alt='الصورة الشخصية';im.src=photo;avatar.replaceChildren(im);}
  const feed=by('v5PostsFeed'),all=posts().slice(0,50);by('v5PostsCount').textContent=numAr(all.length);
  feed.innerHTML=all.length?all.map(post=>`<article class="v5-post"><div class="v5-post-head"><div class="v5-post-mini-avatar" aria-hidden="true">${safe(profileName().charAt(0))}</div><div><strong>${safe(profileName())}</strong><small>${safe(friendlyDate(post.created))} · محفوظ على هذا الجهاز</small></div><span class="v5-topic">${safe(categoryList.has(post.topic)?post.topic:'فائدة')}</span></div><p class="v5-post-text">${safe(String(post.text||'').slice(0,700))}</p><div class="v5-post-actions"><button type="button" data-post-love="${safe(post.id)}" aria-pressed="${!!post.liked}" class="${post.liked?'chosen':''}">${post.liked?'♥ أعجبني':'♡ أعجبني'}</button><button type="button" data-post-share="${safe(post.id)}">مشاركة مع صديق</button><button type="button" data-post-delete="${safe(post.id)}" class="v5-delete">حذف</button></div></article>`).join(''):'<div class="v5-post-empty"><span aria-hidden="true">✧</span><strong>المكان ينتظر أول كلمة طيبة منك</strong><p>اكتب فائدة أو تجربة بسيطة، وشاركها مع من تريد وقت ما تكون مستعدًا.</p></div>';
 }
 when('v5PostText','input',()=>{by('v5PostRemaining').textContent=`${numAr(by('v5PostText').value.length)} / ٧٠٠`;});
 when('v5PostForm','submit',e=>{
  e.preventDefault();const text=by('v5PostText').value.trim();if(!text)return;
  if(posts().length>=50){notify('وصلت للحد المحلي؛ يمكنك حذف منشور قديم لإضافة آخر');return;}
  posts().unshift({id:`p${Date.now()}${Math.random().toString(16).slice(2,7)}`,text:text.slice(0,700),created:new Date().toISOString(),topic:categoryList.has(by('v5PostTopic').value)?by('v5PostTopic').value:'فائدة',liked:false});
  by('v5PostForm').reset();by('v5PostRemaining').textContent='٠ / ٧٠٠';save();renderPosts();notify('منشورك محفوظ عندك فقط، ويمكنك مشاركته بإرادتك');
 });
 when('v5PostsFeed','click',async e=>{
  const button=e.target.closest('[data-post-love],[data-post-delete],[data-post-share]');if(!button)return;
  const id=button.dataset.postLove||button.dataset.postDelete||button.dataset.postShare;
  const entry=posts().find(post=>post.id===id);if(!entry)return;
  if(button.hasAttribute('data-post-love')){entry.liked=!entry.liked;save();renderPosts();return;}
  if(button.hasAttribute('data-post-delete')){if(!confirm('حذف هذا المنشور المحلي؟'))return;state.communityPosts=posts().filter(post=>post.id!==id);save();renderPosts();notify('حُذف المنشور من الجهاز');return;}
  const text=`${entry.text}\n\n— مشاركة من تطبيق تُب إلى الله`;
  if(navigator.share){try{await navigator.share({text,title:'مشاركة خير'});return;}catch(err){if(err.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(text);notify('نُسخ المنشور، شاركه مع من تختار');}catch{notify('تعذّرت المشاركة من المتصفح الحالي');}
 });
 document.addEventListener('click',e=>{if(e.target.closest('[data-go="community"],[data-route="community"]'))renderPosts();});
 when('profileForm','submit',()=>setTimeout(renderPosts,50));
 renderPosts();

 // Adhkar bookmarks are personal shortcuts, independent of the original sourced text.
 if(!Array.isArray(state.adhkarFavorites))state.adhkarFavorites=[];
 let onlySaved=false,scheduled=false;
 const favorites=new Set(state.adhkarFavorites.map(String));
 function decorateAdhkar(){
   const cards=[...document.querySelectorAll('#adhkarItems .dhikr-item')];
   for(const card of cards){
    const btn=card.querySelector('[data-dhikr-counter]');if(!btn)continue;
    const id=String(btn.dataset.dhikrCounter||'');if(!id)continue;
    if(!card.querySelector('[data-dhikr-fav]')){
     const fav=document.createElement('button');fav.type='button';fav.className='v5-fav-button';fav.dataset.dhikrFav=id;fav.setAttribute('aria-label','حفظ الذكر في المفضلة');btn.parentElement?.appendChild(fav);
    }
    const fav=card.querySelector('[data-dhikr-fav]');if(fav){fav.textContent=favorites.has(id)?'★ محفوظ':'☆ حفظ';fav.setAttribute('aria-pressed',String(favorites.has(id)));}
    card.hidden=onlySaved&&!favorites.has(id);
   }
   if(onlySaved&&!cards.some(card=>!card.hidden)&&!by('adhkarItems').querySelector('.v5-no-favs')){
      const msg=document.createElement('p');msg.className='v5-no-favs muted';msg.textContent='لا تظهر أذكار محفوظة هنا بعد. ألغِ الفلتر واحفظ ذكرًا أولًا.';by('adhkarItems').appendChild(msg);
   }
   if(!onlySaved)by('adhkarItems').querySelector('.v5-no-favs')?.remove();
 }
 const observer=new MutationObserver(()=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;observer.disconnect();decorateAdhkar();observer.observe(by('adhkarItems'),{childList:true,subtree:true});});});
 observer.observe(by('adhkarItems'),{childList:true,subtree:true});
 when('adhkarItems','click',e=>{const button=e.target.closest('[data-dhikr-fav]');if(!button)return;e.preventDefault();const id=button.dataset.dhikrFav;if(favorites.has(id))favorites.delete(id);else favorites.add(id);state.adhkarFavorites=[...favorites].slice(0,500);save();decorateAdhkar();notify(favorites.has(id)?'حُفظ الذكر في المفضلة':'أُزيل من المفضلة');});
 when('adhkarFavToggle','click',()=>{onlySaved=!onlySaved;const b=by('adhkarFavToggle');b.setAttribute('aria-pressed',String(onlySaved));b.textContent=onlySaved?'إظهار الجميع ✦':'المحفوظة فقط ☆';decorateAdhkar();});

 // Transparent OS-level permissions. No broad access to photos, mic or tracking.
 async function refreshPermissions(){
  const status=by('v5NotificationState');
  try{
   const native=window.Capacitor?.Plugins?.LocalNotifications;
   if(native){const p=await native.checkPermissions();status.textContent=p.display==='granted'?'مسموح':p.display==='denied'?'مرفوض':'لم يُمنح';return;}
   if('Notification'in window){status.textContent=Notification.permission==='granted'?'مسموح':Notification.permission==='denied'?'مرفوض':'لم يُمنح';return;}
   status.textContent='غير مدعوم';
  }catch{status.textContent='غير معروف';}
 }
 when('v5RequestNotify','click',async()=>{
  const b=by('v5RequestNotify');b.disabled=true;
  try{
    const native=window.Capacitor?.Plugins?.LocalNotifications;
    if(native){const p=await native.requestPermissions();notify(p.display==='granted'?'تم السماح بالإشعارات؛ فعّل تنبيهات التطبيق من أسفل الإعدادات.':'لم يُمنح إذن الإشعارات.');}
    else if('Notification'in window&&location.protocol==='https:'){const p=await Notification.requestPermission();notify(p==='granted'?'تم السماح بإشعارات الموقع':'لم يُمنح إذن الإشعارات');}
    else notify('يلزم فتح الموقع عبر HTTPS أو استخدام التطبيق الأصلي لطلب الإشعارات');
  }catch{notify('تعذّر طلب الإذن في هذا المتصفح');}finally{b.disabled=false;await refreshPermissions();}
 });
 when('v5DataHelp','click',()=>notify('صورك ومنشوراتك ومذاكرتك لا تُرفع لخادم في هذه النسخة. استخدم النسخة الاحتياطية من الإعدادات.'));
 document.addEventListener('click',e=>{if(e.target.closest('[data-go="settings"],[data-route="settings"]'))refreshPermissions();});
 refreshPermissions();
})();
