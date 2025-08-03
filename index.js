const express = require('express');
const fs = require('fs');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3010;

app.use(cors());
app.use(express.json());

const BALANCES_FILE = './balances.json';

// helper: читать базу
function readBalances() {
  if (!fs.existsSync(BALANCES_FILE)) return {};
  return JSON.parse(fs.readFileSync(BALANCES_FILE, 'utf8'));
}

// helper: писать базу
function writeBalances(balances) {
  fs.writeFileSync(BALANCES_FILE, JSON.stringify(balances, null, 2));
}

// получить баланс
app.get('/balance', (req, res) => {
  const userId = req.query.user_id;
  if (!userId) return res.status(400).json({ error: "no user_id" });

  const balances = readBalances();
  if (!(userId in balances)) {
    balances[userId] = 1000;
    writeBalances(balances);
  }
  res.json({ balance: balances[userId] });
});

// обновить баланс
app.post('/balance', (req, res) => {
  const { user_id, balance } = req.body;
  if (!user_id || typeof balance !== 'number') return res.status(400).json({ error: "invalid" });

  const balances = readBalances();
  balances[user_id] = balance;
  writeBalances(balances);

  res.json({ ok: true, balance });
});

app.listen(PORT, () => console.log('Server listening on port', PORT));
