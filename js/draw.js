// Bảng vẽ dùng chung: Pointer Events, 8 màu (hoặc bảng màu riêng của từng buổi), 3 cỡ nét, tẩy, hoàn tác, xoá hết.
// Nét lưu theo toạ độ 0..1 nên đổi cỡ màn hình (xoay máy) vẽ lại vẫn đúng chỗ; tranh xuất ra PNG 1600 x 1200.
import { h, nut, moLopPhu, xacNhan } from './ui.js';
import { dich } from './dich.js';

const MAU = [
  ['#102A43', 'Xanh than'], ['#E5383B', 'Đỏ'], ['#FF7A21', 'Cam'], ['#FFC23D', 'Vàng'],
  ['#38B000', 'Xanh lá'], ['#3A86FF', 'Xanh dương'], ['#EF476F', 'Hồng'], ['#8D5A3B', 'Nâu'],
];
const CO_NET = [['Nét nhỏ', 0.006], ['Nét vừa', 0.014], ['Nét to', 0.03]]; // theo bề ngang tranh
const HE_SO_TAY = 2.2; // tẩy to hơn bút
const XUAT_W = 1600;
const XUAT_H = 1200;
const GIU_TOI_DA = 120; // quá số nét này thì gộp bớt nét cũ vào nền (vẫn còn >= 60 bước hoàn tác)
const GOP_BOT = 60;
const NEN = '#FFFFFF';
const CHO_LUU_MS = 700;

const giua = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

