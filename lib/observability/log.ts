const SENSITIVE_KEY =
  /(token|secret|password|passwd|api[_-]?key|authorization|cookie|email|content|snippet|prompt|reply|body|draft)/i;

const MAX_LOG_STRING = 200;

// Logs are for operations, never for customer text. Unknown nested data is omitted, not serialized.
export function sanitizeLogFields(fields: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (SENSITIVE_KEY.test(key)) {
      out[key] = '[redacted]';
    } else if (value === null || typeof value === 'number' || typeof value === 'boolean') {
      out[key] = value;
    } else if (typeof value === 'string') {
      out[key] =
        value.length > MAX_LOG_STRING ? `${value.slice(0, MAX_LOG_STRING)}...` : value;
    } else {
      out[key] = '[omitted]';
    }
  }
  return out;
}

export function logEvent(
  level: 'info' | 'warn' | 'error',
  event: string,
  fields: Record<string, unknown> = {},
): void {
  const line = JSON.stringify({
    level,
    event,
    ts: new Date().toISOString(),
    ...sanitizeLogFields(fields),
  });
  if (level === 'error') console.error(line);
  else console.log(line);
}
