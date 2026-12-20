// Service worker: lưu sẵn vỏ app để mở được khi mất mạng (cache-first).
// Sửa bất kỳ tệp nào trong danh sách thì tăng PHIEN_BAN để máy của trẻ tải bản mới.
const PHIEN_BAN = 'v6';
const KHO = `so-tay-dao-dien-${PHIEN_BAN}`;

const VO_APP = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/app.js',
  './js/buoi3.js',
  './js/content.js',
  './js/db.js',
  './js/draw.js',
  './js/export.js',
  './js/film.js',
  './js/icons.js',
  './js/music.js',
  './js/photo.js',
  './js/tien_do.js',
  './js/ui.js',
  './js/screens/bo_me.js',
  './js/screens/chao.js',
  './js/screens/hoat_dong.js',
  './js/screens/khoi_b3.js',
  './js/screens/o_anh.js',
  './js/screens/trang_chu.js',
  './fonts/NunitoBlack-Regular.ttf',
  './fonts/NunitoExtraBold-Regular.ttf',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './img/mai_cuoi_tit.png',
  './img/mai_giai_thich.png',
  './img/mai_kinh_lup_lon.png',
  './img/mai_mim_cuoi.png',
  './img/mai_soi_kinh_lup.png',
  './img/pai_chao_lon.png',
  './img/pai_co_y_tuong.png',
  './img/pai_cuoi_lon.png',
  './img/pai_dang_nghi.png',
  './img/pai_ngac_nhien.png',
  './img/pai_vui_chao.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(KHO).then((kho) => kho.addAll(VO_APP.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ds) => Promise.all(ds.filter((k) => k.startsWith('so-tay-dao-dien-') && k !== KHO).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const yc = e.request;
  if (yc.method !== 'GET' || new URL(yc.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const kho = await caches.open(KHO);
    const co_san = await kho.match(yc, { ignoreSearch: true });
    if (co_san) return co_san;
    try {
      return await fetch(yc);
    } catch (loi) {
      // Mất mạng: mở trang chính từ bản đã lưu
      if (yc.mode === 'navigate') return (await kho.match('./index.html')) || Response.error();
      throw loi;
    }
  })());
});
