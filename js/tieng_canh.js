// Tiếng của các cảnh diễn, phim lớp và máy chiếu chuyện (buổi 2): tự tạo bằng Web Audio, không dùng tệp âm thanh.
// phatTieng(c, dich, 'gio'): phát vào chỗ nối dich. keuCanh('gio'): phát ra loa của app, tôn trọng nút Tắt tiếng.
import { not, xaoXac, tiengOn, layCtx, daTat } from './am_thanh.js';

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

// Còi, động cơ: vài sóng răng cưa qua bộ lọc thấp cho đỡ gắt.
function coi(c, dich, { cac_f, t = 0, dai = 1, to = 0.08, tan = 1400, truot = 1, rung = 0 }) {
  const t0 = c.currentTime + t;
  const l = c.createBiquadFilter();
  const g = c.createGain();
  l.type = 'lowpass';
  l.frequency.value = tan;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(to, t0 + 0.06);
  g.gain.setValueAtTime(to, t0 + dai * 0.75);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dai);
  l.connect(g).connect(dich);
  for (const f of cac_f) {
    const o = c.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f, t0);
    o.frequency.exponentialRampToValueAtTime(f * truot, t0 + dai);
    if (rung) {
      const lfo = c.createOscillator();
      const do_rung = c.createGain();
      lfo.frequency.value = rung;
      do_rung.gain.value = f * 0.12;
      lfo.connect(do_rung).connect(o.frequency);
      lfo.start(t0);
      lfo.stop(t0 + dai + 0.05);
    }
    o.connect(l);
    o.start(t0);
    o.stop(t0 + dai + 0.05);
  }
}

const giai = (c, dich, cac_f, { buoc = 0.09, dai = 0.2, to = 0.14, kieu = 'triangle' } = {}) => {
  cac_f.forEach((f, i) => not(c, { f, t: i * buoc, dai: i === cac_f.length - 1 ? dai * 2.2 : dai, to, kieu }, dich));
};

