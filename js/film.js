// Chiếu phim nháp: lớp phủ toàn màn hình (không cần Fullscreen API), vẽ phim lên canvas 1280 x 960:
// thẻ mở đầu, 4 khung (zoom và lia nhẹ, chuyển cảnh mờ dần, phụ đề), thẻ kết; nhạc nền Web Audio.
// Trình duyệt nào ghi được canvas kèm tiếng (MediaRecorder) thì có thêm nút "Lưu phim về máy".
import { h, nut, moLopPhu, hopLuuTep, thongBao, veBieuTuong } from './ui.js';
import { taoNhac } from './music.js';

const W = 1280;
const H = 960;
const MO_DAU = 3.2;
const MOI_KHUNG = 4.6;
const KET = 3.4;
const CHUYEN = 0.8;
const KEM = '#FFF7E8';
const THAN = '#102A43';
const CAM = '#FF7A21';
const TIEU_DE = '"Nunito Black", system-ui, sans-serif';
const NUT_CHU = '"Nunito ExtraBold", system-ui, sans-serif';

const it_chuyen_dong = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Kiểu tệp phim ghi được (mp4 trên Safari, webm trên Chrome); null nếu không ghi được.
export function kieuGhiPhim() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream || !AC?.prototype.createMediaStreamDestination) return null;
  const cac_kieu = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  return cac_kieu.find((k) => MediaRecorder.isTypeSupported(k)) || null;
}

