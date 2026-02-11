const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

/* ✅ 靜態檔案（前端） */
app.use(express.static(path.join(__dirname, 'public')));

/* ✅ 關鍵修正：明確指定根目錄 / */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/* ===== 抽獎資料 ===== */
let prizes = [
  { name: 'A', total: 3, remaining: 3 },
  { name: 'B', total: 20, remaining: 20 },
  { name: 'C', total: 35, remaining: 35 },
  { name: 'D', total: 42, remaining: 42 }
];

let codes = {}; // 驗證碼
let history = [];

/* 產生 4 位數驗證碼 */
function generateCode() {
  let code;
  do {
    code = Math.floor(1000 + Math.random() * 9000).toString();
  } while (codes[code]);
  codes[code] = { records: [] };
  return code;
}

/* 抽獎邏輯（AB 15%、CD 85%，但數量固定） */
function drawPrize() {
  const pool = [];

  prizes.forEach(p => {
    if (p.remaining <= 0) return;

    let weight = (p.name === 'A' || p.name === 'B') ? 15 : 85;
    for (let i = 0; i < weight; i++) {
      pool.push(p);
    }
  });

  if (pool.length === 0) return null;

  const selected = pool[Math.floor(Math.random() * pool.length)];
  selected.remaining--;
  return selected.name;
}

/* ===== API ===== */

/* 管理者拿新驗證碼 */
app.get('/api/newcode', (req, res) => {
  res.json({ code: generateCode() });
});

/* 驗證碼驗證 */
app.post('/api/verify', (req, res) => {
  const { code } = req.body;
  res.json({ valid: !!codes[code] });
});

/* 抽獎 */
app.post('/api/draw', (req, res) => {
  const { code } = req.body;
  if (!codes[code]) return res.json({ success: false });

  const prize = drawPrize();
  if (!prize) return res.json({ success: false, msg: '抽完了' });

  codes[code].records.push(prize);
  history.push({ code, prize, time: new Date() });

  res.json({
    success: true,
    prize,
    remaining: prizes
  });
});

/* 後台查看紀錄 */
app.get('/api/history', (req, res) => {
  res.json({ history, codes });
});

/* 啟動 */
app.listen(PORT, () => {
  console.log('Server running on port ' + PORT);
});
