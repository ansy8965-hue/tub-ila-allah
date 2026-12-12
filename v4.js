/* V4: printed Madinah Mushaf, zero-pressure quick actions, explicit protection guidance. */
'use strict';
(function(){
 const get=id=>document.getElementById(id);
 const ideas=[
 ['التدرّج أجمل من العجلة','ابدأ بشيء يسير تستطيع الاستمرار عليه، ولا تجعل الكمال شرطًا للبداية.'],
 ['مساحة للسكينة','خصص دقائق بسيطة بعيدًا عن الإشعارات. ما يهم هو راحتك وصدق المحاولة.'],
 ['ورد قصير، أثر كبير','اجعل لك موعدًا بسيطًا مع القرآن، ولو قراءة صفحة واحدة.'],
 ['العافية في التوازن','النوم والطعام والراحة جزء من يوم متوازن، فاهتم بها كما تهتم بمهامك.'],
 ['باب الرجوع مفتوح','التعثّر لا يُلغي تقدمك؛ تستطيع البدء من جديد في أي يوم.']
 ];
 const title=get('todayMessageTitle'),body=get('todayMessageBody');let idea=Number(localStorage.getItem('tub-daily-idea')||0)%ideas.length;
 const refresh=()=>{title.textContent=ideas[idea][0];body.textContent=ideas[idea][1]};refresh();
 get('newDailyMessage').addEventListener('click',()=>{idea=(idea+1)%ideas.length;localStorage.setItem('tub-daily-idea',String(idea));refresh()});
 // The printed source is a faithful vector page. Its source and notice are linked in README.
 const image=get('mushafImage'),ayahs=get('ayahs'),status=get('readerStatus');
 const printed=get('readerPrinted'),plain=get('readerText');
 let mode=localStorage.getItem('tub-reader-mode')==='text'?'text':'printed',serial=0;
 function displayState(){printed.classList.toggle('selected',mode==='printed');plain.classList.toggle('selected',mode==='text');image.hidden=mode!=='printed'||!image.dataset.ready;ayahs.hidden=mode==='printed'&&image.dataset.ready==='true';}
 function showPrinted(page){
  const n=Math.min(604,Math.max(1,Number(page)||1));serial++;const request=serial;
  if(mode!=='printed'){displayState();status.textContent='وضع النص القابل للتحديد والتكبير';return;}
  image.dataset.ready='';image.hidden=true;ayahs.hidden=false;
  status.textContent='نجلب صورة الصفحة الأصلية…';
  const url=`https://raw.githubusercontent.com/quran-ws/quran-svg/main/mushafs/hafs/kfqc/svg/${String(n).padStart(3,'0')}.svg`;
  // Do not insert remote SVG as markup: img isolates it. Reject stale responses on quick swipes.
  const preview=new Image();preview.decoding='async';
  preview.onload=()=>{if(request!==serial||mode!=='printed'||Number(state.page)!==n)return;image.src=url;image.dataset.ready='true';image.alt=`الصفحة ${n} من المصحف الشريف برواية حفص`;image.hidden=false;ayahs.hidden=true;status.textContent='مصحف المدينة · صفحة ثابتة';};
  preview.onerror=()=>{if(request!==serial||mode!=='printed')return;image.hidden=true;image.dataset.ready='';ayahs.hidden=false;status.textContent='تعذّر جلب الصفحة المرسومة؛ عُرض النص البديل إن توفر';};
  preview.src=url;
 }
 printed.addEventListener('click',()=>{mode='printed';localStorage.setItem('tub-reader-mode',mode);showPrinted(state.page);displayState()});
 plain.addEventListener('click',()=>{mode='text';serial++;localStorage.setItem('tub-reader-mode',mode);image.hidden=true;ayahs.hidden=false;status.textContent='النص قابل للتحديد والتكبير';displayState()});
 const originalLoad=window.loadPage;
 if(typeof originalLoad==='function'){
   window.loadPage=function(page){const result=originalLoad(page);showPrinted(state.page);return result;};
 }
 document.querySelectorAll('[data-route=quran],[data-go=quran],#continueQuran').forEach(b=>b.addEventListener('click',()=>showPrinted(state.page)));
 get('readerText').addEventListener('click',()=>{if(!ayahs.querySelector('.verse'))originalLoad(state.page)});
 // Phone features are governed by the OS, not JavaScript; this is guidance, not a fake block button.
 const command=get('guardCommand'),go=get('guardExecute'),panel=get('protectionGuide');
 const isIOS=/iPhone|iPad|iPod/i.test(navigator.userAgent||'');
 go.addEventListener('click',()=>{
  const input=command.value.trim();if(!input){panel.textContent='اكتب اسم التطبيق أو نوع المواقع أولًا.';return;}
  const adult=/إباح|محتوى|مواقع|adult|porn/i.test(input);
  const social=/تيك|توك|سناب|انستا|instagram|snap|tiktok|يوتيوب|youtube/i.test(input);
  const intro='هذا طلب حماية، وليس تنفيذ حجب من داخل التطبيق. صلاحيات الجهاز هي التي تطبق الحماية فعليًا.\n\n';
  if(isIOS)panel.textContent=intro+(adult?'الآيفون: الإعدادات ← مدة استخدام الجهاز ← قيود المحتوى والخصوصية ← محتوى الويب، ثم اختر الحدّ المناسب.':'الآيفون: الإعدادات ← مدة استخدام الجهاز ← حدود التطبيقات ← إضافة حد ← اختر التطبيق وحدّد المدة، ويمكن للأسرة ضبط رمز مدة الاستخدام.');
  else panel.textContent=intro+(adult?'أندرويد: الإعدادات ← الرقابة الأبوية أو أدوات حماية الأسرة الرسمية. يمكن تفعيل فلترة محتوى موثوقة من إعدادات الجهاز حسب الدعم المتوفر.':'أندرويد: الإعدادات ← Digital Wellbeing and parental controls ← App timers ← اختر التطبيق وحدّد الحد اليومي.');
  if(!adult&&!social)panel.textContent += '\n\nيمكنك أيضًا بدء جلسة تركيز من قسم «رحلتي اليومية».';
 });
 command.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go.click()}});
 displayState();
})();
