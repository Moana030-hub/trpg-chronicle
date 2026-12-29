// Run after updating data.json: node sync-data.cjs
const fs = require('node:fs');
const data = JSON.parse(fs.readFileSync('data.json', 'utf8'));
for (const key of ['members','sections','sessions','locations','inventory','npcs','rules','prices','memories','links','awards','ledger','dmMoments','dmLore','map']) {
  if (!data[key]) throw new Error('缺少必要資料欄位：' + key);
}
fs.writeFileSync('data.js', '/* Generated from data.json. Do not edit directly. */\nwindow.CHRONICLE_DATA = ' + JSON.stringify(data, null, 2) + ';\n');
console.log('已驗證 data.json 並更新 data.js。');
