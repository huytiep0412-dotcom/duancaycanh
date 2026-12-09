#!/usr/bin/env node
/**
 * Gemini API Key Checker & Multi-Model Runner (CLI)
 *
 * Cách dùng:
 *   node gemini-tool.js check [API_KEY]            -> Liệt kê & test thực tế các model dùng được
 *   node gemini-tool.js list [API_KEY]             -> Chỉ liệt kê danh sách model từ API
 *   node gemini-tool.js chat [MODEL] [API_KEY]     -> Chat tương tác với model bất kỳ
 *   node gemini-tool.js ask <MODEL> <PROMPT> [KEY] -> Hỏi nhanh 1 câu
 *
 * Nếu không truyền API_KEY, tool tự đọc GEMINI_API_KEY trong backend/.env hoặc biến môi trường.
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

function loadDefaultApiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const envPath = path.resolve(__dirname, '../../backend/.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    const match = content.match(/^GEMINI_API_KEY\s*=\s*(.+)$/m);
    if (match) return match[1].trim().replace(/^["']|["']$/g, '');
  }
  return '';
}

async function fetchModels(apiKey) {
  const models = [];
  let pageToken = '';
  do {
    const url = `${BASE_URL}/models?key=${encodeURIComponent(apiKey)}&pageSize=100${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`;
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || `HTTP ${res.status}`);
    }
    if (Array.isArray(data.models)) models.push(...data.models);
    pageToken = data.nextPageToken || '';
  } while (pageToken);
  return models;
}

async function testGenerateContent(apiKey, modelName) {
  const shortName = modelName.replace(/^models\//, '');
  const url = `${BASE_URL}/models/${encodeURIComponent(shortName)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const start = Date.now();
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: 'Reply with OK' }] }],
        generationConfig: { maxOutputTokens: 10, temperature: 0 }
      })
    });
    const data = await res.json();
    const ms = Date.now() - start;
    if (res.ok) {
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || 'OK';
      return { model: shortName, ok: true, status: res.status, ms, reply };
    }
    return {
      model: shortName,
      ok: false,
      status: res.status,
      ms,
      error: data.error?.message || `HTTP ${res.status}`
    };
  } catch (err) {
    return { model: shortName, ok: false, status: 0, ms: Date.now() - start, error: err.message };
  }
}

async function runPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const current = idx++;
      results[current] = await fn(items[current]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}

async function cmdList(apiKey) {
  const models = await fetchModels(apiKey);
  console.log(`\nTìm thấy ${models.length} model khả dụng với API key này:\n`);
  for (const m of models) {
    const id = m.name.replace(/^models\//, '');
    const methods = (m.supportedGenerationMethods || []).join(', ');
    console.log(`- ${id.padEnd(42)} | ${methods}`);
  }
}

async function cmdCheck(apiKey) {
  console.log('Đang lấy danh sách model từ Gemini API...');
  const models = await fetchModels(apiKey);

  const chatModels = models.filter(m =>
    (m.supportedGenerationMethods || []).includes('generateContent')
  );
  const embedModels = models.filter(m =>
    (m.supportedGenerationMethods || []).includes('embedContent')
  );
  const otherModels = models.filter(m =>
    !(m.supportedGenerationMethods || []).includes('generateContent') &&
    !(m.supportedGenerationMethods || []).includes('embedContent')
  );

  console.log(`\nTổng cộng: ${models.length} model (${chatModels.length} generateContent, ${embedModels.length} embedContent, ${otherModels.length} khác)`);
  console.log(`Đang test gọi thử ${chatModels.length} model generateContent...\n`);

  const results = await runPool(chatModels, 5, m => testGenerateContent(apiKey, m.name));

  const working = results.filter(r => r.ok);
  const failed = results.filter(r => !r.ok);

  console.log(`=== MODEL DÙNG ĐƯỢC NGAY (${working.length}) ===`);
  for (const r of working) {
    console.log(`  [OK] ${r.model.padEnd(40)} (${r.ms}ms)`);
  }

  if (failed.length > 0) {
    console.log(`\n=== MODEL KHÔNG GỌI ĐƯỢC / HẾT QUOTA (${failed.length}) ===`);
    for (const r of failed) {
      const shortErr = (r.error || '').split('\n')[0].slice(0, 90);
      console.log(`  [FAIL ${r.status}] ${r.model.padEnd(36)} -> ${shortErr}`);
    }
  }

  if (embedModels.length > 0) {
    console.log(`\n=== MODEL EMBEDDING (${embedModels.length}) ===`);
    for (const m of embedModels) {
      console.log(`  - ${m.name.replace(/^models\//, '')}`);
    }
  }

  if (otherModels.length > 0) {
    console.log(`\n=== MODEL KHÁC (${otherModels.length}) ===`);
    for (const m of otherModels) {
      const id = m.name.replace(/^models\//, '');
      console.log(`  - ${id} (${(m.supportedGenerationMethods || []).join(', ')})`);
    }
  }
}

async function cmdAsk(apiKey, modelName, prompt) {
  const shortName = modelName.replace(/^models\//, '');
  const url = `${BASE_URL}/models/${encodeURIComponent(shortName)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }]
    })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message || `HTTP ${res.status}`);
  }
  const text = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '(Không có phản hồi)';
  console.log(text);
}

async function cmdChat(apiKey, initialModel) {
  let currentModel = (initialModel || 'gemini-3.5-flash').replace(/^models\//, '');
  let history = [];

  console.log(`\n=== GEMINI CLI CHAT ===`);
  console.log(`Model hiện tại: ${currentModel}`);
  console.log(`Lệnh: /model <ten-model> (đổi model) | /clear (xóa lịch sử) | /exit (thoát)\n`);

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const askLine = () => rl.question(`[${currentModel}] Bạn > `, async (input) => {
    const trimmed = input.trim();
    if (!trimmed) return askLine();
    if (trimmed === '/exit' || trimmed === '/quit') {
      rl.close();
      return;
    }
    if (trimmed === '/clear') {
      history = [];
      console.log('Đã xóa lịch sử hội thoại.\n');
      return askLine();
    }
    if (trimmed.startsWith('/model ')) {
      currentModel = trimmed.slice(7).trim().replace(/^models\//, '');
      history = [];
      console.log(`Đã chuyển sang model: ${currentModel} (đã reset lịch sử)\n`);
      return askLine();
    }

    history.push({ role: 'user', parts: [{ text: trimmed }] });
    const url = `${BASE_URL}/models/${encodeURIComponent(currentModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: history })
      });
      const data = await res.json();
      if (!res.ok) {
        history.pop();
        console.error(`Lỗi (${res.status}): ${data.error?.message || 'Unknown error'}\n`);
      } else {
        const reply = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '(Trống)';
        history.push({ role: 'model', parts: [{ text: reply }] });
        console.log(`\nAI > ${reply}\n`);
      }
    } catch (err) {
      history.pop();
      console.error(`Lỗi kết nối: ${err.message}\n`);
    }
    askLine();
  });

  askLine();
}

(async () => {
  const [cmd = 'check', arg1, arg2, arg3] = process.argv.slice(2);

  try {
    if (cmd === 'check') {
      const key = arg1 || loadDefaultApiKey();
      if (!key) throw new Error('Thiếu API key. Chạy: node gemini-tool.js check <API_KEY>');
      await cmdCheck(key);
    } else if (cmd === 'list') {
      const key = arg1 || loadDefaultApiKey();
      if (!key) throw new Error('Thiếu API key. Chạy: node gemini-tool.js list <API_KEY>');
      await cmdList(key);
    } else if (cmd === 'chat') {
      const model = arg1 || 'gemini-3.5-flash';
      const key = arg2 || loadDefaultApiKey();
      if (!key) throw new Error('Thiếu API key. Chạy: node gemini-tool.js chat <MODEL> <API_KEY>');
      await cmdChat(key, model);
    } else if (cmd === 'ask') {
      if (!arg1 || !arg2) throw new Error('Chạy: node gemini-tool.js ask <MODEL> "<PROMPT>" [API_KEY]');
      const key = arg3 || loadDefaultApiKey();
      if (!key) throw new Error('Thiếu API key.');
      await cmdAsk(key, arg1, arg2);
    } else {
      console.log(`Cách dùng:
  node gemini-tool.js check [API_KEY]
  node gemini-tool.js list [API_KEY]
  node gemini-tool.js chat [MODEL] [API_KEY]
  node gemini-tool.js ask <MODEL> "<PROMPT>" [API_KEY]`);
    }
  } catch (err) {
    console.error('Lỗi:', err.message);
    process.exit(1);
  }
})();
