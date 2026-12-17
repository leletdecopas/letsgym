const CACHE_NAME = 'letsgym-v21';
const RUNTIME_CACHE = 'letsgym-runtime-v1';
const urlsToCache = [
    './',
    './index.html',
    './css/style.css',
    './icons/panther.png',
    './js/storage.js',
    './js/exerciseCatalog.js',
    './js/exerciseGuide.js',
    './js/help.js',
    './js/bodyPaths.js',
    './js/bodyMap.js',
    './js/timer.js',
    './js/workout.js',
    './js/importWorkout.js',
    './js/program.js',
    './js/history.js',
    './js/stats.js',
    './js/app.js',
    './manifest.json',
    './icons/apple-touch-icon.png',
    './icons/icon-192.png',
    './icons/icon-512.png',
    './icons/icon-maskable-192.png',
    './icons/icon-maskable-512.png',
    './icons/favicon-32.png'
];

const runtimeHosts = [
    'cdn.jsdelivr.net',
    'tessdata.projectnaptha.com',
    'fonts.gstatic.com',
    'fonts.googleapis.com'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
    );
    self.skipWaiting();
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME && cacheName !== RUNTIME_CACHE) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.method !== 'GET') return;

    let isRuntimeAsset = false;
    try {
        const url = new URL(req.url);
        isRuntimeAsset = url.origin === self.location.origin ||
            runtimeHosts.includes(url.hostname);
    } catch (e) {
        return;
    }

    event.respondWith(
        caches.match(req, { ignoreSearch: true })
            .then(cached => {
                if (cached) {
                    return cached;
                }
                return fetch(req).then(response => {
                    if (isRuntimeAsset && response && response.ok &&
                        (response.type === 'basic' || response.type === 'cors')) {
                        const clone = response.clone();
                        caches.open(RUNTIME_CACHE)
                            .then(cache => cache.put(req, clone))
                            .catch(() => {});
                    }
                    return response;
                });
            })
            .catch(() => {
                if (req.mode === 'navigate') {
                    return caches.match('./index.html');
                }
                return Response.error();
            })
    );
});
