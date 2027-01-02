const CACHE_NAME = 'geometry-v17';
const INDEX_URL = new URL('./index.html', self.location.href).href;

self.addEventListener('install', event => {
    event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(
            keys
                .filter(key => key.startsWith('geometry-') && key !== CACHE_NAME)
                .map(key => caches.delete(key))
        );
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);
    if (
        request.method !== 'GET' ||
        url.origin !== self.location.origin ||
        request.headers.has('range')
    ) {
        return;
    }
    event.respondWith((async () => {
        try {
            const response = await fetch(request, { cache: 'no-cache' });
            if (response.ok && response.type === 'basic') {
                await caches.open(CACHE_NAME)
                    .then(cache => cache.put(request, response.clone()))
                    .catch(() => undefined);
            }
            return response;
        } catch (error) {
            const cached = await caches.match(request);
            if (cached) {
                return cached;
            }
            if (request.mode === 'navigate') {
                const fallback = await caches.match(INDEX_URL);
                if (fallback) {
                    return fallback;
                }
            }
            throw error;
        }
    })());
});
