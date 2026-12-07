function formatMeta(meta) {
  return meta ? ` ${JSON.stringify(meta)}` : '';
}

export const logger = {
  info(message, meta) {
    console.log(`[${new Date().toISOString()}] INFO: ${message}${formatMeta(meta)}`);
  },
  warn(message, meta) {
    console.warn(`[${new Date().toISOString()}] WARN: ${message}${formatMeta(meta)}`);
  },
  error(message, meta) {
    console.error(`[${new Date().toISOString()}] ERROR: ${message}${formatMeta(meta)}`);
  },
};
