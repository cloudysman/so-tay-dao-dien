// Chụp tranh giấy: chọn ảnh từ máy ảnh, xoay đúng chiều theo EXIF, thu nhỏ (cạnh dài <= 1600 px),
// rồi cắt khung (mặc định 4:3; tranh nhân vật 3:4). Kéo ảnh, chụm hai ngón hoặc bấm nút để phóng to, thu nhỏ.
// Tờ giấy gấp làm bốn thì cắt một lần ra 4 khung (chia_4).
import { h, nut, moLopPhu, thongBao } from './ui.js';
import { dich } from './dich.js';

const CANH_TOI_DA = 1600;
const CHO_NEN_MS = 300;
// Ảnh JPEG 2 x 1 px có EXIF Orientation = 6: trình duyệt tự xoay thì ảnh giải mã ra 1 x 2 px.
const ANH_THU = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4QAiRXhpZgAATU0AKgAAAAgAAQESAAMAAAABAAYAAAAAAAD/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAABAAIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDFoooryz7w/9k=';

let tu_xoay = null;
async function trinhDuyetTuXoay() {
  if (tu_xoay === null) {
    try {
      const img = new Image();
      img.src = ANH_THU;
      await img.decode();
      tu_xoay = img.naturalWidth === 1 && img.naturalHeight === 2;
    } catch {
      tu_xoay = true;
    }
  }
  return tu_xoay;
}

// Đọc thẻ Orientation (1..8) trong phần EXIF của tệp JPEG; không có thì trả 1.
async function docHuongExif(tep) {
  const v = new DataView(await tep.slice(0, 256 * 1024).arrayBuffer());
  if (v.byteLength < 4 || v.getUint16(0) !== 0xffd8) return 1;
  let o = 2;
  while (o + 10 <= v.byteLength) {
    const ma = v.getUint16(o);
    if ((ma & 0xff00) !== 0xff00) break;
    const dai = v.getUint16(o + 2);
    if (ma === 0xffe1 && v.getUint32(o + 4) === 0x45786966) {
      const t = o + 10; // đầu khối TIFF
      const le = v.getUint16(t) === 0x4949;
      const ifd = t + v.getUint32(t + 4, le);
      const so_the = v.getUint16(ifd, le);
      for (let i = 0; i < so_the; i++) {
        const e = ifd + 2 + i * 12;
        if (e + 10 > v.byteLength) break;
        if (v.getUint16(e, le) === 0x0112) return v.getUint16(e + 8, le);
      }
      return 1;
    }
    o += 2 + dai;
  }
  return 1;
}

const taoCanvas = (w, h0) => Object.assign(document.createElement('canvas'), { width: w, height: h0 });

function nenNgay(c, kieu, cl) {
  const nhi_phan = atob(c.toDataURL(kieu, cl).split(',')[1]); // máy hết RAM thì chuỗi này rỗng
  return nhi_phan ? new Blob([Uint8Array.from(nhi_phan, (k) => k.charCodeAt(0))], { type: kieu }) : null;
}

// Canvas -> tệp ảnh, hoặc null nếu máy không nén được. Chrome để việc nén của toBlob tới lúc máy rảnh, có lần 1 tới 7 giây sau mới xong; quá CHO_NEN_MS
// thì nén ngay bằng toDataURL.
export const raBlob = (c, kieu = 'image/jpeg', cl = 0.9) => new Promise((ok) => {
  const hen = setTimeout(() => ok(nenNgay(c, kieu, cl)), CHO_NEN_MS);
  c.toBlob((blob) => {
    clearTimeout(hen);
    ok(blob);
  }, kieu, cl);
});

