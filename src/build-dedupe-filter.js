/**
 * Отдельный проверяемый пример фильтра NocoDB API v2.
 * В самом workflow такое же условие формируется выражением n8n.
 */
export function buildDedupeFilter(phoneKey, now = new Date(), windowMinutes = 15) {
  const key = String(phoneKey ?? '');
  if (key && !/^\d+$/.test(key)) {
    throw new TypeError('Expected normalized phone_key containing digits only');
  }
  if (!Number.isFinite(windowMinutes) || windowMinutes <= 0) {
    throw new RangeError('windowMinutes must be positive');
  }
  const instant = new Date(now);
  if (Number.isNaN(instant.getTime())) {
    throw new TypeError('Invalid reference time');
  }
  const cutoff = new Date(instant.getTime() - windowMinutes * 60_000).toISOString();
  return `(phone_key,eq,${key || '__no_phone__'})~and(received_at,gt,exactDate,${cutoff})`;
}
