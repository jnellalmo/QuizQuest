
const CACHE_NAME = "quizquest-v3";

const ASSETS_TO_CACHE = [
    "./index.html",
    "./css/style.css",
    "./data/questions.js",
    "./js/storage.js",
    "./js/quiz.js",
    "./js/battle.js",
    "./js/app.js",
    "./manifest.json"
];

// INSTALL
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(ASSETS_TO_CACHE))
            .then(() => self.skipWaiting())
    );
});

// ACTIVATE
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

// FETCH
self.addEventListener("fetch", event => {
    const request = event.request;

    if (request.method !== "GET") return;

    const url = new URL(request.url);

    // Only handle requests from this website
    if (url.origin !== self.location.origin) return;

    // PAGE REQUESTS
    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request)
                .catch(() => caches.match("./index.html"))
        );
        return;
    }

    // FILE REQUESTS (CSS, JS, images, etc.)
    event.respondWith(
        caches.match(request, { ignoreSearch: true })
            .then(cached => {
                if (cached) return cached;

                return fetch(request).then(response => {
                    if (!response || !response.ok) {
                        return response;
                    }

                    const copy = response.clone();

                    return caches.open(CACHE_NAME).then(cache =>
                        cache.put(request, copy).then(() => response)
                    );
                });
            })
    );
});
