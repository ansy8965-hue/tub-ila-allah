/* تُب إلى الله V4 — app UX enhancements, safe fixed Mushaf reader and protection guidance */
'use strict';
(function(){
 const el=id=>document.getElementById(id);
 const messages=[
 ['البداية الهادئة','اختَر عملًا يسيرًا تحافظ عليه، ولا تجعل الكمال شرطًا للبداية.'],
 ['لك مع القرآن موعد','خصص بضع دقائق لمصحفك، ولو صفحة واحدة كل يوم.'],
 ['الراحة جزء من يومك','الالتزام لا يعني أن تُرهق نفسك؛ الراحة تعينك على الاستمرار.'],
 ['باب الخير واسع','كل يوم فرصة لبداية جديدة، فابدأ بما تستطيع.']
 ];
 let index=Number(localStorage.getItem('tub-idea-v4')||0)%messages.length;
 function drawIdea(){el('todayMessageTitle').textContent=messages[index][0];el('todayMessageBody').textContent=messages[index][1];}
 el('newDailyMessage')?.addEventListener('click',()=>{index=(index+1)%messages.length;localStorage.setItem('tub-idea-v4',index);drawIdea()});drawIdea();
 const pic=el('mushafImage'),txt=el('ayahs'),stat=el('readerStatus'),printed=el('readerPrinted'),textButton=el('readerText');
 let mode=localStorage.getItem('tub-reader-v4')==='text'?'text':'printed',seq=0;
 function switchUI(){printed.classList.toggle('selected',mode==='printed');textButton.classList.toggle('selected',mode==='text');pic.hidden=mode!=='printed'||pic.dataset.ready!=='true';txt.hidden=mode==='printed'&&pic.dataset.ready==='true';}
 function renderPrint(n){
   const page=Math.max(1,Math.min(604,Number(n)||1));seq++;const token=seq;
   if(mode!=='printed'){pic.hidden=true;txt.hidden=false;stat.textContent='النص قابل للتحديد والتكبير';return;}
   pic.dataset.ready='';pic.hidden=true;txt.hidden=false;stat.textContent='تحميل صفحة المصحف المرسومة…';
   const source='https://raw.githubusercontent.com/quran-ws/quran-svg/main/mushafs/hafs/kfqc/svg/'+String(page).padStart(3,'0')+'.svg';
   const temp=new Image();temp.onload=()=>{
      if(token!==seq||mode!=='printed'||Number(state.page)!==page)return;
      pic.src=source;pic.alt='الصفحة '+page+' من مصحف المدينة؛ رواية حفص';
      pic.dataset.ready='true';pic.hidden=false;txt.hidden=true;stat.textContent='مصحف المدينة · صفحة ثابتة';
   };
   temp.onerror=()=>{if(token!==seq||mode!=='printed')return;pic.hidden=true;pic.dataset.ready='';txt.hidden=false;stat.textContent='تعذر عرض الصفحة المرسومة؛ هذا هو النص البديل إن توفر.';};
   temp.src=source;
 }
 const original=window.loadPage;
 if(typeof original==='function')window.loadPage=function(n){const ret=original(n);renderPrint(state.page);return ret;};
 printed.addEventListener('click',()=>{mode='printed';localStorage.setItem('tub-reader-v4',mode);renderPrint(state.page);switchUI();});
 textButton.addEventListener('click',()=>{mode='text';seq++;localStorage.setItem('tub-reader-v4',mode);pic.hidden=true;txt.hidden=false;stat.textContent='النص قابل للتحديد والتكبير';switchUI();if(typeof original==='function'&&!txt.querySelector('.verse'))original(state.page)});
 document.querySelectorAll('[data-route=quran],[data-go=quran],#continueQuran').forEach(b=>b.addEventListener('click',()=>renderPrint(state.page)));
 switchUI();
 const command=el('guardCommand'),result=el('protectionGuide');
 el('guardExecute')?.addEventListener('click',()=>{
   const str=command.value.trim();if(!str){result.textContent='اكتب ما تريد تقليل الوصول إليه.';return;}
   const isWeb=/مواقع|محتوى|إباح|web|site/i.test(str);
   const isIos=/iPhone|iPad|iPod/i.test(navigator.userAgent);
   const disclaimer='هذا إرشاد لإعدادات الجوال، وليس تنفيذ حجب تلقائي من داخل التطبيق.\n\n';
   result.textContent=disclaimer+(isIos?
     (isWeb?'آيفون: الإعدادات ← مدة استخدام الجهاز ← قيود المحتوى والخصوصية ← محتوى الويب، ثم اختر القيود المناسبة.':'آيفون: الإعدادات ← مدة استخدام الجهاز ← حدود التطبيقات ← إضافة حد، ثم حدّد التطبيق والمدة.'):
     (isWeb?'أندرويد: افتح الرقابة الأبوية أو أدوات حماية الأسرة الرسمية في إعدادات الجهاز لضبط فلترة الويب المناسبة.':'أندرويد: الإعدادات ← Digital Wellbeing and parental controls ← App timers ← اختر التطبيق واضبط حد الاستخدام اليومي.'));
 });
 command?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();el('guardExecute').click();}});
})();
