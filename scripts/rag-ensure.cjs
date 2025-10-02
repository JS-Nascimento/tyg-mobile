#!/usr/bin/env node
const { listApplications, createApplication } = require('./rag-client.cjs');

function getArg(name, def = '') {
  const idx = process.argv.findIndex((a) => a === `--${name}`);
  if (idx >= 0 && process.argv[idx + 1]) return process.argv[idx + 1];
  return def;
}

(async () => {
  try {
    const app = getArg('app');
    const description = getArg('description', '');
    if (!app) throw new Error('Parâmetro --app é obrigatório');

    const apps = await listApplications();
    const exists = Array.isArray(apps)
      ? apps.some((a) => a?.name === app)
      : JSON.stringify(apps).includes(`"name":"${app}"`);

    if (exists) {
      console.log(`[RAG] Aplicação já existe: ${app}`);
      process.exit(0);
    }

    const created = await createApplication(app, description);
    console.log('[RAG] Aplicação criada:', typeof created === 'string' ? created : JSON.stringify(created, null, 2));
    process.exit(0);
  } catch (e) {
    console.error('[RAG] Erro no ensure:', e.message);
    process.exit(1);
  }
})(); 