// Vẽ một nét: nội suy bằng đường cong bậc hai qua trung điểm cho nét mượt.
function veNet(ctx, net, W, H) {
  const p = [];
  for (let i = 0; i < net.pts.length; i += 2) p.push([net.pts[i] * W, net.pts[i + 1] * H]);
  const mau = net.tay ? NEN : net.mau;
  const r = (net.w * W) / 2;
  if (p.length === 1) {
    ctx.fillStyle = mau;
    ctx.beginPath();
    ctx.arc(p[0][0], p[0][1], r, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.strokeStyle = mau;
  ctx.lineWidth = r * 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(...p[0]);
  ctx.lineTo(...giua(p[0], p[1]));
  for (let i = 1; i < p.length - 1; i++) ctx.quadraticCurveTo(...p[i], ...giua(p[i], p[i + 1]));
  ctx.lineTo(...p[p.length - 1]);
  ctx.stroke();
}

// Vẽ lại cả tranh: nền (nếu chưa bị xoá hết) rồi các nét sau lần "xoá hết" cuối cùng.
function veTatCa(ctx, W, H, nen, cac_net) {
  let tu = 0;
  let con_nen = true;
  cac_net.forEach((n, i) => {
    if (n.xoa) {
      tu = i + 1;
      con_nen = false;
    }
  });
  ctx.fillStyle = NEN;
  ctx.fillRect(0, 0, W, H);
  if (con_nen && nen) ctx.drawImage(nen, 0, 0, W, H);
  for (let i = tu; i < cac_net.length; i++) veNet(ctx, cac_net[i], W, H);
}

async function giaiMa(blob) {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Mở bảng vẽ. anh_cu: Blob tranh đang có (vẽ tiếp lên đó). khi_luu(blob): lưu tranh. bang_mau: [[mã màu, tên]], màu đầu là màu chọn sẵn.
// Trả về Promise, xong khi em bấm "Xong".
export async function moBangVe({ tieu_de, anh_cu, khi_luu, bang_mau = MAU }) {
  // Nền 1600 x 1200: trắng + tranh cũ (cắt đầy khung 4:3)
  let nen = null;
  if (anh_cu) {
    const img = await giaiMa(anh_cu);
    nen = document.createElement('canvas');
    nen.width = XUAT_W;
    nen.height = XUAT_H;
    const c = nen.getContext('2d');
    c.fillStyle = NEN;
    c.fillRect(0, 0, XUAT_W, XUAT_H);
    const tl = Math.max(XUAT_W / img.naturalWidth, XUAT_H / img.naturalHeight);
    const w = img.naturalWidth * tl;
    const hh = img.naturalHeight * tl;
    c.drawImage(img, (XUAT_W - w) / 2, (XUAT_H - hh) / 2, w, hh);
  }

  let cac_net = [];
  let mau = bang_mau[0][0];
  let co = CO_NET[1][1];
  let tay = false;
  let net_dang_ve = null;
  let con_tro = null;
  let khung = null;
  let thay_doi = false;
  let hen_luu = null;

  let roiMan = null; // gán ở cuối hàm: lưu tranh rồi đóng bảng vẽ
  const lp = moLopPhu('bang-ve', { nhan: `Bảng vẽ: ${tieu_de}`, khi_roi_man: () => roiMan?.() });
  const canvas = h('canvas', { class: 'bv-canvas', 'aria-label': 'Khung vẽ' });
  const ctx = canvas.getContext('2d');
  const vung = h('div', { class: 'bv-giua' }, canvas);
  const trang_thai = h('span', { class: 'bv-trang-thai', 'aria-live': 'polite' });

  // Kích thước thật của canvas = cỡ hiển thị x devicePixelRatio (tối đa 1600 px).
  const doCo = () => {
    const r = vung.getBoundingClientRect();
    const cs = getComputedStyle(vung);
    const rong = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const cao = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const w = Math.max(160, Math.min(rong, (cao * 4) / 3));
    canvas.style.width = `${Math.floor(w)}px`;
    canvas.style.height = `${Math.floor((w * 3) / 4)}px`;
    const tl = window.devicePixelRatio || 1;
    canvas.width = Math.round(Math.min(XUAT_W, w * tl));
    canvas.height = Math.round((canvas.width * 3) / 4);
    veTatCa(ctx, canvas.width, canvas.height, nen, cac_net);
  };
  const ro = new ResizeObserver(doCo);

  const luuMot = async () => {
    if (!thay_doi) return;
    thay_doi = false;
    const ra = document.createElement('canvas');
    ra.width = XUAT_W;
    ra.height = XUAT_H;
    veTatCa(ra.getContext('2d'), XUAT_W, XUAT_H, nen, cac_net);
    const blob = await new Promise((ok) => ra.toBlob(ok, 'image/png'));
    if (!blob || (await khi_luu(blob)) === false) {
      thay_doi = true; // chưa lưu được (máy hết chỗ...): lần lưu sau thử lại
      trang_thai.textContent = dich('Chưa lưu được');
      return;
    }
    // Em vẽ thêm nét trong lúc đang lưu thì nét đó chưa có trong bản vừa lưu: chưa ghi "Đã lưu", đợi lần lưu kế tiếp
    trang_thai.textContent = thay_doi ? '' : dich('Đã lưu');
  };
  // Các lần lưu nối tiếp nhau: bấm Xong đúng lúc đang tự lưu thì chờ lần đó xong rồi mới đóng,
  // nên ảnh nhỏ ngoài màn hình luôn là tranh mới nhất.
  let dang_luu = Promise.resolve();
  const luu = () => {
    clearTimeout(hen_luu);
    hen_luu = null;
    dang_luu = dang_luu.catch(() => {}).then(luuMot);
    return dang_luu;
  };
  const henLuu = () => {
    thay_doi = true;
    trang_thai.textContent = '';
    clearTimeout(hen_luu);
    hen_luu = setTimeout(luu, CHO_LUU_MS);
  };

  // Gộp bớt nét cũ vào nền để vẽ lại không chậm.
  const gopNetCu = () => {
    if (cac_net.length <= GIU_TOI_DA) return;
    const moi = document.createElement('canvas');
    moi.width = XUAT_W;
    moi.height = XUAT_H;
    veTatCa(moi.getContext('2d'), XUAT_W, XUAT_H, nen, cac_net.slice(0, GOP_BOT));
    nen = moi;
    cac_net = cac_net.slice(GOP_BOT);
  };

  const diem = (e) => [
    Math.min(1, Math.max(0, (e.clientX - khung.left) / khung.width)),
    Math.min(1, Math.max(0, (e.clientY - khung.top) / khung.height)),
  ];

  // Vẽ dần đoạn mới nhất của nét đang vẽ (cùng cách nội suy với veNet).
  const veDoan = () => {
    const n = net_dang_ve;
    const k = n.pts.length / 2;
    const W = canvas.width;
    const H = canvas.height;
    const P = (i) => [n.pts[i * 2] * W, n.pts[i * 2 + 1] * H];
    ctx.strokeStyle = n.tay ? NEN : n.mau;
    ctx.lineWidth = n.w * W;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (k === 2) {
      ctx.moveTo(...P(0));
      ctx.lineTo(...giua(P(0), P(1)));
    } else {
      ctx.moveTo(...giua(P(k - 3), P(k - 2)));
      ctx.quadraticCurveTo(...P(k - 2), ...giua(P(k - 2), P(k - 1)));
    }
    ctx.stroke();
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (con_tro !== null || e.button > 0) return;
    e.preventDefault();
    con_tro = e.pointerId;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // một số trình duyệt không cho giữ con trỏ: vẫn vẽ được khi ngón tay còn trong khung
    }
    khung = canvas.getBoundingClientRect();
    net_dang_ve = { mau, w: tay ? co * HE_SO_TAY : co, tay, pts: diem(e) };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== con_tro || !net_dang_ve) return;
    const ds = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of ds.length ? ds : [e]) {
      const [x, y] = diem(ev);
      const n = net_dang_ve.pts;
      if (Math.abs(x - n[n.length - 2]) + Math.abs(y - n[n.length - 1]) < 0.0015) continue;
      n.push(x, y);
      veDoan();
    }
  });
  const ketThuc = (e) => {
    if (e.pointerId !== con_tro) return;
    con_tro = null;
    if (!net_dang_ve) return;
    cac_net.push(net_dang_ve);
    net_dang_ve = null;
    gopNetCu();
    veTatCa(ctx, canvas.width, canvas.height, nen, cac_net);
    capNhatNut();
    henLuu();
  };
  canvas.addEventListener('pointerup', ketThuc);
  canvas.addEventListener('pointercancel', ketThuc);

  // Thanh công cụ
  const nut_mau = bang_mau.map(([ma, ten]) => h('button', {
    type: 'button', class: 'bv-mau', style: { '--mau': ma }, 'aria-label': ten, title: ten,
    on: { click: () => { mau = ma; tay = false; capNhatNut(); } },
  }));
  const nut_co = CO_NET.map(([ten, w], i) => h('button', {
    type: 'button', class: 'bv-co', 'aria-label': ten, title: ten,
    on: { click: () => { co = w; capNhatNut(); } },
  }, h('span', { class: 'bv-cham', style: { width: `${8 + i * 9}px`, height: `${8 + i * 9}px` } })));
  const nut_tay = nut('Tẩy', { bieu_tuong: 'eraser', kieu: 'cong-cu', on: () => { tay = !tay; capNhatNut(); } });
  const nut_hoan_tac = nut('Hoàn tác', {
    bieu_tuong: 'undo', kieu: 'cong-cu',
    on: () => {
      cac_net.pop();
      veTatCa(ctx, canvas.width, canvas.height, nen, cac_net);
      capNhatNut();
      henLuu();
    },
  });
  const nut_xoa = nut('Xoá hết', {
    bieu_tuong: 'trash', kieu: 'cong-cu',
    on: async () => {
      const dong_y = await xacNhan({ tieu_de: 'Xoá hết tranh này?', loi: 'Em vẫn bấm Hoàn tác để lấy lại được.', dong_y: 'Xoá hết', thoi: 'Không xoá', nguy_hiem: true });
      if (!dong_y) return;
      cac_net.push({ xoa: true });
      veTatCa(ctx, canvas.width, canvas.height, nen, cac_net);
      capNhatNut();
      henLuu();
    },
  });

  function capNhatNut() {
    nut_mau.forEach((b, i) => b.setAttribute('aria-pressed', String(!tay && bang_mau[i][0] === mau)));
    nut_co.forEach((b, i) => b.setAttribute('aria-pressed', String(CO_NET[i][1] === co)));
    nut_co.forEach((b) => b.style.setProperty('--mau', tay ? '#9AA5B1' : mau));
    nut_tay.setAttribute('aria-pressed', String(tay));
    nut_hoan_tac.disabled = cac_net.length === 0;
  }

  return new Promise((xong) => {
    const nut_xong = nut('Xong', {
      bieu_tuong: 'check', kieu: 'chinh',
      on: async () => {
        nut_xong.disabled = true;
        await luu().catch((e) => console.warn('Không lưu được tranh', e)); // lưu lỗi: bảng vẽ vẫn đóng
        ro.disconnect();
        lp.dong();
        xong();
      },
    });
    // Em rời màn khi đang vẽ: đóng bảng vẽ ngay, nét đã vẽ vẫn được lưu.
    roiMan = () => {
      ro.disconnect();
      lp.dong();
      luu().catch((e) => console.warn('Không lưu được tranh', e)).then(xong);
    };
    lp.el.append(
      h('div', { class: 'bv-dau' }, h('h2', { class: 'bv-tieu-de', text: tieu_de }), trang_thai, nut_xong),
      vung,
      h('div', { class: 'bv-cong-cu' },
        h('div', { class: 'bv-nhom', role: 'group', 'aria-label': 'Màu bút' }, nut_mau),
        h('div', { class: 'bv-nhom', role: 'group', 'aria-label': 'Cỡ nét' }, nut_co),
        h('div', { class: 'bv-nhom' }, nut_tay, nut_hoan_tac, nut_xoa)),
    );
    capNhatNut();
    doCo(); // đặt cỡ ngay, không chờ lần báo đầu của ResizeObserver
    ro.observe(vung);
    nut_xong.focus({ preventScroll: true });
  });
}
