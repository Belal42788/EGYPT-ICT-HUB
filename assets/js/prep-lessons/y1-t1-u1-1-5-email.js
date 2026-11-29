(() => {
'use strict';
const D=JSON.parse(document.getElementById('lesson-data').textContent);if(!['installation','email','datatoai','uxui','functions','inputerrors'].includes(D.lab))return;
const box=document.getElementById('interactive-lab'),NS='http://www.w3.org/2000/svg';
function isolate(s){return s.replace(/[A-Za-z0-9_"'\[\]()=.,+<>{}@#$%&:/?!\- ]+/g,v=>/[A-Za-z0-9]/.test(v)?v.match(/^\s*/)[0]+'\u2066'+v.trim()+'\u2069'+v.match(/\s*$/)[0]:v)}
const t=p=>Array.isArray(p)?(document.documentElement.lang==='en'?p[1]:isolate(p[0])):String(p);
const E=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=t(text);if(cls)n.className=cls;return n};
const B=(id,p,fn,primary=false)=>{const n=E('button',p,'btn'+(primary?' primary':''));n.id=id;n.type='button';n.onclick=()=>{stop();fn();paint()};return n};
const S=(tag,attrs={},text)=>{const n=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;return n};
let timer=null,playing=false;function stop(){if(timer!==null)clearInterval(timer);timer=null;playing=false}
function title(a,e,na,ne){box.append(E('h3',[a,e]),E('p',[na,ne],'source-note'))}
function note(a,e){box.append(E('p',[a,e],'source-note'))}
function panel(p,cls='wb-panel'){const n=E('div',undefined,cls);if(p)n.append(E('h4',p));box.append(n);return n}
function controls(nodes){const n=E('div',undefined,'scene-actions');n.append(...nodes);box.append(n)}
function out(id,p,bad=false){const n=E('div',p,'wb-result'+(bad?' invalid':''));n.id=id;n.setAttribute('role','status');box.append(n);return n}
function select(id,p,opts,v,fn){const row=E('label',undefined,'wb-field'),n=E('select');row.htmlFor=id;row.append(E('span',p));n.id=id;for(const[value,label]of opts){const o=E('option',label);o.value=value;n.append(o)}n.value=v;n.onchange=()=>{stop();fn(n.value);paint()};row.append(n);box.append(row);return n}
function check(id,p,v,fn){const row=E('label',undefined,'wb-check'),n=E('input');n.type='checkbox';n.id=id;n.checked=v;n.onchange=()=>{stop();fn(n.checked);paint()};row.append(n,E('span',p));box.append(row);return n}
function input(id,p,v,fn){const row=E('label',undefined,'wb-field'),n=E('input');row.htmlFor=id;row.append(E('span',p));n.id=id;n.type='text';n.value=v;n.maxLength=24;n.autocomplete='off';n.spellcheck=false;n.onchange=()=>{stop();fn(n.value);paint()};row.append(n);box.append(row);return n}
function code(s){const n=E('pre',undefined,'code-block');n.dir='ltr';n.append(E('code',s));box.append(n)}
function svg(p,h=250){const n=S('svg',{viewBox:`0 0 740 ${h}`,class:'wb-svg',role:'img','aria-label':t(p)});box.append(n);return n}
function anim(n,attr,from,to){if(from!==to&&!matchMedia('(prefers-reduced-motion:reduce)').matches)n.append(S('animate',{attributeName:attr,from,to,dur:'.7s',fill:'freeze'}))}
function key(labels,active){const row=E('div',undefined,'wb3-key');labels.forEach((p,i)=>row.append(E('span',p,i===active?'active':'')));box.append(row)}
function journey(labels,phase,kind='file'){
 const g=svg(['رموز تتحرك بين مراحل المثال المحدد','Symbols moving between this example’s stages'],230),n=labels.length,xs=labels.map((_,i)=>75+i*590/(n-1));
 g.append(S('path',{d:'M75 95H665',stroke:'#375b68','stroke-width':5,fill:'none'}));xs.forEach((x,i)=>{g.append(S('rect',{x:x-48,y:42,width:96,height:108,rx:18,fill:i===phase?'#20574c':'#102d3b',stroke:i===phase?'#72e3bb':'#42616f','stroke-width':2}),S('text',{x,y:79,fill:'#d7efed','font-family':'monospace','font-size':20,'text-anchor':'middle'},String(i+1).padStart(2,'0')));if(kind==='mail')g.append(S('rect',{x:x-25,y:95,width:50,height:31,rx:3,fill:'none',stroke:'#8ae5c8','stroke-width':2}),S('path',{d:`M${x-25} 96l25 19 25-19`,fill:'none',stroke:'#8ae5c8','stroke-width':2}));else if(kind==='data')for(let k=0;k<3;k++)g.append(S('rect',{x:x-25,y:94+k*10,width:50,height:6,rx:2,fill:k===1?'#edc87d':'#73c6ba'}));else g.append(S('path',{d:`M${x-20} 94h30l11 12v24h-41zM${x+10} 94v13h11`,fill:'none',stroke:'#8ae5c8','stroke-width':2}));});
 const x=xs[Math.min(n-1,Math.max(0,phase))],token=S(kind==='mail'?'rect':'circle',kind==='mail'?{x:x-13,y:173,width:26,height:19,rx:3,fill:'#ffd67c'}:{cx:x,cy:184,r:12,fill:'#ffd67c'});anim(token,kind==='mail'?'x':'cx',xs[Math.max(0,phase-1)]-(kind==='mail'?13:0),x-(kind==='mail'?13:0));g.append(token);key(labels,phase)
}
function pause(id){return B(id,['إيقاف الحركة','Pause'],()=>stop())}
// Installation is a local state model. It never downloads, installs or prints.
const ins={source:'zip',trusted:true,compatible:true,extracted:false,phase:0,installed:false,notice:null,model:'usb',port:'usb',connected:false,driver:'none',configured:false,print:0,pnotice:null};
// All account and mail states are fictional, with fixed non-secret fields.
const mail={phase:0,parent:false,terms:false,signed:false,notice:null,send:0,delivered:false,pending:'ar',saved:'ar'};
function paintEmail(){
 const bl=(ar,en,tag='span')=>{const e=E(tag);e.dataset.ar=ar;e.dataset.en=en;e.textContent=t([ar,en]);return e};
 const ic=(name,size,color)=>{const s=E('span',undefined,'gm-ic');s.innerHTML='<svg viewBox="0 0 16 16" width="'+(size||16)+'" height="'+(size||16)+'" fill="none" stroke="'+(color||'currentColor')+'" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({
   search:'<circle cx="7" cy="7" r="4"/><path d="M10.2 10.2 14 14"/>',
   sliders:'<path d="M2.5 5h11M2.5 11h11"/><circle cx="6" cy="5" r="1.8"/><circle cx="10" cy="11" r="1.8"/>',
   help:'<circle cx="8" cy="8" r="6.2"/><path d="M6.2 6.2a1.9 1.9 0 1 1 2.7 1.8c-.7.3-.9.8-.9 1.5"/><circle cx="8" cy="11.6" r=".4" fill="currentColor"/>',
   gear:'<circle cx="8" cy="8" r="2.2"/><path d="M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2M3.6 3.6l1.4 1.4M11 11l1.4 1.4M12.4 3.6 11 5M5 11l-1.4 1.4"/>',
   apps:'<circle cx="3.5" cy="3.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="8" cy="3.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="12.5" cy="3.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="3.5" cy="8" r="1.3" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r="1.3" fill="currentColor" stroke="none"/><circle cx="12.5" cy="8" r="1.3" fill="currentColor" stroke="none"/><circle cx="3.5" cy="12.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="8" cy="12.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="12.5" cy="12.5" r="1.3" fill="currentColor" stroke="none"/>',
   burger:'<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/>',
   inbox:'<path d="M2.5 9.5v3.5a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1V9.5"/><path d="M2.5 9.5 4.6 3.4a1 1 0 0 1 .95-.7h4.9a1 1 0 0 1 .95.7l2.1 6.1"/><path d="M2.5 9.5h3.6a2 2 0 0 0 3.8 0h3.6"/>',
   send:'<path d="M14 2 7.3 8.7M14 2l-4.2 12-2.5-5.3L2 6.2z"/>',
   draft:'<path d="M4 2.5h5.5L12 5v9H4z"/><path d="M9.5 2.5V5H12"/>',
   trash:'<path d="M3 4.5h10M6.5 4V2.5h3V4M4.5 4.5l.7 9h5.6l.7-9"/>',
   pencil:'<path d="M10.8 2.4l2.8 2.8L5.3 13.5H2.5v-2.8z"/><path d="M9.6 3.6l2.8 2.8"/>',
   star:'<path d="M8 2.2l1.8 3.7 4 .6-2.9 2.9.7 4L8 11.7l-3.6 1.7.7-4L2.2 6.5l4-.6z"/>',
   mail:'<rect x="2" y="3.5" width="12" height="9" rx="1"/><path d="M2.5 4.5 8 9l5.5-4.5"/>',
   video:'<rect x="2" y="4.5" width="8" height="7" rx="1"/><path d="M10 7.5l4-2v5l-4-2"/>',
   attach:'<path d="M12.5 7.5 7 13a3 3 0 0 1-4.2-4.2l6-6A2.2 2.2 0 0 1 11.9 5.9l-6 6a1.2 1.2 0 0 1-1.7-1.7l5.5-5.5"/>',
   emoji:'<circle cx="8" cy="8" r="5.8"/><circle cx="6" cy="6.8" r=".5" fill="currentColor"/><circle cx="10" cy="6.8" r=".5" fill="currentColor"/><path d="M5.6 9.6a3 3 0 0 0 4.8 0"/>',
   close:'<path d="M4 4l8 8M12 4l-8 8"/>',
   minimize:'<path d="M4 8h8"/>',
   openinbox:'<path d="M8 2.5v4M5.5 4 8 1.5 10.5 4"/><path d="M2.5 9.5v3.5a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1V9.5"/><path d="M2.5 9.5 4.6 4.9M13.5 9.5 11.4 4.9"/><path d="M2.5 9.5h3.6a2 2 0 0 0 3.8 0h3.6"/>'
  })[name]+'</svg>';return s};
 const logo=()=>{const s=E('span',undefined,'gm-ic gm-logoic');s.innerHTML='<svg viewBox="0 0 20 20" width="26" height="26" aria-hidden="true"><path d="M2 4.5 10 11 18 4.5" fill="none" stroke="#4285f4" stroke-width="1.6"/><path d="M2 4.5V15.5h3V7.8L2 4.6z" fill="#34a853"/><path d="M18 4.5V15.5h-3V7.8l3-3.2z" fill="#fbbc04"/><path d="M2 4.5 10 11l3-2.6L2 2.6z" fill="#ea4335" opacity=".85"/><path d="M18 4.5 10 11l-3-2.6L18 2.6z" fill="#c5221f" opacity=".55"/><rect x="2" y="2.5" width="16" height="13" rx="1.5" fill="none" stroke="#5f6368" stroke-width=".8" opacity=".4"/></svg>';return s};
 title('صندوق بريد تدريبي بلا حساب أو إرسال','A practice mailbox without accounts or sending','لا تدخل اسمًا أو تاريخ ميلاد أو كلمة مرور أو رمزًا. كل العناوين من example.com المخصص للأمثلة، وكل الحقول ثابتة.','Enter no name, birth date, password or code. All addresses use reserved example.com, and all fields are fixed.');
 if(mail.composeOpen===undefined){mail.composeOpen=false;mail.composeOnce=false;mail.gearOpen=false;mail.avatarOpen=false}
 const parts=panel(['فك شفرة عنوان','Decode an address'],'wb3-address');parts.dir='ltr';for(const[p,label]of[['learner',['اسم محلي داخل هذا النطاق','Local part within this domain']],['@',['فاصل','Separator']],['example.com',['النطاق','Domain']]]){const tile=E('div');if(p==='@')tile.className='wb3-at';tile.append(E('b',p),E('small',label));parts.append(tile)}
 note('قد يتكرر learner في نطاق آخر. التفرد للاسم داخل نطاق مزود معين، وليس للاسم وحده على الإنترنت كله.','learner can exist in another domain. The local name is unique within a provider’s domain, not globally by itself.');
 const act=fn=>()=>{fn();paint()};
 const mt=p=>p[mail.saved==='en'?1:0];
 const wrap=E('div',undefined,'ml-scale'),cv=E('div',undefined,'ml-canvas gm');
 wrap.append(cv);box.append(wrap);
 const fit=()=>{const w=wrap.clientWidth||1280,ph=w<720;cv.classList.toggle('gm-phone',ph);if(ph){cv.style.transform='';cv.style.left='';wrap.style.height='';return}const s=Math.min(1,w/1280);cv.style.transform='scale('+s+')';cv.style.left=Math.max(0,(w-1280*s)/2)+'px';wrap.style.height=(720*s)+'px'};
 if(!window.__mlFit){window.__mlFit=1;addEventListener('resize',()=>{document.querySelectorAll('.ml-canvas').forEach(c=>{const p=c.parentElement,w=p.clientWidth,ph=w<720;c.classList.toggle('gm-phone',ph);if(ph){c.style.transform='';c.style.left='';p.style.height='';return}const s=Math.min(1,w/1280);c.style.transform='scale('+s+')';c.style.left=Math.max(0,(w-1280*s)/2)+'px';p.style.height=(720*s)+'px'})})}
 setTimeout(fit,0);
 if(!mail.signed){
  if(mail.phase<1)mail.phase=1;
  const bg=E('div',undefined,'gm-signin-bg');
  const card=E('div',undefined,'gm-card');
  const brand=E('div',undefined,'gm-brand');brand.append(logo());card.append(brand);
  card.append(bl('بريد تدريبي','Training Mail','h3'));
  card.append(bl('تسجيل الدخول ببطاقة ثابتة — ليس نموذج حساب حقيقي','Sign in with a fixed card - not a real account form','p'));
  const acc=E('div',undefined,'gm-account');
  const av=E('span',undefined,'gm-avatar');av.textContent='D';acc.append(av);
  const who=E('div',undefined,'gm-who');who.append(E('b','Demo Learner'),E('small','learner@example.com'));acc.append(who);card.append(acc);
  const consent=E('div',undefined,'gm-consent');
  consent.append(bl('موافقة ولي الأمر والشروط داخل السيناريو:','Parent consent and terms inside the scenario:','b'));
  const mkCheck=(id,pair,val,fn)=>{const l=E('label',undefined,'gm-check');const i=E('input');i.type='checkbox';i.id=id;i.checked=val;i.onchange=act(()=>fn(i.checked));l.append(i,bl(...pair));return l};
  consent.append(mkCheck('mail-parent',['راجع ولي الأمر ملاءمة العمر والإشراف','A parent reviewed age eligibility and supervision'],mail.parent,v=>{mail.parent=v;mail.notice=null;if(mail.parent&&mail.terms)mail.phase=Math.max(mail.phase,2)}));
  consent.append(mkCheck('mail-terms',['راجعت الشروط والخصوصية','Terms and privacy were reviewed'],mail.terms,v=>{mail.terms=v;mail.notice=null;if(mail.parent&&mail.terms)mail.phase=Math.max(mail.phase,2)}));
  card.append(consent);
  const signin=E('button',undefined,'gm-primary');signin.type='button';signin.id='mail-signin';signin.disabled=!(mail.parent&&mail.terms);
  signin.append(bl('دخول جلسة خيالية','Enter fictional session'));
  signin.onclick=act(()=>{mail.signed=true;mail.phase=3;mail.notice=['دخلت الجلسة النموذجية فقط.','Entered only the model session.']});
  card.append(signin);
  card.append(bl('لا حقل لكلمة مرور أو عمر أو هاتف. لا يُنشأ حساب لدى Google أو أي مزود.','No password, age or phone field. No account is created with Google or any provider.','small'));
  bg.append(card);cv.append(bg);
 }else{
  const win=E('div',undefined,'gm-win');
  const top=E('div',undefined,'gm-top');
  const burger=E('span',undefined,'gm-icon-btn gm-burger');burger.append(ic('burger',20));top.append(burger);
  const brandw=E('span',undefined,'gm-brandw');brandw.append(logo());const tb=E('span',undefined,'gm-topbrand');tb.textContent=mt(['بريد تدريبي','Training Mail']);brandw.append(tb);top.append(brandw);
  const search=E('div',undefined,'gm-search');search.append(ic('search',18));const st=E('span');st.textContent=mt(['ابحث في البريد (عرض فقط)','Search mail (display only)']);search.append(st);search.append(ic('sliders',18));top.append(search);
  const helpB=E('span',undefined,'gm-icon-btn gm-desk-only');helpB.append(ic('help',19));top.append(helpB);
  const gear=E('button',undefined,'gm-icon-btn');gear.type='button';gear.id='mail-gear';gear.append(ic('gear',19));gear.setAttribute('aria-label',t(['الإعدادات','Settings']));gear.onclick=act(()=>{mail.gearOpen=!mail.gearOpen;mail.avatarOpen=false});top.append(gear);
  const apps=E('span',undefined,'gm-icon-btn gm-desk-only');apps.append(ic('apps',18));top.append(apps);
  const avb=E('button',undefined,'gm-avatar gm-avatar-btn');avb.type='button';avb.id='mail-avatar';avb.textContent='D';avb.setAttribute('aria-label',t(['الحساب','Account']));avb.onclick=act(()=>{mail.avatarOpen=!mail.avatarOpen;mail.gearOpen=false});top.append(avb);
  win.append(top);
  if(mail.avatarOpen){
   const menu=E('div',undefined,'gm-menu');
   menu.append(E('b','Demo Learner'),E('small','learner@example.com'));
   const so=E('button',undefined,'gm-mini-btn');so.type='button';so.id='mail-signout';so.append(bl('خروج','Sign out'));
   so.onclick=act(()=>{Object.assign(mail,{signed:false,send:0,delivered:false,composeOpen:false,gearOpen:false,avatarOpen:false,notice:['انتهت الجلسة النموذجية. الخروج لا يحذف الحساب.','The model session ended. Signing out does not delete an account.']})});
   menu.append(so);win.append(menu);
  }
  const bodyr=E('div',undefined,'gm-body');
  const side=E('div',undefined,'gm-side');
  const composeBtn=E('button',undefined,'gm-compose');composeBtn.type='button';composeBtn.id='mail-compose-open';composeBtn.append(ic('pencil',18),bl(mt(['إنشاء رسالة','Compose']),mt(['إنشاء رسالة','Compose'])));
  composeBtn.onclick=act(()=>{mail.composeOpen=true;mail.composeOnce=true;if(mail.send===0&&!mail.delivered)mail.notice=null});
  side.append(composeBtn);
  const folder=(pair,badge,on,icon)=>{const r=E('div',undefined,'gm-folder'+(on?' on':''));r.append(ic(icon,18));r.append(bl(mt(pair),mt(pair)));if(badge)r.append(E('b',String(badge),'gm-badge'));return r};
  side.append(folder(['الوارد','Inbox'],mail.delivered?1:0,true,'inbox'));
  side.append(folder(['المُرسلة','Sent'],mail.delivered?1:0,false,'send'));
  side.append(folder(['المسودات','Drafts'],0,false,'draft'));
  side.append(folder(['المهملات','Trash'],0,false,'trash'));
  bodyr.append(side);
  const list=E('div',undefined,'gm-list');
  const tabs=E('div',undefined,'gm-tabs');
  const tabEl=(pair,icon,on)=>{const tb=E('span',undefined,'gm-tab'+(on?' on':''));tb.append(ic(icon,16));tb.append(bl(mt(pair),mt(pair)));return tb};
  tabs.append(tabEl(['الأساسية','Primary'],'inbox',true),tabEl(['اجتماعية','Social'],'apps',false),tabEl(['ترويجية','Promotions'],'emoji',false));
  list.append(tabs);
  if(mail.delivered){
   const row=E('div',undefined,'gm-row unread');
   const cb=E('span',undefined,'gm-cb');row.append(cb);
   const st2=E('span',undefined,'gm-star');st2.append(ic('star',17));row.append(st2);
   const rav=E('span',undefined,'gm-avatar sm');rav.textContent='ت';row.append(rav);
   const rc=E('div',undefined,'gm-rowc');
   const rt=E('div',undefined,'gm-rowt');rt.append(E('b',mt(['بريد تدريبي','Training Mail'])));
   const tm=E('span',undefined,'gm-time');tm.textContent='10:24';rt.append(tm);rc.append(rt);
   const rsub=E('div',undefined,'gm-rows');rsub.append(E('b',mt(['رسالة تدريبية واحدة','One practice message'])));const sn=E('span');sn.textContent=mt([' — وصلت عبر النقل الرمزي فقط',' - arrived via the symbolic transfer only']);rsub.append(sn);rc.append(rsub);
   row.append(rc);
   list.append(row);
  }else{
   const empty=E('div',undefined,'gm-empty');empty.append(ic('openinbox',52));empty.append(bl(mt(['لا رسائل بعد. افتح إنشاء رسالة وشاهد الإرسال الرمزي.','No messages yet. Open Compose and watch the symbolic send.']),mt(['لا رسائل بعد. افتح إنشاء رسالة وشاهد الإرسال الرمزي.','No messages yet. Open Compose and watch the symbolic send.'])));list.append(empty);
  }
  bodyr.append(list);
  win.append(bodyr);
  const bbar=E('div',undefined,'gm-bottombar');
  const bb1=E('span',undefined,'gm-bb on');bb1.append(ic('mail',20),bl(mt(['البريد','Mail']),mt(['البريد','Mail'])));
  const bb2=E('span',undefined,'gm-bb');bb2.append(ic('video',20),bl(mt(['الاجتماعات','Meet']),mt(['الاجتماعات','Meet'])));
  bbar.append(bb1,bb2);win.append(bbar);
  if(mail.gearOpen){
   const qs=E('div',undefined,'gm-quickset');
   qs.append(bl('الإعدادات السريعة','Quick settings','h4'));
   qs.append(bl('لغة الواجهة الداخلية، مستقلة عن لغة الدرس','Inner-interface language, independent of the lesson','p'));
   const sel=E('select');sel.id='mail-language';
   [['ar','العربية / Arabic'],['en','English / الإنجليزية']].forEach(o=>{const op=E('option',o[1]);op.value=o[0];if(mail.pending===o[0])op.selected=true;sel.append(op)});
   sel.onchange=()=>{mail.pending=sel.value};
   qs.append(sel);
   const save=E('button',undefined,'gm-primary sm');save.type='button';save.id='mail-save';save.append(bl('احفظ لغة الصندوق','Save mailbox language'));
   save.onclick=act(()=>{mail.saved=mail.pending;mail.notice=['حُفظت لغة الصندوق الداخلي فقط.','Saved the inner mailbox language only.']});qs.append(save);
   qs.append(bl('اختيار اللغة لا يحفظها وحده. زر الحفظ يغير الصندوق الداخلي فقط؛ مفتاح لغة الدرس يترجم الشرح ولا يمس الاختيار المحفوظ.','Choosing does not itself save. Save changes only the inner mailbox. The lesson language switch translates teaching text without changing the saved mailbox language.','small'));
   const rst=E('button',undefined,'gm-mini-btn');rst.type='button';rst.id='mail-reset';rst.append(bl('صفّر الصندوق والنموذج','Reset mailbox and model'));
   rst.onclick=act(()=>Object.assign(mail,{phase:0,parent:false,terms:false,signed:false,notice:null,send:0,delivered:false,pending:'ar',saved:'ar',composeOpen:false,composeOnce:false,gearOpen:false,avatarOpen:false}));
   qs.append(rst);win.append(qs);
  }
  if(mail.composeOpen){
   const dock=E('div',undefined,'gm-dock');
   const dh=E('div',undefined,'gm-dock-head');dh.append(bl(mt(['رسالة جديدة','New message']),mt(['رسالة جديدة','New message'])));
   const dhI=E('span',undefined,'gm-dock-icons');dhI.append(ic('minimize',14));
   const cx=E('button',undefined,'gm-icon-btn sm');cx.type='button';cx.id='mail-compose-close';cx.append(ic('close',13));cx.setAttribute('aria-label',t(['إغلاق','Close']));cx.onclick=act(()=>{mail.composeOpen=false});dhI.append(cx);dh.append(dhI);dock.append(dh);
   const frow=(lab,val)=>{const r=E('div',undefined,'gm-frow');r.append(E('small',lab));r.append(E('span',val));return r};
   dock.append(frow(mt(['إلى:','To:']),'teacher@example.com'));
   dock.append(frow(mt(['الموضوع:','Subject:']),mt(['مشروع خيالي','Fictional project'])));
   const body=E('div',undefined,'gm-dock-body');body.append(bl(mt(['هذه تجربة مدرسية ثابتة. لا مرفقات حقيقية.','This is a fixed school demonstration. No real attachments.']),mt(['هذه تجربة مدرسية ثابتة. لا مرفقات حقيقية.','This is a fixed school demonstration. No real attachments.'])));dock.append(body);
   const df=E('div',undefined,'gm-dock-foot');
   const sendB=E('button',undefined,'gm-primary');sendB.type='button';sendB.id='mail-send';sendB.disabled=mail.send>0&&!mail.delivered;
   sendB.textContent=mt([mail.send>0&&!mail.delivered?'يمر عبر خادم خيالي…':'إرسال رمزي',mail.send>0&&!mail.delivered?'Passing through a fictional server…':'Symbolic send']);
   sendB.onclick=()=>{if(mail.send>0&&!mail.delivered)return;mail.delivered=false;mail.send=1;paint();setTimeout(()=>{mail.send=2;paint()},650);setTimeout(()=>{mail.send=3;mail.delivered=true;mail.composeOpen=false;paint()},1300)};
   df.append(sendB);
   const dfI=E('span',undefined,'gm-dock-icons');dfI.append(ic('attach',17),ic('emoji',17));df.append(dfI);
   df.append(E('small',mt(['لا إرسال حقيقي ولا طلب شبكة.','No real sending and no network request.'])));
   dock.append(df);win.append(dock);
  }
  cv.append(win);
 }
 const steps1=[['بيانات ثابتة','Fixed details'],['عنوان توضيحي','Example address'],['مراجعة الأهل والشروط','Parent/terms review'],['جلسة نموذجية','Model session']];
 const tr1=E('div',undefined,'ml-journey');
 steps1.forEach((s2,i)=>{const c=E('span',undefined,'ml-step'+(mail.phase>i?' done':''));c.append(bl(...s2));tr1.append(c)});
 box.append(tr1);
 const steps2=[['كتابة ثابتة','Fixed compose'],['خادم خيالي','Fictional server'],['نقل رمزي','Symbolic transfer'],['صندوق خيالي','Fictional inbox']];
 const tr2=E('div',undefined,'ml-journey');
 steps2.forEach((s2,i)=>{const done=i===0?(mail.composeOnce||mail.send>0):(i===3?mail.delivered:mail.send>=i);const c=E('span',undefined,'ml-step'+(done?' done':''));c.append(bl(...s2));tr2.append(c)});
 box.append(tr2);
 note('قد يتكرر learner في نطاق آخر. مشاركة الشاشة أو البريد لا تعرض أي بيانات حقيقية من جهازك.','learner can exist in another domain. Nothing here shows any real data from your device.');
 out('mail-status',mail.notice||[mail.signed?'جلسة خيالية مفتوحة. لم يُنشأ حساب لدى Google أو أي مزود.':'لا جلسة مفتوحة. نموذج شرح فقط.',mail.signed?'Fictional session open. No Google or other provider account was created.':'No open session. Teaching model only.'],!!mail.notice&&!mail.signed);
 out('mail-send-status',mail.delivered?['وصل رمز الرسالة إلى الصندوق الخيالي فقط. لا طلب شبكة لإرسال بريد.','The message symbol reached only the fictional inbox. No network mail-send request.']:['الرسالة ثابتة ولا مرفقات حقيقية. راجع المرسل إليه والمحتوى قبل أي إرسال حقيقي.','The message is fixed with no real attachments. Review recipients/content before any real send.']);
}
function training(){return [[1,2],[2,4],[3,6],[4,ai.clean?8:9]]}
// The deliberately weak interface is contained inside a labelled prototype.
// Fixed programs, not eval or a general Python interpreter.
const fn={mode:'add',a:'3',b:'5',missing:false,phase:0,outside:false};
// A deliberately bounded decimal-string model. Unsupported Python forms are
// reported as interface limits, not invented Python ValueErrors.
function paint(){box.textContent='';paintEmail()}
window.paintLab=paint;document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){stop();paint()}});window.addEventListener('pagehide',stop);paint();
})();
