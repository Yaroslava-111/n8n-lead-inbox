// Фрагмент для Code-ноды n8n, Run Once for Each Item.
// $json и return обрабатываются средой n8n; это не standalone Node.js-скрипт.
let phoneKey = String($json.phone ?? '').replace(/\D/g, '');

if (phoneKey.length === 11 && phoneKey.startsWith('8')) {
  phoneKey = '7' + phoneKey.slice(1);
}

return {
  json: {
    ...$json,
    phone_key: phoneKey
  }
};
