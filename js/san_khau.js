// Sân khấu của buổi 2: một canvas diễn các cảnh. Dùng ở trò Cứu diều, phim của lớp (rap.js) và Màn hình lớp của thầy.
// Một cảnh là { dai, ve(ctx, t), tieng, loi }:
//   dai: số giây; tieng: [[giây, tên tiếng trong tieng_canh.js]]; loi: [[giây, chữ hiện dưới sân khấu]];
//   ve: hàm thuần của thời gian, cùng t thì vẽ cùng một hình, nên chiếu lại, tua, ghi thành phim đều được.
//   Diễn hết dai giây thì t vẫn tăng: nhân vật đứng thở, lá vẫn rung.
// Mọi toạ độ trong ve tính theo khung của cảnh (mặc định RONG x CAO), canvas to nhỏ thế nào cũng vậy.
import { h } from './ui.js';
import { itChuyenDong } from './hieu_ung.js';
import { keuCanh } from './tieng_canh.js';

export const RONG = 1200;
export const CAO = 800;
const NET_TOI_DA = 1500; // px: canvas không cần nét hơn chừng này, máy yếu vẫn chạy mượt
const NGHI_SAU = 45; // giây: diễn xong lâu quá thì thôi vẽ, đỡ tốn pin

// ----- Tính theo thời gian -----
export const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const doan = (t, a, b) => kep((t - a) / (b - a)); // 0 trước giây a, 1 sau giây b
export const noi = (a, b, p) => a + (b - a) * p;
export const em = (p) => p * p * (3 - 2 * p); // chậm, nhanh, chậm
export const vao = (p) => p * p; // nhanh dần
export const ra = (p) => 1 - (1 - p) * (1 - p); // chậm dần
export const bat = (p) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2; // đi quá một chút rồi về
export const nay = (p) => { // rơi xuống rồi nảy vài cái
  const [n, d] = [7.5625, 2.75];
  if (p < 1 / d) return n * p * p;
  if (p < 2 / d) return n * (p - 1.5 / d) ** 2 + 0.75;
  if (p < 2.5 / d) return n * (p - 2.25 / d) ** 2 + 0.9375;
  return n * (p - 2.625 / d) ** 2 + 0.984375;
};
// Giá trị theo các mốc: moc(t, [[0, 10], [1, 50, vao], [2, 50]]); kiểu đi của mỗi đoạn ghi ở mốc cuối đoạn (mặc định em).
export function moc(t, ds) {
  if (t <= ds[0][0]) return ds[0][1];
  for (let i = 1; i < ds.length; i += 1) {
    const [t1, v1, kieu = em] = ds[i];
    const [t0, v0] = ds[i - 1];
    if (t < t1) return noi(v0, v1, kieu((t - t0) / (t1 - t0)));
  }
  return ds[ds.length - 1][1];
}
// Phần tử đang có hiệu lực lúc t trong [[0, 'a'], [1.2, 'b']], kèm số giây từ lúc đổi.
export function luc(t, ds) {
  let i = 0;
  while (i + 1 < ds.length && t >= ds[i + 1][0]) i += 1;
  return { gt: ds[i][1], tu: t - ds[i][0], truoc: i > 0 ? ds[i - 1][1] : null };
}
// Số giả ngẫu nhiên cố định trong [0, 1) theo số thứ tự: lá, giọt mưa lần nào diễn cũng rơi như nhau.
export const gia = (i) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};

// ----- Hình -----
const kho = new Map(); // tên hình -> Image đã nạp
export async function napHinh(ds, thu_muc = 'img/b2') {
  await Promise.all(ds.filter((ten) => !kho.has(ten)).map(async (ten) => {
    const im = new Image();
    im.src = `${thu_muc}/${ten}.webp`;
    await im.decode();
    kho.set(ten, im);
  }));
}
export const hinh = (ten) => kho.get(ten);

// ----- Sân khấu -----
export function taoSanKhau({ nhan = 'Sân khấu', lop = '', rong: rong_canh = RONG, cao: cao_canh = CAO, khi_loi = () => {}, tieng = keuCanh } = {}) {
  const canvas = h('canvas', { class: `sk-canvas ${lop}`.trim(), width: rong_canh, height: cao_canh, role: 'img', 'aria-label': nhan });
  const ctx = canvas.getContext('2d');
  let canh = null;
  let t = 0;
  let moc_ve = 0;
  let raf = 0;
  let xong = null; // hàm báo cảnh đã diễn hết (true) hoặc bị thay giữa chừng (false)
  let dang_dung = false;

  const veLai = () => {
    if (!canh) return;
    ctx.setTransform(canvas.width / rong_canh, 0, 0, canvas.height / cao_canh, 0, 0);
    ctx.save();
    canh.ve(ctx, t);
    ctx.restore();
  };

  // Tiếng và lời nằm trong khoảng (tu, den] thì phát, hiện.
  const phat = (tu, den) => {
    for (const [s, ten] of canh.tieng || []) if (s > tu && s <= den) tieng(ten);
    for (const [s, chu] of canh.loi || []) if (s > tu && s <= den) khi_loi(chu);
  };

  const hen = () => { if (!raf) raf = requestAnimationFrame(vong); };
  const vong = (bay_gio) => {
    raf = 0;
    if (!canh || dang_dung || !canvas.isConnected) return;
    const het = t >= canh.dai;
    if (het && (itChuyenDong() || t > canh.dai + NGHI_SAU)) return;
    if (het && bay_gio - moc_ve < 30) { // đứng thở: 30 hình một giây là đủ
      hen();
      return;
    }
    const truoc = t;
    t += Math.min(0.1, Math.max(0, (bay_gio - moc_ve) / 1000)); // tab vừa hiện lại thì không nhảy cóc
    moc_ve = bay_gio;
    phat(truoc, t);
    veLai();
    if (!het && t >= canh.dai) baoXong(true);
    hen();
  };
  const baoXong = (kq) => {
    const bao = xong;
    xong = null;
    bao?.(kq);
  };

  const ro = new ResizeObserver(() => {
    const rong = Math.round(Math.min(NET_TOI_DA, canvas.clientWidth * (window.devicePixelRatio || 1)));
    if (!rong || Math.abs(rong - canvas.width) < 2) return;
    canvas.width = rong;
    canvas.height = Math.round((rong * cao_canh) / rong_canh);
    veLai();
  });
  ro.observe(canvas);

  return {
    el: canvas,
    // Diễn một cảnh từ đầu. Promise trả về true khi diễn hết, false khi bị cảnh khác thay hoặc rời màn.
    dien(moi) {
      baoXong(false);
      canh = moi;
      t = 0;
      dang_dung = false;
      moc_ve = performance.now();
      phat(-1, 0);
      veLai();
      hen();
      return new Promise((ok) => { xong = ok; });
    },
    // Hiện sẵn hình cuối của một cảnh (mở lại màn sau khi tải lại trang), không tiếng, không diễn.
    hienCuoi(moi) {
      baoXong(false);
      canh = moi;
      t = moi.dai;
      dang_dung = false;
      moc_ve = performance.now();
      const cuoi = (moi.loi || []).slice(-1)[0];
      if (cuoi) khi_loi(cuoi[1]);
      veLai();
      hen();
    },
    huy() {
      dang_dung = true;
      cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      baoXong(false);
    },
  };
}
