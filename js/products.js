/* Тут усе, що змінюється найчастіше: контакти, фото, відео й товари.
   Після змін збережіть файл і оновіть сторінку в браузері. */

/* ===== НАЛАШТУВАННЯ МАГАЗИНУ: впишіть свої контакти ===== */
const SHOP={phone:'',phone2:'',telegram:'',instagram:'',facebook:'',viber:'',email:'',pickup:'Вінниця',address:'',hours:'з 8:00 до 21:00, без вихідних'}; // pickup: місто самовивозу; telegram, instagram і facebook: ім’я без @; viber: номер, наприклад '+380670000000'; hours: наприклад 'Пн–Сб, 9:00–18:00'

/* ===== ДОСТАВКА: якими поштами, за скільки днів відправляєте, від якої суми безкоштовно (0 = безкоштовної немає) ===== */
const DOST={posts:['Нова пошта','Укрпошта','Meest Пошта'],days:'1–2 дні',free:5000};

/* ===== КУДИ ПРИХОДЯТЬ ЗАМОВЛЕННЯ Й ЗВЕРНЕННЯ: адреса скрипта Google (як її отримати, написано в server/README.md).
   Поки порожньо, покупець надсилає готовий текст сам ===== */
const SEND='';

/* ===== КВІТОЧКА-ПОДАРУНОК: знижка у відсотках новому відвідувачу на перше замовлення. 0 = вимкнути ===== */
const GIFT=5;

/* ===== ГОТОВИЙ НАБІР у віконці, що вистрибує. items: які товари всередині; off: знижка на набір у відсотках. 0 = вимкнути ===== */
const NABIR={name:'Набір для пересадки',items:['soil','drain','trowel','gloves'],off:0};

/* ===== ФОТО: ключ і файл у папці img ===== */
const IMG={
  'peony-pink': 'img/peony-pink.webp',
  'lily-white': 'img/lily-white.webp',
  'lily-pink': 'img/lily-pink.webp',
  'rose': 'img/rose.webp',
  'hydrangea': 'img/hydrangea.webp',
  'lavender': 'img/lavender.webp'
};

/* ===== ВІДЕО: короткі ролики, вбудовані у файл ===== */
const VIDEO={demo:'video/demo.mp4'};

