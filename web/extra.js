(function(){
  var d=document,q=function(s){return d.querySelector(s)},vis=function(e){return e&&!e.hidden};

  // حذف دکمه‌های صفحهٔ اصلی
  ['enTalk','enWrite','vcTop','vcChat'].forEach(function(id){var e=d.getElementById(id);if(e)e.remove()});
  function rmOv(){d.querySelectorAll('.ovbtn').forEach(function(e){e.remove()})}
  rmOv();
  var mo=new MutationObserver(rmOv);mo.observe(d.body,{childList:true,subtree:true});
  setTimeout(function(){mo.disconnect()},15000);

  // ظاهر دکمه‌های بازگشت
  var st=d.createElement('style');
  st.textContent='.backtxt{width:auto!important;padding:0 12px;font-size:.9rem!important;font-weight:700;color:var(--gold)!important}'
   +'.modal-back{position:absolute;top:10px;right:10px;border:0;background:transparent;color:var(--gold);font:inherit;font-size:.88rem;font-weight:700;padding:8px 10px;border-radius:12px;z-index:2}'
   +'.chat-back{border:0;background:transparent;color:var(--gold);font:inherit;font-size:.9rem;font-weight:700;padding:8px 10px;border-radius:12px}'
   +'.chat-back[hidden]{display:none!important}'
   +'.vpn-note{margin:8px 0;padding:10px 12px;border-radius:14px;background:#fff6dd;border:1px solid #e3c77a;color:#5a4410;font-size:.86rem;line-height:1.9;text-align:center;font-weight:600;white-space:pre-line}';
  d.head.appendChild(st);

  // اطلاعیهٔ ثابت صفحهٔ اصلی
  var wl0=q('#welcome');
  if(wl0&&!q('#vpnNote')){
    var vn=d.createElement('div');vn.id='vpnNote';vn.className='vpn-note';
    vn.textContent='به‌خاطر تحریم‌ها، برای پرسیدن سؤال از کافی‌نت هوشمند باید فیلترشکن خودتان روشن باشد.\nو برای ورود به سایت‌های ایرانی، فیلترشکن خود را خاموش کنید.';
    wl0.insertBefore(vn,wl0.firstChild);
  }

  // یک مرحله عقب رفتن
  window.khBack=function(){
    var tour=q('#tourView');if(vis(tour)){var b1=q('#tSkip');if(b1)b1.click();return true}
    var sl=q('#searchLayer');if(vis(sl)){var b2=q('#searchClose');if(b2)b2.click();return true}
    var ml=q('#modalLayer');if(vis(ml)){var b3=q('#modalClose');if(b3)b3.click();return true}
    var hp=q('#histPage');if(vis(hp)){hp.hidden=true;return true}
    var sp=q('#setPage');if(vis(sp)){sp.hidden=true;return true}
    var sb=q('#sidebar');if(sb&&sb.classList.contains('open')){var b4=q('#closeMenu');if(b4)b4.click();return true}
    var w=q('#welcome');if(w&&w.hidden){var b5=q('#newChat');if(b5)b5.click();return true}
    return false;
  };
  function mk(txt,cls){var b=d.createElement('button');b.type='button';b.className=cls;b.textContent=txt;return b}

  // صفحه‌های تاریخچه و تنظیمات
  ['hBack','sBack'].forEach(function(id){var b=d.getElementById(id);if(b){b.textContent='→ بازگشت';b.classList.add('backtxt')}});

  // پنجره‌ها
  [['#modalLayer .modal','#modalClose'],['#searchLayer .modal','#searchClose']].forEach(function(p){
    var box=q(p[0]),cb=q(p[1]);if(!box||!cb)return;
    var b=mk('→ بازگشت','modal-back');b.addEventListener('click',function(){cb.click()});box.prepend(b);
  });

  // صفحهٔ گفتگو
  var top=q('.topbar'),title=q('.top-title'),w=q('#welcome');
  if(top&&title){
    var cb2=mk('→ بازگشت','chat-back');cb2.hidden=true;top.insertBefore(cb2,title);
    cb2.addEventListener('click',function(){var n=q('#newChat');if(n)n.click()});
    var upd=function(){cb2.hidden=!(w&&w.hidden)};
    if(w)new MutationObserver(upd).observe(w,{attributes:true,attributeFilter:['hidden']});
    upd();
  }

  // دکمهٔ برگشت خود گوشی
  try{
    history.pushState({kh:1},'');
    window.addEventListener('popstate',function(){if(window.khBack())history.pushState({kh:1},'')});
  }catch(e){}
})();

