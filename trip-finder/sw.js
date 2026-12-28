
'use strict';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request));
});
var API = 'https://yrfowznimigzwfdxvgni.supabase.co', KEY = 'sb_publishable_J8zuHpei58lHaTrmha-zVg_DvRgK8W-';
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  var url = new URL(d.path || './', self.registration.scope).href;
  var jobs = [self.registration.showNotification(d.title || 'ODEX', {
    body: d.body || '',
    icon: new URL('web-192.png', self.registration.scope).href,
    tag: d.tag || 'trip-finder',
    renotify: true,
    lang: d.lang || 'el',
    vibrate: [300, 120, 300],
    data: { url: url, ref: d.tag || '' }
  })];
  if (d.ack && /^[0-9a-f]{32}$/.test(d.ack) && API.indexOf('https://') === 0) {
    jobs.push(fetch(API + '/rest/v1/rpc/tf_push_ack', {
      method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify({ p_token: d.ack })
    }).catch(function () {   }));
  }
  jobs.push(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    list.forEach(function (c) { c.postMessage({ type: 'tf-refresh', ref: d.tag || '' }); });
  }));
  e.waitUntil(Promise.all(jobs));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var data = e.notification.data || {}, url = data.url || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url.indexOf(self.registration.scope) === 0 && 'focus' in c) {
        c.postMessage({ type: 'tf-open', ref: data.ref || '' });
        return c.focus();
      }
    }
    return self.clients.openWindow(url);
  }));
});
