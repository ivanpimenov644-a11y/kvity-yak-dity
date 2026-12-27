{
const CATS={all:'Усі',pot:'Вазончики',tool:'Інструменти',...P.some(p=>p.old>p.price)&&{sale:'Акції'},...P.some(p=>p.isNew)&&{fresh:'Новинки'}};
/* Розділи зеленої смуги: назва і правило, які рослини показувати */
const has=(...ids)=>p=>ids.includes(p.id);
const named=(...w)=>p=>p.form==='pot'&&w.some(x=>p.name.toLowerCase().includes(x)); // за назвою, щоб нові товари самі потрапляли в розділ
const SETS={sale:['Акції',p=>p.old>p.price],fresh:['Новинки',p=>p.isNew],home:['Для дому',p=>p.cat==='indoor'],yard:['Для саду',p=>p.cat==='garden'||p.cat==='decor'],roses:['Троянди',named('троянд')],peonies:['Півонії',named('півоні')],lilies:['Лілії',p=>p.lily||named('лілія','лілії')(p)],hydr:['Гортензії',named('гортензі')],orch:['Орхідеї',named('орхіде')],succ:['Сукуленти',p=>has('cactus','echeveria','sansevieria')(p)||named('кактус','ехевер','сансев','сукулент')(p)],herbs:['Пряні',p=>has('lavender','rosemary')(p)||named('лаванд','розмарин','м’ята','базилік','чебрец')(p)],shade:['Для тіні',p=>p.light?.includes(1)]};
const LIGHT=['','півтінь','розсіяне світло','сонце'],WATER=['','рідкий','помірний','частий'];


const priceOf=p=>`${p.old>p.price?`<s><span class="vh">Стара ціна </span>${uah(p.old)}</s> `:''}${uah(p.price)}`;
const tags=p=>`<div class="tags">${p.out?'<span class="t-out">Немає в наявності</span>':(p.old>p.price?`<span class="t-sale">−${Math.round(100-p.price/p.old*100)}%</span>`:'')+(p.isNew?'<span class="t-new">Новинка</span>':'')+(p.hit?'<span class="t-hit">Хіт</span>':'')}</div>`;
const plus=p=>p.out?`<button class="plus" disabled aria-label="Немає в наявності: ${p.name}"><span>Немає</span><em>—</em></button>`:`<button class="plus" data-add="${p.id}" aria-label="У кошик: ${p.name}"><span>У кошик</span><em>+</em></button>`;
const pic=p=>p.img?`<img src="${IMG[p.img]}" alt="${p.name}" loading="lazy">`:art(p.art,p.name);

/* ===== СТАН ===== */
const $=i=>document.getElementById(i),by=i=>P.find(p=>p.id===i),uah=n=>n.toLocaleString('uk-UA')+' ₴';
const plural=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let cart=load('kvity-cart',{}),fav=load('kvity-fav',[]),form=load('kvity-form',{}),cat='all',view=null,done='';
if(!cart||typeof cart!=='object'||Array.isArray(cart))cart={};if(!Array.isArray(fav))fav=[];if(!form||typeof form!=='object')form={};
fav=fav.filter(by);for(const k in cart)if(!by(k)||by(k).out||!(cart[k]>0))delete cart[k];
let hist=load('kvity-orders',[]);if(!Array.isArray(hist))hist=[];
let seen=load('kvity-seen',[]);seen=Array.isArray(seen)?seen.filter(by):[];
let ans={light:2,water:1};

const full=()=>P.reduce((s,p)=>s+p.price*(cart[p.id]||0),0);
/* подарунок від квіточки: on = отримано, t = коли сформовано замовлення (ще добу можна його змінити зі знижкою), no = закрито */
let gift=load('kvity-gift',{});if(!gift||typeof gift!=='object')gift={};
const giftOn=()=>GIFT>0&&!!gift.on&&(!gift.t||Date.now()-gift.t<864e5),giftSum=()=>giftOn()?Math.round(full()*GIFT/100):0,total=()=>full()-giftSum();
const press=(el,k,v)=>el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset[k]===String(v)));
let tt;const toast=t=>{$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),2200)};
function sync(){store('kvity-cart',cart);store('kvity-fav',fav);const n=Object.values(cart).reduce((a,b)=>a+b,0);for(const[e,v]of[['cartN',n],['favN',fav.length]]){$(e).textContent=v;$(e).hidden=!v}$('cartBtn').ariaLabel='Кошик, товарів: '+n;$('favBtn').ariaLabel='Обране, рослин: '+fav.length}

