/* Tub Ila Allah V7: concise reading UI, 30-minute opt-in reminder, private community extras. */
'use strict';
(function () {
  const by = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const arabic = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);
  if (!state.v7 || typeof state.v7 !== 'object') state.v7 = {};
  const opts = state.v7;
  opts.period = opts.period === 'evening' ? 'evening' : 'morning';
  opts.halfHour = !!opts.halfHour;
  opts.readAloud = !!opts.readAloud;
  let allShown = false;
  const adhkarTarget = by('view-adhkar')?.querySelector('.adhkar-panel');
  if (adhkarTarget) {
    const panel = document.createElement('section');
    panel.className = 'v7-adhkar-panel';
    panel.innerHTML = '<div class="v7-header"><div><small>وردك اليومي</small><h2>أذكار الصباح والمساء</h2><p>عرض مختصر، والنص الكامل محفوظ داخل كل بطاقة.</p></div><span aria-hidden="true">✳</span></div><div class="v7-tabs"><button data-v7-period="morning">أذكار الصباح</button><button data-v7-period="evening">أذكار المساء</button></div><p id="v7Source" class="v7-source">جاري تحميل القائمة…</p><div id="v7Cards" class="v7-cards"></div><button type="button" class="small-button" id="v7More" hidden>عرض المزيد</button>';
    adhkarTarget.before(panel);
    function renderQuick() {
      panel.querySelectorAll('[data-v7-period]').forEach(button => {
        const selected = button.dataset.v7Period === opts.period;
        button.classList.toggle('active', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
      const keyword = opts.period === 'morning' ? 'الصباح' : 'المساء';
      const groups = (Array.isArray(adhkarData) ? adhkarData : []).filter(group => String(group.category || '').includes(keyword));
      const selected = groups.flatMap(group => (group.array || []).map(item => ({group, item}))).filter(record => typeof record.item.text === 'string' && record.item.text.trim());
      const list = by('v7Cards');
      list.replaceChildren();
      for (const record of (allShown ? selected : selected.slice(0, 5))) {
        const group = record.group, item = record.item;
        const value = String(item.text).trim();
        const count = Math.max(1, Math.min(999, Number(item.count) || 1));
        const id = String(group.id) + '-' + String(item.id);
        const key = dayKey() + '-' + id;
        const completed = Number(state.adhkarCount[key]) || 0;
        const card = document.createElement('article');
        card.className = 'v7-dhikr';
        const preview = value.length > 68 ? value.slice(0, 68) + '…' : value;
        card.innerHTML = '<details><summary><span lang="ar">' + esc(preview) + '</span><b>اقرأ كامل الذكر</b></summary><p lang="ar" class="v7-full">' + esc(value) + '</p></details>' +
          '<div class="v7-dhikr-bottom"><span>التكرار ' + arabic(count) + '</span><button data-v7-counter="' + esc(id) + '" data-v7-max="' + count + '">' + (completed >= count ? 'اكتمل ✓' : arabic(completed) + ' / ' + arabic(count)) + '</button></div>';
        list.appendChild(card);
      }
      by('v7Source').textContent = selected.length > 2 ?
        arabic(selected.length) + ' ذكرًا · يُعرض النص كاملًا عند فتح البطاقة' :
        'مجموعة مؤقتة محدودة · يلزم اتصال الإنترنت لتحميل الأذكار الموسّعة';
      by('v7More').hidden = selected.length <= 5;
      by('v7More').textContent = allShown ? 'عرض مختصر' : 'عرض جميع الأذكار (' + arabic(selected.length) + ')';
    }
    panel.addEventListener('click', e => {
      const period = e.target.closest('[data-v7-period]');
      if (period) { opts.period = period.dataset.v7Period; allShown = false; save(); renderQuick(); return; }
      const button = e.target.closest('[data-v7-counter]');
      if (!button) return;
      const key = dayKey() + '-' + button.dataset.v7Counter;
      const max = Number(button.dataset.v7Max) || 1;
      const current = Number(state.adhkarCount[key]) || 0;
      state.adhkarCount[key] = current >= max ? 0 : current + 1;
      save(); renderQuick();
    });
    by('v7More').addEventListener('click', () => { allShown = !allShown; renderQuick(); });
    const original = renderAdhkar;
    renderAdhkar = function () { original(); renderQuick(); };
    renderQuick();
  }

  const settings = by('view-settings');
  if (settings) {
    const panel = document.createElement('section');
    panel.className = 'panel v7-reminders';
    panel.innerHTML = '<div class="v7-header"><div><small>تذكيرك الخاص</small><h2>لحظة ذكر كل نصف ساعة</h2><p>تذكير هادئ يمكنك التحكم به.</p></div><span aria-hidden="true">۞</span></div>' +
      '<label class="v7-toggle"><span><strong>ذكرني كل ٣٠ دقيقة</strong><small>عند :٠٠ و :٣٠</small></span><input id="v7HalfHour" type="checkbox"></label>' +
      '<label class="v7-toggle"><span><strong>التذكير بصوت عربي</strong><small>أثناء فتح التطبيق فقط</small></span><input id="v7ReadAloud" type="checkbox"></label>' +
      '<p class="v7-hint">الإشعارات عندما يكون التطبيق مغلقًا تحتاج إلى تفعيل صلاحية الإشعارات في نسخة الجوال. الصوت المنطوق بالخلفية غير مضمون.</p><button class="small-button accent" type="button" id="v7VoiceTest">جرّب الصوت</button>';
    const marker = settings.querySelector('.v5-permissions');
    if (marker) marker.before(panel); else settings.prepend(panel);
    by('v7HalfHour').checked = opts.halfHour;
    by('v7ReadAloud').checked = opts.readAloud;
    by('v7HalfHour').addEventListener('change', e => { opts.halfHour = e.target.checked; save(); notify(opts.halfHour ? 'تم التفعيل؛ فعّل تنبيهات الجهاز من الإعدادات إذا رغبت بإشعارات الخلفية' : 'تم إيقاف تذكير النصف ساعة'); });
    by('v7ReadAloud').addEventListener('change', e => { opts.readAloud = e.target.checked; save(); });
    by('v7VoiceTest').addEventListener('click', speakDhikr);
  }
  function speakDhikr() {
    if (!('speechSynthesis' in window)) { notify('النطق العربي غير متاح على هذا الجهاز'); return; }
    try { speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance('اذكر الله. سبحان الله وبحمده.'); utterance.lang = 'ar-SA'; utterance.rate = .88; speechSynthesis.speak(utterance); } catch { notify('تعذّر تشغيل الصوت'); }
  }
  let last = '';
  function maybeRemind() {
    if (!opts.halfHour || document.visibilityState !== 'visible') return;
    const p = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
    const time = Object.fromEntries(p.map(x => [x.type, x.value]));
    if (time.minute !== '00' && time.minute !== '30') return;
    const key = time.year + time.month + time.day + time.hour + time.minute;
    if (last === key) return;
    last = key;
    notify('اذكر الله · سبحان الله وبحمده');
    if (opts.readAloud) speakDhikr();
  }
  setInterval(maybeRemind, 20000);

  // A private journal: photos and threaded personal notes. This is not an online social network.
  const form = by('v5PostForm'), feed = by('v5PostsFeed');
  let pendingPhoto = '';
  if (form && feed) {
    const toolbar = form.querySelector('.v5-post-toolbar');
    const pick = document.createElement('div');
    pick.className = 'v7-image-pick';
    pick.innerHTML = '<label for="v7Photo" class="small-button">إرفاق صورة</label><input id="v7Photo" type="file" accept="image/jpeg,image/png,image/webp" hidden><span id="v7PhotoLabel">اختياري · تبقى محليًا</span><button id="v7PhotoClear" type="button" hidden>إزالة</button>';
    toolbar?.before(pick);
    const fileInput = by('v7Photo');
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0]; if (!file) return;
      if (file.size > 4 * 1024 * 1024) { notify('الصورة كبيرة؛ اختر أقل من ٤ ميجابايت'); fileInput.value = ''; return; }
      const url = URL.createObjectURL(file);
      try {
        const img = new Image();
        await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
        const ratio = Math.min(1, 640 / img.width, 640 / img.height);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * ratio); canvas.height = Math.round(img.height * ratio);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        pendingPhoto = canvas.toDataURL('image/jpeg', .62);
        if (pendingPhoto.length > 160000) throw Error('size');
        by('v7PhotoLabel').textContent = 'الصورة جاهزة للمنشور';
        by('v7PhotoClear').hidden = false;
      } catch { pendingPhoto = ''; by('v7PhotoLabel').textContent = 'تعذّر تحميل الصورة'; }
      finally { URL.revokeObjectURL(url); }
    });
    by('v7PhotoClear').addEventListener('click', () => { pendingPhoto = ''; fileInput.value = ''; by('v7PhotoLabel').textContent = 'اختياري · تبقى محليًا'; by('v7PhotoClear').hidden = true; });
    form.addEventListener('submit', () => {
      const image = pendingPhoto;
      if (image) setTimeout(() => {
        const posts = state.communityPosts || [];
        if (posts.length && !posts[0].image) { posts[0].image = image; save(); const firstCard = feed.querySelector('.v5-post .v7-extra'); if (firstCard) firstCard.remove(); decorate(); }
      }, 0);
      pendingPhoto = ''; fileInput.value = ''; by('v7PhotoLabel').textContent = 'اختياري · تبقى محليًا'; by('v7PhotoClear').hidden = true;
    });
    function drawComments(host, post) {
      const list = host.querySelector('.v7-comments');
      list.replaceChildren();
      for (const c of (post.comments || []).slice(-12)) {
        const item = document.createElement('div'); item.className = 'v7-comment';
        const p = document.createElement('p'); p.textContent = c.text; item.appendChild(p);
        for (const reply of (c.replies || [])) { const r = document.createElement('blockquote'); r.textContent = reply; item.appendChild(r); }
        const replyBtn = document.createElement('button'); replyBtn.type = 'button'; replyBtn.dataset.replyPost = post.id; replyBtn.dataset.replyId = c.id; replyBtn.textContent = 'رد'; item.appendChild(replyBtn);
        list.appendChild(item);
      }
    }
    function decorate() {
      for (const article of feed.querySelectorAll('.v5-post')) {
        if (article.querySelector('.v7-extra')) continue;
        const id = article.querySelector('[data-post-love]')?.dataset.postLove;
        const post = (state.communityPosts || []).find(p => p.id === id);
        if (!post) continue;
        const extra = document.createElement('div');
        extra.className = 'v7-extra';
        if (typeof post.image === 'string' && /^data:image\/jpeg;base64,/.test(post.image) && post.image.length < 160000) {
          const img = document.createElement('img'); img.className = 'v7-photo'; img.alt = 'صورة أُضيفت إلى المنشور الخاص'; img.src = post.image; extra.appendChild(img);
        }
        const actions = document.createElement('div'); actions.className = 'v7-post-actions';
        actions.innerHTML = '<button type="button" data-v7-fav="' + esc(id) + '">' + (post.bookmarked ? '★ محفوظ' : '☆ مفضلة') + '</button><span>' + arabic((post.comments || []).length) + ' تعليق خاص</span>';
        extra.appendChild(actions);
        const comments = document.createElement('div'); comments.className = 'v7-comments'; extra.appendChild(comments);
        const form = document.createElement('form'); form.className = 'v7-comment-form'; form.dataset.postComment = id;
        form.innerHTML = '<input required maxlength="240" placeholder="أضف تعليقًا على منشورك"><button type="submit">إضافة</button>';
        extra.appendChild(form); article.appendChild(extra); drawComments(extra, post);
      }
    }
    const observer = new MutationObserver(decorate); observer.observe(feed, {childList:true}); decorate();
    feed.addEventListener('click', event => {
      const fav = event.target.closest('[data-v7-fav]');
      if (fav) { const post = (state.communityPosts || []).find(p => p.id === fav.dataset.v7Fav); if (post) { post.bookmarked = !post.bookmarked; save(); fav.textContent = post.bookmarked ? '★ محفوظ' : '☆ مفضلة'; } return; }
      const reply = event.target.closest('[data-reply-post]');
      if (!reply) return;
      const post = (state.communityPosts || []).find(p => p.id === reply.dataset.replyPost);
      const comment = post?.comments?.find(c => c.id === reply.dataset.replyId);
      if (!comment) return;
      const text = prompt('اكتب ردك الخاص؛ لن يراه الآخرون');
      if (!text?.trim()) return;
      if (!Array.isArray(comment.replies)) comment.replies = [];
      if (comment.replies.length >= 4) { notify('بلغت حد الردود المحلية'); return; }
      comment.replies.push(text.trim().slice(0,200)); save(); drawComments(reply.closest('.v7-extra'), post);
    });
    feed.addEventListener('submit', event => {
      const target = event.target.closest('[data-post-comment]');
      if (!target) return; event.preventDefault();
      const post = (state.communityPosts || []).find(p => p.id === target.dataset.postComment);
      if (!post) return;
      if (!Array.isArray(post.comments)) post.comments = [];
      if (post.comments.length >= 12) { notify('بلغت حد التعليقات الخاصة'); return; }
      const input = target.querySelector('input');
      if (!input.value.trim()) return;
      post.comments.push({id:'c' + Date.now().toString(36), text:input.value.trim().slice(0,240), replies:[]});
      input.value = ''; save(); drawComments(target.closest('.v7-extra'), post);
      target.closest('.v7-extra').querySelector('.v7-post-actions span').textContent = arabic(post.comments.length) + ' تعليق خاص';
    });
  }
})();