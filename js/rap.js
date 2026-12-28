// Rạp chiếu: lớp phủ toàn màn hình (không cần Fullscreen API) phát một bộ phim vẽ trên canvas, có nhạc nền Web Audio.
// Dùng cho phim 4 khung của em (film.js) và rạp chiếu thử bốn thẻ (rap_chieu.js).
// Trình duyệt nào ghi được canvas kèm tiếng (MediaRecorder) thì có thêm nút "Lưu phim về máy".
import { h, nut, moLopPhu, hopLuuTep, thongBao } from './ui.js';
import { dich } from './dich.js';
import { taoNhac } from './music.js';
import { phatTieng } from './tieng_canh.js';
import { daTat, nangTo } from './am_thanh.js';

export const TIEU_DE = '"Nunito Black", system-ui, sans-serif';
export const NUT_CHU = '"Nunito ExtraBold", system-ui, sans-serif';
const TO_PHIM = 2.2; // tiếng gốc của phim khoảng -33 LUFS, phim YouTube khoảng -14: không nâng thì chiếu liền nhau cả lớp nghe không rõ
const TO_KE = 0.7; // Em kể: nhạc nhỏ cho nghe rõ giọng em

export const napPhong = () => Promise.all([TIEU_DE, NUT_CHU].map((p) => document.fonts?.load(`64px ${p}`)));

// Kiểu tệp phim ghi được (mp4 trên Safari, webm trên Chrome); null nếu không ghi được.
export function kieuGhiPhim() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream || !AC?.prototype.createMediaStreamDestination) return null;
  const cac_kieu = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  return cac_kieu.find((k) => MediaRecorder.isTypeSupported(k)) || null;
}

export function hopTron(ctx, x, y, w, hh, r) {
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x, y, w, hh, r) : ctx.rect(x, y, w, hh);
}

// Chia chữ thành tối đa `so_dong` dòng vừa bề rộng; dài quá thì cắt và thêm dấu ba chấm.
export function catDong(ctx, chu, rong, so_dong) {
  const tu = chu.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const dong = [];
  let hien = '';
  for (let i = 0; i < tu.length; i++) {
    const thu = hien ? `${hien} ${tu[i]}` : tu[i];
    if (ctx.measureText(thu).width <= rong || !hien) {
      hien = thu;
    } else {
      dong.push(hien);
      hien = tu[i];
      if (dong.length === so_dong) {
        hien = '';
        let cuoi = dong[so_dong - 1];
        while (cuoi && ctx.measureText(`${cuoi}…`).width > rong) cuoi = cuoi.replace(/\s*\S+$/, '');
        dong[so_dong - 1] = `${cuoi}…`;
        return dong;
      }
    }
  }
  if (hien) dong.push(hien);
  return dong;
}

// Độ rõ của phụ đề lúc tl trong đoạn phim dài `dai` giây. Lúc hai đoạn mờ dần vào nhau (moRap vẽ tiếp đoạn cũ với tl lớn
// hơn dai), phụ đề cũ tắt trước rồi phụ đề mới mới hiện, nên hai câu không đè lên nhau.
export const roPhuDe = (tl, dai) => Math.min(1, Math.max(0, tl > dai ? 1 - (tl - dai) / 0.25 : (tl - 0.35) / 0.3));

// Phụ đề trong khung tối bo tròn ở mép dưới một vùng [x, y, rộng, cao]; noi: từ nối (muốn, nhưng, thế là, cuối cùng)
// đứng riêng trong ô màu phía trên câu, để em thấy câu chuyện nối với nhau bằng từ nào. ro: độ rõ, 0 tới 1 (roPhuDe).
export function phuDe(ctx, [x, y, w, cao], { cau = '', noi = '', nen = '#FF7A21', chu = '#102A43', co = 46, ro = 1 }) {
  ctx.globalAlpha = ro;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  let day = y + cao - co * 0.7;
  if (cau) {
    ctx.font = `${co}px ${NUT_CHU}`;
    const dong = catDong(ctx, cau, w - co * 4, 2);
    const cao_hop = dong.length * co * 1.35 + co * 0.8;
    ctx.fillStyle = 'rgba(16, 42, 67, 0.84)';
    hopTron(ctx, x + co * 1.2, day - cao_hop, w - co * 2.4, cao_hop, co * 0.6);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    dong.forEach((d, j) => ctx.fillText(d, x + w / 2, day - cao_hop + co * 1.09 + j * co * 1.35));
    day -= cao_hop - co * 0.28;
  }
  if (!noi) return;
  ctx.font = `${co * 1.08}px ${TIEU_DE}`;
  const rong = ctx.measureText(noi).width + co * 1.3;
  ctx.fillStyle = nen;
  hopTron(ctx, x + w / 2 - rong / 2, day - co * 1.6, rong, co * 1.6, co * 0.8);
  ctx.fill();
  ctx.fillStyle = chu;
  ctx.fillText(noi, x + w / 2, day - co * 0.76);
}