const TIENG = {
  // Trời, cây
  gio: (c, d) => { hoi(c, d, { dai: 1.7, to: 0.26, tan: 320, tan2: 760, q: 1.4, len: 0.5, xuong: 0.8 }); },
  la: (c, d) => { [0, 0.09, 0.17, 0.3, 0.38].forEach((t, i) => xaoXac(c, { t, dai: 0.09, to: 0.07 + (i % 2) * 0.04, tan: 3600 + i * 400 }, d)); },
  mua: (c, d) => {
    hoi(c, d, { dai: 3.6, to: 0.11, loc: 'highpass', tan: 1500, q: 0.3, len: 0.7, xuong: 1.2 });
    for (let i = 0; i < 14; i += 1) not(c, { f: 900 + ((i * 397) % 700), f2: 500, t: 0.5 + i * 0.19, dai: 0.05, kieu: 'sine', to: 0.05 }, d);
  },
  sam: (c, d) => {
    hoi(c, d, { dai: 0.25, to: 0.3, tan: 1800, tan2: 300, len: 0.01, xuong: 0.2 });
    hoi(c, d, { t: 0.08, dai: 2, to: 0.55, loc: 'lowpass', tan: 170, tan2: 60, len: 0.05, xuong: 1.7 });
  },
  ken_ket: (c, d) => { coi(c, d, { cac_f: [82, 87], dai: 0.9, to: 0.1, tan: 700, truot: 0.72, rung: 11 }); },
  cay_do: (c, d) => {
    hoi(c, d, { dai: 0.8, to: 0.2, tan: 900, tan2: 2600, len: 0.3, xuong: 0.2 });
    not(c, { f: 120, f2: 38, t: 0.75, dai: 0.6, kieu: 'sine', to: 0.55 }, d);
    hoi(c, d, { t: 0.75, dai: 0.7, to: 0.3, loc: 'lowpass', tan: 1100, tan2: 200, len: 0.01, xuong: 0.6 });
  },
  // Khủng long, diều
  day_cang: (c, d) => { not(c, { f: 170, f2: 430, dai: 0.32, to: 0.12 }, d); xaoXac(c, { t: 0.05, dai: 0.12, to: 0.05, tan: 1800 }, d); },
  nhay: (c, d) => { not(c, { f: 280, f2: 620, dai: 0.17, kieu: 'sine', to: 0.18 }, d); },
  dap: (c, d) => { not(c, { f: 150, f2: 70, dai: 0.12, kieu: 'sine', to: 0.28 }, d); },
  chay: (c, d) => { for (let i = 0; i < 7; i += 1) not(c, { f: 140, f2: 65, t: i * 0.15, dai: 0.09, kieu: 'sine', to: 0.24 }, d); },
  bup: (c, d) => { not(c, { f: 420, f2: 980, dai: 0.09, kieu: 'sine', to: 0.17 }, d); },
  roi: (c, d) => { not(c, { f: 940, f2: 260, dai: 0.55, kieu: 'sine', to: 0.12 }, d); },
  vut: (c, d) => { hoi(c, d, { dai: 0.75, to: 0.3, tan: 380, tan2: 2400, q: 1.2, len: 0.18, xuong: 0.4 }); },
  bien_hinh: (c, d) => { giai(c, d, [392, 523, 659, 784, 1047, 1319], { buoc: 0.07, dai: 0.16, to: 0.13 }); hoi(c, d, { dai: 0.8, to: 0.08, loc: 'highpass', tan: 3500, len: 0.3 }); },
  ram: (c, d) => { not(c, { f: 170, f2: 42, dai: 0.38, kieu: 'sine', to: 0.6 }, d); hoi(c, d, { dai: 0.35, to: 0.3, loc: 'lowpass', tan: 1500, tan2: 250, len: 0.01, xuong: 0.3 }); },
  chong_mat: (c, d) => { [1180, 1480, 1180, 1480, 1180].forEach((f, i) => not(c, { f, t: i * 0.16, dai: 0.13, kieu: 'sine', to: 0.07 }, d)); },
  buon: (c, d) => { [[392, 0], [370, 0.26], [349, 0.52], [294, 0.8]].forEach(([f, t], i) => not(c, { f, f2: f * 0.96, t, dai: i === 3 ? 0.8 : 0.24, to: 0.14 }, d)); },
  vui: (c, d) => { giai(c, d, [523, 659, 784, 1047]); },
  // Chim, thỏ
  chim: (c, d) => { [0, 0.16, 0.36].forEach((t, i) => { not(c, { f: 2500 + i * 180, f2: 3500, t, dai: 0.07, kieu: 'sine', to: 0.09 }, d); not(c, { f: 3300, f2: 2600, t: t + 0.07, dai: 0.06, kieu: 'sine', to: 0.07 }, d); }); },
  vo_canh: (c, d) => { for (let i = 0; i < 6; i += 1) xaoXac(c, { t: i * 0.13, dai: 0.08, to: 0.13, tan: 780 }, d); },
  de_keu: (c, d) => { for (let k = 0; k < 3; k += 1) for (let i = 0; i < 4; i += 1) not(c, { f: 4300, t: k * 0.5 + i * 0.045, dai: 0.03, kieu: 'sine', to: 0.03 }, d); },
  // Rạp phim
  tim_dap: (c, d) => { [0, 0.24].forEach((t, i) => not(c, { f: 78 - i * 12, f2: 44, t, dai: 0.16, kieu: 'sine', to: 0.6 }, d)); },
  dap_bang: (c, d) => { xaoXac(c, { dai: 0.05, to: 0.5, tan: 1900 }, d); not(c, { f: 900, f2: 260, dai: 0.06, kieu: 'square', to: 0.09 }, d); },
  may_chieu: (c, d) => { for (let i = 0; i < 26; i += 1) xaoXac(c, { t: i * 0.062, dai: 0.022, to: 0.045, tan: 2300 + (i % 2) * 500 }, d); },
  dem: (c, d) => { not(c, { f: 660, dai: 0.12, kieu: 'sine', to: 0.12 }, d); },
  vo_tay: (c, d) => { for (let i = 0; i < 46; i += 1) xaoXac(c, { t: ((i * 0.6180339) % 1) * 1.7, dai: 0.03, to: 0.05 + ((i * 7) % 5) * 0.018, tan: 1300 + ((i * 331) % 1200) }, d); },
  // Bốn thẻ phim Not Today
  xe_may: (c, d) => { coi(c, d, { cac_f: [74, 111], dai: 1.3, to: 0.09, tan: 620, truot: 0.86, rung: 19 }); },
  tau: (c, d) => {
    not(c, { f: 160, f2: 45, dai: 0.3, kieu: 'sine', to: 0.4 }, d);
    coi(c, d, { cac_f: [311, 370, 466], t: 0.28, dai: 1.05, to: 0.085, tan: 1500 });
  },
  keo: (c, d) => { hoi(c, d, { dai: 0.5, to: 0.16, tan: 700, tan2: 1500, len: 0.1, xuong: 0.25 }); not(c, { f: 220, f2: 440, t: 0.12, dai: 0.3, to: 0.13 }, d); },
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
  if (c) phatTieng(c, c.destination, ten);
}
