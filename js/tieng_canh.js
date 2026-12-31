// Tiếng của các cảnh diễn, phim lớp, máy chiếu chuyện (buổi 2) và đoàn tàu (buổi 3): tự tạo bằng Web Audio, không dùng tệp âm thanh.
// phatTieng(c, dich, 'gio'): phát vào chỗ nối dich. keuCanh('gio'): phát ra loa của app, tôn trọng nút Tắt tiếng.
import { not, xaoXac, tiengOn, layCtx, raLoa, daTat } from './am_thanh.js';

// Tiếng ồn dài có lọc: tan → tan2 là tần số lọc lúc đầu và lúc cuối; len: thời gian to dần, xuong: thời gian nhỏ dần.
function hoi(c, dich, { t = 0, dai = 1, to = 0.2, loc = 'bandpass', tan = 600, tan2 = tan, q = 0.8, len = 0.15, xuong = 0.3 }) {
  const t0 = c.currentTime + t;
  const n = c.createBufferSource();
  const l = c.createBiquadFilter();
  const g = c.createGain();
  n.buffer = tiengOn(c);
  n.loop = true;
  l.type = loc;
  l.Q.value = q;
  l.frequency.setValueAtTime(tan, t0);
  l.frequency.exponentialRampToValueAtTime(tan2, t0 + dai);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(to, t0 + len);
  g.gain.setValueAtTime(to, t0 + Math.max(len, dai - xuong));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dai);
  n.connect(l).connect(g).connect(dich);
  n.start(t0);
  n.stop(t0 + dai + 0.05);
}

// Còi, động cơ: vài sóng qua bộ lọc thấp cho đỡ gắt; rung: số lần rung mỗi giây, sau: rung lệch bao nhiêu phần của nốt.
function coi(c, dich, { cac_f, kieu = 'sawtooth', t = 0, dai = 1, to = 0.08, tan = 1400, truot = 1, rung = 0, sau = 0.12, len = 0.06 }) {
  const t0 = c.currentTime + t;
  const l = c.createBiquadFilter();
  const g = c.createGain();
  l.type = 'lowpass';
  l.frequency.value = tan;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(to, t0 + len);
  g.gain.setValueAtTime(to, t0 + dai * 0.75);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dai);
  l.connect(g).connect(dich);
  for (const f of cac_f) {
    const o = c.createOscillator();
    o.type = kieu;
    o.frequency.setValueAtTime(f, t0);
    o.frequency.exponentialRampToValueAtTime(f * truot, t0 + dai);
    if (rung) {
      const lfo = c.createOscillator();
      const do_rung = c.createGain();
      lfo.frequency.value = rung;
      do_rung.gain.value = f * sau;
      lfo.connect(do_rung).connect(o.frequency);
      lfo.start(t0);
      lfo.stop(t0 + dai + 0.05);
    }
    o.connect(l);
    o.start(t0);
    o.stop(t0 + dai + 0.05);
  }
}

// Cú đập. Loa iPad, điện thoại gần như không phát được tiếng dưới 150 Hz, nên mỗi cú đập có thêm lớp tiếng ở dải giữa.
function uynh(c, dich, { f, t = 0, dai = 0.2, to = 0.4 }) {
  not(c, { f, f2: f * 0.4, t, dai, kieu: 'sine', to }, dich);
  not(c, { f: f * 2.8, f2: f * 1.3, t, dai: dai * 0.6, to: to * 0.55 }, dich);
  hoi(c, dich, { t, dai: Math.max(0.07, dai * 0.5), to: to * 0.7, loc: 'lowpass', tan: 1000, tan2: 260, len: 0.004, xuong: 1 });
}