/* ===== КАТАЛОГ ===== */
/* ===== ЩО ПОТРІБНО ДЛЯ ПОСАДКИ: [товар, навіщо] ===== */
const KIT={yard:[['trowel','Викопати лунку й підсипати землі'],['gloves','Щоб руки лишилися чистими й цілими'],['fert','Підживити, коли рослина приживеться'],['can','Добре полити після посадки']],
home:[['soil','Свіжий ґрунт для пересаджування'],['drain','На дно горщика, щоб коріння не мокло'],['fert','Підживити, коли рослина приживеться'],['gloves','Щоб руки лишилися чистими']],
dry:[['soil','Змішайте з піском або перлітом'],['drain','Сукуленти не люблять зайвої води'],['gloves','Захист від колючок і землі']],orchid:[['spray','Для вологого повітря навколо листя'],['fert','Підживлювати слабким розчином']]};
const kitOf=p=>p.form!=='pot'?[]:(KIT[p.id]||KIT[['cactus','echeveria'].includes(p.id)?'dry':p.cat==='indoor'?'home':'yard']).map(([k,w])=>[by(k),w]).filter(([x])=>x&&!x.out);
/* що беруть разом з інструментом */
const PAIR={gloves:[['trowel','Копати лунки й пересаджувати'],['fork','Розпушити землю біля рослин'],['soil','Свіжий ґрунт для пересаджування'],['pruner','Обрізати гілки й відцвілі квіти'],['fert','Підживити рослини']],
trowel:[['gloves','Щоб руки лишилися чистими й цілими'],['fork','Розпушити землю після посадки'],['soil','Підсипати в лунку або горщик'],['can','Добре полити після посадки'],['fert','Підживити, коли приживеться']],
fork:[['gloves','Щоб руки лишилися чистими й цілими'],['trowel','Копати лунки й пересаджувати'],['fert','Внести після розпушування'],['can','Полити після роботи']],
pruner:[['gloves','Захист від колючок'],['fert','Підживити після обрізування'],['fork','Розпушити землю біля куща']],
can:[['fert','Розвести у воді й полити'],['spray','Для рослин, які люблять вологе повітря'],['soil','Оновити ґрунт у горщику'],['drain','Щоб зайва вода не стояла в горщику']],
spray:[['can','Для поливу під корінь'],['fert','Підживити рослини'],['soil','Оновити ґрунт у горщику']],
soil:[['drain','На дно горщика, щоб коріння не мокло'],['trowel','Зручно насипати й пересаджувати'],['gloves','Щоб руки лишилися чистими'],['fert','Підживити, коли приживеться']],
drain:[['soil','Поверх дренажу'],['trowel','Зручно насипати й пересаджувати'],['gloves','Щоб руки лишилися чистими'],['fert','Підживити, коли приживеться']],
fert:[['can','Розвести й полити'],['gloves','Захистити руки'],['spray','Для догляду за листям'],['fork','Розпушити землю перед підживленням']]};
const pairOf=p=>(PAIR[p.id]||[]).map(([k,w])=>[by(k),w]).filter(([x])=>x&&!x.out);
const kitRow=([x,w])=>`<div class="kr"><button class="t" style="background:${x.bg||''}" data-open="${x.id}" aria-label="Відкрити: ${x.name}">${pic(x)}</button><div><h3>${x.name}</h3><p>${w}</p><b>${priceOf(x)}</b></div>${cart[x.id]?`<button class="ku on" data-less="${x.id}" aria-label="Прибрати: ${x.name}">✓ Додано</button>`:`<button class="ku" data-more="${x.id}" aria-label="Додати: ${x.name}">+ Додати</button>`}</div>`;
const card=p=>`<article class="card${p.out?' out':''}">${tags(p)}<button class="ph" style="background:${p.bg||'#eaf5e3'}" data-open="${p.id}" aria-label="Відкрити: ${p.name}">${pic(p)}${p.video?'<span class="vd">▶ Відео</span>':''}</button><button class="like" data-fav="${p.id}" aria-label="В обране: ${p.name}" aria-pressed="${fav.includes(p.id)}">${fav.includes(p.id)?'♥':'♡'}</button><h3><button data-open="${p.id}">${p.name}</button></h3><p class="lat">${p.form==='tool'?p.lat:`<span lang="la">${p.lat}</span>`}<br><span class="fm">${p.size}</span></p><div class="buy"><b>${priceOf(p)}</b>${plus(p)}</div></article>`;
let shown=''; // на телефоні спершу видно 8 товарів, решта за кнопкою
function grid(){const tl=cat==='tool';$('catT').textContent=tl?'Усе для посадки':cat==='sale'?'Акції':cat==='fresh'?'Новинки':'Оберіть, хто житиме з вами';$('light').hidden=tl;if(tl){$('light').value='0';}
const q=$('q').value.trim().toLowerCase(),l=+$('light').value,s=$('sort').value;
let r=P.filter(p=>(cat==='all'||(SETS[cat]?SETS[cat][1](p):p.form===cat))&&(!$('inst').checked||!p.out)&&(!l||p.light?.includes(l))&&(p.name+' '+p.lat).toLowerCase().includes(q));r=[...r].sort((a,b)=>!s?!!a.out-!!b.out||!!b.img-!!a.img:s==='up'?a.price-b.price:b.price-a.price);
$('grid').innerHTML=r.map(card).join('')||'<p style="grid-column:1/-1">Нічого не знайшлося. Змініть назву або приберіть один із фільтрів.</p>';
const now=[cat,q,l,s,$('inst').checked].join('|');if(now!==shown){shown=now;$('grid').classList.toggle('short',r.length>10)}$('more').hidden=!$('grid').classList.contains('short');$('more').textContent=`Показати ще ${r.length-8}`;
$('found').textContent=`${r.length} ${plural(r.length,'товар','товари','товарів')}. Ціни, знижки, розміри й наявність наведено як приклад.`;const sc=$('setChip');sc.hidden=!SETS[cat]||!!CATS[cat];if(!sc.hidden){sc.dataset.cat=cat;sc.textContent=SETS[cat][0]}else sc.dataset.cat='';press($('cats'),'cat',cat);$('bar').querySelectorAll('[data-go]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.go===cat))}
$('cats').innerHTML=Object.entries(CATS).map(([k,v])=>`<button data-cat="${k}">${v}</button>`).join('')+'<button id="setChip" hidden></button>';
const goBtn=(k,t)=>`<button data-go="${k}">${t}</button>`;
$('bar').innerHTML=(CATS.sale?'<button class="hotb" data-go="sale">Акції</button>':'')+[...CATS.fresh?['fresh']:[],'pot','home','yard','tool',...Object.keys(SETS).filter(k=>!['sale','fresh','home','yard'].includes(k))].map(k=>goBtn(k,CATS[k]||SETS[k][0])).join('')+'<a href="#pidbir">Підбір</a>';if(!CATS.sale)document.querySelector('.util .deal').innerHTML='Усе для посадки <button data-go="tool">тут</button>';
$('cats').onclick=e=>{const b=e.target.closest('button');if(b){cat=b.dataset.cat;grid()}};
$('more').onclick=()=>{$('grid').classList.remove('short');$('more').hidden=true;$('grid').children[8]?.querySelector('button')?.focus({preventScroll:true})};
for(const i of['q','light','sort','inst'])$(i).addEventListener('input',grid);

/* ===== БАНЕР, ЩО ГОРТАЄТЬСЯ ===== */
{const WALL={'peony-pink':['#fde3ea','#f0cdb4','#f6d9b8',1.3],'hydrangea':['#e6f4dc','#9fae7d','#a9ae7e',1.46],'lavender':['#ece4fa','#e1cbb1','#dfcab9',1.05],'rose':['#fde8dc','#c9b088','#6c6b2e',1.5],'lily-white':['#e6f4dc','#a1a579','#cdce97',1.6],'lily-pink':['#fdf1dc','#efd8bb','#f6debc',1.2]}; // фон слайда: світлий край, стіна ліворуч, стіна праворуч, яскравість фото
const hero=$('start'),low=a=>a.map(p=>p.name.toLowerCase()).join(', '),S=[];
const sale=P.filter(p=>p.old>p.price&&!p.out),fresh=P.filter(p=>p.isNew&&!p.out),ph=a=>a.find(p=>p.img&&WALL[p.id]);
if(ph(sale))S.push([ph(sale),`Знижки до ${Math.max(...sale.map(p=>Math.round(100-p.price/p.old*100)))}%`,`Зараз дешевше: ${low(sale)}.`,'sale','Дивитися акції']);
if(ph(fresh))S.push([ph(fresh),'Новинки вже тут',`Щойно в каталозі: ${low(fresh)}.`,'fresh','Дивитися новинки']);
if(by('peony-pink'))S.push([by('peony-pink'),'Час для пишного саду','Півонії, лілії, троянди й гортензії, які радуватимуть не один рік.','yard','Обрати для саду']);
hero.insertAdjacentHTML('beforeend',S.map(([p,t,d,go,b])=>{const w=WALL[p.id];return `<div class="slide" inert style="--a:${w[0]};--l:${w[1]};--r:${w[2]};--b:${w[3]}"><div class="in"><div class="tx"><h2>${t}</h2><p>${d}</p><div class="row"><button class="btn" data-go="${go}">${b}</button><button class="btn ghost" data-open="${p.id}">${p.name}</button></div></div><figure><img src="${IMG[p.img]}" alt="${p.name}"></figure></div></div>`}).join('')+`<div class="nav"><button data-n="-1" aria-label="Попередній банер"><svg viewBox="0 0 24 24"><path d="M14.500 6l-6 6 6 6"/></svg></button>${[0,...S].map((_,i)=>`<button class="dot" data-i="${i}" aria-label="Банер ${i+1}"></button>`).join('')}<button data-n="1" aria-label="Наступний банер"><svg viewBox="0 0 24 24"><path d="M9.500 6l6 6-6 6"/></svg></button></div>`);
/* квіти на фоні: [ліворуч %, згори %, висота px, нахил, d = далека й розмита, w = лише широкий екран] */
const SPOT=[[87,-14,230,-8,''],[96,-2,200,10,'d'],[80,-10,170,6,'d w'],[92,24,260,6,''],[82,34,210,-10,'w'],[99,48,210,-6,'d'],[87,62,240,8,''],[79,72,190,-4,'d w'],[95,76,240,-12,''],
[52,70,170,-8,'d'],[46,82,190,10,''],[39,92,150,-6,'d'],[31,94,140,8,'d w'],[-5,58,210,-10,'w'],[-3,86,210,8,'w'],[5,92,160,-6,'d w'],[-4,-16,170,12,'d w'],[47,-16,140,-10,'d w']];
const KIND=[['troianda','liliia-bila','troianda','hortenziia2'],['troianda','pivoniia-kvitka','liliia-bila','troianda'],['liliia-bila','troianda','hortenziia','pivoniia-kvitka'],['liliia-bila','troianda','hortenziia2','troianda']];
hero.querySelectorAll('.slide').forEach((x,i)=>{const k=KIND[i%KIND.length];x.insertAdjacentHTML('afterbegin',`<div class="fl" aria-hidden="true">${SPOT.map(([l,t,h,r,c],j)=>{const n=k[(j+(j>>2))%k.length],far=c.includes('d')&&n!=='pivoniia-kvitka';return `<img class="${c}" src="img/fon-${n}${far?'-dal':''}.webp" alt="" style="left:${l}%;top:${t}%;height:${h}px;--r:${r}deg;animation-delay:${-j*1.3}s">`}).join('')}</div>`)});
const sl=[...hero.querySelectorAll('.slide')],dots=[...hero.querySelectorAll('.dot')],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let at=0,tm,busy=false;
const later=ms=>{clearTimeout(tm);if(!calm)tm=setTimeout(()=>{if(busy||document.hidden||$('dlg').open)later(800);else show(at+1)},ms)};
const show=(i,ms=4500)=>{at=(i+sl.length)%sl.length;sl.forEach((x,k)=>{x.classList.toggle('on',k===at);x.inert=k!==at});dots.forEach((x,k)=>x.setAttribute('aria-current',k===at));later(ms)};
hero.querySelector('.nav').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.i?+b.dataset.i:at+ +b.dataset.n,7000)};
hero.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')busy=!!e.target.closest('.row .btn')});hero.addEventListener('pointerleave',()=>busy=false);
hero.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))busy=true});hero.addEventListener('focusout',()=>busy=false);
let sx=0,sy=0;hero.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});hero.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)show(at+(dx<0?1:-1),7000)},{passive:true});
show(0)}

/* ===== ПІДБІР ===== */
const QUIZ=[['light','Скільки світла в кімнаті?',[[1,'Мало'],[2,'Світло, без сонця'],[3,'Сонячне вікно']]],['water','Як часто готові поливати?',[[1,'Коли згадаю'],[2,'Раз на тиждень'],[3,'Хоч щодня']]]];
$('quiz').innerHTML=QUIZ.map(([k,t,o])=>`<fieldset data-q="${k}"><legend>${t}</legend><div class="pick">${o.map(([v,n])=>`<button data-v="${v}">${n}</button>`).join('')}</div></fieldset>`).join('');
function shelf(){document.querySelectorAll('[data-q]').forEach(f=>press(f,'v',ans[f.dataset.q]));
const r=P.filter(p=>p.cat==='indoor'&&!p.out).map(p=>{const dl=Math.min(...p.light.map(x=>Math.abs(x-ans.light))),dw=p.water-ans.water,n=[];if(dl)n.push(Math.min(...p.light)>ans.light?'потрібно більше світла':'поставте далі від сонця');if(dw)n.push(dw>0?'поливати треба частіше':'поливати треба рідше');return{p,s:dl*3+(dw>0?dw*2:-dw),n:n.join(', ')||'підходить за всіма умовами'}}).sort((a,b)=>a.s-b.s).slice(0,3);
$('shelf').innerHTML=r.map(({p,n})=>`<button data-open="${p.id}">${pic(p)}<span class="bd"><h3>${p.name}</h3><b>${priceOf(p)}</b><span class="small">${n[0].toUpperCase()+n.slice(1)}</span></span></button>`).join('')}
$('quiz').onclick=e=>{const b=e.target.closest('button');if(b){ans[b.closest('[data-q]').dataset.q]=+b.dataset.v;shelf()}};