// تلاش دوباره برای اینترنت ضعیف
(function(){
  var of=window.fetch;
  window.fetch=function(u,o){
    if(typeof u==='string'&&u.indexOf('/api/chat')>-1){
      try{
        var bd=JSON.parse((o&&o.body)||'{}'),m=String(bd.message||'').trim();
        var reply=function(t){return Promise.resolve(new Response(JSON.stringify({answer:t,sources:[]}),{status:200,headers:{'Content-Type':'application/json'}}))};
        // سلام و احوال‌پرسی (بدون رفتن به سرور)
        var rest=m.replace(/[\u061F?!.,\u060C\u061B:\-~]/g,' ')
          .replace(/(سلام|درود|خوبی|خوبین|خوبید|چطوری|چطورید|چطورین|چطوره|چطور|حالتون|حالت|احوالت|احوال|شما|ممنون|مرسی|های|هلو|hi|hello|وقت|صبح|ظهر|عصر|شب|بخیر|عزیزم|عزیز|جان|دوست|چه|خبر)/gi,' ')
          .replace(/\s+/g,'');
        if(rest.length<2&&/(سلام|درود|های|هلو|hi|hello|خوبی|چطوری|بخیر)/i.test(m)){
          return reply('سلام! من برای جواب دادن به سؤال‌های اداری شما اینجا هستم. هر کاری دارید بپرسید.');
        }
        // پیام خیلی کوتاه یا بی‌معنی
        if(m.length<3||!/[A-Za-z\u0600-\u06FF]/.test(m)||/^(.)\1{2,}$/.test(m)){
          return reply('لطفاً فقط سؤال بپرسید.');
        }
      }catch(e){}
      var n=0;
      var go=function(){
        var c=new AbortController();
        var t=setTimeout(function(){c.abort()},30000);
        return of(u,Object.assign({},o,{signal:c.signal})).then(function(r){
          clearTimeout(t);
          if(!r.ok){
            if(r.status>=500&&n<2){n++;return go()}
          }
          return r;
        }).catch(function(e){
          clearTimeout(t);
          if(n<2){n++;return go()}
          return new Response(JSON.stringify({answer:'لطفاً فیلترشکن را روشن کنید.',sources:[]}),{status:200,headers:{'Content-Type':'application/json'}});
        });
      };
      return go();
    }
    return of.apply(this,arguments);
  };
})();

