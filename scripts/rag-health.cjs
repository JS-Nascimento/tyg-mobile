#!/usr/bin/env node
const { checkHealth, resolveApiBase } = require('./rag-client.cjs');

(async () => {
  try {
    const apiBase = await resolveApiBase();
    const health = await checkHealth();
    console.log('[RAG] Base:', apiBase);
    console.log('[RAG] Health:', typeof health === 'string' ? health : JSON.stringify(health, null, 2));
    process.exit(0);
  } catch (e) {
    console.error('[RAG] Erro ao checar saúde:', e.message);
    process.exit(1);
  }
})(); 