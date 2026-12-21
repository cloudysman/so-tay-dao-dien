// Service worker: lưu sẵn vỏ app để mở được khi mất mạng (cache-first). Yêu cầu tới trang khác (máy chủ của lớp) không đi qua đây.
// Sửa bất kỳ tệp nào trong danh sách thì tăng PHIEN_BAN để máy của trẻ tải bản mới.
const PHIEN_BAN = 'v11';
const KHO = `so-tay-dao-dien-${PHIEN_BAN}`;

const VO_APP = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './css/b1.css',
  './js/am_thanh.js',
  './js/app.js',
  './js/buoi3.js',
  './js/content.js',
  './js/db.js',
  './js/draw.js',
  './js/export.js',
  './js/film.js',
  './js/hieu_ung.js',
  './js/icons.js',
  './js/keo_tha.js',
  './js/ket_qua.js',
  './js/nop_ket_qua.js',
  './js/music.js',
  './js/noi_dung_b1.js',
  './js/pdf.js',
  './js/photo.js',
  './js/tien_do.js',
  './js/tong_ket.js',
  './js/ui.js',
  './js/screens/bo_me.js',
  './js/screens/chao.js',
  './js/screens/hoat_dong.js',
  './js/screens/khoi_b3.js',
  './js/screens/o_anh.js',
  './js/screens/trang_chu.js',
  './js/screens/b1/ai_lam.js',
  './js/screens/b1/do_vui.js',
  './js/screens/b1/khung.js',
  './js/screens/b1/mot_giay.js',
  './js/screens/b1/nha_phim.js',
  './js/screens/b1/sach_lat.js',
  './js/screens/b1/tang_nao.js',
  './js/screens/b1/tui_mu.js',
  './fonts/NunitoBlack-Regular.ttf',
  './fonts/NunitoExtraBold-Regular.ttf',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './img/mot_giay/hinh_01.jpg',
  './img/mot_giay/hinh_02.jpg',
  './img/mot_giay/hinh_03.jpg',
  './img/mot_giay/hinh_04.jpg',
  './img/mot_giay/hinh_05.jpg',
  './img/mot_giay/hinh_06.jpg',
  './img/mot_giay/hinh_07.jpg',
  './img/mot_giay/hinh_08.jpg',
  './img/mot_giay/hinh_09.jpg',
  './img/mot_giay/hinh_10.jpg',
  './img/mot_giay/hinh_11.jpg',
  './img/mot_giay/hinh_12.jpg',
  './img/mot_giay/hinh_13.jpg',
  './img/mot_giay/hinh_14.jpg',
  './img/mot_giay/hinh_15.jpg',
  './img/mot_giay/hinh_16.jpg',
  './img/mot_giay/hinh_17.jpg',
  './img/mot_giay/hinh_18.jpg',
  './img/mot_giay/hinh_19.jpg',
  './img/mot_giay/hinh_20.jpg',
  './img/mot_giay/hinh_21.jpg',
  './img/mot_giay/hinh_22.jpg',
  './img/mot_giay/hinh_23.jpg',
  './img/mot_giay/hinh_24.jpg',
  './img/sach_lat/the_01.png',
  './img/sach_lat/the_02.png',
  './img/sach_lat/the_03.png',
  './img/sach_lat/the_04.png',
  './img/sach_lat/the_05.png',
  './img/sach_lat/the_06.png',
  './img/sach_lat/the_07.png',
  './img/sach_lat/the_08.png',
  './img/sach_lat/the_09.png',
  './img/sach_lat/the_10.png',
  './img/sach_lat/the_11.png',
  './img/sach_lat/the_12.png',
  './img/sach_lat/the_13.png',
  './img/sach_lat/the_14.png',
  './img/sach_lat/the_15.png',
  './img/sach_lat/the_16.png',
  './img/sach_lat/the_17.png',
  './img/sach_lat/the_18.png',
  './img/sach_lat/the_19.png',
  './img/sach_lat/the_20.png',
  './img/sach_lat/the_21.png',
  './img/sach_lat/the_22.png',
  './img/sach_lat/the_23.png',
  './img/sach_lat/the_24.png',
  './img/sach_lat/the_25.png',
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
