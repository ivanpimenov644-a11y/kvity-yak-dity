/* Адмінка: читає js/products.js із GitHub, змінює товари, контакти й знижку та зберігає назад разом із фото. */
{
const REPO='ivanpimenov644-a11y/kvity-yak-dity',BRANCH='main',FILE='js/products.js',KEY='kvity-admin-key';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const LIGHT=['Півтінь','Розсіяне світло','Сонце'],WATER=['Рідко','Помірно','Часто'],MON=['Січ','Лют','Бер','Кві','Тра','Чер','Лип','Сер','Вер','Жов','Лис','Гру'];
let key='',data=null,cur=null,pics=[],busy=false,armed=false,filter='all',dirty={};

/* ===== ФАЙЛ ТОВАРІВ ===== */
const read=t=>new Function(t+'\n;return {P,IMG,SHOP,GIFT}')();
const val=x=>typeof x==='string'?"'"+x.replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/\s+/g,' ')+"'":Array.isArray(x)?'['+x.map(val).join(',')+']':String(x);
const line=o=>'{'+Object.entries(o).map(([k,x])=>k+':'+val(x)).join(',')+'}';
function build(text,f){const{P,IMG,SHOP,GIFT}=f;
  const put=(t,re,s)=>{if(!re.test(t))throw Error('Не вдалося знайти список у файлі товарів.');return t.replace(re,()=>s)};
  let t=put(text,/^const IMG=\{\n[\s\S]*?\n\};/m,'const IMG={\n'+Object.entries(IMG).map(([k,x])=>`  ${val(k)}: ${val(x)}`).join(',\n')+'\n};');
  t=put(t,/^const P=\[\n[\s\S]*?\n\];/m,'const P=[\n'+P.map(line).join(',\n')+'\n];');
  t=put(t,/^const SHOP=\{.*?\};/m,'const SHOP='+line(SHOP)+';');t=put(t,/^const GIFT=[\d.]+;/m,'const GIFT='+GIFT+';');
  const back=read(t);if(JSON.stringify([back.P,back.IMG,back.SHOP,back.GIFT])!==JSON.stringify([P,IMG,SHOP,GIFT]))throw Error('Файл товарів зібрався з помилкою, тому нічого не збережено.');
  return t}