// Tràng vỗ tay của 24 người, mỗi người một nhịp và một âm sắc riêng: tính một lần rồi dùng lại.
let vo_tay = null;
function trangVoTay(c) {
  if (vo_tay) return vo_tay;
  const [sr, dai] = [c.sampleRate, 2.4];
  vo_tay = c.createBuffer(1, Math.round(sr * dai), sr);
  const d = vo_tay.getChannelData(0);
  const r = Math.exp((-Math.PI * 1500) / sr); // vang rộng 1500 Hz: nghe rào rào, không thành nốt
  const [giam_bop, giam_vong] = [0.002, 0.03].map((giay) => Math.exp(-1 / (giay * sr)));
  for (let nguoi = 0; nguoi < 24; nguoi += 1) {
    const nhip = 0.19 + 0.09 * Math.random(); // giây giữa hai lần vỗ
    const cong = 2 * r * Math.cos((2 * Math.PI * (900 + 1300 * Math.random())) / sr); // mỗi đôi tay vang ở một chỗ khác nhau
    for (let t = nhip * Math.random(); t < dai - 0.15; t += nhip * (0.9 + 0.2 * Math.random())) {
      const to = Math.min(1, 0.3 + t * 3) * Math.min(1, (dai - 0.15 - t) / 0.9) * (0.5 + 0.5 * Math.random());
      const dau = Math.round(t * sr);
      let bop = 1; // tiếng bốp
      let vong = 0.13; // tiếng vọng trong phòng
      let y1 = 0;
      let y2 = 0;
      for (let i = 0; i < 0.09 * sr && dau + i < d.length; i += 1) {
        const y = (Math.random() * 2 - 1) * (bop + vong) + cong * y1 - r * r * y2;
        bop *= giam_bop;
        vong *= giam_vong;
        y2 = y1;
        y1 = y;
        d[dau + i] += y * to;
      }
    }
  }
  const dinh = d.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
  for (let i = 0; i < d.length; i += 1) d[i] /= dinh;
  return vo_tay;
}

const giai = (c, dich, cac_f, { buoc = 0.09, dai = 0.2, to = 0.14, kieu = 'triangle' } = {}) => {
  cac_f.forEach((f, i) => not(c, { f, t: i * buoc, dai: i === cac_f.length - 1 ? dai * 2.2 : dai, to, kieu }, dich));
};

