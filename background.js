// Squad background worker: agent runner (rate-limited), page fetcher, toggle.
if (typeof importScripts === 'function') { try { importScripts('agents.js'); } catch (e) {} }
const S = globalThis.SQUAD;

const limiter = (n) => {
  let active = 0; const q = [];
  const next = () => {
    if (active >= n || !q.length) return;
    active++;
    const { fn, res, rej } = q.shift();
    fn().then(res, rej).finally(() => { active--; next(); });
  };
  return (fn) => new Promise((res, rej) => { q.push({ fn, res, rej }); next(); });
};
const apiSlot = limiter(S.settings.apiConcurrency);
const fetchSlot = limiter(S.settings.fetchConcurrency);

chrome.action.onClicked.addListener((tab) => {
  chrome.tabs.sendMessage(tab.id, { type: 'toggle' }, () => {
    if (chrome.runtime.lastError) {
      chrome.scripting.executeScript({
        target: { tabId: tab.id }, files: ['agents.js', 'creature.js', 'ui.js', 'main.js']
      }).catch(() => {});
    }
  });
});

chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.type === 'agent') { apiSlot(() => runAgent(m)).then(reply); return true; }
  if (m.type === 'fetchPage') { fetchSlot(() => fetchPage(m.url)).then(reply); return true; }
  if (m.type === 'options') chrome.runtime.openOptionsPage();
});

async function runAgent({ agent, instruction, context }) {
  const a = S.agents[agent];
  if (!a) return { error: 'Unknown agent: ' + agent };
  const { apiKey, model, models = {} } = await chrome.storage.local.get(['apiKey', 'model', 'models']);
  if (!apiKey) return { error: 'NO_KEY' };
  const payload = {
    model: models[agent] || a.model || model || S.settings.defaultModel,
    max_tokens: 1000,
    temperature: a.json ? 0 : 0.5,
    messages: [
      { role: 'system', content: S.systemFor(a) },
      { role: 'user', content: `<context>\n${context}\n</context>\n\n${instruction}` }
    ]
  };
  if (/gpt-oss/.test(payload.model)) payload.reasoning_effort = 'low';
  if (a.json) payload.response_format = { type: 'json_object' };
  const body = JSON.stringify(payload);
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Bearer ' + apiKey },
        body
      });
      const d = await res.json().catch(() => ({}));
      if ((res.status === 429 || res.status >= 500) && attempt < 2) {
        const ra = parseFloat(res.headers.get('retry-after')) || 2 * (attempt + 1); // Groq tells us how long to wait
        await new Promise((r) => setTimeout(r, Math.min(ra, 20) * 1000)); continue;
      }
      if (!res.ok) return { error: (d.error && d.error.message) || 'HTTP ' + res.status };
      return { text: (d.choices && d.choices[0] && d.choices[0].message.content) || '' };
    } catch (e) { if (attempt === 2) return { error: String(e) }; }
  }
}

async function fetchPage(url) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 10000);
  try {
    const res = await fetch(url, { signal: ctl.signal, credentials: 'omit' });
    if (!(res.headers.get('content-type') || '').includes('html')) return { url, title: url, text: '' };
    const html = await res.text();
    const t = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const text = html
      .replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ').trim().slice(0, 3000);
    return { url, title: t ? t[1].trim() : url, text };
  } catch (e) {
    return { url, title: url, text: '', error: String(e) };
  } finally { clearTimeout(timer); }
}