const TR={а:'a',б:'b',в:'v',г:'h',ґ:'g',д:'d',е:'e',є:'ie',ж:'zh',з:'z',и:'y',і:'i',ї:'i',й:'i',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ю:'iu',я:'ia'};
const slug=(name,P)=>{const s=[...name.toLowerCase()].map(c=>TR[c]??(/[a-z0-9]/.test(c)?c:/[\s-]/.test(c)?'-':'')).join('').replace(/-+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'tovar';let id=s,n=2;while(P.some(p=>p.id===id))id=s+'-'+n++;return id};
/* Текст із форми: без HTML, лапки та апостроф друкарські, щоб не зламати сторінку */
const clean=s=>s.replace(/[<>\\]/g,'').replace(/"([^"]*)"/g,'«$1»').replace(/"/g,'').replace(/['`ʼ]/g,'’').replace(/&/g,'і').replace(/\s+/g,' ').trim();
/* Місяці цвітіння підряд, навіть якщо цвіте через Новий рік: 11, 12, 1 */
const season=a=>{const i=a.findIndex((m,k)=>k&&m-a[k-1]>1);return a.includes(1)&&a.includes(12)&&i>0?[...a.slice(i),...a.slice(0,i)]:a};

/* ===== GITHUB ===== */
async function api(path,body,method,raw){
  let r;try{r=await fetch('https://api.github.com/repos/'+REPO+path,{method:method||(body?'POST':'GET'),cache:'no-store',headers:{Authorization:'Bearer '+key,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},body:body&&JSON.stringify(body)})}catch{throw Error('Немає зв’язку з GitHub. Перевірте інтернет.')}
  if(!r.ok){const e=Error({401:'Ключ не підходить або його термін минув. Зробіть новий.',403:'Ключ не має дозволу. Потрібно Contents: Read and write для kvity-yak-dity.',404:'Ключ не бачить репозиторій kvity-yak-dity. Перевірте Repository access.',409:'Хтось щойно змінив сайт. Натисніть «Зберегти» ще раз.',422:'Хтось щойно змінив сайт. Натисніть «Зберегти» ще раз.'}[r.status]||'GitHub відповів помилкою '+r.status+'.');e.status=r.status;throw e}
  return raw?r.text():r.json()}
async function pull(){const sha=(await api('/git/ref/heads/'+BRANCH)).object.sha,text=(await api(`/contents/${FILE}?ref=${sha}`,null,'GET',true)).replace(/\r/g,'');return{sha,text,...read(text)}}
/* Фото й список товарів ідуть одним збереженням: або все, або нічого */
async function push(base,text,photos,message,gone=[]){
  const tree=[{path:FILE,mode:'100644',type:'blob',content:text},...gone.map(path=>({path,mode:'100644',type:'blob',sha:null}))];
  for(const photo of photos){const b=await api('/git/blobs',{content:photo.b64,encoding:'base64'});tree.push({path:photo.path,mode:'100644',type:'blob',sha:b.sha})}
  const c=await api('/git/commits/'+base),t=await api('/git/trees',{base_tree:c.tree.sha,tree}),n=await api('/git/commits',{message,tree:t.sha,parents:[base]});
  await api('/git/refs/heads/'+BRANCH,{sha:n.sha,force:false},'PATCH')}

/* ===== ФОТО: зменшуємо до 1000 px ===== */
async function shrink(file){
  let b;try{b=await createImageBitmap(file)}catch{throw Error('Це фото не відкривається. Спробуйте JPG або PNG.')}
  const k=Math.min(1,1000/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);
  let u=c.toDataURL('image/webp',.84);if(!u.startsWith('data:image/webp'))u=c.toDataURL('image/jpeg',.86);
  return{url:u,b64:u.split(',')[1],ext:u.startsWith('data:image/webp')?'webp':'jpg'}}

/* ===== ЕКРАНИ ===== */
const show=id=>{for(const s of['login','list','shop','edit'])$(s).hidden=s!==id;$('exit').hidden=$('tabs').hidden=id==='login';$('tabs').querySelectorAll('button').forEach(b=>b.dataset.tab===(id==='edit'?'list':id)?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));scrollTo(0,0)};
const say=(t,bad)=>{$('msg').textContent=t;$('msg').className=bad?'bad':'';$('msg').hidden=!t;if(t)scrollTo(0,0)};
const thumb=p=>p.img&&data.IMG[p.img]?`<img src="${esc(data.IMG[p.img])}" alt="">`:ART[p.art]?art(p.art):'Без фото';
const FIL={all:['Усі',()=>true],pot:['Вазончики',p=>p.form==='pot'],tool:['Інструменти',p=>p.form==='tool'],sale:['Акції',p=>p.old>p.price],isNew:['Новинки',p=>p.isNew],hit:['Хіти',p=>p.hit],out:['Немає',p=>p.out],nophoto:['Без фото',p=>!p.img]};
/* Товар разом із незбереженими змінами зі списку */
const now=p=>({...p,...dirty[p.id]});
const badges=p=>[p.old>p.price&&`<span class="s">−${Math.round(100-p.price/p.old*100)}%</span>`,p.isNew&&'<span class="n">Новинка</span>',p.hit&&'<span class="h">Хіт</span>',!p.img&&'<span>Без фото</span>'].filter(Boolean).join('');
function rows(){const q=$('find').value.trim().toLowerCase();$('chips').innerHTML=Object.entries(FIL).map(([k,[t,f]])=>`<button type="button" data-f="${k}" aria-pressed="${k===filter}">${t} ${data.P.filter(f).length}</button>`).join('');
  $('rows').innerHTML=data.P.filter(p=>FIL[filter][1](p)&&p.name.toLowerCase().includes(q)).map(x=>{const p=now(x),n=esc(p.name);return `<div class="ad-row${dirty[p.id]?' ad-ch':''}" data-id="${esc(p.id)}"><span class="ad-th">${thumb(p)}</span><div class="ad-nm"><b>${n}</b>${badges(p)}</div><label class="ad-pr"><input type="number" min="1" step="1" inputmode="numeric" value="${esc(p.price)}" aria-label="Ціна: ${n}"><i>₴</i></label><label class="ad-sw"><input type="checkbox" ${p.out?'':'checked'} aria-label="Є в наявності: ${n}"><i></i><span>${p.out?'Немає':'Є в наявності'}</span></label><button type="button" class="ad-ed1" data-edit>Змінити</button></div>`}).join('')||'<p>Нічого не знайшлося.</p>';bar()}
const PL=n=>n%10===1&&n%100!==11?'товар':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'товари':'товарів';
function bar(){const n=Object.keys(dirty).length;$('bar').hidden=!n;$('barT').textContent=`Змінено: ${n} ${PL(n)}`}
/* Швидка зміна прямо у списку: ціна й наявність */
function touch(row){const p=data.P.find(x=>x.id===row.dataset.id),[pr,st]=row.querySelectorAll('input'),v=+pr.value,ok=Number.isInteger(v)&&v>0,d={};pr.setAttribute('aria-invalid',!ok);if(!ok||v!==p.price)d.price=ok?v:pr.value;if(!st.checked!==!!p.out)d.out=!st.checked;
  if(Object.keys(d).length)dirty[p.id]=d;else delete dirty[p.id];row.classList.toggle('ad-ch',!!dirty[p.id]);row.querySelector('.ad-sw span').textContent=st.checked?'Є в наявності':'Немає';row.querySelector('.ad-nm').innerHTML=`<b>${esc(p.name)}</b>${badges(now(p))}`;bar()}
const opts=(id,type,names)=>$(id).innerHTML=names.map((n,i)=>`<label><input type="${type}" name="${id}" value="${i+1}">${n}</label>`).join('');
opts('light','checkbox',LIGHT);opts('water','radio',WATER);opts('bloom','checkbox',MON);
const picked=id=>[...$(id).querySelectorAll(':checked')].map(x=>+x.value),mark=(id,a)=>$(id).querySelectorAll('input').forEach(x=>x.checked=a.includes(+x.value));
function kind(){const t=$('cat').value==='tool';$('plant').hidden=t;$('latL').textContent=t?'Для чого (наприклад: для поливу)':'Латинська назва (можна не писати)';$('careL').textContent=t?'Корисно знати':'Як доглядати'}
function form(p){cur=p;armed=false;pics=p?[p.img,...(p.photos||[])].filter(k=>k&&data.IMG[k]).map(k=>({k,url:data.IMG[k]})):[];$('photo').value='';$('err').hidden=true;$('eT').textContent=p?p.name:'Новий товар';
  for(const k of['name','price','old','size','lat','desc','care'])$(k).value=p?.[k]??'';$('cat').value=p?.cat||'indoor';for(const k of['isNew','hit','out'])$(k).checked=!!p?.[k];
  mark('light',p?.light||[]);mark('water',[p?.water]);mark('bloom',p?.bloom||[]);$('video').value=p?.video||'';drawPics();$('del').hidden=!p;$('del').textContent='Видалити товар';kind();preview();say('');show('edit')}
function drawPics(){$('ph').innerHTML=pics.map((x,i)=>`<div class="ad-ph"><div><img src="${esc(x.url)}" alt="Фото ${i+1}">${i?'':'<em>Головне</em>'}</div><p>${i?`<button type="button" data-first="${i}">Головне</button>`:''}<button type="button" data-rm="${i}">Прибрати</button></p></div>`).join('')||(cur&&ART[cur.art]?`<div class="ad-ph"><div>${art(cur.art)}</div><p><span>Малюнок, поки немає фото</span></p></div>`:'')}
/* Картка товару такою, як у каталозі */
function preview(){const t=$('cat').value==='tool',pr=+$('price').value||0,old=+$('old').value,uah=n=>n.toLocaleString('uk-UA')+' ₴',out=$('out').checked;$('prev').innerHTML=`<article class="card${out?' out':''}"><div class="tags">${out?'<span class="t-out">Немає в наявності</span>':(old>pr&&pr?`<span class="t-sale">−${Math.round(100-pr/old*100)}%</span>`:'')+($('isNew').checked?'<span class="t-new">Новинка</span>':'')+($('hit').checked?'<span class="t-hit">Хіт</span>':'')}</div><div class="ph" style="background:#eaf5e3">${pics[0]?`<img src="${esc(pics[0].url)}" alt="">`:cur&&ART[cur.art]?art(cur.art):''}</div><h3>${esc(clean($('name').value))||'Назва'}</h3><p class="lat">${t?esc(clean($('lat').value)):`<i>${esc(clean($('lat').value))}</i>`}<br><span class="fm">${esc(clean($('size').value))||'Розмір'}</span></p><div class="buy"><b>${old>pr&&pr?`<s>${uah(old)}</s> `:''}${uah(pr)}</b><span class="plus"><span>${out?'Немає':'У кошик'}</span></span></div></article>`}

function collect(){const tool=$('cat').value==='tool',f={};for(const k of['name','size','lat','desc','care'])f[k]=clean($(k).value);
  const price=+$('price').value,old=+$('old').value,light=picked('light'),water=picked('water')[0],bloom=season(picked('bloom'));
  const vid=$('video').value.trim(),yt=(vid.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{6,})/)||[])[1],same=!!cur?.video&&vid===cur.video;
  const bad=!pics.length&&!(cur&&ART[cur.art])?['photo','Додайте фото.']:!f.name?['name','Впишіть назву.']:!(price>0&&Number.isInteger(price))?['price','Впишіть ціну цілим числом.']:$('old').value&&!(Number.isInteger(old)&&old>price)?['old','Стара ціна має бути більшою за нову.']:!f.size?['size','Впишіть розмір.']:tool&&!f.lat?['lat','Впишіть, для чого це.']:!f.desc?['desc','Напишіть короткий опис.']:!f.care?['care',tool?'Напишіть, що корисно знати.':'Напишіть, як доглядати.']:vid&&!yt&&!same?['video','Це не схоже на посилання YouTube. Скопіюйте його з самого відео.']:!tool&&!light.length?['light','Позначте, скільки світла потрібно.']:!tool&&!water?['water','Позначте, як часто поливати.']:null;
  if(bad){$('err').textContent=bad[1];$('err').hidden=false;const e=$(bad[0]);(e.querySelector?.('input')||e).focus();return null}
  return{form:tool?'tool':'pot',cat:$('cat').value,...f,price,old:$('old').value?old:undefined,isNew:$('isNew').checked||undefined,hit:$('hit').checked||undefined,out:$('out').checked||undefined,video:!vid?undefined:same?vid:'https://youtu.be/'+yt,light:tool?undefined:light,water:tool?undefined:water,bloom:tool||!bloom.length?undefined:bloom}}