const TIENG = {
  // Trời, cây
  gio: (c, d) => { hoi(c, d, { dai: 1.7, to: 0.26, tan: 320, tan2: 760, q: 1.4, len: 0.5, xuong: 0.8 }); },
  la: (c, d) => { [0, 0.13, 0.24, 0.42].forEach((t, i) => hoi(c, d, { t, dai: 0.24, to: 0.13 + (i % 2) * 0.05, tan: 2300 + i * 300, q: 0.6, len: 0.07, xuong: 0.16 })); },
  mua: (c, d) => {
    hoi(c, d, { dai: 3.6, to: 0.11, loc: 'highpass', tan: 1500, q: 0.3, len: 0.7, xuong: 1.2 });
    for (let i = 0; i < 14; i += 1) not(c, { f: 900 + ((i * 397) % 700), f2: 500, t: 0.5 + i * 0.19, dai: 0.05, kieu: 'sine', to: 0.05 }, d);
  },
  sam: (c, d) => {
    hoi(c, d, { dai: 0.25, to: 0.3, tan: 1800, tan2: 300, len: 0.01, xuong: 0.2 });
    hoi(c, d, { t: 0.08, dai: 2, to: 0.55, loc: 'lowpass', tan: 170, tan2: 60, len: 0.05, xuong: 1.7 });
    hoi(c, d, { t: 0.08, dai: 1.6, to: 0.2, tan: 420, tan2: 160, len: 0.05, xuong: 1.4 });
  },
  ken_ket: (c, d) => { // thớ gỗ nặng tách từng nấc, trầm và khàn, mỗi lúc một nhanh
    for (let i = 0, t = 0; i < 10; i += 1, t += 0.12 * 0.94 ** i) {
      coi(c, d, { cac_f: [148 + (i % 3) * 20, 223 + (i % 2) * 34], t, dai: 0.075, to: 0.11, tan: 850, truot: 0.78, len: 0.004 });
      xaoXac(c, { t, dai: 0.03, to: 0.24, tan: 600 + (i % 3) * 170 }, d);
    }
  },
  cay_do: (c, d) => {
    hoi(c, d, { dai: 0.75, to: 0.1, tan: 1700, tan2: 700, len: 0.45, xuong: 0.1 });
    uynh(c, d, { f: 115, t: 0.75, dai: 0.6, to: 0.34 });
    hoi(c, d, { t: 0.77, dai: 0.9, to: 0.2, loc: 'lowpass', tan: 1300, tan2: 220, len: 0.03, xuong: 0.8 });
    uynh(c, d, { f: 95, t: 1.08, dai: 0.3, to: 0.16 });
  },
  // Khủng long, diều
  day_cang: (c, d) => { not(c, { f: 170, f2: 430, dai: 0.32, to: 0.12 }, d); xaoXac(c, { t: 0.05, dai: 0.12, to: 0.05, tan: 1800 }, d); },
  nhay: (c, d) => { not(c, { f: 280, f2: 620, dai: 0.17, kieu: 'sine', to: 0.18 }, d); },
  dap: (c, d) => { uynh(c, d, { f: 135, dai: 0.12, to: 0.24 }); },
  chay: (c, d) => { for (let i = 0; i < 8; i += 1) uynh(c, d, { f: 118 + (i % 2) * 34, t: i * 0.13, dai: 0.09, to: 0.2 }); },
  bup: (c, d) => { not(c, { f: 420, f2: 980, dai: 0.09, kieu: 'sine', to: 0.17 }, d); },
  roi: (c, d) => { not(c, { f: 1050, f2: 280, dai: 0.6, kieu: 'sine', to: 0.055, giu: 0.75 }, d); },
  vut: (c, d) => { hoi(c, d, { dai: 0.75, to: 0.3, tan: 380, tan2: 2400, q: 1.2, len: 0.18, xuong: 0.4 }); },
  bien_hinh: (c, d) => { giai(c, d, [392, 523, 659, 784, 1047, 1319], { buoc: 0.07, dai: 0.16, to: 0.13 }); hoi(c, d, { dai: 0.8, to: 0.08, loc: 'highpass', tan: 3500, len: 0.3 }); },
  ram: (c, d) => { uynh(c, d, { f: 150, dai: 0.38, to: 0.38 }); },
  chong_mat: (c, d) => { coi(c, d, { cac_f: [760], kieu: 'sine', dai: 1.1, to: 0.045, tan: 4000, truot: 0.7, rung: 5, sau: 0.24 }); },
  buon: (c, d) => { [[392, 0], [370, 0.26], [349, 0.52], [294, 0.8]].forEach(([f, t], i) => not(c, { f, f2: f * 0.96, t, dai: i === 3 ? 0.8 : 0.24, to: 0.14 }, d)); },
  vui: (c, d) => { giai(c, d, [523, 659, 784, 1047]); },
  // Chim, thỏ
  chim: (c, d) => { [0, 0.16, 0.36].forEach((t, i) => { not(c, { f: 1950 + i * 150, f2: 2700, t, dai: 0.08, kieu: 'sine', to: 0.08 }, d); not(c, { f: 2600, f2: 2050, t: t + 0.07, dai: 0.07, kieu: 'sine', to: 0.06 }, d); }); },
  vo_canh: (c, d) => { for (let i = 0; i < 6; i += 1) hoi(c, d, { t: i * 0.13, dai: 0.12, to: 0.3, tan: 700, tan2: 380, q: 0.7, len: 0.035, xuong: 0.08 }); },
  // Rạp phim
  tim_dap: (c, d) => { [0, 0.24].forEach((t, i) => uynh(c, d, { f: 92 - i * 14, t, dai: 0.17, to: 0.44 - i * 0.1 })); },
  dap_bang: (c, d) => { xaoXac(c, { dai: 0.05, to: 0.5, tan: 1900 }, d); not(c, { f: 900, f2: 260, dai: 0.06, kieu: 'square', to: 0.09 }, d); },
  may_chieu: (c, d) => { for (let i = 0; i < 26; i += 1) xaoXac(c, { t: i * 0.062, dai: 0.022, to: 0.16, tan: 2300 + (i % 2) * 500 }, d); },
  dem: (c, d) => { not(c, { f: 660, dai: 0.12, kieu: 'sine', to: 0.12 }, d); },
  vo_tay: (c, d) => {
    const n = c.createBufferSource();
    const g = c.createGain();
    n.buffer = trangVoTay(c);
    g.gain.value = 0.3;
    n.connect(g).connect(d);
    n.start(c.currentTime);
  },
  // Bốn thẻ phim Not Today
  xe_may: (c, d) => { coi(c, d, { cac_f: [74, 111], dai: 1.3, to: 0.09, tan: 620, truot: 0.86, rung: 19 }); },
  tau: (c, d) => {
    uynh(c, d, { f: 130, dai: 0.3, to: 0.26 });
    coi(c, d, { cac_f: [311, 370, 466], t: 0.28, dai: 1.05, to: 0.065, tan: 1300, len: 0.2 }); // còi to dần, em không giật mình
  },
  keo: (c, d) => { hoi(c, d, { dai: 0.5, to: 0.16, tan: 700, tan2: 1500, len: 0.1, xuong: 0.25 }); not(c, { f: 220, f2: 440, t: 0.12, dai: 0.3, to: 0.13 }, d); },
  // Đoàn tàu buổi 3
  cach: (c, d) => { [0, 0.075].forEach((t, i) => { uynh(c, d, { f: 215 - i * 45, t, dai: 0.09, to: 0.26 }); not(c, { f: 1500 - i * 300, f2: 900, t, dai: 0.05, to: 0.07 }, d); }); },
  cop: (c, d) => { uynh(c, d, { f: 165, dai: 0.17, to: 0.42 }); hoi(c, d, { t: 0.02, dai: 0.12, to: 0.16, tan: 1500, tan2: 700, len: 0.004, xuong: 0.1 }); },
  xe: (c, d) => { for (let i = 0; i < 9; i += 1) hoi(c, d, { t: i * 0.055, dai: 0.075, to: 0.15 + (i % 3) * 0.05, tan: 1900 + i * 260, tan2: 2600 + i * 260, q: 0.9, len: 0.01, xuong: 0.05 }); },
  xinh_xich: (c, d) => { [0, 0.19, 0.38, 0.57].forEach((t, i) => { hoi(c, d, { t, dai: 0.15, to: i % 2 ? 0.1 : 0.17, tan: 640, tan2: 420, q: 0.8, len: 0.02, xuong: 0.1 }); if (!(i % 2)) uynh(c, d, { f: 118, t, dai: 0.08, to: 0.1 }); }); },
  phup: (c, d) => { hoi(c, d, { dai: 0.55, to: 0.2, tan: 1100, tan2: 420, q: 0.6, len: 0.03, xuong: 0.4 }); },
  leng_keng: (c, d) => { giai(c, d, [1568, 2093, 2637], { buoc: 0.07, dai: 0.14, to: 0.07 }); },
  phao_hoa: (c, d) => {
    hoi(c, d, { dai: 0.5, to: 0.09, tan: 700, tan2: 2600, q: 2.4, len: 0.2, xuong: 0.1 });
    uynh(c, d, { f: 120, t: 0.5, dai: 0.4, to: 0.26 });
    for (let i = 0; i < 9; i += 1) xaoXac(c, { t: 0.62 + i * 0.07 + (i % 3) * 0.02, dai: 0.03, to: 0.1 - i * 0.008, tan: 2600 + (i % 4) * 500 }, d);
  },
};

export function phatTieng(c, dich, ten) {
  try {
    TIENG[ten](c, dich);
  } catch (e) {
    console.warn('Không phát được tiếng', ten, e);
  }
}

export function keuCanh(ten) {
  if (daTat()) return;
  const c = layCtx();
  if (c) phatTieng(c, raLoa(c), ten);
}
