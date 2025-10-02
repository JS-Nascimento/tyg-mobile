#!/usr/bin/env node
const { queryRag } = require('./rag-client.cjs');

function getArg(name, def = '') {
  const idx = process.argv.findIndex((a) => a === `--${name}`);
  if (idx >= 0 && process.argv[idx + 1]) return process.argv[idx + 1];
  return def;
}

(async () => {
  try {
    const app = getArg('app', '');
    const qFlag = getArg('q', '');
    const rest = process.argv.slice(2).filter((a) => !a.startsWith('--'));
    const query = qFlag || rest.join(' ').trim();
    if (!query) throw new Error('Forneça uma consulta com --q "..." ou texto livre.');

    const result = await queryRag(query, app, 10);
    console.log('[RAG] Query:', query);
    console.log(typeof result === 'string' ? result : JSON.stringify(result, null, 2));
    process.exit(0);
  } catch (e) {
    console.error('[RAG] Erro na consulta:', e.message);
    process.exit(1);
  }
})(); 