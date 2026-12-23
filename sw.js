// 오프라인에서도 열리게: 앱 파일을 폰에 저장해 두고, 인터넷이 되면 뒤에서 새 버전으로 갱신
// 앱 파일을 고치면 아래 V의 숫자를 하나 올려 주세요. 그래야 폰에 저장된 옛 버전이 바뀌어요.
const V = "sky-v2";
const CORE = ["./", "index.html", "sky.json", "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((hit) => {
      const net = fetch(e.request)
        .then((r) => {
          if (r && (r.ok || r.type === "opaque")) {
            const copy = r.clone();
            caches.open(V).then((c) => c.put(e.request, copy));
          }
          return r;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});