const tidy=o=>{for(const k in o)if(o[k]===undefined)delete o[k];return o};

async function run(btn,text,job){if(busy)return;busy=true;const t=btn.textContent;btn.textContent=text;btn.disabled=true;try{await job()}catch(e){const er=!$('edit').hidden?$('err'):!$('shop').hidden?$('sErr'):null;if(er){er.textContent=e.message;er.hidden=false}else say(e.message,true)}finally{busy=false;btn.disabled=false;btn.textContent=t}}
/* Щоразу беремо найсвіжіший файл, щоб не затерти чужі зміни */
const GONE='Цього товару вже немає у списку. Оновіть сторінку.';
/* Фото, які показує хоч один товар */
const used=(P,IMG)=>new Set(P.flatMap(p=>[p.img,...(p.photos||[])]).map(k=>IMG[k]).filter(Boolean));
/* Старі фото, які більше ніде не потрібні: ні товарам, ні головній сторінці. Беремо лише ті, що справді лежать у папці img */
async function unused(sha,old){if(!old.length)return[];const files=(await api('/contents/img?ref='+sha)).map(x=>x.path),page=await api('/contents/index.html?ref='+sha,null,'GET',true);return old.filter(x=>files.includes(x)&&!page.includes(x))}
async function commit(change,photos,message){const f=await pull(),was=used(f.P,f.IMG);change(f.P,f.IMG,f);const now=used(f.P,f.IMG),old=[...was].filter(x=>!now.has(x));
  for(const k in f.IMG)if(old.includes(f.IMG[k]))delete f.IMG[k];const gone=await unused(f.sha,old),text=build(f.text,f);if(text!==f.text||photos.length)await push(f.sha,text,photos,message,gone);
  const seen={};for(const x of photos)seen[x.path]=x.url;for(const k in f.IMG)f.IMG[k]=seen[f.IMG[k]]||fresh[f.IMG[k]]||f.IMG[k];Object.assign(fresh,seen);data=f}
