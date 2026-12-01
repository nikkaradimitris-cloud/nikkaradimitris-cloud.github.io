// Trip Finder · ο «βοηθός» της σελίδας στο κινητό (v40): δείχνει τις ειδοποιήσεις της κράτησης και, όταν πατηθεί
// μία, ανοίγει «Η κράτησή μου». Δεν κρατά τίποτα στη μνήμη: η σελίδα έρχεται πάντα φρέσκια από το δίκτυο.
'use strict';

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

// Χρειάζεται για να μπορεί η σελίδα να «σωθεί» στο κινητό· απλώς τη ζητά από το δίκτυο, όπως και χωρίς αυτόν.
self.addEventListener('fetch', function (e) {
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request));
});

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  var url = new URL(d.path || './', self.registration.scope).href;
  e.waitUntil(self.registration.showNotification(d.title || 'Trip Finder', {
    body: d.body || '',
    icon: new URL('icon-192.png', self.registration.scope).href,
    tag: d.tag || 'trip-finder',
    renotify: true,
    lang: d.lang || 'el',
    vibrate: [300, 120, 300],
    data: { url: url, ref: d.tag || '' }
  }));
});

// Πάτημα στην ειδοποίηση: η ανοιχτή σελίδα δείχνει την κράτηση· αλλιώς ανοίγει νέα.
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
