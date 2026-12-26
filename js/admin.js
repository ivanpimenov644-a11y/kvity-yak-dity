/* Адмінка: читає js/products.js із GitHub, змінює список товарів і зберігає його назад разом із фото. */
{
const REPO='ivanpimenov644-a11y/kvity-yak-dity',BRANCH='main',FILE='js/products.js',KEY='kvity-admin-key';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const LIGHT=['Півтінь','Розсіяне світло','Сонце'],WATER=['Рідко','Помірно','Часто'],MON=['Січ','Лют','Бер','Кві','Тра','Чер','Лип','Сер','Вер','Жов','Лис','Гру'];
let key='',data=null,cur=null,pic=null,busy=false,armed=false;

/* ===== ФАЙЛ ТОВАРІВ ===== */
const read=t=>new Function(t+'\n;return {P,IMG}')();
const val=x=>typeof x==='string'?"'"+x.replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/\s+/g,' ')+"'":Array.isArray(x)?'['+x.map(val).join(',')+']':String(x);
const line=o=>'{'+Object.entries(o).map(([k,x])=>k+':'+val(x)).join(',')+'}';
function build(text,P,IMG){
  const put=(t,re,s)=>{if(!re.test(t))throw Error('Не вдалося знайти список у файлі товарів.');return t.replace(re,()=>s)};
  let t=put(text,/^const IMG=\{\n[\s\S]*?\n\};/m,'const IMG={\n'+Object.entries(IMG).map(([k,x])=>`  ${val(k)}: ${val(x)}`).join(',\n')+'\n};');
  t=put(t,/^const P=\[\n[\s\S]*?\n\];/m,'const P=[\n'+P.map(line).join(',\n')+'\n];');
  const back=read(t);if(JSON.stringify([back.P,back.IMG])!==JSON.stringify([P,IMG]))throw Error('Файл товарів зібрався з помилкою, тому нічого не збережено.');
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
async function push(base,text,photo,message,gone=[]){
  const tree=[{path:FILE,mode:'100644',type:'blob',content:text},...gone.map(path=>({path,mode:'100644',type:'blob',sha:null}))];
  if(photo){const b=await api('/git/blobs',{content:photo.b64,encoding:'base64'});tree.push({path:photo.path,mode:'100644',type:'blob',sha:b.sha})}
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
const show=id=>{for(const s of['login','list','edit'])$(s).hidden=s!==id;$('exit').hidden=id==='login';scrollTo(0,0)};
const say=(t,bad)=>{$('msg').textContent=t;$('msg').className=bad?'bad':'';$('msg').hidden=!t};
const thumb=p=>p.img&&data.IMG[p.img]?`<img src="${esc(data.IMG[p.img])}" alt="">`:ART[p.art]?art(p.art):'Без фото';
function rows(){const q=$('find').value.trim().toLowerCase();$('rows').innerHTML=data.P.filter(p=>p.name.toLowerCase().includes(q)).map(p=>`<button class="rw" data-id="${esc(p.id)}"><span class="th">${thumb(p)}</span><span class="nm"><b>${esc(p.name)}</b><span>${[p.out?'Немає в наявності':'Є в наявності',p.old>p.price&&'Акція',p.isNew&&'Новинка',p.hit&&'Хіт'].filter(Boolean).join(', ')}</span></span><b>${esc(p.price)} ₴</b></button>`).join('')||'<p>Нічого не знайшлося.</p>'}
const opts=(id,type,names)=>$(id).innerHTML=names.map((n,i)=>`<label><input type="${type}" name="${id}" value="${i+1}">${n}</label>`).join('');
opts('light','checkbox',LIGHT);opts('water','radio',WATER);opts('bloom','checkbox',MON);
const picked=id=>[...$(id).querySelectorAll(':checked')].map(x=>+x.value),mark=(id,a)=>$(id).querySelectorAll('input').forEach(x=>x.checked=a.includes(+x.value));
function kind(){const t=$('cat').value==='tool';$('plant').hidden=t;$('latL').textContent=t?'Для чого (наприклад: для поливу)':'Латинська назва (можна не писати)';$('careL').textContent=t?'Корисно знати':'Як доглядати'}
function form(p){cur=p;pic=null;armed=false;$('photo').value='';$('err').hidden=true;$('eT').textContent=p?p.name:'Новий товар';
  for(const k of['name','price','old','size','lat','desc','care'])$(k).value=p?.[k]??'';$('cat').value=p?.cat||'indoor';for(const k of['isNew','hit','out'])$(k).checked=!!p?.[k];
  mark('light',p?.light||[]);mark('water',[p?.water]);mark('bloom',p?.bloom||[]);$('pv').innerHTML=p?thumb(p):'Фото';$('del').hidden=!p;$('del').textContent='Видалити товар';kind();say('');show('edit')}

function collect(){const tool=$('cat').value==='tool',f={};for(const k of['name','size','lat','desc','care'])f[k]=clean($(k).value);
  const price=+$('price').value,old=+$('old').value,light=picked('light'),water=picked('water')[0],bloom=season(picked('bloom'));
  const bad=!cur&&!pic?['photo','Додайте фото.']:!f.name?['name','Впишіть назву.']:!(price>0&&Number.isInteger(price))?['price','Впишіть ціну цілим числом.']:$('old').value&&!(Number.isInteger(old)&&old>price)?['old','Стара ціна має бути більшою за нову.']:!f.size?['size','Впишіть розмір.']:tool&&!f.lat?['lat','Впишіть, для чого це.']:!f.desc?['desc','Напишіть короткий опис.']:!f.care?['care',tool?'Напишіть, що корисно знати.':'Напишіть, як доглядати.']:!tool&&!light.length?['light','Позначте, скільки світла потрібно.']:!tool&&!water?['water','Позначте, як часто поливати.']:null;
  if(bad){$('err').textContent=bad[1];$('err').hidden=false;const e=$(bad[0]);(e.querySelector?.('input')||e).focus();return null}
  return{form:tool?'tool':'pot',cat:$('cat').value,...f,price,old:$('old').value?old:undefined,isNew:$('isNew').checked||undefined,hit:$('hit').checked||undefined,out:$('out').checked||undefined,light:tool?undefined:light,water:tool?undefined:water,bloom:tool||!bloom.length?undefined:bloom}}
const tidy=o=>{for(const k in o)if(o[k]===undefined)delete o[k];return o};

async function run(btn,text,job){if(busy)return;busy=true;const t=btn.textContent;btn.textContent=text;btn.disabled=true;try{await job()}catch(e){if($('edit').hidden)say(e.message,true);else{$('err').textContent=e.message;$('err').hidden=false}}finally{busy=false;btn.disabled=false;btn.textContent=t}}
/* Щоразу беремо найсвіжіший файл, щоб не затерти чужі зміни */
const GONE='Цього товару вже немає у списку. Оновіть сторінку.';
/* Фото, які показує хоч один товар */
const used=(P,IMG)=>new Set(P.flatMap(p=>[p.img,...(p.photos||[])]).map(k=>IMG[k]).filter(Boolean));
/* Старі фото, які більше ніде не потрібні: ні товарам, ні головній сторінці. Беремо лише ті, що справді лежать у папці img */
async function unused(sha,old){if(!old.length)return[];const files=(await api('/contents/img?ref='+sha)).map(x=>x.path),page=await api('/contents/index.html?ref='+sha,null,'GET',true);return old.filter(x=>files.includes(x)&&!page.includes(x))}
async function commit(change,photo,message){const f=await pull(),was=used(f.P,f.IMG);change(f.P,f.IMG);const now=used(f.P,f.IMG),old=[...was].filter(x=>!now.has(x));
  for(const k in f.IMG)if(old.includes(f.IMG[k]))delete f.IMG[k];const gone=await unused(f.sha,old),text=build(f.text,f.P,f.IMG);if(text!==f.text||photo)await push(f.sha,text,photo,message,gone);data={P:f.P,IMG:f.IMG}}

$('eForm').onsubmit=e=>{e.preventDefault();$('err').hidden=true;if(busy)return;const v=collect();if(!v)return;const id=cur?.id,shot=pic;
  run($('save'),'Зберігаю…',async()=>{let photo=null;
    const f0=id?null:await pull(),nid=id||slug(v.name,f0.P);if(shot)photo={b64:shot.b64,path:`img/${nid}-${Date.now().toString(36)}.${shot.ext}`};
    await commit((P,IMG)=>{let p=P.find(x=>x.id===nid);if(id&&!p)throw Error(GONE);if(!id&&p)throw Error('Такий товар щойно додали. Натисніть «Зберегти» ще раз.');
      if(!p){p={id:nid,bg:'#eaf5e3'};P.push(p)}Object.assign(p,v);if(photo){IMG[nid]=photo.path;p.img=nid}tidy(p)},photo,(id?'Змінено товар: ':'Додано товар: ')+v.name);
    if(shot)data.IMG[nid]=shot.url; // показуємо нове фото одразу, поки сайт оновлюється
    rows();
    show('list');say(`Збережено: ${v.name}. На сайті з’явиться за кілька хвилин.`)})};
$('del').onclick=()=>{if(!armed){armed=true;$('del').textContent='Точно видалити? Натисніть ще раз';return}const{id,name}=cur;
  run($('del'),'Видаляю…',async()=>{await commit(P=>{const i=P.findIndex(p=>p.id===id);if(i<0)throw Error(GONE);P.splice(i,1)},null,'Видалено товар: '+name);rows();show('list');say(`Видалено: ${name}. Із сайту зникне за кілька хвилин.`)});armed=false};
$('photo').onchange=async()=>{const f=$('photo').files[0];if(!f)return;$('err').hidden=true;try{pic=await shrink(f);$('pv').innerHTML=`<img src="${pic.url}" alt="Нове фото">`}catch(e){$('err').textContent=e.message;$('err').hidden=false}};
$('cat').onchange=kind;$('find').oninput=rows;$('add').onclick=()=>form(null);$('back').onclick=()=>{if(!busy){show('list');say('')}};
$('rows').onclick=e=>{const b=e.target.closest('[data-id]');if(b)form(data.P.find(p=>p.id===b.dataset.id))};

/* ===== ВХІД ===== */
const forget=()=>{key='';for(const s of[localStorage,sessionStorage])try{s.removeItem(KEY)}catch{}};
async function enter(){const f=await pull();data={P:f.P,IMG:f.IMG};rows();show('list');say('')}
$('lForm').onsubmit=e=>{e.preventDefault();key=$('key').value.trim();run(e.target.querySelector('.btn'),'Перевіряю…',async()=>{try{const r=await api('');if(!r.permissions?.push)throw Error('Ключ не має дозволу на запис. Потрібно Contents: Read and write.');await enter()}catch(x){key='';throw x}
  try{($('keep').checked?localStorage:sessionStorage).setItem(KEY,key)}catch{}$('key').value=''})};
$('exit').onclick=()=>{if(busy)return;forget();data=null;say('');show('login')};
try{key=localStorage.getItem(KEY)||sessionStorage.getItem(KEY)||''}catch{}
if(key){say('Завантажую товари…');enter().catch(e=>{if(e.status===401)forget();show('login');say(e.message,true)})}else show('login');
}
