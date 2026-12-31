let blocked = false, wait = 0;
const host = location.hostname;
const clock = ms => {
  const s = Math.ceil(ms / 1000);
  return Math.floor(s / 60) + 'm ' + (s % 60) + 's';
};
const send = type => chrome.runtime.sendMessage({ type, host });

function block(s) {
  if (!blocked) {
    blocked = true;
    window.stop();
    document.documentElement.innerHTML =
      '<head><title>Time is up</title></head>' +
      '<body style="margin:0;height:100vh;display:grid;place-content:center;text-align:center;' +
      'background:#14213d;color:#fff;font:18px system-ui,sans-serif">' +
      '<h1>Time is up for today</h1><p></p>' +
      '<button style="font:inherit;padding:12px 24px;cursor:pointer"></button></body>';
    document.querySelector('button').onclick = async () => {
      if (!confirm('Is this a real emergency?')) return;
      if (!(await send('emergency')).blocked) location.reload();
    };
  }
  document.querySelector('p').textContent = s.domain + ' opens again tomorrow.';
  const b = document.querySelector('button');
  b.disabled = !s.spareLeft;
  b.textContent = s.spareLeft
    ? 'Emergency access (' + clock(s.spareLeft) + ' left)' : 'Emergency time used up';
}

async function check() {
  if (wait > 0) { wait--; return; }
  const playing = [...document.querySelectorAll('video')].some(v => !v.paused);
  const active = document.visibilityState === 'visible' || playing;
  try {
    const s = await send(active && !blocked ? 'tick' : 'status');
    if (!s.tracked) wait = 5; // not a limited site, check rarely
    if (s.blocked) block(s);
    else if (blocked) location.reload();
  } catch (e) {
    clearInterval(timer);
  }
}

const timer = setInterval(check, 1000);
check();
