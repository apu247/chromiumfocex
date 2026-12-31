const RESERVE = 10 * 60000; // emergency time per day, shared by all sites
const DEFAULTS = {
  sites: { 'youtube.com': 30, 'facebook.com': 30 }, // domain: minutes per day
  day: '', used: {}, last: {}, open: {}, spare: 0, spareLast: 0
};
let queue = Promise.resolve();

const match = (host, sites) =>
  Object.keys(sites).find(d => host === d || host.endsWith('.' + d));
const step = last => Math.max(0, Math.min(Date.now() - last, 1000));

async function handle({ type, host }) {
  const s = await chrome.storage.local.get(DEFAULTS);
  const day = new Date().toLocaleDateString('en-CA');
  if (s.day !== day) Object.assign(s, { day, used: {}, open: {}, spare: 0 });

  const d = host && match(host, s.sites);
  if (d) {
    const over = () => (s.used[d] || 0) >= s.sites[d] * 60000;
    if (type === 'emergency' && over() && s.spare < RESERVE) s.open[d] = true;
    if (type === 'tick') {
      if (!over()) {
        s.used[d] = (s.used[d] || 0) + step(s.last[d] || 0);
        s.last[d] = Date.now();
      } else if (s.open[d] && s.spare < RESERVE) {
        s.spare += step(s.spareLast);
        s.spareLast = Date.now();
      }
    }
  }
  await chrome.storage.local.set(s);

  const spareLeft = Math.max(0, RESERVE - s.spare);
  const list = Object.entries(s.sites).map(([domain, limit]) =>
    ({ domain, limit, left: Math.max(0, limit * 60000 - (s.used[domain] || 0)) }));
  const site = list.find(x => x.domain === d);
  const emergency = !!(site && !site.left && s.open[d] && spareLeft);
  return { list, spareLeft, tracked: !!d, domain: d, emergency,
           blocked: !!(site && !site.left && !emergency) };
}

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  const job = queue.then(() => handle(msg));
  queue = job.catch(console.error);
  job.then(reply);
  return true;
});