/* ===== РОЗДІЛИ ===== */
$('forms').innerHTML=[['home','monstera','Для дому','Кімнатні вазончики: від невибагливої сансевієрії до орхідеї.','Дивитися для дому'],['yard','hosta','Для саду','Півонії, лілії, троянди, гортензії та пряні трави в горщиках.','Дивитися для саду'],['shade','calathea','Для тіні','Рослини, яким вистачить півтіні.','Дивитися для тіні'],['tool','tools','Інструменти','Рукавички, совок, секатор, лійка, ґрунт, добриво і дренаж.','Усе для посадки']].map(([k,a,t,d,b])=>`<button data-go="${k}">${art(a)}<h3>${t}</h3><p>${d}</p><b>${b}</b></button>`).join('');

/* ===== МІСЯЦІ (для «Цвіте» в картці товару) ===== */
const M=['січень','лютий','березень','квітень','травень','червень','липень','серпень','вересень','жовтень','листопад','грудень'];

/* ===== ГАЛЕРЕЯ БАЖАНЬ: [товар із фото, бажання] ===== */
const WISH=[['peony-pink','Хочу пишності'],['lavender','Хочу аромату'],['rose','Хочу квітів усе літо'],['hydrangea','Хочу цвіту до осені'],['lily-white','Хочу урочистості'],['lily-pink','Хочу яскравості']].filter(([k])=>by(k)?.img&&by(k).bloom);
const more=P.filter(p=>p.form==='pot').length-WISH.length;
$('gal').innerHTML=WISH.map(([k,w],i)=>{const p=by(k);return `<article class="gp${i?'':' on'}"><img class="pc" src="${IMG[p.img]}" alt="${p.name}"><button class="tap" aria-expanded="${!i}"><span>${w}</span></button><div class="inf"><h3>${w}</h3><p><b>${p.name}.</b> ${p.desc}</p><p>Цвіте ${M[p.bloom[0]-1]}–${M[p.bloom.at(-1)-1]}, ${p.out?'зараз немає в наявності':priceOf(p)}</p><div class="row"><button class="btn" data-go="yard">До каталогу</button><button class="btn ghost" data-open="${k}">Докладніше</button></div></div></article>`}).join('')+`<article class="gp tl"><svg class="pc" viewBox="0 0 600 580" preserveAspectRatio="xMidYMin slice" role="img" aria-label="Лійка, совок і садові рукавички"><g transform="translate(-6 40) scale(.8)">${ART.can()}</g><g transform="translate(110 0) scale(.95)">${ART.trowel()}</g><g transform="translate(290 62) scale(.8)">${ART.gloves()}</g></svg><button class="tap" aria-expanded="false"><span>Хочу садити</span></button><div class="inf"><h3>Хочу садити</h3><p><b>Інструменти.</b> Рукавички, совок, секатор, лійка, ґрунт, добриво і дренаж: усе, щоб узятися до справи.</p><p>Від ${uah(Math.min(...P.filter(p=>p.form==='tool').map(p=>p.price)))}</p><div class="row"><button class="btn" data-go="tool">До інструментів</button></div></div></article><button class="all" data-go="pot"><span><b>+${more}</b>${plural(more,'вазончик чекає','вазончики чекають','вазончиків чекають')} на вас у каталозі</span><u>Подивитися всіх</u></button>`;
const wish=e=>{const t=e.target.closest('.gp');if(!t||t.classList.contains('on'))return;$('gal').querySelectorAll('.gp').forEach(x=>{x.classList.toggle('on',x===t);x.querySelector('.tap').setAttribute('aria-expanded',x===t)})};
$('gal').addEventListener('click',wish);let wt;$('gal').addEventListener('pointerover',e=>{clearTimeout(wt);if(e.pointerType==='mouse')wt=setTimeout(()=>wish(e),140)});$('gal').addEventListener('pointerleave',()=>clearTimeout(wt));

/* ===== РУХОМА СТРІЧКА: belt(стрічка, секція, картки, ширина картки) ===== */
const calmBelt=matchMedia('(prefers-reduced-motion:reduce)').matches;
function belt(box,sec,html,wide,x0=0){const N=html.length,times=Math.max(2,Math.ceil(3000/(N*wide))+1);
box.innerHTML=html.join('');for(let c=1;c<times;c++)for(const h of html){box.insertAdjacentHTML('beforeend',h);const e=box.lastElementChild;e.setAttribute('aria-hidden','true');e.querySelectorAll('button,a').forEach(b=>b.tabIndex=-1)}
let x=x0,last=0,hold=0,over=false,seen=false;box.scrollLeft=x0;
const lap=()=>box.children[N].offsetLeft-box.children[0].offsetLeft,wait=ms=>{hold=performance.now()+ms};
const tick=t=>{if(!box.isConnected||!seen)return;const dt=Math.min(50,t-last);last=t;const l=lap();if(l>0&&!calmBelt&&!over&&t>hold&&!$('dlg').open){if(Math.abs(box.scrollLeft-x)>2)x=box.scrollLeft;x+=dt*.045;if(x>=l)x-=l;box.scrollLeft=x}requestAnimationFrame(tick)};
const io=new IntersectionObserver(e=>{if(!box.isConnected)return io.disconnect();const v=e.at(-1).isIntersecting;if(v&&!seen){seen=true;last=performance.now();requestAnimationFrame(tick)}else if(!v)seen=false});io.observe(sec);
box.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')over=true});box.addEventListener('pointerleave',()=>over=false);
box.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))over=true});box.addEventListener('focusout',()=>over=false);
for(const t of['touchstart','touchmove'])box.addEventListener(t,()=>wait(4000),{passive:true});box.addEventListener('wheel',()=>wait(1500),{passive:true});
sec.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{const l=lap(),w=box.children[1].offsetLeft-box.children[0].offsetLeft,d=+b.dataset.h;wait(2500);if(d<0&&box.scrollLeft<w)box.scrollLeft+=l;else if(d>0&&box.scrollLeft>=l)box.scrollLeft-=l;box.scrollBy({left:d*w,behavior:calmBelt?'auto':'smooth'})})}
{const H=P.filter(p=>p.hit&&!p.out);if(!H.length)$('hity').hidden=true;else belt($('hits'),$('hity'),H.map(p=>`<article class="hc"><button class="hp" data-open="${p.id}" style="background:${p.bg||'#eaf5e3'}" aria-label="Відкрити: ${p.name}">${pic(p).replace(' loading="lazy"','')}</button><div><h3><button data-open="${p.id}">${p.name}</button></h3><p>${p.size}</p><b>${priceOf(p)}</b><button class="plus" data-add="${p.id}" aria-label="У кошик: ${p.name}">У кошик</button></div></article>`),400)}

