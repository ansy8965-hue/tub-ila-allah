/* Capacitor Local Notifications. Installed Android/iOS app only; never pretends web notifications run in background. */
'use strict';
(function(){
  const byId=id=>document.getElementById(id);
  const button=byId('enableNativeReminders');
  const source=()=>window.Capacitor?.Plugins?.LocalNotifications;
  function parseTime(raw){return String(raw||'').match(/\b\d{1,2}:\d{2}\b/)?.[0]||null;}
  function ymd(date){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(date).replace(/^(\d\d\d\d)-(\d\d)-(\d\d)$/,'$1-$2-$3');}
  function dateAtRiyadh(iso,time){if(!time)return null;const x=new Date(`${iso}T${time}:00+03:00`);return Number.isNaN(x.getTime())?null:x;}
  // Capacitor/Android notification IDs must be positive signed 32-bit integers.
  // YYMMDD plus a two-digit slot also lets future schedules replace earlier copies.
  function idFor(iso,slot){
    const stamp=Number(iso.slice(2).replaceAll('-',''));
    return stamp*100+slot;
  }
  async function scheduleDays(){
    const plugin=source();if(!plugin)throw Error('النسخة الحالية متصفح وليست تطبيقًا أصليًا. ابنِ APK أو افتح نسخة iOS الموقعة.');
    const perm=await plugin.requestPermissions();if(perm.display!=='granted')throw Error('لم يتم منح إذن الإشعارات من النظام.');
    const now=new Date(),start=new Date(now.getTime());
    const wanted=Array.from({length:5},(_,i)=>{const d=new Date(start.getTime()+i*86400000);return ymd(d);});
    const months=[...new Set(wanted.map(d=>d.slice(0,7)))];
    const calendars=await Promise.all(months.map(async month=>{
      const [year,m]=month.split('-');const url=`https://api.aladhan.com/v1/calendarByCity/${year}/${Number(m)}?city=${encodeURIComponent(state.city||'Makkah')}&country=Saudi%20Arabia&method=4`;
      const r=await fetch(url);if(!r.ok)throw Error('تعذّر تحميل تقويم الصلاة، تحقق من الإنترنت.');const json=await r.json();
      return Array.isArray(json.data)?json.data:[];
    }));
    const monthEntries=calendars.flat();const notifications=[];
    const prayers=['Fajr','Dhuhr','Asr','Maghrib','Isha'];
    const names={Fajr:'الفجر',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'};
    for(let day=0;day<wanted.length;day++){
      const iso=wanted[day],api=monthEntries.find(e=>String(e.date?.gregorian?.date||'').split('-').reverse().join('-')===iso||String(e.date?.gregorian?.date||'').startsWith(iso));
      if(!api?.timings)continue;
      for(let i=0;i<prayers.length;i++){
        const p=prayers[i],hm=parseTime(api.timings[p]),at=dateAtRiyadh(iso,hm);
        if(!at||at.getTime()<=now.getTime()+120000)continue;
        notifications.push({id:idFor(iso,i*10+1),title:`حان وقت صلاة ${names[p]}`,body:'حان وقت الصلاة حسب تقويم مدينتك. تقبّل الله منك.',schedule:{at,allowWhileIdle:true},});
        // Exact iqama notification only when the user supplied a mosque interval.
        const providedOffset=Number(state.iqama?.[p]);
        if(day<3&&state.v8?.iqamaVoice&&providedOffset>=1&&providedOffset<=90){
          const exactIqama=new Date(at.getTime()+providedOffset*60000);
          if(exactIqama.getTime()>now.getTime()+30000)
            notifications.push({id:idFor(iso,i*10+3),title:`وقت إقامة صلاة ${names[p]}`,body:'وصل وقت الإقامة بحسب المدة التي حددتها بنفسك. هذا إشعار من النظام، وليس صوت إقامة مسجل.',schedule:{at:exactIqama,allowWhileIdle:true}});
        }
        // Optional 5-minute iqama reminder only for the next three days, not an invented mosque time.
        const offset=Number(state.iqama?.[p]);
        if(day<3&&offset>=5&&offset<=90&&state.minuteCountdown){
          const before=new Date(at.getTime()+(offset-5)*60000);
          if(before>now)notifications.push({id:idFor(iso,i*10+2),title:`إقامة صلاة ${names[p]} تقترب`,body:'تبقّى نحو خمس دقائق للإقامة، بناءً على المدة التي حددتها أنت لمسجدك.',schedule:{at:before,allowWhileIdle:true}});
        }
      }
      for(let i=0;i<Math.min(3,(state.timedReminders||[]).length);i++){
        const r=state.timedReminders[i],at=dateAtRiyadh(iso,r.time);
        if(at&&at>now)notifications.push({id:idFor(iso,70+i),title:'تذكيرك اليومي',body:String(r.label||'حان موعد عادة طيبة').slice(0,120),schedule:{at,allowWhileIdle:true}});
      }
    }
    // V7.1: opt-in 30/45-minute reminders, bounded for pending notification limits.
    const interval=[30,45].includes(Number(state.v7?.interval))?Number(state.v7.interval):(state.v7?.halfHour?30:0);
    if(interval){
      const slots=Math.max(0,Math.min(20,60-notifications.length));
      const offset=3*3600000,tick=interval*60000;
      const first=Math.ceil((now.getTime()+offset+60000)/tick)*tick-offset;
      let added=0;
      for(let i=0;i<70&&added<slots;i++){
        const at=new Date(first+i*tick);
        if(at.getTime()<=now.getTime()+30000)continue;
        const localTime=new Date(at.getTime()+offset);
        const hour=localTime.getUTCHours();
        if(state.v7?.quietHours!==false&&(hour>=23||hour<6))continue;
        const localIso=localTime.toISOString().slice(0,10);
        notifications.push({id:idFor(localIso,80+added),title:'اذكر الله',body:'سبحان الله وبحمده. تذكير اختياري من تطبيق تُب إلى الله.',schedule:{at,allowWhileIdle:true}});
        added++;
      }
    }
    if(!notifications.length)throw Error('تعذّر إنشاء تنبيهات مستقبلية. تأكد من المدينة والمواعيد.');
    // Keep our ids deterministic. Cancel only identifiers created by this app and in our calendar range.
    const pending=await plugin.getPending();
    const old=(pending.notifications||[]).filter(n=>Number(n.id)>=26000000&&Number(n.id)<=30000000).map(n=>({id:n.id}));
    if(old.length)await plugin.cancel({notifications:old});
    await plugin.schedule({notifications});
    state.nativeNotifications=true;state.nativeScheduledUntil=wanted.at(-1);save();
    return notifications.length;
  }
  button.addEventListener('click',async()=>{
    button.disabled=true;const prior=button.textContent;button.textContent='نجهّز التنبيهات...';
    try{const n=await scheduleDays();const msg=`فعّلت ${numAr(n)} تنبيهًا محليًا للأيام الخمسة القادمة. افتح التطبيق دوريًا لتحديث الأيام التالية.`;byId('permissionStatus').textContent=msg;notify('تم تفعيل تنبيهات التطبيق الأصلية');}
    catch(e){const message=e?.message||'تعذّرت جدولة إشعارات الجهاز';byId('permissionStatus').textContent=message;notify(message);}
    finally{button.disabled=false;button.textContent=prior;}
  });
  if(!source())button.title='يحتاج إلى تطبيق Android/iOS الأصلي. التنبيهات الصوتية في الويب أثناء فتح التطبيق فقط.';
})();
