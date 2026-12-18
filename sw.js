// 神殿奉仕当番表：支障日申請のお知らせ（通知）を受け取る仕組み（2026年12月19日〜）
// member.html・index.html の担当者用「📲 このスマホに支障日のお知らせ」で使う。
// ・通知を送るのは Supabase の Edge Function「toban-unavail-push」
// ・届いたら通知を出し、ホーム画面のアイコンに人数の印を付ける（0人なら消す）
// ・通知を押すと member.html を開く（開いていればそれを前に出す）
// ・ページの読み込み（ファイルの受け渡し）には何もしない（今までどおり毎回 GitHub から読む）
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || '📅 支障日のお知らせ';
  const opts = {
    body: d.body || '',
    tag: d.tag || 'toban-unavail',
    renotify: true,
    data: { url: d.url || './member.html' }
  };
  const jobs = [self.registration.showNotification(title, opts)];
  if (typeof d.count === 'number' && self.navigator && self.navigator.setAppBadge) {
    jobs.push((d.count > 0 ? self.navigator.setAppBadge(d.count) : self.navigator.clearAppBadge()).catch(() => {}));
  }
  e.waitUntil(Promise.all(jobs));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './member.html', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
