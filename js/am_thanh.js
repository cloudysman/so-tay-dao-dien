// Tiếng hiệu ứng ngắn tự tạo bằng Web Audio (không dùng tệp âm thanh), nút tắt tiếng,
// và đọc to câu hỏi bằng giọng tiếng Việt có sẵn trên máy (speechSynthesis).
import { lay, dat } from './db.js';
import { h, icon } from './ui.js';
import { dich, ngonNgu } from './dich.js';

const KHOA_TAT = 'cai_dat.tat_tieng';
let ctx = null;
let nhieu = null; // tiếng ồn trắng dùng chung (lật giấy, lắc túi, gió, mưa)
let do_to = 1; // Màn hình lớp nâng lên cho cả phòng nghe (datDoTo)
let cua = null; // cửa ra loa khi có nâng

export const daTat = () => lay(KHOA_TAT) === true;

// Bộ phát tiếng dùng chung của app (null nếu máy không có Web Audio).
export function layCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  // 'suspended' (chưa chạm), 'interrupted' (Safari: iPad khoá màn hình, có cuộc gọi): thử mở lại
  if (ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {});
  return ctx;
}

// iPad chỉ cho phát tiếng sau khi em chạm: lần chạm đầu tiên mở khoá bằng một tiếng câm rất ngắn.
function moKhoa() {
  const c = layCtx();
  if (!c) return;
  const nguon = c.createBufferSource();
  nguon.buffer = c.createBuffer(1, 1, 22050);
  nguon.connect(c.destination);
  nguon.start(0);
  if (c.state === 'running') ['pointerup', 'keydown'].forEach((ev) => document.removeEventListener(ev, moKhoa, true));
}

export function chuanBiTieng() {
  if (ctx?.state === 'running') return;
  ['pointerup', 'keydown'].forEach((ev) => document.addEventListener(ev, moKhoa, true));
}

// Quay lại app sau khi iPad khoá màn hình hay chuyển app: tiếng có thể đã bị ngắt, lần chạm sau mở lại.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && ctx) chuanBiTieng();
});

// Nâng to `lan` lần rồi chặn đỉnh: tiếng nhỏ nghe rõ mà tiếng cây đổ không vỡ. Nguồn nối vào `vao`, `ra` nối tới loa.
export function nangTo(c, lan) {
  const vao = c.createGain();
  const ra = c.createDynamicsCompressor();
  vao.gain.value = lan;
  ra.threshold.value = -12;
  ra.knee.value = 6;
  ra.ratio.value = 20;
  ra.release.value = 0.2;
  vao.connect(ra);
  return { vao, ra };
}

// Tiếng trò chơi trên máy của em vừa đủ em nghe; Màn hình lớp phát cho cả phòng nên gọi datDoTo trước.
export function datDoTo(lan) {
  do_to = lan;
  cua = null;
}
export function raLoa(c) {
  if (do_to === 1) return c.destination;
  if (!cua) {
    const { vao, ra } = nangTo(c, do_to);
    ra.connect(c.destination);
    cua = vao;
  }
  return cua;
}

// Một nốt; giu: giữ nguyên độ to tới phần nào của nốt rồi mới tắt dần; dich: chỗ nối vào (mặc định là loa, phim thì nối
// vào đường tiếng của phim).
export function not(c, { f, f2, t = 0, dai = 0.16, kieu = 'triangle', to = 0.2, giu = 0 }, dich = raLoa(c)) {
  const t0 = c.currentTime + t;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = kieu;
  o.frequency.setValueAtTime(f, t0);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dai);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(to, t0 + 0.012);
  if (giu) g.gain.setValueAtTime(to, t0 + dai * giu);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dai);
  o.connect(g).connect(dich);
  o.start(t0);
  o.stop(t0 + dai + 0.03);
}

// Đoạn tiếng ồn trắng dài 1 giây, dùng chung và phát lặp được.
export function tiengOn(c) {
  if (!nhieu) {
    nhieu = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = nhieu.getChannelData(0);
    for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
  }
  return nhieu;
}

