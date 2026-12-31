const $ = id => document.getElementById(id);
const say = text => $('msg').textContent = text;
const clock = ms => {
  const s = Math.ceil(ms / 1000);
  return Math.floor(s / 60) + 'm ' + (s % 60) + 's';
};

async function hash(pin, salt) {
  const data = new TextEncoder().encode(salt + pin);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function pinOk() {
  const pin = $('pin').value;
  const { pinHash, salt } = await chrome.storage.local.get(['pinHash', 'salt']);
  if (!pinHash) {
    if (pin.length < 4) return say('Create a PIN of 4 or more characters.'), false;
    const newSalt = crypto.randomUUID();
    await chrome.storage.local.set({ salt: newSalt, pinHash: await hash(pin, newSalt) });
    $('pinLabel').textContent = 'PIN';
    return true;
  }
  if (await hash(pin, salt) !== pinHash) return say('Wrong PIN. Nothing changed.'), false;
  return true;
}

let shown = '';
async function show() {
  const s = await chrome.runtime.sendMessage({ type: 'status' });
  const key = JSON.stringify(s.list.map(x => x.domain));
  if (key !== shown) {
    shown = key;
    $('list').replaceChildren(...s.list.map(({ domain }) => {
      const li = document.createElement('li');
      const text = document.createElement('span');
      const btn = document.createElement('button');
      btn.textContent = 'Remove';
      btn.onclick = () => change(domain, null);
      li.append(text, btn);
      return li;
    }));
  }
  s.list.forEach((x, i) => $('list').children[i].firstChild.textContent =
    `${x.domain}: ${clock(x.left)} of ${x.limit}m`);
  $('spare').textContent = 'Emergency reserve: ' + clock(s.spareLeft);
}

async function change(domain, limit) {
  if (!await pinOk()) return;
  const { sites = { 'youtube.com': 30, 'facebook.com': 30 } } =
    await chrome.storage.local.get('sites');
  if (limit === null) delete sites[domain]; else sites[domain] = limit;
  await chrome.storage.local.set({ sites });
  $('pin').value = '';
  say(limit === null ? 'Removed.' : 'Saved.');
  show();
}

$('save').onclick = () => {
  const text = $('site').value.trim().toLowerCase();
  let domain = '';
  try {
    domain = new URL(text.includes('://') ? text : 'https://' + text)
      .hostname.replace(/^(www|m)\./, '');
  } catch (e) {}
  const limit = Number($('limit').value);
  if (!domain.includes('.')) return say('Enter a website like instagram.com.');
  if (!Number.isInteger(limit) || limit < 1 || limit > 1440) return say('Enter 1 to 1440 minutes.');
  change(domain, limit);
};

(async () => {
  const { pinHash } = await chrome.storage.local.get('pinHash');
  if (!pinHash) $('pinLabel').textContent = 'Create a PIN';
  await show();
  setInterval(show, 1000);
})();