const fresh={}; // нові фото показуємо одразу, поки сайт оновлюється
const SOON='На сайті з’явиться за кілька хвилин.';

$('eForm').onsubmit=e=>{e.preventDefault();$('err').hidden=true;if(busy)return;const v=collect();if(!v)return;const id=cur?.id,set=pics.slice();
  run($('save'),'Зберігаю…',async()=>{const nid=id||slug(v.name,(await pull()).P),st=Date.now().toString(36),up=[];
    const keys=set.map((x,i)=>{if(x.k)return x.k;const k=`${nid}-${st}${i}`;up.push({k,b64:x.b64,url:x.url,path:`img/${k}.${x.ext}`});return k});
    await commit((P,IMG)=>{let p=P.find(x=>x.id===nid);if(id&&!p)throw Error(GONE);if(!id&&p)throw Error('Такий товар щойно додали. Натисніть «Зберегти» ще раз.');
      if(!p){p={id:nid,bg:'#eaf5e3'};P.push(p)}for(const x of up)IMG[x.k]=x.path;const ks=keys.filter(k=>IMG[k]);Object.assign(p,v,{img:ks[0],photos:ks.length>1?ks.slice(1):undefined});tidy(p)},up,(id?'Змінено товар: ':'Додано товар: ')+v.name);
    delete dirty[nid];rows();show('list');say(`Збережено: ${v.name}. ${SOON}`)})};