// Mở rạp và chiếu. Gọi ngay trong lúc em bấm nút để tiếng chạy được.
//   doan: các đoạn phim [{ dai (giây), ve(ctx, t), tieng: [[giây, tên tiếng]], nhac, cat }]; nhac: nhạc nền to bao nhiêu
//   (mặc định 1); cat: vào đoạn này không mờ dần
//   nap: Promise nạp hình, phông; nạp xong mới chạy
//   co_nhac: có nhạc nền; chuyen: số giây mờ dần giữa hai đoạn
//   ke: chế độ "Em kể": hết mỗi đoạn (trừ đoạn có tu_qua) phim đứng chờ, em kể xong thì chạm để sang đoạn sau
//   tu_dong: chiếu xong tự đóng (Chiếu thử)
//   ten_tep, tieu_de_tep: có thì hiện nút Lưu phim về máy
//   khi_ghi(tep): phim vừa ghi xong và hộp lưu vừa mở; trả về một dòng để đặt vào hộp lưu (đang gửi phim cho thầy), hoặc null
//   nut_them: các nút thêm vào hàng nút, đứng trước nút Thoát; khi_het(): phim vừa chạy hết
//   khi_thoat(da_xem_het): gọi một lần sau khi rạp đóng
// Trả về { thoat(), chayDung(), dangGhi() } cho trang chiếu nhiều phim liền nhau.
export function moRap({ nhan, rong = 1280, cao = 960, doan, chuyen = 0.8, nap = Promise.resolve(), co_nhac = true, ke = false,
  tu_dong = false, ten_tep = '', tieu_de_tep = '', khi_ghi, nut_them = [], khi_het, khi_thoat }) {
  // Safari 16.4 trở lên: xin phát như phim để nhạc vẫn kêu khi iPad đang ở chế độ im lặng.
  if (navigator.audioSession) {
    try {
      navigator.audioSession.type = 'playback';
    } catch {
      // trình duyệt không cho đổi: nhạc theo chế độ im lặng của máy
    }
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  const actx = AC ? new AC() : null;
  actx?.resume();
  // Mọi tiếng vào tong, nâng to ở nangTo rồi mới tới loa: tắt tiếng chỉ khoá loa, phim ghi lại (lấy ở da_nang) vẫn có tiếng.
  const { vao: tong, ra: da_nang } = actx ? nangTo(actx, ke ? TO_KE : TO_PHIM) : {};
  const loa = actx?.createGain();
  da_nang?.connect(loa).connect(actx.destination);
  const nhac = actx && co_nhac ? taoNhac(actx, tong) : null;
  let tat_tieng = daTat();
  if (loa) loa.gain.value = tat_tieng ? 0 : 1;

  const lp = moLopPhu('phim', { nhan, khi_roi_man: () => thoat() });
  const canvas = h('canvas', { class: 'ph-canvas', width: rong, height: cao, role: 'img', 'aria-label': nhan });
  const ctx = canvas.getContext('2d');
  let lop_phu = null; // canvas phụ để đoạn sau hiện mờ dần trên đoạn trước
  const man = h('div', { class: 'ph-man' }, canvas);
  const thanh = h('div', { class: 'ph-thanh' }, h('div', { class: 'ph-thanh-chay' }));
  const thong_tin = h('p', { class: 'ph-thong-tin', 'aria-live': 'polite' });

  let bd = 0;
  const cac_doan = doan.map((d) => {
    const x = { ...d, bd };
    bd += d.dai;
    return x;
  });
  const TONG = bd;

  let t = 0;
  let dang_chay = false;
  let moc = 0;
  let raf = 0;
  let cho_het = null; // hàm gọi khi phim chạy hết (dùng lúc ghi phim)
  let dang_ghi = false;
  let da_thoat = false;
  let da_het = false;
  let dang_giu = false; // chế độ Em kể: phim đứng chờ em chạm

  const soDoan = (thoi_gian) => {
    const so = cac_doan.findIndex((d) => thoi_gian < d.bd + d.dai);
    return so === -1 ? cac_doan.length - 1 : so;
  };

  const veDoan = (c, d, tl) => {
    c.save();
    d.ve(c, tl);
    c.restore();
  };

  const veLuc = (thoi_gian) => {
    const so = soDoan(thoi_gian);
    const d = cac_doan[so];
    const tl = thoi_gian - d.bd;
    if (so > 0 && tl < chuyen && !d.cat) {
      const truoc = cac_doan[so - 1];
      lop_phu ||= Object.assign(document.createElement('canvas'), { width: rong, height: cao });
      veDoan(lop_phu.getContext('2d'), d, tl);
      veDoan(ctx, truoc, thoi_gian - truoc.bd);
      ctx.globalAlpha = tl / chuyen;
      ctx.drawImage(lop_phu, 0, 0);
      ctx.globalAlpha = 1;
    } else {
      veDoan(ctx, d, tl);
    }
    thanh.firstChild.style.width = `${(100 * thoi_gian) / TONG}%`;
  };

  // Tiếng của các đoạn nằm trong khoảng thời gian (tu, den].
  const phat = (tu, den) => {
    if (!actx) return;
    for (const d of cac_doan) {
      if (d.bd > tu && d.bd <= den) nhac?.to(d.nhac ?? 1);
      for (const [s, ten] of d.tieng || []) if (d.bd + s > tu && d.bd + s <= den) phatTieng(actx, tong, ten);
    }
  };

  const vong = (bay_gio) => {
    if (!dang_chay) return;
    const truoc = t;
    // Máy chậm thì bỏ bớt khung hình chứ phim vẫn chạy đúng giờ, khớp với nhạc; máy khựng lâu thì chỉ nhảy tối đa nửa giây.
    t = Math.min(TONG, t + Math.min(0.5, Math.max(0, bay_gio - moc) / 1000));
    moc = bay_gio;
    if (ke && !dang_ghi) {
      const d = cac_doan[soDoan(truoc)];
      const het_doan = d.bd + d.dai - 0.02;
      if (!d.tu_qua && truoc < het_doan && t >= het_doan) {
        t = het_doan;
        giu();
        return;
      }
    }
    phat(truoc, t);
    veLuc(t);
    if (t >= TONG) {
      dung();
      da_het = true;
      cho_het?.();
      if (!dang_ghi) khi_het?.();
      if (tu_dong && !da_thoat) setTimeout(thoat, 250);
      return;
    }
    raf = requestAnimationFrame(vong);
  };

  function chay() {
    if (t >= TONG) t = 0;
    dang_chay = true;
    dang_giu = false;
    moc = performance.now();
    actx?.resume();
    if (t === 0) {
      nhac?.batDau();
      phat(-1, 0);
    }
    raf = requestAnimationFrame(vong);
    capNhatNut();
  }
  function dung() {
    dang_chay = false;
    cancelAnimationFrame(raf);
    if (t >= TONG) nhac?.dung(); // tiếng vỗ tay cuối phim còn kêu nốt
    else actx?.suspend();
    capNhatNut();
  }
  // Em kể: khung hình đứng lại, nhạc vẫn chạy nhỏ, chờ em kể xong rồi chạm.
  function giu() {
    dang_chay = false;
    dang_giu = true;
    cancelAnimationFrame(raf);
    veLuc(t);
    capNhatNut();
  }
  function tiep() {
    if (!dang_giu) return;
    t = Math.min(TONG, t + 0.03);
    chay();
  }
  function xemLai() {
    dung();
    nhac?.dung();
    t = 0;
    chay();
  }
  async function thoat() {
    if (da_thoat) return;
    da_thoat = true;
    dang_chay = false;
    cancelAnimationFrame(raf);
    nhac?.dung();
    ro.disconnect();
    document.removeEventListener('visibilitychange', khiAn);
    lp.dong();
    cho_het?.(); // đang ghi phim: dừng ghi
    khi_thoat?.(da_het);
    if (da_het) await new Promise((ok) => { setTimeout(ok, 1600); }); // để tiếng cuối phim tắt tự nhiên
    await actx?.close();
  }
  // App bị ẩn (em chuyển sang app khác, tắt màn hình) thì phim dừng, quay lại em bấm Phát.
  const khiAn = () => { if (document.visibilityState !== 'visible' && dang_chay && !dang_ghi) dung(); };
  document.addEventListener('visibilitychange', khiAn);

  const chayDung = () => { if (dang_ghi) return; if (dang_giu) tiep(); else if (dang_chay) dung(); else chay(); };
  const nut_chay = nut('Dừng', { bieu_tuong: 'player_pause', kieu: 'chinh', lop: ke ? 'nut-to' : '', on: chayDung });
  const nut_lai = tu_dong ? null : nut('Xem từ đầu', { bieu_tuong: 'repeat', kieu: 'phu', on: xemLai });
  const nut_tieng = nut('Tắt tiếng', {
    bieu_tuong: 'volume', kieu: 'phu',
    on: () => {
      tat_tieng = !tat_tieng;
      loa?.gain.setTargetAtTime(tat_tieng ? 0 : 1, actx.currentTime, 0.04);
      capNhatNut();
    },
  });
  const nut_thoat = nut('Thoát', { bieu_tuong: 'x', kieu: 'phu', on: () => thoat() });
  const kieu_ghi = actx && ten_tep && !ke ? kieuGhiPhim() : null;
  const nut_ghi = kieu_ghi ? nut('Lưu phim về máy', { bieu_tuong: 'download', kieu: 'phu', on: () => ghiPhim() }) : null;
  if (ke) canvas.addEventListener('click', tiep);

  function capNhatNut() {
    const [ic, chu] = dang_giu ? ['chevron_right', 'Khung tiếp']
      : dang_chay ? ['player_pause', 'Dừng'] : ['player_play', t >= TONG ? 'Phát lại' : 'Phát'];
    nut_chay.replaceChildren(...nut(chu, { bieu_tuong: ic }).childNodes);
    nut_chay.classList.toggle('ph-moi-cham', dang_giu);
    nut_tieng.replaceChildren(...nut(tat_tieng ? 'Bật tiếng' : 'Tắt tiếng', { bieu_tuong: tat_tieng ? 'volume_off' : 'volume' }).childNodes);
    [nut_chay, nut_lai, nut_thoat, nut_ghi, ...nut_them].forEach((b) => { if (b) b.disabled = dang_ghi; });
    if (!dang_ghi) thong_tin.textContent = dang_giu ? dich('Em kể khung này đi. Kể xong thì chạm vào tranh.') : '';
  }

  // Ghi phim: chạy lại từ đầu, ghi hình trên canvas cùng nhạc và tiếng, xong thì mở hộp lưu.
  async function ghiPhim() {
    const noi_ghi = actx.createMediaStreamDestination();
    da_nang.connect(noi_ghi);
    const luong = canvas.captureStream(30);
    noi_ghi.stream.getAudioTracks().forEach((tr) => luong.addTrack(tr));
    const manh = [];
    let mr;
    try {
      // 2,5 Mbit/s: phim nửa phút khoảng 10 MB, đủ nét mà lưu nhanh
      mr = new MediaRecorder(luong, { mimeType: kieu_ghi, videoBitsPerSecond: 2500000 });
    } catch {
      da_nang.disconnect(noi_ghi);
      luong.getTracks().forEach((tr) => tr.stop());
      thongBao('Máy này chưa ghi được phim.');
      return;
    }
    mr.ondataavailable = (e) => { if (e.data.size) manh.push(e.data); };
    const da_dung = new Promise((ok) => { mr.onstop = ok; });
    dang_ghi = true;
    thong_tin.textContent = dich('Đang ghi phim, em chờ một chút nhé…');
    const het = new Promise((ok) => { cho_het = ok; });
    mr.start(500);
    xemLai();
    await het;
    cho_het = null;
    if (!da_thoat) await new Promise((ok) => { setTimeout(ok, 700); }); // giữ nốt tiếng cuối phim
    mr.stop();
    await da_dung;
    try {
      da_nang.disconnect(noi_ghi);
    } catch {
      // âm thanh đã đóng khi thoát
    }
    luong.getTracks().forEach((tr) => tr.stop());
    dang_ghi = false;
    if (da_thoat) return; // em thoát (hoặc rời màn) giữa lúc ghi: bỏ phim dở
    thong_tin.textContent = '';
    capNhatNut();
    const loai = kieu_ghi.split(';')[0];
    const duoi = loai.includes('mp4') ? 'mp4' : 'webm';
    const tep = new File([new Blob(manh, { type: loai })], `${ten_tep}.${duoi}`, { type: loai });
    hopLuuTep({ tieu_de: tieu_de_tep, tep, xem_truoc: 'phim' });
    const dong = khi_ghi?.(tep);
    if (dong) [...document.querySelectorAll('.hop-xac-nhan .hop-nut')].pop()?.before(dong);
  }

  // Canvas luôn giữ đúng tỉ lệ, vừa khít phần màn hình còn lại.
  const doCo = () => {
    const r = man.getBoundingClientRect();
    const cs = getComputedStyle(man);
    const con_rong = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const con_cao = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const w = Math.max(120, Math.min(con_rong, (con_cao * rong) / cao));
    canvas.style.width = `${Math.floor(w)}px`;
    canvas.style.height = `${Math.floor((w * cao) / rong)}px`;
  };
  const ro = new ResizeObserver(doCo);

  lp.el.append(man, thanh, thong_tin, h('div', { class: 'ph-nut' }, nut_chay, nut_lai, nut_tieng, nut_ghi, nut_them, nut_thoat));
  doCo();
  ro.observe(man);
  capNhatNut();
  ctx.fillStyle = '#0B1D30';
  ctx.fillRect(0, 0, rong, cao);
  Promise.all([napPhong(), nap]).catch((e) => console.warn('Rạp chưa nạp đủ hình', e)).then(() => {
    if (da_thoat) return; // em đã thoát trước khi phim nạp xong
    veLuc(0);
    chay();
  });
  nut_chay.focus({ preventScroll: true });
  return { thoat, chayDung, dangGhi: () => dang_ghi };
}