/* ===== ПАНЕЛЬ: картка, обране, кошик ===== */
const contact=()=>[SHOP.phone&&`<a href="tel:${SHOP.phone}">${SHOP.phone}</a>`,SHOP.telegram&&`<a href="https://t.me/${SHOP.telegram}">Telegram: @${SHOP.telegram}</a>`,SHOP.email&&`<a href="mailto:${SHOP.email}">${SHOP.email}</a>`,SHOP.address&&`<span>${SHOP.address}</span>`].filter(Boolean).join('');
$('contacts').innerHTML='<dl>'+[['Телефон',SHOP.phone,'tel:'+SHOP.phone,'0 (00) 000-00-00'],['Telegram',SHOP.telegram&&'@'+SHOP.telegram,'https://t.me/'+SHOP.telegram,'ваш Telegram'],['Instagram',SHOP.instagram&&'@'+SHOP.instagram,'https://instagram.com/'+SHOP.instagram,'ваш Instagram'],['Пошта',SHOP.email,'mailto:'+SHOP.email,'ваша пошта'],['Самовивіз',SHOP.address?SHOP.pickup+', '+SHOP.address:SHOP.pickup,'',''],['Години',SHOP.hours,'','коли ви працюєте']].map(([t,v,h,no])=>`<div><dt>${t}</dt><dd class="${v?'':'no'}">${v?(h?`<a href="${h}">${v}</a>`:v):no}</dd></div>`).join('')+'</dl>';
$('copy').textContent='© '+new Date().getFullYear()+' Квіти як діти';$('byePic').src=IMG.lavender;
const order=()=>['Добрий день! Хочу замовити:',...P.filter(p=>cart[p.id]).map(p=>`• ${p.name} × ${cart[p.id]} — ${uah(p.price*cart[p.id])}`),...(giftSum()?[`Подарунок від квіточки −${GIFT}%: −${uah(giftSum())}`]:[]),'Разом: '+uah(total()),'',`Ім’я: ${form.fName}`,`Телефон: ${form.fPhone}`,`Отримання: ${form.fWay==='Самовивіз'?'Самовивіз, '+SHOP.pickup:'Доставка поштою'+(form.fCity?', '+form.fCity:'')}`,form.fNote?'Коментар: '+form.fNote:''].join('\n').trim();
const wayUi=()=>{if(!$('fWay'))return;const p=$('fWay').value==='Самовивіз';$('cityL').hidden=p;$('pickN').hidden=!p};
function draw(){if(!view)return;const[m,id]=view,b=$('dB');
if(m==='add'){const p=by(id),k=kitOf(p),rest=k.filter(([x])=>!cart[x.id]);$('dT').textContent='Додано в кошик';b.innerHTML=`<div class="ok"><div class="t" style="background:${p.bg||''}">${pic(p)}</div><div><b>✓ ${p.name}</b><span>${p.size}, ${uah(p.price)}</span></div></div><h3 class="kh">Щоб посадити, знадобиться</h3>${k.map(kitRow).join('')}${rest.length>1?`<button class="btn ghost kall" data-all="${rest.map(([x])=>x.id).join(' ')}">Додати все за ${uah(rest.reduce((a,[x])=>a+x.price,0))}</button>`:''}<div class="kf"><p><span>У кошику${giftSum()?`, зі знижкою ${GIFT}%`:''}</span><b>${uah(total())}</b></p><button class="btn" data-cart>Перейти до кошика</button><button class="btn ghost" data-shut>Купувати далі</button></div>`}
else if(m==='fav'){$('dT').textContent='Обране';b.innerHTML=fav.map(by).map(p=>`<div class="ln"><button class="t" style="background:${p.bg||''}" data-open="${p.id}" aria-label="Відкрити: ${p.name}">${pic(p)}</button><div><h3>${p.name}</h3>${priceOf(p)}<br><button class="rm" data-fav="${p.id}">Прибрати</button></div>${plus(p)}</div>`).join('')||'<p>Натисніть на сердечко біля рослини, і вона з’явиться тут.</p>'}
}
const open=(m,id)=>{if(m==='cart')return goCart();view=[m,id];draw();if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0},redraw=()=>{const y=$('dlg').scrollTop;draw();$('dlg').scrollTop=y;if(onPage==='cart')drawCart()};
$('cartBtn').onclick=$('openCart').onclick=()=>open('cart');$('favBtn').onclick=()=>open('fav');$('dX').onclick=()=>$('dlg').close();$('dlg').addEventListener('close',()=>{view=null;if(onPage==='cart')drawCart()});$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))$('dlg').close()});
document.addEventListener('input',e=>{if(/^f[A-Z]/.test(e.target.id)){$('fErr').hidden=true;form[e.target.id]=e.target.value;store('kvity-form',form);if(e.target.id==='fName')face();if(e.target.id==='fWay')wayUi()}});
document.addEventListener('submit',e=>{if(!['oForm','aForm','dForm'].includes(e.target.id))return;e.preventDefault();if(e.target.id!=='oForm')return;const bad=!form.fName?.trim()?['fName','Впишіть ім’я.']:(form.fPhone||'').replace(/\D/g,'').length<10?['fPhone','Перевірте телефон: потрібно щонайменше 10 цифр.']:form.fWay!=='Самовивіз'&&!form.fCity?.trim()?['fCity','Впишіть місто та відділення або оберіть самовивіз.']:null;if(bad){$('fErr').hidden=false;$('fErr').textContent=bad[1];$(bad[0]).focus();return}done=order();hist=[{d:new Date().toLocaleDateString('uk-UA'),t:done,i:{...cart},s:total()},...hist].slice(0,10);store('kvity-orders',hist);if(giftOn()&&!gift.t){gift.t=Date.now();store('kvity-gift',gift)}drawCart();jump(0)});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(d.open)goItem(d.open);
if(d.add&&!by(d.add).out){cart[d.add]=(cart[d.add]||0)+(+d.n||1);sync();const ap=by(d.add);if(onPage==='cart'&&!$('dlg').open){const y=$('recs')?.getBoundingClientRect().top;drawCart();const z=$('recs')?.getBoundingClientRect().top;if(z!=null)scrollBy({top:z-y,behavior:'instant'});toast(ap.name+': додано в кошик')}else if(!('buy'in d)&&kitOf(ap).some(([x])=>!cart[x.id])){open('add',ap.id)}else if($('dlg').open||'buy'in d){open('cart')}else toast(by(d.add).name+': додано в кошик')}
if(d.fav){fav=fav.includes(d.fav)?fav.filter(x=>x!==d.fav):[...fav,d.fav];sync();document.querySelectorAll(`.like[data-fav="${d.fav}"]`).forEach(x=>{const on=fav.includes(d.fav);x.setAttribute('aria-pressed',on);x.textContent=on?'♥':'♡'});if(view)redraw();else if(onPage==='acc'){drawAcc();$('page').querySelector(`.like[data-fav="${d.fav}"]`)?.focus({preventScroll:true})}}
if(d.more||d.less||d.all){if(d.less)delete cart[d.less];else for(const k of(d.more||d.all).split(' '))cart[k]=(cart[k]||0)+1;sync();redraw();document.querySelector(`dialog[open] [data-less="${d.more}"],dialog[open] [data-more="${d.less}"],#page .cl [data-c="${d.more}"]`)?.focus({preventScroll:true})}
if('cart'in d)open('cart');if('shut'in d)$('dlg').close();
if(d.c){cart[d.c]+=+d.d;if(cart[d.c]<1)delete cart[d.c];sync();redraw();document.querySelector(`#page [data-c="${d.c}"][data-d="${d.d}"]`)?.focus({preventScroll:true})}
if('form'in d)$('oForm').scrollIntoView({behavior:'instant',block:'start'});
if(b.id==='oBack'){done='';drawCart();jump(0)}
if(b.id==='oCopy'){const t=$('oText');const no=()=>{t.focus();t.select();b.textContent='Текст виділено, скопіюйте його'};navigator.clipboard?.writeText(t.value).then(()=>b.textContent='Скопійовано',no)??no()}});

const start=d=>{if(d?.ans){ans=d.ans;cat=d.cat;$('q').value=d.q||'';$('light').value=d.light||'0';$('sort').value=d.sort||'';}sync();grid();shelf();if(d?.view){open(...d.view);if(d.done){done=d.done;draw()}}};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({ans,cat,q:$('q').value,light:$('light').value,sort:$('sort').value,view,done}));
start({});try{if(hot?.ready)hot.ready(d=>{if(d?.ans)start(d)});else if(hot?.data?.ans)start(hot.data)}catch{}