$('del').onclick=()=>{if(!armed){armed=true;$('del').textContent='Точно видалити? Натисніть ще раз';return}const{id,name}=cur;
  run($('del'),'Видаляю…',async()=>{await commit(P=>{const i=P.findIndex(p=>p.id===id);if(i<0)throw Error(GONE);P.splice(i,1)},[],'Видалено товар: '+name);delete dirty[id];rows();show('list');say(`Видалено: ${name}. Із сайту зникне за кілька хвилин.`)});armed=false};
$('photo').onchange=async()=>{const all=[...$('photo').files];$('photo').value='';if(!all.length||busy)return;$('err').hidden=true;busy=true;try{const room=6-pics.length;for(const f of all.slice(0,room))pics.push(await shrink(f));if(all.length>room)throw Error('Можна додати до 6 фото.')}catch(e){$('err').textContent=e.message;$('err').hidden=false}finally{busy=false;drawPics();preview()}};
$('ph').onclick=e=>{const b=e.target.closest('button');if(!b||busy)return;if(b.dataset.rm)pics.splice(+b.dataset.rm,1);else pics.unshift(...pics.splice(+b.dataset.first,1));drawPics();preview()};
$('eForm').addEventListener('input',preview);
$('cat').onchange=()=>{kind();preview()};$('find').oninput=rows;$('add').onclick=()=>{if(!busy)form(null)};$('back').onclick=()=>{if(!busy){show('list');say('')}};
$('chips').onclick=e=>{const b=e.target.closest('[data-f]');if(b){filter=b.dataset.f;rows();$('chips').querySelector(`[data-f="${filter}"]`).focus()}};
$('rows').oninput=e=>touch(e.target.closest('.ad-row'));
$('rows').onclick=e=>{const b=e.target.closest('[data-edit]');if(!b||busy)return;const id=b.closest('.ad-row').dataset.id,p=data.P.find(p=>p.id===id);form(p);if(dirty[id]){if('price'in dirty[id])$('price').value=dirty[id].price;if('out'in dirty[id])$('out').checked=dirty[id].out;preview()}};
$('undo').onclick=()=>{if(!busy){dirty={};rows()}};
$('saveAll').onclick=()=>{const list=Object.entries(dirty),bad=list.find(([,d])=>'price'in d&&typeof d.price!=='number');if(bad){filter='all';$('find').value='';rows();$('rows').querySelector(`[data-id="${bad[0]}"] input`).focus();return say('Ціна має бути цілим числом, більшим за нуль.',true)}
  run($('saveAll'),'Зберігаю…',async()=>{let n=0;await commit(P=>{n=0;for(const[id,d]of list){const p=P.find(x=>x.id===id);if(!p)continue;n++;if('price'in d){p.price=d.price;if(!(p.old>p.price))delete p.old}if('out'in d){if(d.out)p.out=true;else delete p.out}}},[],`Оновлено ціни й наявність: ${list.length}`);dirty={};rows();say(`Збережено: ${n} ${PL(n)}. ${SOON}`)})};

