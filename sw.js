/* NEXUS Linux — service worker (Rodada 3)
   Regra de ouro: NUNCA servir versão velha quando há rede.
   - Navegação/HTML: network-first (rede primeiro; cache é só reserva offline).
   - Arquivos estáticos da mesma origem (ícones, manifest): cache-first com
     atualização em segundo plano, dentro de cache versionado.
   - Só GET da mesma origem. Bing, YouTube e qualquer iframe externo passam
     direto, sem interceptação.
   - Ao ativar uma versão nova, caches antigos do NEXUS são apagados. */
'use strict';

var NX_SW_VERSION = 'v3-1';
var NX_CACHE = 'nexus-cache-' + NX_SW_VERSION;
var NX_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(NX_CACHE).then(function (cache) {
      /* Busca cada arquivo da rede (cache:'reload' ignora o cache HTTP),
         um a um: se um falhar, os outros ainda entram. */
      return Promise.all(NX_SHELL.map(function (url) {
        return fetch(url, { cache: 'reload' }).then(function (res) {
          if (res && res.ok) return cache.put(url, res);
        }).catch(function () { /* reserva offline é opcional */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        if (name.indexOf('nexus-cache-') === 0 && name !== NX_CACHE) {
          return caches.delete(name);
        }
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function nxIsNavigation(request, url) {
  return request.mode === 'navigate' ||
    request.destination === 'document' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('.html');
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (!request || request.method !== 'GET') return; /* só GET */
  var url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return; /* externo: não intercepta */

  if (nxIsNavigation(request, url)) {
    /* Network-first: com rede, sempre a versão nova do servidor.
       O cache só aparece se a rede falhar (offline). */
    event.respondWith(
      fetch(request).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(NX_CACHE).then(function (cache) {
            cache.put('./index.html', copy);
          }).catch(function () {});
        }
        return res;
      }).catch(function () {
        return caches.match(request, { ignoreSearch: true }).then(function (hit) {
          if (hit) return hit;
          return caches.match('./index.html').then(function (shell) {
            if (shell) return shell;
            return new Response(
              '<!doctype html><html lang="pt-BR"><meta charset="utf-8">' +
              '<title>NEXUS offline</title><p>Você está offline e o NEXUS ainda ' +
              'não foi guardado neste navegador. Conecte-se uma vez e tente de novo.</p>',
              { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
            );
          });
        });
      })
    );
    return;
  }

  /* Estáticos da mesma origem: cache-first + revalida em segundo plano. */
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(function (hit) {
      var network = fetch(request).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(NX_CACHE).then(function (cache) {
            cache.put(request, copy);
          }).catch(function () {});
        }
        return res;
      }).catch(function () { return hit; });
      return hit || network;
    })
  );
});
