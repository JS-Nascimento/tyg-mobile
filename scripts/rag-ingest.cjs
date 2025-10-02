#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const fg = require('fast-glob');
const { ingestText } = require('./rag-client.cjs');

function getArg(name, def = '') {
  const idx = process.argv.findIndex((a) => a === `--${name}`);
  if (idx >= 0 && process.argv[idx + 1]) return process.argv[idx + 1];
  return def;
}

const hasFlag = (name) => process.argv.includes(`--${name}`);

function defaultGlobs() {
  return [
    'README.md',
    'package.json',
    'app.json',
    'tsconfig.json',
    'app/**/*.ts',
    'app/**/*.tsx',
    'components/**/*.ts',
    'components/**/*.tsx',
    'constants/**/*.ts',
  ];
}

(async () => {
  try {
    const app = getArg('app');
    if (!app) throw new Error('Parâmetro --app é obrigatório');

    const custom = process.argv.filter((a) => !a.startsWith('--') && a.endsWith('.ts'));
    const useDefault = hasFlag('default') || custom.length === 0;

    const patterns = useDefault ? defaultGlobs() : custom;

    const entries = await fg(patterns, {
      dot: false,
      absolute: true,
      ignore: ['**/node_modules/**', '**/.git/**', '**/.expo/**', '**/build/**', '**/dist/**']
    });

    if (entries.length === 0) {
      console.log('[RAG] Nenhum arquivo correspondente aos padrões.');
      process.exit(0);
    }

    console.log(`[RAG] Iniciando ingestão de ${entries.length} arquivos...`);

    let success = 0;
    let failed = 0;

    for (const filePath of entries) {
      try {
        const rel = path.relative(process.cwd(), filePath);
        const content = fs.readFileSync(filePath, 'utf8');
        const title = rel.replace(/\\/g, '/');
        const payload = `Arquivo: ${title}\n\n${content}`;
        await ingestText(app, title, payload, 'file');
        success += 1;
        console.log(`[OK] ${title}`);
      } catch (e) {
        failed += 1;
        console.error(`[FAIL] ${filePath}: ${e.message}`);
      }
    }

    console.log(`[RAG] Concluído. Sucesso: ${success}, Falhas: ${failed}`);
    process.exit(failed ? 1 : 0);
  } catch (e) {
    console.error('[RAG] Erro na ingestão:', e.message);
    process.exit(1);
  }
})(); 