/* ===== КОНТАКТИ Й ЗНИЖКА ===== */
const SF=['phone','phone2','telegram','instagram','facebook','viber','email','hours','pickup','address'];
function shop(){for(const k of SF)$('s_'+k).value=data.SHOP[k]||'';$('s_gift').value=data.GIFT;$('sErr').hidden=true;show('shop')}
/* Із посилання лишаємо саме ім’я: https://t.me/kvity або @kvity → kvity */
const nick=s=>s.trim().replace(/^(https?:\/\/)?(www\.)?(t\.me|telegram\.me|instagram\.com|facebook\.com|fb\.com)\//i,'').replace(/^@/,'').replace(/[/?#].*$/,'');
$('sForm').onsubmit=e=>{e.preventDefault();if(busy)return;$('sErr').hidden=true;const v={};for(const k of SF)v[k]=clean($('s_'+k).value);for(const k of['telegram','instagram','facebook'])v[k]=nick($('s_'+k).value);v.viber=v.viber.replace(/[^+\d]/g,'');
  const g=$('s_gift').value===''?0:+$('s_gift').value,tel=s=>!s||/^[+\d][\d\s()-]*$/.test(s)&&s.replace(/\D/g,'').length>=9,nk=k=>v[k]&&!/^[\w.-]{2,60}$/.test(v[k]);
  const bad=!tel(v.phone)?['phone','Перевірте телефон.']:!tel(v.phone2)?['phone2','Перевірте другий телефон.']:nk('telegram')?['telegram','Впишіть ім’я в Telegram латиницею, наприклад kvity_yak_dity.']:nk('instagram')?['instagram','Впишіть ім’я в Instagram.']:nk('facebook')?['facebook','Впишіть ім’я сторінки у Facebook.']:!tel(v.viber)?['viber','Перевірте номер Viber.']:v.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)?['email','Перевірте пошту.']:!v.pickup?['pickup','Впишіть місто самовивозу.']:!(Number.isInteger(g)&&g>=0&&g<=50)?['gift','Знижка має бути від 0 до 50.']:null;
  if(bad){$('sErr').textContent=bad[1];$('sErr').hidden=false;$('s_'+bad[0]).focus();return}
  run($('sSave'),'Зберігаю…',async()=>{await commit((P,IMG,f)=>{Object.assign(f.SHOP,v);f.GIFT=g},[],'Оновлено контакти й знижку');shop();say('Збережено. '+SOON)})};
$('tabs').onclick=e=>{const t=e.target.dataset.tab;if(!t||busy)return;say('');if(t==='shop')shop();else{rows();show('list')}};
addEventListener('beforeunload',e=>{if(busy||Object.keys(dirty).length)e.preventDefault()});

/* ===== ВХІД ===== */
const forget=()=>{key='';for(const s of[localStorage,sessionStorage])try{s.removeItem(KEY)}catch{}};
async function enter(){data=await pull();dirty={};rows();show('list');say('')}
$('lForm').onsubmit=e=>{e.preventDefault();key=$('key').value.trim();run(e.target.querySelector('.btn'),'Перевіряю…',async()=>{try{const r=await api('');if(!r.permissions?.push)throw Error('Ключ не має дозволу на запис. Потрібно Contents: Read and write.');await enter()}catch(x){key='';throw x}
  try{($('keep').checked?localStorage:sessionStorage).setItem(KEY,key)}catch{}$('key').value=''})};
$('exit').onclick=()=>{if(busy)return;forget();data=null;dirty={};say('');show('login')};
try{key=localStorage.getItem(KEY)||sessionStorage.getItem(KEY)||''}catch{}
if(key){say('Завантажую товари…');enter().catch(e=>{if(e.status===401)forget();show('login');say(e.message,true)})}else show('login');
}
