/* 
 * 树洞前端逻辑（升级版本）
 * 修改：删除学号前缀，API 路径恢复根路径
 */

// 1. 消息数据（结构不变：{id, nickname, content, time, likes}）
let msgData = [];

// 2. 获取DOM元素（不变）
const nicknameInput = document.getElementById('nicknameInput');
const msgInput = document.getElementById('msgInput');
const sendBtn = document.getElementById('sendBtn');
const msgList = document.getElementById('msgList');
const charCount = document.getElementById('charCount');

// 3. 渲染函数（不变：保留昵称和点赞显示）
function renderMessages() {
  msgList.innerHTML = ''; 
  msgData.slice().reverse().forEach(msg => {
    const li = document.createElement('li');
    li.className = 'message-card';

    const divNickname = document.createElement('div');
    divNickname.className = 'msg-nickname';
    divNickname.textContent = msg.nickname;

    const divContent = document.createElement('div');
    divContent.className = 'msg-content';
    divContent.textContent = msg.content;

    const divMeta = document.createElement('div');
    divMeta.className = 'msg-meta';
    // 点赞按钮 onclick 路径不变（仅后端路径修改，前端函数名不变）
    divMeta.innerHTML = `
      <span class="time">${msg.time}</span>
      <div class="like-section">
        <button class="btn-like" onclick="likeMessage(${msg.id})">👍 <span class="like-count">${msg.likes}</span></button>
      </div>
      <button class="btn-delete" onclick="deleteMessage(${msg.id})">删除</button>
    `;

    li.appendChild(divNickname);
    li.appendChild(divContent);
    li.appendChild(divMeta);
    msgList.appendChild(li);
  });
}

// 4. 字数统计功能（不变）
msgInput.addEventListener('input', function() {
  const len = this.value.length;
  charCount.textContent = `${len}/200`;
  charCount.style.color = len >= 200 ? 'red' : '#888';
});

// 5. 发送留言事件（修改：API 路径删除“/学号”前缀）
sendBtn.onclick = () => {
  const nickname = nicknameInput.value.trim();
  const content = msgInput.value.trim();

  // 输入校验（不变）
  if (!nickname) {
    alert('请输入昵称后再发送哦~');
    nicknameInput.focus();
    return;
  }
  if (!content) {
    alert('请输入留言内容后再发送哦~');
    msgInput.focus();
    return;
  }

  sendBtn.disabled = true;

  // 关键修改：fetch 路径从“/${STUDENT_ID}/api/messages”改为“/api/messages”
  fetch('/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname, content })
  })
  .then(res => {
    if (!res.ok) throw new Error('发送失败');
    return res.json();
  })
  .then(() => {
    nicknameInput.value = '';
    msgInput.value = '';
    charCount.textContent = '0/200';
    charCount.style.color = '#888';
    loadMessages();
  })
  .catch(err => {
    console.error('发送失败', err);
    alert('发送失败，请稍后重试');
  })
  .finally(() => {
    sendBtn.disabled = false;
  });
};

// 6. 删除功能（修改：API 路径删除“/学号”前缀）
window.deleteMessage = function(id) {
  if (!confirm("确定要删除这条树洞吗？")) return;
  // 关键修改：路径从“/${STUDENT_ID}/api/messages/${id}”改为“/api/messages/${id}”
  fetch(`/api/messages/${id}`, { method: 'DELETE' })
    .then(res => {
      if (!res.ok) throw new Error('删除失败');
      return res.json();
    })
    .then(() => loadMessages())
    .catch(err => {
      console.error('删除失败', err);
      alert('删除失败，请稍后重试');
    });
};

// 7. 点赞功能（修改：API 路径删除“/学号”前缀）
window.likeMessage = function(id) {
  // 关键修改：路径从“/${STUDENT_ID}/api/like/${id}”改为“/api/like/${id}”
  fetch(`/api/like/${id}`, { method: 'POST' })
    .then(res => {
      if (!res.ok) throw new Error('点赞失败');
      return res.json();
    })
    .then(() => {
      // 前端实时更新点赞数（逻辑不变）
      const likeBtn = document.querySelector(`.btn-like[onclick="likeMessage(${id})"]`);
      if (likeBtn) {
        const countElem = likeBtn.querySelector('.like-count');
        countElem.textContent = parseInt(countElem.textContent) + 1;
      }
    })
    .catch(err => {
      console.error('点赞失败', err);
      alert('点赞失败，请稍后重试');
    });
};

// 8. 加载留言函数（修改：API 路径删除“/学号”前缀）
function loadMessages() {
  // 关键修改：路径从“/${STUDENT_ID}/api/messages”改为“/api/messages”
  fetch('/api/messages')
    .then(res => res.json())
    .then(data => {
      msgData = data.map(m => ({
        id: m.id,
        nickname: m.nickname,
        content: m.content,
        time: m.time,
        likes: m.likes
      }));
      renderMessages();
    })
    .catch(err => {
      console.error('加载留言失败', err);
    });
}

// 页面初始化加载留言（不变）
loadMessages();