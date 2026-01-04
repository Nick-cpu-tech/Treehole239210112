const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();

// 优化：支持环境变量端口（部署时自动适配，本地默认3000）
const port = process.env.PORT || 3000;

// 开启 JSON 解析中间件（不变）
app.use(express.json());

// 静态文件挂载：恢复到根路径（原“/学号”前缀删除）
app.use(express.static('public'));

// 初始化数据库（不变：保留 nickname 和 likes 字段）
const db = new sqlite3.Database('treehole.db');
db.run(`CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nickname TEXT,          -- 昵称字段
  content TEXT,
  time TEXT,
  likes INTEGER DEFAULT 0 -- 点赞数字段（默认0）
)`);

// 1. 首页路由：恢复根路径“/”（原 router.get('/') 改为 app.get('/')）
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

// 2. API：获取所有留言（恢复根路径“/api/messages”）
app.get('/api/messages', (req, res) => {
  db.all("SELECT * FROM messages ORDER BY id DESC", (err, rows) => {
    console.log('GET /api/messages/', rows);
    res.json(rows);
  });
});

// 3. API：提交新留言（恢复根路径“/api/messages”，输入校验不变）
app.post('/api/messages', (req, res) => {
  const { nickname, content } = req.body;
  const time = new Date().toLocaleString();

  // 输入校验（不变：昵称/内容非空、长度限制）
  if (!nickname.trim() || !content.trim()) {
    return res.status(400).json({ error: "昵称和内容不能为空" });
  }
  if (content.length > 200) {
    return res.status(400).json({ error: "内容不能超过200字" });
  }
  if (nickname.length > 10) {
    return res.status(400).json({ error: "昵称不能超过10字" });
  }

  const stmt = db.prepare("INSERT INTO messages (nickname, content, time) VALUES (?, ?, ?)");
  stmt.run(nickname, content, time, function(err) {
    res.json({ 
      id: this.lastID, 
      nickname: nickname, 
      content: content, 
      time: time,
      likes: 0 
    });
  });
  stmt.finalize();
});

// 4. API：删除留言（恢复根路径“/api/messages/:id”）
app.delete('/api/messages/:id', (req, res) => {
  const id = req.params.id;
  console.log('DELETE /api/messages/', id);
  const stmt = db.prepare("DELETE FROM messages WHERE id = ?");
  stmt.run(id, function(err) {
    if (err) return res.status(500).json({ error: '删除失败' });
    if (this.changes === 0) return res.status(404).json({ error: '未找到消息' });
    res.json({ success: true });
  });
  stmt.finalize();
});

// 5. API：点赞功能（恢复根路径“/api/like/:id”）
app.post('/api/like/:id', (req, res) => {
  const id = req.params.id;
  // 点赞数自增1（逻辑不变）
  const stmt = db.prepare("UPDATE messages SET likes = likes + 1 WHERE id = ?");
  stmt.run(id, function(err) {
    if (err) return res.status(500).json({ error: '点赞失败' });
    if (this.changes === 0) return res.status(404).json({ error: '未找到消息' });
    res.json({ success: true });
  });
  stmt.finalize();
});

// 启动服务：日志去掉“/学号”前缀
app.listen(port, () => {
  console.log(`树洞启动: http://localhost:${port}`);
});