// Hai ô chọn tệp dùng lại nhiều lần: ô chụp mở thẳng máy ảnh (capture), ô kia để chọn ảnh có sẵn trong máy, vì điện thoại
// thấy capture thì chỉ cho chụp mới. Phải gọi chonAnh() ngay trong lúc em bấm nút.
const cac_o_tep = new Map();
export function chonAnh({ chup = true } = {}) {
  if (!cac_o_tep.has(chup)) {
    const o_moi = h('input', { type: 'file', accept: 'image/*', capture: chup ? 'environment' : null, class: 'an', tabindex: '-1', 'aria-hidden': 'true' });
    document.body.append(o_moi);
    cac_o_tep.set(chup, o_moi);
  }
  const o = cac_o_tep.get(chup);
  return new Promise((ok) => {
    o.value = '';
    o.onchange = () => ok(o.files?.[0] || null);
    o.oncancel = () => ok(null);
    o.click();
  });
}

// Tệp ảnh -> canvas đã xoay đúng chiều, cạnh dài <= canh px.
export async function anhTuTep(tep, canh = CANH_TOI_DA) {
  const [huong, tu] = await Promise.all([docHuongExif(tep).catch(() => 1), trinhDuyetTuXoay()]);
  const url = URL.createObjectURL(tep);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const xoay_tay = !tu && huong > 1;
    const tl = Math.min(1, canh / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * tl);
    const hh = Math.round(img.naturalHeight * tl);
    const doi_chieu = xoay_tay && huong >= 5;
    const c = taoCanvas(doi_chieu ? hh : w, doi_chieu ? w : hh);
    const ctx = c.getContext('2d');
    if (xoay_tay) {
      const bien = { 2: [-1, 0, 0, 1, w, 0], 3: [-1, 0, 0, -1, w, hh], 4: [1, 0, 0, -1, 0, hh], 5: [0, 1, 1, 0, 0, 0],
        6: [0, 1, -1, 0, hh, 0], 7: [0, -1, -1, 0, hh, w], 8: [0, -1, 1, 0, 0, w] }[huong];
      if (bien) ctx.transform(...bien);
    }
    ctx.drawImage(img, 0, 0, w, hh);
    return c;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function canvasTuBlob(blob) {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = taoCanvas(img.naturalWidth, img.naturalHeight);
    c.getContext('2d').drawImage(img, 0, 0);
    return c;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function xoay90(nguon) {
  const c = taoCanvas(nguon.height, nguon.width);
  const ctx = c.getContext('2d');
  ctx.transform(0, 1, -1, 0, nguon.height, 0);
  ctx.drawImage(nguon, 0, 0);
  return c;
}

async function catVung(nguon, x, y, w, hh, rong = w) {
  const c = taoCanvas(Math.round(rong), Math.round((rong * hh) / w));
  c.getContext('2d').drawImage(nguon, x, y, w, hh, 0, 0, c.width, c.height);
  const blob = await raBlob(c);
  if (!blob) throw new Error('Không nén được ảnh');
  return blob;
}

// Chia vùng (x, y, w, hh) của ảnh thành 4 khung 4:3 theo thứ tự đọc, bỏ phần nếp gấp ở mép. Mỗi khung giữ thêm ảnh gốc
// rộng hơn một chút (goc) để em còn chỉnh lại từng khung.
function chiaBon(nguon, x, y, w, hh) {
  const [ow, oh] = [w / 2, hh / 2];
  const kh = Math.min(oh * 0.97, (ow * 0.97 * 3) / 4);
  const kw = (kh * 4) / 3;
  return Promise.all([0, 1, 2, 3].map(async (i) => {
    const [ox, oy] = [x + (i % 2) * ow, y + Math.floor(i / 2) * oh];
    const [kx, ky] = [ox + (ow - kw) / 2, oy + (oh - kh) / 2];
    const gx = Math.max(0, ox - ow * 0.08);
    const gy = Math.max(0, oy - oh * 0.08);
    const gw = Math.min(nguon.width, ox + ow * 1.08) - gx;
    const gh = Math.min(nguon.height, oy + oh * 1.08) - gy;
    const [blob, goc] = await Promise.all([catVung(nguon, kx, ky, kw, kh), catVung(nguon, gx, gy, gw, gh)]);
    return { blob, goc, cat: { x: (kx - gx) / gw, y: (ky - gy) / gh, w: kw / gw } };
  }));
}

// Mở khung cắt theo tỉ lệ ti_le (rộng / cao). cat_cu: { x, y, w } (theo tỉ lệ ảnh) để chỉnh lại khung đã cắt.
// Trả về { blob, goc, cat } hoặc null nếu em bấm Huỷ. chia_4: khung là cả tờ giấy gấp làm bốn, trả về mảng 4 khung.
export function catAnh(nguon_vao, cat_cu = null, { ti_le = 4 / 3, chia_4 = false } = {}) {
  let nguon = nguon_vao;
  let huy = null; // gán ở cuối hàm
  const tieu_de = chia_4 ? 'Chỉnh tờ giấy' : 'Chỉnh khung tranh';
  const lp = moLopPhu('cat-anh', { nhan: tieu_de, khi_roi_man: () => huy?.() });
  const canvas = h('canvas', { class: 'ca-canvas', 'aria-label': 'Kéo ảnh để chỉnh khung' });
  const ctx = canvas.getContext('2d');
  const vung = h('div', { class: 'ca-giua' }, canvas);
  let W = 0; let H = 0; let tl_man = 1;
  let khung = { x: 0, y: 0, w: 0, h: 0 };
  let s = 1; let ox = 0; let oy = 0;
  const tro = new Map();
  let truoc = null; // khoảng cách hai ngón lần trước

  const sMin = () => Math.max(khung.w / nguon.width, khung.h / nguon.height);
  const kep = () => {
    s = Math.min(Math.max(s, sMin()), sMin() * 5);
    ox = Math.min(khung.x, Math.max(khung.x + khung.w - nguon.width * s, ox));
    oy = Math.min(khung.y, Math.max(khung.y + khung.h - nguon.height * s, oy));
  };
  const ve = () => {
    ctx.setTransform(tl_man, 0, 0, tl_man, 0, 0);
    ctx.fillStyle = '#102A43';
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(nguon, ox, oy, nguon.width * s, nguon.height * s);
    ctx.fillStyle = 'rgba(16, 42, 67, 0.62)';
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.rect(khung.x, khung.y, khung.w, khung.h);
    ctx.fill('evenodd');
    ctx.strokeStyle = '#FFD166';
    ctx.lineWidth = 4;
    ctx.strokeRect(khung.x, khung.y, khung.w, khung.h);
    if (!chia_4) return;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.moveTo(khung.x + khung.w / 2, khung.y);
    ctx.lineTo(khung.x + khung.w / 2, khung.y + khung.h);
    ctx.moveTo(khung.x, khung.y + khung.h / 2);
    ctx.lineTo(khung.x + khung.w, khung.y + khung.h / 2);
    ctx.stroke();
    ctx.setLineDash([]);
  };
  const datKhoiDau = () => {
    if (cat_cu) {
      s = khung.w / (cat_cu.w * nguon.width);
      ox = khung.x - cat_cu.x * nguon.width * s;
      oy = khung.y - cat_cu.y * nguon.height * s;
    } else {
      s = sMin();
      ox = khung.x + (khung.w - nguon.width * s) / 2;
      oy = khung.y + (khung.h - nguon.height * s) / 2;
    }
    kep();
  };
  const doCo = () => {
    const r = vung.getBoundingClientRect();
    // giữ đúng phần ảnh đang nằm trong khung khi đổi cỡ màn hình
    const cu = khung.w ? { x: (khung.x - ox) / s / nguon.width, y: (khung.y - oy) / s / nguon.height, w: khung.w / s / nguon.width } : cat_cu;
    W = r.width; H = r.height;
    tl_man = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * tl_man);
    canvas.height = Math.round(H * tl_man);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    const kw = Math.max(80, Math.min(W - 32, (H - 32) * ti_le));
    khung = { x: (W - kw) / 2, y: (H - kw / ti_le) / 2, w: kw, h: kw / ti_le };
    cat_cu = cu;
    datKhoiDau();
    ve();
  };
  const ro = new ResizeObserver(doCo);

  const phong = (he_so, cx = khung.x + khung.w / 2, cy = khung.y + khung.h / 2) => {
    const s_moi = Math.min(Math.max(s * he_so, sMin()), sMin() * 5);
    ox = cx - ((cx - ox) * s_moi) / s;
    oy = cy - ((cy - oy) * s_moi) / s;
    s = s_moi;
    kep();
    ve();
  };

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // không giữ được con trỏ thì vẫn kéo được trong khung
    }
    tro.set(e.pointerId, [e.clientX, e.clientY]);
    truoc = null;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!tro.has(e.pointerId)) return;
    const [x0, y0] = tro.get(e.pointerId);
    tro.set(e.pointerId, [e.clientX, e.clientY]);
    if (tro.size === 1) {
      ox += e.clientX - x0;
      oy += e.clientY - y0;
      kep();
      ve();
    } else if (tro.size === 2) {
      const [a, b] = [...tro.values()];
      const kc = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const r = canvas.getBoundingClientRect();
      if (truoc) phong(kc / truoc, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
      truoc = kc;
    }
  });
  const nha = (e) => { tro.delete(e.pointerId); truoc = null; };
  canvas.addEventListener('pointerup', nha);
  canvas.addEventListener('pointercancel', nha);
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    phong(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  return new Promise((xong) => {
    const ket_thuc = (kq) => {
      ro.disconnect();
      lp.dong();
      xong(kq);
    };
    huy = () => ket_thuc(null);
    const cat = async () => {
      const cx = (khung.x - ox) / s;
      const cy = (khung.y - oy) / s;
      const cw = khung.w / s;
      const ch = khung.h / s;
      if (chia_4) return chiaBon(nguon, cx, cy, cw, ch);
      const rw = Math.round(Math.min(CANH_TOI_DA * Math.min(1, ti_le), cw));
      const [blob, goc] = await Promise.all([catVung(nguon, cx, cy, cw, ch, rw), raBlob(nguon)]);
      return { blob, goc, cat: { x: cx / nguon.width, y: cy / nguon.height, w: cw / nguon.width } };
    };
    const nut_xong = nut('Xong', {
      bieu_tuong: 'check', kieu: 'chinh',
      on: async () => {
        const chu = nut_xong.querySelector('span');
        nut_xong.disabled = true;
        chu.textContent = dich('Đang cắt…');
        try {
          ket_thuc(await cat());
        } catch {
          // máy hết RAM giữa chừng: ảnh và khung còn nguyên, em bấm lại được
          nut_xong.disabled = false;
          chu.textContent = dich('Xong');
          thongBao('Chưa cắt được ảnh, bấm Xong lại nhé.', { ms: 4000 });
        }
      },
    });
    lp.el.append(
      h('div', { class: 'bv-dau' },
        h('h2', { class: 'bv-tieu-de', text: tieu_de }),
        nut('Huỷ', { kieu: 'phu', on: () => ket_thuc(null) }),
        nut_xong),
      h('p', { class: 'ca-loi', text: chia_4 ? 'Kéo ảnh cho cả tờ giấy nằm gọn trong khung vàng, nếp gấp trùng hai đường kẻ.' : 'Kéo ảnh cho tranh nằm gọn trong khung vàng.' }),
      vung,
      h('div', { class: 'bv-cong-cu' },
        h('div', { class: 'bv-nhom' },
          nut('Thu nhỏ', { bieu_tuong: 'zoom_out', kieu: 'cong-cu', on: () => phong(1 / 1.2) }),
          nut('Phóng to', { bieu_tuong: 'zoom_in', kieu: 'cong-cu', on: () => phong(1.2) }),
          nut('Xoay', {
            bieu_tuong: 'rotate_clockwise', kieu: 'cong-cu',
            on: () => {
              nguon = xoay90(nguon);
              cat_cu = null;
              khung.w = 0;
              doCo();
            },
          }))),
    );
    doCo();
    ro.observe(vung);
  });
}
