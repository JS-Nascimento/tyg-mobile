#!/usr/bin/env node
const { listApplications } = require('./rag-client.cjs');

(async () => {
  try {
    const apps = await listApplications();
    console.log('[RAG] Aplicações:');
    console.log(typeof apps === 'string' ? apps : JSON.stringify(apps, null, 2));
    process.exit(0);
  } catch (e) {
    console.error('[RAG] Erro ao listar aplicações:', e.message);
    process.exit(1);
  }
})(); 