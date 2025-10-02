const fs = require('fs');
const path = require('path');

const DEFAULT_BASE_URL = process.env.RAG_BASE_URL || 'https://rag.mobilplan.com.br';
const API_KEY = process.env.RAG_API_KEY || '';

async function tryFetch(url) {
  try {
    const res = await fetch(url, { method: 'GET' });
    return res.ok;
  } catch (e) {
    return false;
  }
}

async function resolveApiBase(baseUrl = DEFAULT_BASE_URL) {
  const candidates = [
    `${baseUrl}`.replace(/\/$/, ''),
    `${baseUrl}`.replace(/\/$/, '') + '/api'
  ];
  for (const c of candidates) {
    if (await tryFetch(`${c}/health`)) return c;
  }
  throw new Error(`Não foi possível resolver API base a partir de ${baseUrl}`);
}

async function request(apiBase, pathSuffix, { method = 'GET', headers = {}, body } = {}) {
  const url = `${apiBase}${pathSuffix}`;
  const finalHeaders = {
    'accept': 'application/json',
    ...headers,
  };
  if (API_KEY) finalHeaders['authorization'] = `Bearer ${API_KEY}`;
  if (body && !finalHeaders['content-type']) finalHeaders['content-type'] = 'application/json';
  const res = await fetch(url, { method, headers: finalHeaders, body });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = text; }
  if (!res.ok) {
    throw new Error(`Erro ${res.status} ${res.statusText} ao chamar ${url}: ${text}`);
  }
  return json;
}

async function checkHealth() {
  const apiBase = await resolveApiBase();
  return request(apiBase, '/health');
}

async function listApplications() {
  const apiBase = await resolveApiBase();
  return request(apiBase, '/applications');
}

async function createApplication(name, description = '') {
  const apiBase = await resolveApiBase();
  return request(apiBase, '/applications', {
    method: 'POST',
    body: JSON.stringify({ name, description })
  });
}

async function ingestText(application_name, title, content, source_type = 'text') {
  const apiBase = await resolveApiBase();
  return request(apiBase, '/ingest/text', {
    method: 'POST',
    body: JSON.stringify({ application_name, title, content, source_type })
  });
}

async function queryRag(query, application_name = '', max_results = 10) {
  const apiBase = await resolveApiBase();
  return request(apiBase, '/query', {
    method: 'POST',
    body: JSON.stringify({ query, application_name, max_results })
  });
}

module.exports = {
  DEFAULT_BASE_URL,
  resolveApiBase,
  checkHealth,
  listApplications,
  createApplication,
  ingestText,
  queryRag,
}; 