export function xaoXac(c, { t = 0, dai = 0.06, to = 0.16, tan = 2500 }, dich = raLoa(c)) {
  const t0 = c.currentTime + t;
  const nguon = c.createBufferSource();
  const loc = c.createBiquadFilter();
  const g = c.createGain();
  nguon.buffer = tiengOn(c);
  loc.type = 'bandpass';
  loc.frequency.value = tan;
  loc.Q.value = 0.9;
  g.gain.setValueAtTime(to, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dai);
  nguon.connect(loc).connect(g).connect(dich);
  nguon.start(t0);
  nguon.stop(t0 + dai + 0.02);
}

const TIENG = {
  cham: (c) => not(c, { f: 740, dai: 0.07, kieu: 'sine', to: 0.12 }),
  dung: (c) => { not(c, { f: 784, dai: 0.14 }); not(c, { f: 1175, t: 0.09, dai: 0.24 }); },
  sai: (c) => not(c, { f: 330, f2: 247, dai: 0.24, kieu: 'sine', to: 0.16 }),
  lat: (c) => xaoXac(c, { dai: 0.05, to: 0.1, tan: 3200 }),
  lac: (c) => [0, 0.13, 0.26].forEach((t) => xaoXac(c, { t, dai: 0.08, to: 0.2, tan: 1600 })),
  mo: (c) => [1047, 1319, 1568, 2093].forEach((f, i) => not(c, { f, t: i * 0.06, dai: 0.3, to: 0.12 })),
  xong: (c) => [523, 659, 784, 1047].forEach((f, i) => not(c, { f, t: i * 0.11, dai: i === 3 ? 0.55 : 0.18, to: 0.16 })),
};

// keu('dung'): phát một tiếng hiệu ứng (bỏ qua nếu đã tắt tiếng hoặc máy không có Web Audio).
export function keu(ten) {
  if (daTat()) return;
  const c = layCtx();
  if (!c) return;
  try {
    TIENG[ten](c);
  } catch (e) {
    console.warn('Không phát được tiếng', ten, e);
  }
}

// Nút tắt, bật tiếng hiệu ứng (nhớ lựa chọn trên máy).
export function nutTieng() {
  const b = h('button', { type: 'button', class: 'nut nut-phu nut-tron nut-tieng' });
  const ve = () => {
    const tat = daTat();
    b.replaceChildren(icon(tat ? 'volume_off' : 'volume'));
    b.setAttribute('aria-pressed', String(tat));
    const nhan = dich(tat ? 'Bật tiếng' : 'Tắt tiếng');
    b.setAttribute('aria-label', nhan);
    b.title = nhan;
  };
  b.addEventListener('click', () => {
    dat(KHOA_TAT, daTat() ? undefined : true);
    ve();
    keu('cham');
  });
  ve();
  return b;
}

// Giọng của máy theo ngôn ngữ đang dùng (null nếu không có), thử lần lượt từng vùng. Chrome nạp danh sách giọng chậm nên chờ
// tối đa 1,5 giây.
const VUNG_GIONG = { vi: ['vi'], en: ['en-nz', 'en-au', 'en-gb', 'en-us', 'en'] };
export function timGiong() {
  const ss = window.speechSynthesis;
  if (!ss || !window.SpeechSynthesisUtterance) return Promise.resolve(null);
  const cua = (vung) => ss.getVoices().find((v) => `${v.lang.toLowerCase().replace('_', '-')}-`.startsWith(`${vung}-`));
  const chon = () => VUNG_GIONG[ngonNgu()].map(cua).find(Boolean) || null;
  const co_san = chon();
  if (co_san) return Promise.resolve(co_san);
  return new Promise((ok) => {
    let xong = false;
    const thu = () => {
      if (xong) return;
      xong = true;
      ss.removeEventListener?.('voiceschanged', thu);
      ok(chon());
    };
    ss.addEventListener?.('voiceschanged', thu);
    setTimeout(thu, 1500);
  });
}

export function docTo(chu, giong) {
  const ss = window.speechSynthesis;
  if (!ss) return;
  ss.cancel();
  const u = new SpeechSynthesisUtterance(chu);
  u.lang = giong?.lang || { vi: 'vi-VN', en: 'en-NZ' }[ngonNgu()];
  if (giong) u.voice = giong;
  u.rate = 0.9;
  ss.speak(u);
}

export function dungDoc() {
  window.speechSynthesis?.cancel();
}
