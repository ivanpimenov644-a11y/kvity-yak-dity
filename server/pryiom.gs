/* Квіти як діти: приймає замовлення й звернення із сайту.
   Записує їх у цю таблицю, фото кладе на ваш Google Диск і надсилає лист на вашу пошту.
   За бажанням надсилає ще й у Telegram: Налаштування проєкту → Властивості скрипту → TG_TOKEN і TG_CHAT. */
const LISTS = {
  order: ['Замовлення', ['Дата', 'Номер', 'Стан', 'Ім’я', 'Телефон', 'Пошта', 'Товари', 'Сума', 'Отримання', 'Коментар']],
  claim: ['Звернення', ['Дата', 'Номер', 'Стан', 'Ім’я', 'Телефон', 'Пошта', 'Замовлення', 'Що сталося', 'Подробиці', 'Фото']]
};
const cut = (v, n) => String(v == null ? '' : v).slice(0, n || 200).trim();
const safe = v => /^[=+\-@\t]/.test(v) ? "'" + v : v; // щоб текст покупця не став формулою

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const no = cut(d.no, 20);
    if (!LISTS[d.kind] || !/^(З-)?\d{4}-\d{3}$/.test(no) || !cut(d.name) || cut(d.phone).replace(/\D/g, '').length < 10) return answer(false);
    const lock = LockService.getScriptLock();
    lock.waitLock(25000);
    try {
      const sheet = list(d.kind), last = sheet.getLastRow();
      if (last > 1) { // те саме, надіслане двічі, вдруге не записуємо
        const from = Math.max(2, last - 199), old = sheet.getRange(from, 2, last - from + 1, 4).getDisplayValues();
        if (old.some(r => r[0] === no && r[3].replace(/\D/g, '') === cut(d.phone).replace(/\D/g, ''))) return answer(true);
      }
      const photos = d.kind === 'claim' ? pictures(d.photos, no) : [];
      const row = d.kind === 'order'
        ? [cut(d.name), cut(d.phone, 40), cut(d.mail), cut(d.items, 3000), Number(d.sum) || 0, cut(d.way, 300), cut(d.note, 1500)]
        : [cut(d.name), cut(d.phone, 40), cut(d.mail), cut(d.order), cut(d.why), cut(d.text, 3000), photos.map(p => p.url).join('\n')];
      sheet.appendRow([new Date(), "'" + no, 'Нове'].concat(row.map(v => typeof v === 'string' ? safe(v) : v)));
      SpreadsheetApp.flush();
      try { tell(d.kind, no, row, photos); } catch (err) { console.error('Лист не надіслано: ' + err); }
      try { telegram(d.kind, no, row, photos); } catch (err) { console.error('Telegram: ' + err); }
    } finally { lock.releaseLock(); }
    return answer(true);
  } catch (err) { console.error(err); return answer(false); }
}
function doGet() { return ContentService.createTextOutput('Скрипт працює.'); }
function answer(ok) { return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON); }

function list(kind) {
  const [name, head] = LISTS[kind], book = SpreadsheetApp.getActiveSpreadsheet();
  let s = book.getSheetByName(name);
  if (!s) {
    s = book.insertSheet(name);
    s.appendRow(head);
    s.setFrozenRows(1);
    s.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#dff0d6');
    s.getRange('C2:C').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Нове', 'В роботі', 'Готово', 'Скасовано']).build());
  }
  return s;
}
function pictures(all, no) {
  const out = [];
  (Array.isArray(all) ? all : []).slice(0, 5).forEach((b, i) => {
    if (typeof b !== 'string' || b.length > 4e6 || b.indexOf('/9j/') !== 0) return; // лише JPG
    const blob = Utilities.newBlob(Utilities.base64Decode(b), 'image/jpeg', no + '-' + (i + 1) + '.jpg');
    out.push({ blob: blob, url: folder().createFile(blob).getUrl() });
  });
  return out;
}
function folder() {
  const p = PropertiesService.getScriptProperties(), id = p.getProperty('PHOTO_FOLDER');
  if (id) try { return DriveApp.getFolderById(id); } catch (err) {}
  const f = DriveApp.createFolder('Квіти як діти: фото звернень');
  p.setProperty('PHOTO_FOLDER', f.getId());
  return f;
}
function letter(kind, no, row) {
  const head = LISTS[kind][1].slice(3);
  return (kind === 'order' ? 'Нове замовлення № ' : 'Нове звернення № ') + no + '\n\n' + head.map((h, i) => row[i] === '' ? '' : h + ': ' + (h === 'Сума' ? row[i] + ' грн' : h === 'Товари' ? '\n' + row[i] : row[i])).filter(String).join('\n');
}
function tell(kind, no, row, photos) {
  const m = { to: Session.getEffectiveUser().getEmail(), name: 'Сайт «Квіти як діти»', subject: (kind === 'order' ? 'Замовлення № ' : 'Звернення № ') + no, body: letter(kind, no, row) + '\n\nТаблиця: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl(), attachments: photos.map(p => p.blob) };
  if (/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(row[2])) m.replyTo = row[2];
  MailApp.sendEmail(m);
}
function telegram(kind, no, row, photos) {
  const p = PropertiesService.getScriptProperties(), key = p.getProperty('TG_TOKEN'), chat = p.getProperty('TG_CHAT');
  if (!key || !chat) return;
  const go = (what, payload) => UrlFetchApp.fetch('https://api.telegram.org/bot' + key + '/' + what, { method: 'post', payload: payload, muteHttpExceptions: true });
  go('sendMessage', { chat_id: chat, text: letter(kind, no, row).slice(0, 4000) });
  photos.forEach(x => go('sendPhoto', { chat_id: chat, photo: x.blob }));
}
/* Запустіть один раз: Google попросить дозвіл, створить аркуші й надішле пробний лист */
function perevirka() {
  list('order'); list('claim'); folder();
  const row = ['Проба', '0000000000', '', 'Лаванда × 1', 130, 'Самовивіз', 'Це пробний лист, усе працює'];
  tell('order', '0000-000', row, []);
  telegram('order', '0000-000', row, []);
}
