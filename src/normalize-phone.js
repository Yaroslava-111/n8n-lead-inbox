/**
 * Ключ телефона для описанного портфолио-кейса.
 * Это нормализация для сравнения, а не проверка валидности номера.
 */
export function normalizePhone(phone) {
  let key = String(phone ?? '').replace(/\D/g, '');
  if (key.length === 11 && key.startsWith('8')) {
    key = `7${key.slice(1)}`;
  }
  return key;
}

export function normalizeLead(lead) {
  return { ...lead, phone_key: normalizePhone(lead.phone) };
}