/* ===== СТОРІНКА ТОВАРУ: адреса #tovar-назва ===== */
const TITLE=document.title,main=document.querySelector('main'),jump=y=>scrollTo({top:y,behavior:'instant'});let onPage=null,homeY=0;
const ICON={light:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400"/>',water:'<path d="M12 3.500c4 4.500 6 7.500 6 10.500a6 6 0 0 1-12 0c0-3 2-6 6-10.500z"/>',bloom:'<circle cx="12" cy="12" r="2.500"/><path d="M12 9.500c-3-3-2-6 0-6s3 3 0 6zM12 14.500c-3 3-2 6 0 6s3-3 0-6zM9.500 12c-3-3-6-2-6 0s3 3 6 0zM14.500 12c3-3 6-2 6 0s-3 3-6 0z"/>',size:'<path d="M6 9h12l-1.500 11h-9zM5 6h14v3H5z"/>',box:'<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>',pay:'<rect x="3.500" y="6" width="17" height="12" rx="2.500"/><path d="M3.500 10h17"/>',leaf:'<path d="M5 19c0-9 5-14 14-14 0 9-5 14-14 14zM5 19l7-7"/>'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`,cap=t=>t[0].toUpperCase()+t.slice(1);
const LONG={light:['','Вистачить півтіні: місце трохи далі від вікна або північний бік.','Поставте у світле місце без прямого полуденного сонця.','Любить сонце: південне або західне вікно, у саду відкрите місце.'],water:['','Поливайте рідко, коли ґрунт повністю просохне.','Поливайте, коли верхній шар ґрунту підсохне.','Тримайте ґрунт злегка вологим, але без застою води.']};
const secOf=p=>p.form==='tool'?['tool','Інструменти']:p.cat==='indoor'?['home','Вазончики для дому']:['yard','Вазончики для саду'];
const media=p=>[{t:'main'},...(p.photos||[]).filter(k=>IMG[k]).map(k=>({t:'photo',k})),...(p.video?[{t:'video'}]:[])];
const ytId=u=>(String(u).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{6,})/)||[])[1];
const shot=(m,p)=>{if(m.t==='photo')return `<img src="${IMG[m.k]}" alt="${p.name}">`;if(m.t==='main')return pic(p).replace(' loading="lazy"','');
const y=ytId(p.video);if(y){const link=`https://www.youtube.com/watch?v=${y}`;return window.claude?`<div class="yt">${pic(p)}<a class="btn" href="${link}" target="_blank" rel="noopener">▶ Дивитися на YouTube</a></div>`:`<iframe src="https://www.youtube-nocookie.com/embed/${y}?autoplay=1&playsinline=1" title="Відео: ${p.name}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`}
return `<video src="${VIDEO[p.video]||esc(p.video)}" ${p.img?`poster="${IMG[p.img]}"`:''} controls autoplay muted playsinline loop aria-label="Відео: ${p.name}"></video>`};
const thumbs=p=>{const a=media(p);return a.length<2?'':`<div class="ths" role="group" aria-label="Фото та відео">${a.map((m,i)=>`<button data-m="${i}" aria-pressed="${!i}" aria-label="${m.t==='video'?'Відео':'Фото '+(i+1)}">${m.t==='photo'?`<img src="${IMG[m.k]}" alt="">`:pic(p).replace(/alt="[^"]*"/,'alt=""')}${m.t==='video'?'<span class="pl">▶</span>':''}</button>`).join('')}</div>`};
function pageHtml(p){const[sk,sn]=secOf(p),plant=p.form==='pot',i=P.indexOf(p),bl=p.bloom&&`${M[p.bloom[0]-1]}–${M[p.bloom.at(-1)-1]}`,li=plant&&cap(p.light.map(x=>LIGHT[x]).join(', '));
const quick=[plant&&['light','Світло',li],plant&&['water','Полив',cap(WATER[p.water])],bl&&['bloom','Цвіте',cap(bl)],['size','Розмір',p.size]].filter(Boolean);
const specs=[['Артикул','КД-'+String(i+1).padStart(3,'0')],['Розділ',sn],plant?p.lat&&['Латинська назва',`<span lang="la">${p.lat}</span>`]:['Призначення',cap(p.lat)],['Розмір',p.size],plant&&['Освітлення',li],plant&&['Полив',cap(WATER[p.water])],bl&&['Цвітіння',cap(bl)],plant&&['Де росте',p.cat==='indoor'?'Удома':'У саду, на терасі чи балконі']].filter(Boolean);
const care=plant?[p.care,LONG.light[p.light.includes(2)?2:p.light.at(-1)],LONG.water[p.water],p.cat==='indoor'?'Після доставки дайте рослині два-три тижні звикнути до нового місця, а потім пересаджуйте.':'У сад висаджуйте навесні після заморозків або на початку осені. Після посадки добре полийте.']:[p.care];
const mates=(plant?kitOf(p).map(([x])=>x.id):pairOf(p).map(([x])=>x.id)).map(by).filter(x=>x&&!x.out&&x!==p).slice(0,4);
const like=plant?smart([p]):P.filter(x=>x!==p&&!x.out&&x.form===p.form&&!mates.includes(x)).slice(0,4).map(x=>({p:x,t:''}));
return `<div class="pg"><nav class="crumbs" aria-label="Шлях"><a href="#top">Головна</a><span>/</span><button data-go="${sk}">${sn}</button><span>/</span><span aria-current="page">${p.name}</span></nav>
<div class="pt"><div class="pg1"><div class="pv${p.out?' out':''}" style="background:${p.bg||'#eaf5e3'}">${tags(p)}<button class="like" data-fav="${p.id}" aria-label="В обране: ${p.name}" aria-pressed="${fav.includes(p.id)}">${fav.includes(p.id)?'♥':'♡'}</button><div class="stage" id="stage">${shot(media(p)[0],p)}</div></div>${thumbs(p)}</div>
<div class="pi"><h1 tabindex="-1">${p.name}</h1><p class="sub">${plant?`<i lang="la">${p.lat}</i>`:cap(p.lat)} <span>Артикул: КД-${String(i+1).padStart(3,'0')}</span></p><p class="lead">${p.desc}</p>
<div class="pb"><p class="st2 ${p.out?'no':''}">${p.out?'Немає в наявності':'Є в наявності'}</p><div class="pp"><strong>${uah(p.price)}</strong>${p.old>p.price?`<s><span class="vh">Стара ціна </span>${uah(p.old)}</s><em>вигода ${uah(p.old-p.price)}</em>`:''}</div>
${p.out?'<button class="btn" disabled>Немає в наявності</button>':`<div class="pa2"><div class="qty" role="group" aria-label="Кількість"><button data-pq="-1" aria-label="Менше">−</button><output id="pq">1</output><button data-pq="1" aria-label="Більше">+</button></div><button class="btn" data-add="${p.id}" data-n="1">У кошик</button><button class="btn ghost" data-add="${p.id}" data-n="1" data-buy>Купити зараз</button></div>`}</div>
<ul class="pd"><li>${ic('box')}<div><b>Отримання</b>Доставка поштою або самовивіз у Вінниці. Вартість доставки підтвердимо перед відправленням.</div></li><li>${ic('pay')}<div><b>Оплата</b>Спосіб оплати узгодимо, коли підтвердимо замовлення. <a href="#zamovlennia" data-pay>Докладніше</a></div></li>${plant?`<li>${ic('leaf')}<div><b>Власне вирощування</b>Цю рослину виростили ми самі.</div></li>`:''}</ul></div></div>
<div class="pq2">${quick.map(([k,t,v])=>`<div>${ic(k)}<span>${t}</span><b>${v}</b></div>`).join('')}</div>
<div class="px"><section><h2>${plant?'Як доглядати':'Корисно знати'}</h2><ul class="care">${care.map(t=>`<li>${t}</li>`).join('')}</ul></section><section><h2>Характеристики</h2><dl>${specs.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section></div>
${mates.length?`<section><h2>${plant?'Щоб посадити, знадобиться':'З цим беруть'}</h2><div class="grid">${mates.map(card).join('')}</div></section>`:''}
${like.length?`<section><h2>${plant?'Схожі рослини':'Ще інструменти'}</h2><div class="grid">${like.map(recCard).join('')}</div><p class="more"><button class="btn ghost" data-go="${sk}">Дивитися весь розділ</button></p></section>`:''}</div>
${p.out?'':`<div class="stick"><div><span>${p.name}</span><b>${uah(p.price)}</b></div><button class="btn" data-add="${p.id}" data-n="1">У кошик</button></div>`}`}
/* ===== РОЗУМНИЙ ПІДБІР: бали за місце, світло, полив і час цвітіння ===== */
function match(a,b){let n=0;const why=[],home=x=>x.cat==='indoor',L=a.light.filter(x=>b.light.includes(x)),dw=Math.abs(a.water-b.water);
if(home(a)!==home(b)||!L.length)return{n:0,why};n=8-dw;
if(a.bloom&&b.bloom){const same=a.bloom.filter(x=>b.bloom.includes(x)).length,next=b.bloom[0]-a.bloom.at(-1);
if(b.bloom[0]>a.bloom[0]&&next>=0&&next<=1){n+=3;why.push([3,`Зацвіте, коли відцвітатиме ${a.name.toLowerCase()}`])}else if(same){n+=1+Math.min(2,same);why.push([2,`Цвіте тоді ж, коли й ${a.name.toLowerCase()}`])}}
if(L.length&&!dw){n+=1;why.push([1.5,`Догляд такий самий, як любить ${a.name.toLowerCase()}`])}
if(L.length)why.push([1,{1:'Теж росте в півтіні',2:'Теж любить розсіяне світло',3:'Теж любить сонце'}[L.at(-1)]]);
return{n,why}}
function smart(list,k=4,min=0){const src=list.filter(p=>p.form==='pot');if(!src.length)return[];
const r=P.filter(b=>b.form==='pot'&&!b.out&&!list.includes(b)).map(b=>{let n=0,best=null;for(const a of src){const m=match(a,b);if(m.n>n)n=m.n;for(const w of m.why){const v=w[0]+m.n/20;if(!best||v>best.v)best={v,t:w[1]}}}
return{p:b,n:n+(b.old>b.price?.6:0)+(b.hit?.3:0)+(b.img?.5:0),t:best?.t||''}}).sort((x,y)=>y.n-x.n);const o=r.filter(x=>x.n>=5).slice(0,k);for(const p of P)if(o.length<min&&p.hit&&p.form==='pot'&&!p.out&&!list.includes(p)&&!o.some(x=>x.p===p))o.push({p,t:'Наш хіт'});return o}
const recCard=({p,t})=>card(p).replace('<div class="buy">',`${t?`<p class="why">${t}</p>`:''}<div class="buy">`);

/* ===== СТОРІНКА КОШИКА: адреса #koshyk ===== */
function drawCart(){const L=P.filter(p=>cart[p.id]),n=L.reduce((a,p)=>a+cart[p.id],0),save=L.reduce((a,p)=>a+(p.old>p.price?(p.old-p.price)*cart[p.id]:0),0);
const need=f=>[...new Map(L.flatMap(f).map(r=>[r[0].id,r])).values()].filter(([x])=>!cart[x.id]).slice(0,4),uk=need(kitOf),u=uk.length?uk:need(pairOf);
const recs=done||!n?[]:L.some(p=>p.form==='pot')?smart(L,10,6):P.filter(p=>p.form==='pot'&&p.hit&&!p.out).map(p=>({p,t:'Наш хіт'})),x0=$('rbelt')?.scrollLeft||0;
const crumbs=t=>`<nav class="crumbs" aria-label="Шлях"><a href="#top">Головна</a><span>/</span><span aria-current="page">${t}</span></nav>`;
$('page').innerHTML=done?`<div class="pg">${crumbs('Замовлення')}<div class="cdone"><h1 tabindex="-1">Замовлення готове</h1><p>${SHOP.telegram?'Надішліть цей текст нам у Telegram або скопіюйте його.':'Скопіюйте цей текст і надішліть магазину. Замовлення ще не надіслано.'}</p><form id="dForm"><textarea id="oText" rows="13" readonly aria-label="Текст замовлення">${esc(done)}</textarea>${SHOP.telegram?`<a class="btn" href="https://t.me/${SHOP.telegram}?text=${encodeURIComponent(done)}">Надіслати в Telegram</a>`:''}<button class="btn ${SHOP.telegram?'ghost':''}" type="button" id="oCopy">Скопіювати</button><button class="btn ghost" type="button" id="oBack">Змінити замовлення</button></form><div style="margin-top:16px">${contact()}</div></div></div>`
:!n?`<div class="pg">${crumbs('Кошик')}<div class="cempty"><h1 tabindex="-1">Кошик поки порожній</h1><p>Оберіть вазончик або щось для посадки, і воно з’явиться тут.</p><div class="row"><button class="btn" data-go="pot">Обрати вазончик</button><button class="btn ghost" data-go="tool">Усе для посадки</button></div></div></div>`
:`<div class="pg">${crumbs('Кошик')}<div class="ch"><h1 tabindex="-1">Кошик</h1><button class="back" data-go="all">Продовжити покупки</button></div>
<div class="cg"><div><div class="cl">${L.map(p=>`<div class="ci"><button class="t" style="background:${p.bg||''}" data-open="${p.id}" aria-label="Відкрити: ${p.name}">${pic(p)}</button><div class="cn"><h3><button data-open="${p.id}">${p.name}</button></h3><p>${p.size}</p><p>${priceOf(p)} за шт.</p></div><div class="qty"><button data-c="${p.id}" data-d="-1" aria-label="Менше: ${p.name}">−</button><output>${cart[p.id]}</output><button data-c="${p.id}" data-d="1" aria-label="Більше: ${p.name}">+</button></div><b class="cs">${uah(p.price*cart[p.id])}</b><button class="cx" data-less="${p.id}" aria-label="Прибрати: ${p.name}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`).join('')}</div>
${u.length?`<section class="ck"><h2>${uk.length?'Не забудьте для посадки':'Ще може знадобитися'}</h2><div>${u.map(kitRow).join('')}</div></section>`:''}</div>
<aside><form id="oForm" novalidate><h2>Оформлення</h2><label>Ім’я<input id="fName" autocomplete="name"></label><label>Телефон<input id="fPhone" type="tel" autocomplete="tel" placeholder="+380"></label><label>Як отримати<select id="fWay"><option>Доставка поштою</option><option value="Самовивіз">Самовивіз, ${SHOP.pickup}</option></select></label><label id="cityL">Місто та відділення<input id="fCity"></label><p class="warn" id="pickN" hidden>Самовивіз у місті ${SHOP.pickup}${SHOP.address?`, ${SHOP.address}`:'. Точну адресу й час повідомимо, коли підтвердимо замовлення'}.</p><label>Коментар<textarea id="fNote" rows="2"></textarea></label>
<div class="csum"><p><span>${n} ${plural(n,'товар','товари','товарів')}</span><span>${uah(full()+save)}</span></p>${save?`<p class="sv"><span>Знижка</span><span>−${uah(save)}</span></p>`:''}${giftSum()?`<p class="sv"><span>Подарунок від квіточки −${GIFT}%</span><span>−${uah(giftSum())}</span></p>`:''}<p class="tot"><span>Разом</span><span>${uah(total())}</span></p><p class="small mute">Без доставки. Остаточну ціну підтвердить магазин.</p></div><p class="err" id="fErr" role="alert" hidden></p><button class="btn">Сформувати замовлення</button></form></aside></div>${recs.length?`<section id="recs" aria-label="Поради до кошика"><div class="rh"><h2>${L.some(p=>p.form==='pot')?'Гарно доповнять ваш вибір':'Може, ще вазончик?'}</h2><div class="hb"><button data-h="-1" aria-label="Назад"><svg viewBox="0 0 24 24"><path d="M14.500 6l-6 6 6 6"/></svg></button><button data-h="1" aria-label="Вперед"><svg viewBox="0 0 24 24"><path d="M9.500 6l6 6-6 6"/></svg></button></div></div><div class="ht rt" id="rbelt"></div></section>`:''}</div>
<div class="stick"><div><span>Разом</span><b>${uah(total())}</b></div><button class="btn" data-form>Оформити</button></div>`;
for(const k of['fName','fPhone','fWay','fCity','fNote'])if($(k)&&form[k])$(k).value=form[k];wayUi();
if(recs.length)belt($('rbelt'),$('recs'),recs.map(r=>recCard(r).replaceAll(' loading="lazy"','')),236,x0)}
function showCart(){if(!onPage)homeY=scrollY;onPage='cart';done='';if($('dlg').open)$('dlg').close();$('page').hidden=false;main.hidden=true;document.body.classList.remove('accp');document.body.classList.add('item','cartp');document.title='Кошик — Квіти як діти';drawCart();jump(0);$('page').querySelector('h1').focus({preventScroll:true})}
const goCart=()=>{if(onPage==='cart'){if($('dlg').open)$('dlg').close();done='';drawCart();return jump(0)}showCart();try{history.pushState(null,'','#koshyk')}catch{}};
function showItem(id){const p=by(id);if(!p)return;seen=[id,...seen.filter(x=>x!==id)].slice(0,12);store('kvity-seen',seen);if(!onPage)homeY=scrollY;onPage=id;if($('dlg').open)$('dlg').close();$('page').innerHTML=pageHtml(p);$('page').hidden=false;main.hidden=true;document.body.classList.remove('cartp','accp');document.body.classList.add('item');document.title=p.name+' — Квіти як діти';jump(0);$('page').querySelector('h1').focus({preventScroll:true})}
function leave(){if(!onPage)return false;onPage=null;$('page').hidden=true;$('page').innerHTML='';main.hidden=false;document.body.classList.remove('item','cartp','accp');document.title=TITLE;if(/^#(tovar-|koshyk|kabinet)/.test(location.hash))try{history.pushState(null,'','#katalog')}catch{}return true}
const goItem=id=>{if(id===onPage)return jump(0);showItem(id);try{history.pushState(null,'','#tovar-'+id)}catch{}};
const route=()=>{const m=location.hash.match(/^#tovar-([\w-]+)/);if(m&&by(m[1])){if(m[1]!==onPage)showItem(m[1])}else if(location.hash==='#koshyk'){if(onPage!=='cart')showCart()}else if(/^#kabinet/.test(location.hash)){const k=location.hash.slice(9);if(onPage!=='acc'||k!==accT)showAcc(k)}else if(onPage&&leave())jump(homeY)};
try{history.scrollRestoration='manual'}catch{}
addEventListener('popstate',route);addEventListener('hashchange',route);
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&onPage){const h=a.getAttribute('href');e.preventDefault();leave();try{history.replaceState(null,'',h)}catch{}if(h==='#top')jump(0);else document.querySelector(h)?.scrollIntoView({behavior:'instant'})}
const th=e.target.closest('#page [data-m]');if(th){const p=by(onPage),i=+th.dataset.m,m=media(p)[i];$('stage').innerHTML=shot(m,p);press(th.parentNode,'m',i);document.querySelector('.pv').classList.toggle('vid',m.t==='video');$('stage').querySelector('video')?.addEventListener('error',()=>{$('stage').innerHTML='<p class="verr">Відео не завантажилося.</p>'})}
const q=e.target.closest('[data-pq]');if(q){const n=Math.min(99,Math.max(1,+$('pq').textContent+ +q.dataset.pq));$('pq').textContent=n;$('page').querySelectorAll('[data-n]').forEach(b=>b.dataset.n=n)}},true);
/* ===== ОСОБИСТИЙ КАБІНЕТ: адреси #kabinet, #kabinet-zamovlennia…
   Пароля й сервера немає: усе зберігається в браузері покупця ===== */
let accT='',care=load('kvity-polyv',{});if(!care||typeof care!=='object')care={};
const ACC=[['','Головна','<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4v-9Z"/>'],['zamovlennia','Замовлення','<path d="M5 8h14l1.500 13h-17L5 8Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>'],['roslyny','Мої рослини','<path d="M12 21v-9M12 14C6 14 4 10 4 6c5 0 8 2 8 8ZM12 12c0-5 3-7 8-7 0 5-3 7-8 7Z"/>'],['obrane','Мої товари','<path d="M12 20s-8-4.800-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 9c0 6.200-8 11-8 11Z"/>'],['znyzhka','Моя знижка','<path d="M4 10h16v10H4V10ZM3 7h18v3H3V7ZM12 7v13M12 7c-5 0-5-4-2.500-4S12 7 12 7s0-4 2.500-4S17 7 12 7Z"/>'],['dani','Мої дані','<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20.500c1-4.500 4-6 7.500-6s6.500 1.500 7.500 6"/>'],['dopomoha','Допомога','<path d="M4 5h16v11H11l-5 4v-4H4V5Z"/>']];
/* вкладки розділу «Мої товари»; переглянуті запам'ятовує сторінка товару */
const TABS={obrane:['Обране','<path d="M12 20s-8-4.800-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 9c0 6.200-8 11-8 11Z"/>'],pereglianuti:['Переглянуті','<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="3"/>'],rekomendovani:['Рекомендовані','<path d="M12 4l2.200 5 5.300.600-4 3.600 1.200 5.300L12 15.800 7.300 18.500l1.200-5.300-4-3.600 5.300-.600L12 4Z"/>']},menuOf=()=>TABS[accT]?'obrane':accT,titleOf=()=>TABS[accT]?.[0]||ACC.find(a=>a[0]===accT)[1];
const tabs=()=>`<h1 tabindex="-1">Мої товари</h1><div class="tabs" role="group" aria-label="Мої товари">${Object.entries(TABS).map(([k,[t,i]])=>`<button data-acc="${k}"${k===accT?' aria-current="true"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg>${t}</button>`).join('')}</div>`;
const forYou=()=>{const base=[...new Set([...fav.map(by),...mine(),...seen.map(by)])].filter(p=>p.form==='pot');return base.length?smart(base,12,9):P.filter(p=>p.hit&&!p.out&&p.form==='pot').slice(0,12).map(p=>({p,t:'Наш хіт'}))};
const ai=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ACC.find(a=>a[0]===k)[2]}</svg>`,name1=()=>(form.fName||'').trim().split(/\s+/)[0],letter=()=>name1()?esc([...name1()][0].toUpperCase()):'';
const userIco=document.querySelector('.icons [data-acc]'),userSvg=userIco.innerHTML,face=()=>{userIco.innerHTML=letter()?`<i>${letter()}</i>`:userSvg;userIco.classList.toggle('me',!!letter());document.querySelectorAll('.av').forEach(x=>x.innerHTML=letter()||ai('dani'));document.querySelectorAll('.an').forEach(x=>x.textContent=(form.fName||'').trim()||'Ваш кабінет')};
/* товари замовлення: нові зберігають список, у старих читаємо його з тексту */
const itemsOf=o=>o.i&&typeof o.i==='object'?Object.entries(o.i).filter(([k])=>by(k)).map(([k,n])=>[by(k),n]):[...String(o.t).matchAll(/^• (.+) × (\d+)/gm)].map(m=>[P.find(p=>p.name===m[1]),+m[2]]).filter(([p])=>p);
const sumOf=o=>o.s!=null?uah(o.s):(String(o.t).match(/Разом: (.+)/)||[])[1]||'';
const ordCard=(o,i,full)=>{const L=itemsOf(o),n=L.reduce((a,[,k])=>a+k,0);return `<article class="ao"><header><div><h3>Замовлення від ${esc(o.d)}</h3><p>${n?`${n} ${plural(n,'товар','товари','товарів')}`:''}</p></div><b>${esc(sumOf(o))}</b></header><div class="ops">${L.slice(0,6).map(([p,k])=>`<button data-open="${p.id}" style="background:${p.bg||'#eaf5e3'}" aria-label="${p.name}, ${k} шт.">${pic(p)}${k>1?`<em>×${k}</em>`:''}</button>`).join('')}</div>${full?`<details><summary>Текст замовлення</summary><pre>${esc(o.t)}</pre></details>`:''}<div class="row">${L.some(([p])=>!p.out)?`<button class="btn" data-again="${i}">Повторити</button>`:''}${full?`<button class="btn ghost" data-ocopy="${i}">Скопіювати текст</button>`:''}</div></article>`};
const none=(k,h,t,b='')=>`<div class="an0"><span>${ai(k)}</span><h3>${h}</h3><p>${t}</p>${b}</div>`,shopBtn='<button class="btn" data-go="pot">Обрати вазончик</button>';
const mine=()=>[...new Set(hist.flatMap(o=>itemsOf(o).map(([p])=>p)).filter(p=>p.form==='pot'))];
const today=()=>new Date().toLocaleDateString('uk-UA');
const giftBox=()=>GIFT<=0?none('znyzhka','Зараз знижок немає','Коли з’явиться подарунок, ви побачите його тут.'):giftOn()?`<div class="ag on"><img src="img/kvitka-podarunok.webp" alt="" width="256" height="236"><div><b>−${GIFT}%</b><p>Подарунок від квіточки на перше замовлення. Він уже діє в кошику.</p><button class="btn" data-go="all">Обрати рослину</button></div></div>`:!gift.on&&!hist.length?`<div class="ag"><img src="img/kvitka-podarunok.webp" alt="" width="256" height="236"><div><b>−${GIFT}%</b><p>Квіточка тримає для вас знижку на перше замовлення.</p><button class="btn" data-getgift>Забрати знижку</button></div></div>`:none('znyzhka','Подарунок уже використано','Знижка діяла на перше замовлення. Дивіться, що зараз дешевше.',CATS.sale?'<button class="btn" data-go="sale">Дивитися акції</button>':'');
const ACT={
'':()=>`<div class="aw"><div><h1 tabindex="-1">${name1()?`Вітаємо, ${esc(name1())}!`:'Вітаємо у вашому кабінеті!'}</h1><p>${name1()?'Тут ваші замовлення, рослини та знижка.':'Впишіть ім’я й телефон, і наступне замовлення заповниться саме.'}</p>${name1()?'':'<button class="btn" data-acc="dani">Заповнити дані</button>'}</div><img src="img/fon-troianda.webp" alt=""><img src="img/fon-liliia-bila.webp" alt=""><img src="img/fon-pivoniia-kvitka.webp" alt=""></div>
<div class="at">${[['zamovlennia',hist.length,plural(hist.length,'замовлення','замовлення','замовлень')],['roslyny',mine().length,plural(mine().length,'рослина','рослини','рослин')+' удома'],['obrane',fav.length,'в обраному'],['znyzhka',giftOn()||(GIFT>0&&!gift.on&&!hist.length)?`−${GIFT}%`:'0%',giftOn()?'діє в кошику':'знижка']].map(([k,n,t])=>`<button data-acc="${k}">${ai(k)}<b>${n}</b><span>${t}</span></button>`).join('')}</div>
<section class="ab"><div class="ah"><h2>Останнє замовлення</h2>${hist.length>1?'<button class="back" data-acc="zamovlennia">Усі замовлення</button>':''}</div>${hist.length?ordCard(hist[0],0):none('zamovlennia','Замовлень ще немає','Сформуйте перше замовлення в кошику, і воно з’явиться тут.',shopBtn)}</section>
${fav.length?`<section class="ab"><div class="ah"><h2>В обраному</h2><button class="back" data-acc="obrane">Усе обране</button></div><div class="grid">${fav.slice(0,3).map(by).map(card).join('')}</div></section>`:''}`,
zamovlennia:()=>`<h1 tabindex="-1">Замовлення</h1><p class="al">Тут замовлення, які ви сформували на сайті. Наявність і ціну підтверджує магазин.</p>${hist.map((o,i)=>ordCard(o,i,1)).join('')||none('zamovlennia','Замовлень ще немає','Сформуйте перше замовлення в кошику, і воно з’явиться тут.',shopBtn)}`,
roslyny:()=>`<h1 tabindex="-1">Мої рослини</h1><p class="al">Рослини з ваших замовлень. Відмічайте полив, щоб не забути, коли він був.</p>${mine().map(p=>`<article class="ar"><button class="t" style="background:${p.bg||'#eaf5e3'}" data-open="${p.id}" aria-label="Відкрити: ${p.name}">${pic(p)}</button><div><h3>${p.name}</h3><p>${cap(p.light.map(x=>LIGHT[x]).join(', '))}. Полив: ${WATER[p.water]}.</p><p>${p.care}</p><p class="aq">${care[p.id]?`Востаннє поливали: ${care[p.id]===today()?'сьогодні':esc(care[p.id])}`:'Полив ще не відмічали'}</p></div>${care[p.id]===today()?`<button class="btn ghost" data-water="${p.id}" aria-label="Скасувати полив: ${p.name}">✓ Полито</button>`:`<button class="btn" data-water="${p.id}" aria-label="Полито сьогодні: ${p.name}">Полито сьогодні</button>`}</article>`).join('')||none('roslyny','Тут житимуть ваші рослини','Після першого замовлення з’являться поради з догляду саме для них.',shopBtn)}`,
obrane:()=>tabs()+(fav.length?`<div class="grid">${fav.map(by).map(card).join('')}</div>`:none('obrane','Поки порожньо','Натисніть на сердечко біля рослини, і вона з’явиться тут.',shopBtn)),
pereglianuti:()=>tabs()+(seen.length?`<div class="grid">${seen.map(by).map(card).join('')}</div><p class="more"><button class="back" data-unsee>Очистити переглянуті</button></p>`:none('obrane','Ви ще нічого не дивилися','Відкрийте будь-який товар, і він збережеться тут.',shopBtn)),
rekomendovani:()=>tabs()+`<p class="al">${fav.length||seen.length||mine().length?'Підібрали за тим, що ви вподобали, дивилися чи замовляли.':'Почніть із наших хітів. Коли щось уподобаєте, поради стануть точнішими.'}</p><div class="grid">${forYou().map(recCard).join('')}</div>`,
znyzhka:()=>`<h1 tabindex="-1">Моя знижка</h1>${giftBox()}`,
dani:()=>`<h1 tabindex="-1">Мої дані</h1><p class="al">Вони самі підставляться в наступне замовлення.</p><form id="aForm" class="af"><label>Ім’я<input id="fName" autocomplete="name" value="${esc(form.fName)}"></label><label>Телефон<input id="fPhone" type="tel" autocomplete="tel" placeholder="+380" value="${esc(form.fPhone)}"></label><label>Як зручніше отримувати<select id="fWay"><option>Доставка поштою</option><option value="Самовивіз"${form.fWay==='Самовивіз'?' selected':''}>Самовивіз, ${SHOP.pickup}</option></select></label><label id="cityL">Місто та відділення<input id="fCity" value="${esc(form.fCity)}"></label><p class="warn" id="pickN" hidden>Заберете замовлення в місті ${SHOP.pickup}${SHOP.address?', '+SHOP.address:''}.</p><p id="fErr" hidden></p><button class="btn">Зберегти</button></form><div class="az"><p>Кабінет працює без пароля. Дані зберігаються лише в цьому браузері, тому на іншому телефоні чи комп’ютері їх не буде. Якщо це чужий пристрій, видаліть їх після замовлення.</p><button class="back" data-wipe>Видалити мої дані</button></div>`,
dopomoha:()=>`<h1 tabindex="-1">Допомога</h1><div class="ax"><div><h3>Оплата й доставка</h3><p>Як оплатити замовлення та отримати його поштою або самовивозом.</p><a class="back" href="#zamovlennia" data-pay>Читати</a></div><div><h3>Рослина приїхала</h3><p>Що зробити в перші дні, щоб вона прижилася.</p><a class="back" href="#zamovlennia">Читати</a></div><div><h3>Не знаєте, що обрати?</h3><p>Два запитання, і ми покажемо рослини для вас.</p><a class="back" href="#pidbir">Підібрати</a></div>${contact()?`<div class="ac"><h3>Написати нам</h3>${contact()}</div>`:''}</div>`};
function drawAcc(){const n={zamovlennia:hist.length,roslyny:mine().length,obrane:fav.length};
$('page').innerHTML=`<div class="pg"><nav class="crumbs" aria-label="Шлях"><a href="#top">Головна</a><span>/</span>${accT?`<button data-acc>Кабінет</button><span>/</span><span aria-current="page">${titleOf()}</span>`:'<span aria-current="page">Кабінет</span>'}</nav><div class="acc"><aside><div class="ap"><span class="av"></span><b class="an"></b></div><nav aria-label="Кабінет">${ACC.map(([k,t])=>`<button data-acc="${k}"${k===menuOf()?' aria-current="page"':''}>${ai(k)}<span>${t}</span>${n[k]?`<em>${n[k]}</em>`:''}</button>`).join('')}</nav></aside><div class="am">${ACT[accT]()}</div></div></div>`;
face();wayUi();const tb=$('page').querySelector('.tabs [aria-current]');if(tb)tb.parentNode.scrollLeft=tb.offsetLeft-tb.parentNode.offsetLeft-60;const c=$('page').querySelector('.acc nav [aria-current]');if(c)c.parentNode.scrollLeft=c.offsetLeft-c.parentNode.offsetLeft-16}
function showAcc(k){if(!onPage)homeY=scrollY;onPage='acc';accT=k in ACT?k:'';if($('dlg').open)$('dlg').close();$('page').hidden=false;main.hidden=true;document.body.classList.remove('cartp');document.body.classList.add('item','accp');document.title=(accT?titleOf()+' — ':'')+'Кабінет — Квіти як діти';drawAcc();jump(0);$('page').querySelector('h1').focus({preventScroll:true})}
const goAcc=(k='')=>{const same=onPage==='acc'&&accT===k;showAcc(k);if(!same)try{history.pushState(null,'','#kabinet'+(k?'-'+k:''))}catch{}};
document.addEventListener('submit',e=>{if(e.target.id==='aForm'){face();toast('Збережено')}});
document.addEventListener('click',e=>{const t=e.target.closest('button'),d=t?.dataset;if(!d||onPage!=='acc')return;
if(d.again){const L=itemsOf(hist[d.again]),ok=L.filter(([p])=>!p.out);ok.forEach(([p,n])=>cart[p.id]=(cart[p.id]||0)+n);sync();goCart();toast(ok.length<L.length?'Додали те, що є в наявності':'Додано в кошик')}
else if(d.ocopy){const tx=hist[d.ocopy].t;(navigator.clipboard?navigator.clipboard.writeText(tx):Promise.reject()).then(()=>toast('Скопійовано'),()=>{t.closest('.ao').querySelector('details').open=true;toast('Виділіть текст і скопіюйте вручну')})}
else if(d.water){if(care[d.water]===today())delete care[d.water];else care[d.water]=today();store('kvity-polyv',care);drawAcc();$('page').querySelector(`[data-water="${d.water}"]`)?.focus({preventScroll:true})}
else if('unsee'in d){seen=[];store('kvity-seen',seen);showAcc('pereglianuti')}
else if('getgift'in d){gift={on:1};store('kvity-gift',gift);document.querySelector('.gift')?.remove();drawAcc();toast(`Знижка −${GIFT}% уже в кошику`)}
else if('wipe'in d){if(!('sure'in d)){d.sure='';t.textContent='Точно видалити? Натисніть ще раз';return}form={};hist=[];care={};seen=[];store('kvity-seen',seen);if(!gift.on)gift={no:1};else gift.t=gift.t||1;store('kvity-form',form);store('kvity-orders',hist);store('kvity-polyv',care);store('kvity-gift',gift);showAcc('dani');toast('Дані видалено')}});
face();
route();

/* ===== ШАПКА ===== */
$('uPhone').innerHTML='Дзвоніть: '+(SHOP.phone?`<a href="tel:${SHOP.phone}">${SHOP.phone}</a>`:'0 (00) 000-00-00');
const pageLinks='<a href="#zamovlennia" data-pay>Оплата і доставка</a><button data-acc="zamovlennia">Мої замовлення</button>';
$('careBox').innerHTML=contact()+'<a href="#zamovlennia">Питання про догляд</a><a href="#pidbir">Допомога з вибором рослини</a>';
const col=(t,k,r)=>`<div><h3>${t}</h3>${P.filter(p=>k==='tool'?p.form===k:SETS[k][1](p)).map(p=>`<button data-open="${p.id}">${p.name}</button>`).join('')}${goBtn(k,'<b>'+r+'</b>')}</div>`;
$('mega').innerHTML=col('Вазончики для дому','home','Усі для дому')+col('Вазончики для саду','yard','Усі для саду')+col('Інструменти','tool','Усі інструменти')+`<div><h3>Допомога</h3><a href="#pidbir">Підібрати рослину</a>${goBtn('shade','Для тіні')}<div class="mob">${pageLinks}</div></div>`;
const POP=[['catBtn','mega'],['careBtn','careBox']],shut=x=>{POP.forEach(([b,p])=>{if(p!==x){$(p).hidden=true;$(b).setAttribute('aria-expanded','false')}});if(x!=='sug')$('sug').hidden=true};
POP.forEach(([b,p])=>$(b).onclick=()=>{shut(p);$(p).hidden=!$(p).hidden;$(b).setAttribute('aria-expanded',!$(p).hidden)});
const toCat=()=>$('katalog').scrollIntoView();
const goSet=(k,q='')=>{leave();cat=k;$('q').value=q;$('light').value='0';$('inst').checked=false;grid();toCat()};
const suggest=()=>{const q=$('q').value.trim().toLowerCase(),r=q?P.filter(p=>(p.name+' '+p.lat).toLowerCase().includes(q)).slice(0,5):[];$('sug').innerHTML=r.map(p=>`<button type="button" data-open="${p.id}"><span>${p.name}</span><b>${p.out?'немає':uah(p.price)}</b></button>`).join('')||'<span>Нічого не знайшлося</span>';$('sug').hidden=!q};
$('q').addEventListener('input',()=>{shut('sug');if(cat!=='all'){cat='all';grid()}suggest()});
$('find').onsubmit=e=>{e.preventDefault();goSet('all',$('q').value);shut()};
document.addEventListener('click',e=>{const t=e.target.closest('a,button');
if(t?.dataset.go)goSet(t.dataset.go);else if(t?.dataset.hint)goSet('all',t.dataset.hint);else if(t&&'acc'in t.dataset)goAcc(t.dataset.acc);else if(t&&'pay'in t.dataset)$('pay').open=true;
const inPop=e.target.closest('#mega,#careBox,#sug,#catBtn,#careBtn,#find');if(!inPop||(t&&t.closest('#mega,#careBox,#sug')))shut()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR&&!window.claude){$('mic').hidden=false;let r=null;$('mic').onclick=()=>{if(r)return r.stop();r=new SR();r.lang='uk-UA';r.onresult=e=>goSet('all',e.results[0][0].transcript.replace(/[.!?]+$/,''));r.onerror=()=>toast('Не вдалося розпізнати голос');r.onend=()=>{r=null;$('mic').classList.remove('on')};try{r.start();$('mic').classList.add('on')}catch{r=null}}}

/* ===== КВІТОЧКА-ПОДАРУНОК: вистрибує новому відвідувачу, натиснув — знижка в кошику ===== */
if(GIFT>0&&!gift.on&&!gift.no&&!hist.length)setTimeout(()=>{
const g=document.createElement('div');g.className='gift'+(Math.random()<.5?' left':'');
g.innerHTML=`<button class="gf" aria-label="Квіточка з подарунком. Натисніть, щоб отримати"><span>Натисніть мене!</span><img src="img/kvitka-podarunok.webp" alt="" width="256" height="236"></button><button class="gx" aria-label="Закрити"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
document.body.append(g);
/* визирає 7 с, ховається, за 3 с вистрибує з іншого боку; під курсором чи пальцем не тікає */
let ht;const later=(f,ms)=>{clearTimeout(ht);ht=setTimeout(f,ms)},peek=()=>{if(gift.on)return;g.classList.toggle('left');g.classList.remove('dive');later(hide,7000)},
hide=()=>{if(gift.on)return;if(g.matches(':hover,:focus-within')||document.hidden)return later(hide,1500);g.classList.add('dive','met');later(peek,innerWidth<641?25000:3000)};later(hide,7000);
const bye=()=>{clearTimeout(ht);g.classList.add('off');setTimeout(()=>g.remove(),350)};
g.addEventListener('click',e=>{
if(e.target.closest('.gx,[data-go]')){if(!gift.on){gift={no:1};store('kvity-gift',gift)}return bye()}
if(!e.target.closest('.gf'))return;
gift={on:1};store('kvity-gift',gift);clearTimeout(ht);g.classList.remove('dive');const sd=g.classList.contains('left')?-1:1;
g.classList.add('got');g.innerHTML=`<div class="gc" role="status"><img src="img/kvitka-podarunok.webp" alt="" width="256" height="236"><b>−${GIFT}%</b><p>на ваше перше замовлення. Знижка вже чекає в кошику.</p><button class="btn" data-go="all">Обрати рослину</button></div><button class="gx" aria-label="Закрити"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
g.querySelector('.btn').focus({preventScroll:true});
if(!calmBelt)for(let i=0;i<18;i++){const p=document.createElement('i'),a=Math.PI*(1+Math.random()*.75),d=110+Math.random()*170;p.style.background=['#f7a8b8','#fbd3df','#ef7f96','#fff1d6'][i%4];g.append(p);
p.animate([{transform:'translate(0,0) rotate(0) scale(.4)',opacity:1},{transform:`translate(${sd*Math.cos(a)*d}px,${Math.sin(a)*d}px) rotate(${200+i*30}deg)`,opacity:1,offset:.45},{transform:`translate(${sd*Math.cos(a)*d*1.2}px,${Math.sin(a)*d+190}px) rotate(${500+i*30}deg)`,opacity:0}],{duration:1700+Math.random()*700,easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish=()=>p.remove()}
});
g.addEventListener('keydown',e=>{if(e.key==='Escape')g.querySelector('.gx').click()});
},2500);
}