// ===== راهنمای قدم‌به‌قدم (کارت ساده داخل برنامه) =====
(function(){
  var d=document,KEY='kh_guide',card=null;
  function load(){try{var g=JSON.parse(localStorage.getItem(KEY)||'null');if(g&&Date.now()-g.t<3600000)return g}catch(e){}return null}
  function save(g){try{if(g){g.t=Date.now();localStorage.setItem(KEY,JSON.stringify(g))}else{localStorage.removeItem(KEY)}}catch(e){}}
  var st=d.createElement('style');
  st.textContent='#guideCard{position:fixed;left:10px;right:10px;z-index:9000;background:#fffdf7;border:1px solid #e3c77a;border-radius:18px;box-shadow:0 8px 28px rgba(0,0,0,.18);padding:12px 14px;font-family:inherit;direction:rtl}'
   +'#guideCard h4{margin:0 0 4px;font-size:.9rem;color:#7a5a12}'
   +'#guideCard p{margin:0 0 10px;font-size:.95rem;line-height:1.9;color:#2b2a26}'
   +'#guideCard .gr{display:flex;gap:8px;flex-wrap:wrap}'
   +'#guideCard button{border:1px solid #e3c77a;background:#fff;color:#7a5a12;font:inherit;font-size:.88rem;font-weight:700;padding:8px 12px;border-radius:12px}'
   +'#guideCard button.gp{background:linear-gradient(135deg,#e9d39e,#c9a24f);border-color:#c9a24f;color:#3f2f08}'
   +'#guideCard button:disabled{opacity:.4}';
  d.head.appendChild(st);
  function steps(n){return[
    'روی «باز کردن سایت رسمی» بزن تا سایت «'+n+'» در مرورگر باز شود.',
    'بخش ورود یا ثبت‌نام را پیدا کن. رمز و کد پیامکی را فقط خودت در سایت رسمی وارد کن.',
    'از منوی سایت، خدمت «'+n+'» را پیدا و انتخاب کن.',
    'فرم را کامل کن و پیش از ثبت نهایی، اطلاعات را یک‌بار مرور کن.',
    'شمارهٔ پیگیری یا رسید را ذخیره کن.'
  ]}
  function place(){
    if(!card)return;
    var cm=d.querySelector('.composer');
    var top=cm?cm.getBoundingClientRect().top:window.innerHeight-160;
    card.style.bottom=Math.max(8,window.innerHeight-top+8)+'px';
  }
  function openSite(h){var a=d.createElement('a');a.href='https://'+h;a.target='_blank';a.rel='noopener noreferrer';d.body.appendChild(a);a.click();a.remove()}
  // خدمت‌هایی که یک سایت رسمی مشخص ندارند: چند سایت رسمی پیشنهادی (هر کدام مستقیم باز می‌شود)
  function alt(n){
    if(/خودرو/.test(n))return[['ایران‌خودرو','ikco.ir'],['سایپا','saipa.com']];
    if(/وام|تسهیلات|ازدواج|فرزندآوری/.test(n))return[['بانک ملی','bmi.ir'],['بانک ملت','bankmellat.ir'],['بانک مسکن','bank-maskan.ir'],['بانک رفاه','bankrefah.ir']];
    return null;
  }
  function render(){
    var g=load();
    if(!g){if(card){card.remove();card=null}return}
    if(!card){card=d.createElement('div');card.id='guideCard';d.body.appendChild(card)}
    var s=steps(g.n),k=Math.min(Math.max(g.k||0,0),s.length-1);
    card.innerHTML='';
    var h=d.createElement('h4');h.textContent='راهنمای «'+g.n+'» — مرحلهٔ '+(k+1)+' از '+s.length;
    var alts=g.u?null:alt(g.n);
    var p=d.createElement('p');p.textContent=(alts&&k===0)?'سایت رسمی بانک یا شرکت مربوط را انتخاب کن تا مستقیم باز شود.':s[k];
    var r=d.createElement('div');r.className='gr';
    function btn(t,fn,cls,dis){var b=d.createElement('button');b.type='button';b.textContent=t;if(cls)b.className=cls;if(dis)b.disabled=true;b.addEventListener('click',fn);r.appendChild(b)}
    btn('بعدی',function(){g.k=k+1;save(g);render()},'gp',k>=s.length-1);
    btn('قبلی',function(){g.k=k-1;save(g);render()},'',k<=0);
    if(alts){
      alts.forEach(function(x){btn(x[0],function(){g.u=x[1];save(g);openSite(x[1]);render()})});
    }else{
      btn('باز کردن سایت رسمی',function(){
        if(g.u){openSite(g.u)}
        else{var sb=d.getElementById('searchBtn');if(sb)sb.click()}
      });
    }
    btn('بستن',function(){save(null);render()});
    card.appendChild(h);card.appendChild(p);card.appendChild(r);
    place();
  }
  // وقتی کاربر «بله، آموزش بده» را می‌زند
  d.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('button[data-tut="y"]');if(!b)return;
    var row=b.closest('.modes'),nb=row&&row.querySelector('button[data-tut="n"]');
    save({n:b.getAttribute('data-n')||'',u:(nb&&nb.getAttribute('data-u'))||'',k:0});
    render();
  },true);
  // وقتی کاربر «قدم‌به‌قدم راهنمایی‌ام کن» را می‌زند
  d.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('button[data-act="step"]');if(!b)return;
    var bub=b.closest('.bubble'),a=bub&&bub.querySelector('a.go'),u='';
    if(a){try{u=new URL(a.href).hostname}catch(x){}}
    save({n:b.getAttribute('data-sv')||'',u:u,k:0});
    render();
  },true);
  // گفتگوی جدید: کارت بسته شود
  var nc=d.getElementById('newChat');
  if(nc)nc.addEventListener('click',function(){save(null);render()});
  window.addEventListener('resize',place);
  setInterval(place,1500);
  render();
})();

// ===== اصلاح اسلاید ۵ معرفی: فقط آنچه واقعاً در برنامه هست =====
(function(){
  var sl=document.getElementById('tSlide');if(!sl)return;
  function fix(){
    var t=document.getElementById('tT'),p=document.getElementById('tP'),s=document.getElementById('tSoon');
    if(t&&p&&/دستیار روی صفحه/.test(t.textContent)){
      t.textContent='کارت راهنمای قدم‌به‌قدم';
      p.textContent='برای هر خدمت، یک کارت کوچک مرحله‌به‌مرحله می‌گوید چه کنید و سایت رسمی را برایتان باز می‌کند. رمز و کد را فقط خودتان وارد می‌کنید.';
      if(s)s.hidden=true;
      var g=document.getElementById('tStep');
      if(g&&/راهنمای روی صفحه/.test(g.textContent))g.textContent=g.textContent.replace('راهنمای روی صفحه','راهنمای قدم‌به‌قدم');
    }
  }
  new MutationObserver(fix).observe(sl,{childList:true,subtree:true,characterData:true});
  fix();
})();
