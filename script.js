let currentCode = '';

function showCode() {
  document.getElementById('cover').style.display = 'none';
  document.getElementById('code').style.display = 'block';
}

async function verify() {
  const code = document.getElementById('codeInput').value;
  const res = await fetch('/api/verify', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ code })
  });
  const data = await res.json();

  if (data.valid) {
    currentCode = code;
    document.getElementById('code').style.display = 'none';
    document.getElementById('game').style.display = 'block';
  } else {
    alert('驗證碼錯誤');
  }
}

async function draw() {
  const res = await fetch('/api/draw', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ code: currentCode })
  });
  const data = await res.json();
  if (data.success) {
    document.getElementById('result').innerText = '抽到：' + data.prize;
  }
}