/* ===== ТОВАРИ =====
form: pot вазончик | tool інструмент (для tool не потрібні light, water);  cat: indoor | garden | decor | tool;  light: 1 півтінь, 2 розсіяне, 3 сонце;  water: 1 рідко, 2 помірно, 3 часто
old: стара ціна (товар потрапляє в «Акції», відсоток рахується сам);  isNew: true = «Новинка»;  hit: true = «Хіт» (потрапляє в рухому стрічку «Наші хіти»);  out: true = немає в наявності
video: відео товару. Файл поруч із сайтом ('video/pivoniia.mp4'), посилання на YouTube або ключ із VIDEO;  photos: додаткові фото, ключі з IMG через кому
bloom: місяці цвітіння;  img: ключ із IMG або art: малюнок */
const P=[
{id:'monstera',form:'pot',cat:'indoor',art:'monstera',bg:'#f3e8f9',name:'Монстера',lat:'Monstera deliciosa',price:650,hit:true,old:780,size:'Горщик 17 см, висота близько 60 см',light:[2],water:2,desc:'Велике різьблене листя, що займає кімнату з характером.',care:'Поливайте, коли верхні 3–4 см ґрунту просохнуть. Дайте опору: монстера любить лізти вгору.'},
{id:'peony-pink',form:'pot',cat:'garden',img:'peony-pink',name:'Півонія рожева',lat:'Paeonia lactiflora',price:320,video:'demo',hit:true,size:'Горщик 3 л',light:[3],water:2,bloom:[5,6],desc:'Пишні махрові квіти, які з роками стають тільки рясніші.',care:'Садіть так, щоб бруньки були не глибше 3–5 см, інакше кущ не цвістиме.'},
{id:'orchid',form:'pot',cat:'indoor',art:'orchid',bg:'#ebe6fb',name:'Орхідея фаленопсис',lat:'Phalaenopsis',price:540,out:true,size:'Горщик 12 см, 1–2 квітконоси',light:[2],water:2,bloom:[1,2,3,4],desc:'Цвіте місяцями й не вимагає щоденної уваги.',care:'Раз на тиждень занурюйте горщик у воду на 10–15 хвилин, потім дайте воді стекти.'},
{id:'sansevieria',form:'pot',cat:'indoor',art:'sansevieria',bg:'#f1eefb',name:'Сансевієрія',lat:'Dracaena trifasciata',price:420,hit:true,size:'Горщик 14 см, висота близько 45 см',light:[1,2,3],water:1,desc:'Пробачить відпустку, темний кут і забутий полив.',care:'Поливайте раз на 2–4 тижні, взимку ще рідше. Головна небезпека для неї — зайва вода.'},
{id:'hydrangea',form:'pot',cat:'garden',img:'hydrangea',name:'Гортензія волотиста',lat:'Hydrangea paniculata',price:420,hit:true,old:520,size:'Горщик 5 л',light:[2,3],water:3,bloom:[7,8,9],desc:'Кремові суцвіття до самої осені.',care:'Любить вологий, злегка кислий ґрунт. Обрізайте навесні: квіти з’являються на нових пагонах.'},
{id:'calathea',form:'pot',cat:'indoor',art:'calathea',bg:'#f3e8f9',name:'Калатея',lat:'Goeppertia orbifolia',price:460,isNew:true,size:'Горщик 14 см, висота близько 40 см',light:[1,2],water:3,desc:'Смугасте листя, яке ввечері піднімається, а вранці опускається.',care:'Тримайте ґрунт злегка вологим, а повітря нехай буде не сухим. Пряме сонце палить листя.'},
{id:'lily-white',form:'pot',cat:'garden',img:'lily-white',name:'Лілія біла',lat:'Lilium',price:180,size:'Горщик 2 л',light:[3],water:2,bloom:[6,7],lily:true,desc:'Великі білі квіти з виразним ароматом.',care:'Корінь тримайте в прохолоді: замульчуйте ґрунт. Застою води не любить.'},
{id:'zamioculcas',form:'pot',cat:'indoor',art:'zamio',bg:'#ebe6fb',name:'Заміокулькас',lat:'Zamioculcas zamiifolia',price:690,size:'Горщик 17 см, висота близько 60 см',light:[1,2],water:1,desc:'Глянцеві гілки, які виглядають доглянутими завжди.',care:'Запасає воду в бульбах. Поливайте раз на 2–3 тижні, коли ґрунт повністю сухий.'},
{id:'rose',form:'pot',cat:'garden',img:'rose',name:'Троянда садова',lat:'Rosa',price:290,hit:true,size:'Горщик 4 л',light:[3],water:2,bloom:[6,7,8,9],desc:'Повні персиково-рожеві квіти хвилями все літо.',care:'Поливайте під корінь, а не по листю. Зрізайте відцвілі квіти, щоб з’являлися нові.'},
{id:'spathiphyllum',form:'pot',cat:'indoor',art:'spath',bg:'#f1eefb',name:'Спатифілюм',lat:'Spathiphyllum',price:380,size:'Горщик 14 см, висота близько 45 см',light:[1,2],water:3,bloom:[3,4,5,6,7,8],desc:'Білі «вітрила» навіть у неяскравій кімнаті.',care:'Сам підкаже, коли хоче пити: листя опускається, а після поливу піднімається.'},
{id:'lavender',form:'pot',cat:'decor',img:'lavender',name:'Лаванда',lat:'Lavandula angustifolia',price:130,hit:true,isNew:true,size:'Горщик 1 л',light:[3],water:1,bloom:[6,7],desc:'Аромат, бджоли й фіолетова хмара біля доріжки.',care:'Потрібні сонце та легкий ґрунт. Після цвітіння підстригайте, не зачіпаючи старої деревини.'},
{id:'ficus',form:'pot',cat:'indoor',art:'ficus',bg:'#f3e8f9',name:'Фікус еластика',lat:'Ficus elastica',price:560,old:700,size:'Горщик 17 см, висота близько 55 см',light:[2,3],water:2,desc:'Щільне темне листя з бордовим відтінком.',care:'Протирайте листя вологою тканиною та не переставляйте без потреби.'},
{id:'lily-pink',form:'pot',cat:'garden',img:'lily-pink',name:'Лілія рожева',lat:'Lilium',price:180,size:'Горщик 2 л',light:[3],water:2,bloom:[7,8],lily:true,desc:'Рожеві пелюстки з цятками та сильний аромат.',care:'Садіть на сонці, прикривши основу нижчими рослинами. Після цвітіння листя не зрізайте.'},
{id:'chlorophytum',form:'pot',cat:'indoor',art:'chloro',bg:'#ebe6fb',name:'Хлорофітум',lat:'Chlorophytum comosum',price:220,size:'Горщик 12 см',light:[2,3],water:2,desc:'Найпростіший старт: росте швидко й сам дає «діток».',care:'Поливайте, коли підсохне верхній шар ґрунту. Маленькі розетки легко вкорінити у воді.'},
{id:'cactus',form:'pot',cat:'indoor',art:'cactus',bg:'#f1eefb',name:'Кактус ехінопсис',lat:'Echinopsis',price:190,size:'Горщик 9 см',light:[3],water:1,desc:'Маленький, колючий і дуже самостійний.',care:'Влітку поливайте раз на 2 тижні, взимку майже ніколи.'},
{id:'hosta',form:'pot',cat:'decor',art:'hosta',bg:'#f3e8f9',name:'Хоста',lat:'Hosta',price:210,size:'Горщик 2 л',light:[1,2],water:3,bloom:[7,8],desc:'Прикрасить тінь, де інші не ростуть.',care:'Любить вологу та мульчу. Перевіряйте листя на слимаків.'},
{id:'echeveria',form:'pot',cat:'indoor',art:'eche',bg:'#ebe6fb',name:'Ехеверія',lat:'Echeveria',price:160,isNew:true,size:'Горщик 9 см',light:[3],water:1,desc:'Кам’яна троянда для сонячного підвіконня.',care:'Лийте воду на ґрунт, а не в розетку. Між поливами ґрунт має повністю висохнути.'},
{id:'boxwood',form:'pot',cat:'decor',art:'box',bg:'#f1eefb',name:'Самшит, куля',lat:'Buxus sempervirens',price:350,size:'Горщик 3 л, діаметр близько 25 см',light:[1,2,3],water:2,desc:'Зелений цілий рік, гарний біля входу парами.',care:'Стрижіть у травні та серпні. Перевіряйте, чи немає гусені самшитової вогнівки.'},
{id:'rosemary',form:'pot',cat:'decor',art:'rosem',bg:'#f3e8f9',name:'Розмарин',lat:'Salvia rosmarinus',price:150,size:'Горщик 12 см',light:[3],water:1,desc:'Для підвіконня, тераси й картоплі в духовці.',care:'Багато сонця, мало води. На зиму занесіть у світле прохолодне місце.'},
{id:'gloves',form:'tool',cat:'tool',art:'gloves',bg:'#eaedf7',name:'Рукавички садові',lat:'захист для рук',price:120,hit:true,old:150,size:'Один розмір, пара',desc:'Бережуть руки від землі, колючок і мозолів.',care:'Після роботи обтрусіть від землі й висушіть.'},
{id:'trowel',form:'tool',cat:'tool',art:'trowel',bg:'#eaedf7',name:'Совок посадковий',lat:'для посадки',price:160,size:'Довжина близько 30 см',desc:'Щоб викопати лунку, пересадити рослину чи досипати ґрунт.',care:'Очищайте від землі та зберігайте сухим.'},
{id:'fork',form:'tool',cat:'tool',art:'fork',bg:'#eaedf7',name:'Розпушувач ручний',lat:'для догляду за ґрунтом',price:150,size:'Довжина близько 28 см, 3 зубці',desc:'Розпушує ґрунт біля рослин і допомагає прибрати бур’яни.',care:'Працюйте неглибоко, щоб не пошкодити коріння.'},
{id:'pruner',form:'tool',cat:'tool',art:'pruner',bg:'#eaedf7',name:'Секатор',lat:'для обрізування',price:340,out:true,size:'Довжина близько 20 см',desc:'Рівний зріз для троянд, гортензій і тонких гілок.',care:'Протирайте леза після кожної рослини, щоб не переносити хвороби.'},
{id:'can',form:'tool',cat:'tool',art:'can',bg:'#eaedf7',name:'Лійка',lat:'для поливу',price:210,size:'Об’єм 1,5 л',desc:'Довгий носик дістає до ґрунту, не заливаючи листя.',care:'Не залишайте з водою на морозі.'},
{id:'spray',form:'tool',cat:'tool',art:'spray',bg:'#eaedf7',name:'Обприскувач',lat:'для поливу',price:110,size:'Об’єм 0,5 л',desc:'Для рослин, які люблять вологе повітря.',care:'Міняйте воду перед кожним використанням.'},
{id:'soil',form:'tool',cat:'tool',art:'soil',bg:'#eaedf7',name:'Ґрунт універсальний',lat:'для посадки',price:95,size:'Пакет 10 л',desc:'Для пересаджування вазончиків.',care:'Кактусам і сукулентам додайте піску або перліту. Орхідеям потрібна кора, а не ґрунт.'},
{id:'drain',form:'tool',cat:'tool',art:'drain',bg:'#eaedf7',name:'Дренаж керамзитовий',lat:'для посадки',price:60,size:'Пакет 2 л',desc:'Шар на дні горщика, щоб коріння не стояло у воді.',care:'Насипте 2–3 см на дно горщика з отвором.'},
{id:'fert',form:'tool',cat:'tool',art:'fert',bg:'#eaedf7',name:'Добриво універсальне',lat:'для підживлення',price:130,size:'Пляшка 0,5 л',desc:'Рідке добриво для вазончиків і садових квітів.',care:'Розводьте так, як указано на етикетці. Щойно пересаджену рослину підживлюйте, коли вона приживеться.'}
];