async function napAnh(blob) {
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function hopTron(ctx, x, y, w, hh, r) {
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

function veNhanVat(ctx, img, x, y, cao) {
  if (!img) return;
  const r = cao / img.naturalHeight;
  ctx.drawImage(img, x - (img.naturalWidth * r) / 2, y - cao, img.naturalWidth * r, cao);
}

// Dựng phim. khung: [{ ten, nen, nhat, chu, icon, anh: Blob?, cau }]. Gọi ngay trong lúc em bấm nút để tiếng chạy được.
export function moPhim({ biet_danh, khung, khi_xem_het }) {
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
  const nhac = actx ? taoNhac(actx, actx.destination) : null;
  let tat_tieng = false;

  const lp = moLopPhu('phim', { nhan: 'Chiếu phim nháp', khi_roi_man: () => thoat() });
  const canvas = h('canvas', { class: 'ph-canvas', width: W, height: H, 'aria-label': 'Phim nháp' });
  const ctx = canvas.getContext('2d');
  const man = h('div', { class: 'ph-man' }, canvas);
  const thanh = h('div', { class: 'ph-thanh' }, h('div', { class: 'ph-thanh-chay' }));
  const thong_tin = h('p', { class: 'ph-thong-tin', 'aria-live': 'polite' });

  const doan = [{ loai: 'mo', dai: MO_DAU }, ...khung.map((_, i) => ({ loai: 'khung', i, dai: MOI_KHUNG })), { loai: 'ket', dai: KET }];
  let bd = 0;
  doan.forEach((d) => { d.bd = bd; bd += d.dai; });
  const TONG = bd;

  const anh = [];
  const hinh = {};
  let t = 0;
  let dang_chay = false;
  let moc = 0;
  let raf = 0;
  let cho_het = null; // hàm gọi khi phim chạy hết (dùng lúc ghi phim)
  let dang_ghi = false;
  let da_thoat = false;

  const veMoDau = (tl) => {
    ctx.fillStyle = KEM;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = Math.min(1, tl / 0.6);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = THAN;
    ctx.font = `64px ${NUT_CHU}`;
    ctx.fillText('Phim của đạo diễn', W / 2, 300);
    ctx.fillStyle = CAM;
    ctx.font = `128px ${TIEU_DE}`;
    const ten = catDong(ctx, biet_danh, W - 160, 1)[0] || '';
    ctx.fillText(ten, W / 2, 440);
    ctx.globalAlpha = 1;
    veNhanVat(ctx, hinh.pai, 300, H - 30, 400);
    veNhanVat(ctx, hinh.mai, W - 300, H - 30, 360);
  };

  const veKet = (tl) => {
    ctx.fillStyle = KEM;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = Math.min(1, tl / 0.6);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = THAN;
    ctx.font = `180px ${TIEU_DE}`;
    ctx.fillText('Hết', W / 2, 320);
    ctx.fillStyle = CAM;
    ctx.font = `64px ${NUT_CHU}`;
    ctx.fillText('Phim nháp buổi 2', W / 2, 470);
    ctx.globalAlpha = 1;
    veNhanVat(ctx, hinh.pai_ket, 290, H - 30, 380);
    veNhanVat(ctx, hinh.mai_ket, W - 290, H - 30, 360);
  };

  const veKhung = (i, tl) => {
    const k = khung[i];
    const img = anh[i];
    ctx.fillStyle = THAN;
    ctx.fillRect(0, 0, W, H);
    if (img) {
      const p = Math.min(1.2, tl / MOI_KHUNG);
      const dong = it_chuyen_dong() ? 0 : 1;
      const zoom = 1 + dong * 0.12 * (i % 2 === 0 ? p : 1.2 - p);
      const tl_anh = Math.max(W / img.naturalWidth, H / img.naturalHeight) * zoom;
      const w = img.naturalWidth * tl_anh;
      const hh = img.naturalHeight * tl_anh;
      const lia_x = dong * (i % 2 === 0 ? 1 : -1) * 0.025 * W * (p - 0.5);
      const lia_y = dong * -0.02 * H * (p - 0.5);
      ctx.drawImage(img, (W - w) / 2 + lia_x, (H - hh) / 2 + lia_y, w, hh);
    } else {
      ctx.fillStyle = k.nhat || KEM;
      ctx.fillRect(0, 0, W, H);
      ctx.setLineDash([22, 16]);
      ctx.strokeStyle = '#C9B48F';
      ctx.lineWidth = 6;
      hopTron(ctx, 90, 90, W - 180, H - 180, 40);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = THAN;
      ctx.font = `88px ${TIEU_DE}`;
      ctx.fillText(k.ten, W / 2, H / 2 - 50);
      ctx.fillStyle = '#5B6B7C';
      ctx.font = `48px ${NUT_CHU}`;
      ctx.fillText('Khung này chưa có tranh', W / 2, H / 2 + 50);
    }
    // nhãn phần ở góc trên: biểu tượng và tên phần
    ctx.font = `40px ${NUT_CHU}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const co_bt = k.icon ? 44 : 0;
    const rong_nhan = ctx.measureText(k.ten).width + 56 + (co_bt ? co_bt + 10 : 0);
    ctx.fillStyle = k.nen;
    hopTron(ctx, 36, 36, rong_nhan, 72, 36);
    ctx.fill();
    if (co_bt) veBieuTuong(ctx, k.icon, 58, 50, co_bt, k.chu);
    ctx.fillStyle = k.chu;
    ctx.fillText(k.ten, 64 + (co_bt ? co_bt + 10 : 0), 73);
    // phụ đề
    if (k.cau) {
      ctx.font = `46px ${NUT_CHU}`;
      const dong = catDong(ctx, k.cau, W - 200, 2);
      const cao = dong.length * 62 + 40;
      ctx.fillStyle = 'rgba(16, 42, 67, 0.82)';
      hopTron(ctx, 60, H - cao - 40, W - 120, cao, 28);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      dong.forEach((d, j) => ctx.fillText(d, W / 2, H - cao - 40 + 20 + 31 + j * 62));
    }
  };

  const veDoan = (d, tl) => {
    if (d.loai === 'mo') veMoDau(tl);
    else if (d.loai === 'ket') veKet(tl);
    else veKhung(d.i, tl);
  };

  const veLuc = (thoi_gian) => {
    let so = doan.findIndex((d) => thoi_gian < d.bd + d.dai);
    if (so === -1) so = doan.length - 1;
    const d = doan[so];
    const tl = thoi_gian - d.bd;
    if (so > 0 && tl < CHUYEN) {
      const truoc = doan[so - 1];
      veDoan(truoc, thoi_gian - truoc.bd);
      ctx.globalAlpha = tl / CHUYEN;
      veDoan(d, tl);
      ctx.globalAlpha = 1;
    } else {
      veDoan(d, tl);
    }
    thanh.firstChild.style.width = `${(100 * thoi_gian) / TONG}%`;
  };

  const vong = (bay_gio) => {
    if (!dang_chay) return;
    t = Math.min(TONG, t + Math.max(0, bay_gio - moc) / 1000); // khung hình đầu có thể mang mốc sớm hơn moc
    moc = bay_gio;
    veLuc(t);
    if (t >= TONG) {
      dung();
      khi_xem_het?.();
      cho_het?.();
      return;
    }
    raf = requestAnimationFrame(vong);
  };

  function chay() {
    if (t >= TONG) t = 0;
    dang_chay = true;
    moc = performance.now();
    actx?.resume();
    if (t === 0) nhac?.batDau();
    raf = requestAnimationFrame(vong);
    capNhatNut();
  }
  function dung() {
    dang_chay = false;
    cancelAnimationFrame(raf);
    if (t >= TONG) nhac?.dung();
    else actx?.suspend();
    capNhatNut();
  }
  function xemLai() {
    dung();
    nhac?.dung();
    t = 0;
    chay();
  }
  async function thoat() {
    da_thoat = true;
    dang_chay = false;
    cancelAnimationFrame(raf);
    nhac?.dung();
    ro.disconnect();
    lp.dong();
    cho_het?.(); // đang ghi phim: dừng ghi
    await actx?.close();
  }

  const nut_chay = nut('Dừng', { bieu_tuong: 'player_pause', kieu: 'chinh', on: () => (dang_chay ? dung() : chay()) });
  const nut_lai = nut('Xem lại', { bieu_tuong: 'repeat', kieu: 'phu', on: xemLai });
  const nut_tieng = nut('Tắt tiếng', {
    bieu_tuong: 'volume', kieu: 'phu',
    on: () => {
      tat_tieng = !tat_tieng;
      nhac?.tatTieng(tat_tieng);
      capNhatNut();
    },
  });
  const nut_thoat = nut('Thoát', { bieu_tuong: 'x', kieu: 'phu', on: thoat });
  const kieu_ghi = actx ? kieuGhiPhim() : null;
  const nut_ghi = kieu_ghi ? nut('Lưu phim về máy', { bieu_tuong: 'download', kieu: 'phu', on: () => ghiPhim() }) : null;

  function capNhatNut() {
    const [ic, chu] = dang_chay ? ['player_pause', 'Dừng'] : ['player_play', t >= TONG ? 'Phát lại' : 'Phát'];
    nut_chay.replaceChildren(...nut(chu, { bieu_tuong: ic }).childNodes);
    nut_tieng.replaceChildren(...nut(tat_tieng ? 'Bật tiếng' : 'Tắt tiếng', { bieu_tuong: tat_tieng ? 'volume_off' : 'volume' }).childNodes);
    [nut_chay, nut_lai, nut_thoat, nut_ghi].forEach((b) => { if (b) b.disabled = dang_ghi; });
  }

  // Ghi phim: chạy lại từ đầu, ghi hình trên canvas cùng tiếng nhạc, xong thì mở hộp lưu.
  async function ghiPhim() {
    const dich = actx.createMediaStreamDestination();
    nhac.dau_ra.connect(dich);
    const luong = canvas.captureStream(30);
    dich.stream.getAudioTracks().forEach((tr) => luong.addTrack(tr));
    const manh = [];
    let mr;
    try {
      // 2,5 Mbit/s: phim nửa phút khoảng 10 MB, đủ nét mà lưu nhanh
      mr = new MediaRecorder(luong, { mimeType: kieu_ghi, videoBitsPerSecond: 2500000 });
    } catch {
      nhac.dau_ra.disconnect(dich);
      luong.getTracks().forEach((tr) => tr.stop());
      thongBao('Máy này chưa ghi được phim.');
      return;
    }
    mr.ondataavailable = (e) => { if (e.data.size) manh.push(e.data); };
    const da_dung = new Promise((ok) => { mr.onstop = ok; });
    dang_ghi = true;
    thong_tin.textContent = 'Đang ghi phim, em chờ một chút nhé…';
    const het = new Promise((ok) => { cho_het = ok; });
    mr.start(500);
    xemLai();
    await het;
    cho_het = null;
    mr.stop();
    await da_dung;
    try {
      nhac.dau_ra.disconnect(dich);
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
    const tep = new File([new Blob(manh, { type: loai })], `phim-nhap-buoi-2.${duoi}`, { type: loai });
    hopLuuTep({ tieu_de: 'Phim nháp của em', tep, xem_truoc: 'phim' });
  }

  // Canvas luôn giữ tỉ lệ 4:3, vừa khít phần màn hình còn lại.
  const doCo = () => {
    const r = man.getBoundingClientRect();
    const cs = getComputedStyle(man);
    const rong = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const cao = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const w = Math.max(120, Math.min(rong, (cao * 4) / 3));
    canvas.style.width = `${Math.floor(w)}px`;
    canvas.style.height = `${Math.floor((w * 3) / 4)}px`;
  };
  const ro = new ResizeObserver(doCo);

  lp.el.append(man, thanh, thong_tin, h('div', { class: 'ph-nut' }, nut_chay, nut_lai, nut_tieng, nut_ghi, nut_thoat));
  doCo();
  ro.observe(man);
  capNhatNut();

  // Nạp phông, hình rồi mới chạy
  const nap = Promise.all([
    document.fonts?.load(`64px ${TIEU_DE}`),
    document.fonts?.load(`64px ${NUT_CHU}`),
    ...khung.map((k, i) => napAnh(k.anh).then((im) => { anh[i] = im; })),
    ...Object.entries({ pai: 'pai_vui_chao', mai: 'mai_cuoi_tit', pai_ket: 'pai_cuoi_lon', mai_ket: 'mai_mim_cuoi' }).map(([k, ten]) => {
      const im = new Image();
      im.src = `img/${ten}.png`;
      return im.decode().then(() => { hinh[k] = im; }).catch(() => {});
    }),
  ]).catch(() => {});
  veLuc(0);
  nap.then(() => {
    if (da_thoat) return; // em đã thoát trước khi phim nạp xong
    veLuc(0);
    chay();
  });
  nut_chay.focus({ preventScroll: true });
}
