// Ô ảnh dùng chung: chụp tranh giấy rồi chỉnh khung (hoặc giữ cả tờ phiếu), vẽ ngay, xoá.
import { layAnh, datAnh, xoaAnh, coAnh } from '../db.js';
import { h, nut, thongBao, xacNhan } from '../ui.js';
import { chonAnh, anhTuTep, catAnh, canvasTuBlob, raBlob } from '../photo.js';
import { coWebcam, chupWebcam } from '../chup_webcam.js';

// Lấy ảnh tờ giấy: chụp (chup) hoặc chọn ảnh có sẵn trong máy. webcam: máy tính thì chụp bằng camera của máy tính; ve_ngay: màn đang
// mở có nút Vẽ ngay. Trả về canvas (cạnh dài <= canh px), hoặc null nếu em thôi chụp hay ảnh không mở được (đã báo cho em).
export async function layNguon({ chup, webcam = false, canh, nhan_chup = 'Chụp', ve_ngay = false }) {
  if (chup && webcam && coWebcam()) return chupWebcam({ ve_ngay });
  const tep = await chonAnh({ chup });
  if (!tep) return null;
  try {
    return await anhTuTep(tep, canh);
  } catch {
    // Ảnh có sẵn có khi ở định dạng trình duyệt không mở được (HEIC trên Android); chụp bằng nút của app thì máy trả JPEG.
    thongBao(`Không mở được ảnh này. Em ${chup ? 'chụp lại' : `chọn ảnh khác, hoặc bấm ${nhan_chup}`} nhé.`, { ms: 5000 });
    return null;
  }
}

// ctx: { napAnhNho, ve, doi } của màn hoạt động.
// ten: tên ngắn của tranh, dùng cho nút xoá và hộp hỏi ("tranh khung 2").
// trong: các phần tử hiện khi chưa có ảnh. cat = false: giữ nguyên cả ảnh, không cắt khung.
// nhan_chon: chữ của nút chọn ảnh có sẵn trong máy (để trống thì không có nút này); webcam: xem layNguon.
// Trả về { vung, cac_nut, capNhat } để khối tự xếp chỗ; capNhat: gọi khi ảnh đổi từ chỗ khác.
export function oAnh(ctx, { khoa, ten, trong, ti_le = 4 / 3, cat = true, ve_ngay = false, ten_ve = '', nhan_chup = 'Chụp tranh giấy', nhan_chon = '',
  lop = '', webcam = false }) {
  const anh = h('img', { class: 'khung-anh', alt: ten });
  const veNgay = async () => { await ctx.ve(khoa, ten_ve); capNhat(); };
  // Vẽ được trên máy thì chỗ trống cũng là nút: em nhỏ hay chạm thẳng vào khung.
  const cho_trong = ve_ngay && trong.length ? h('button', { type: 'button', class: 'khung-trong', on: { click: veNgay } }, ...trong) : h('span', { class: 'khung-trong' }, ...trong);
  const nut_chinh = cat ? nut('Chỉnh khung', { bieu_tuong: 'crop', kieu: 'phu' }) : null;
  const nut_xoa = nut('', { bieu_tuong: 'trash', kieu: 'phu', lop: 'nut-tron', nhan: `Xoá ${ten}` });

  const capNhat = async () => {
    const bg = await ctx.napAnhNho(anh, khoa);
    anh.hidden = !bg;
    cho_trong.hidden = !!bg;
    if (nut_chinh) nut_chinh.hidden = !(bg?.loai === 'anh' && bg.goc);
    nut_xoa.hidden = !bg;
    ctx.doi();
  };
  const luu = async (kq) => {
    if (await datAnh(khoa, { blob: kq.blob, loai: 'anh', goc: kq.goc, cat: kq.cat })) capNhat();
  };
  const layTep = async (chup) => {
    const nguon = await layNguon({ chup, webcam, nhan_chup, ve_ngay });
    if (!nguon) return;
    if (!cat) {
      await luu({ blob: await raBlob(nguon) });
      return;
    }
    const kq = await catAnh(nguon, null, { ti_le });
    if (kq) await luu(kq);
  };
  let dang_chinh = false; // chạm đúp Chỉnh khung: chỉ mở một khung cắt
  nut_chinh?.addEventListener('click', async () => {
    if (dang_chinh) return;
    dang_chinh = true;
    try {
      const bg = await layAnh(khoa);
      if (!bg?.goc) return;
      const kq = await catAnh(await canvasTuBlob(bg.goc), bg.cat, { ti_le });
      if (kq) await luu(kq);
    } finally {
      dang_chinh = false;
    }
  });
  nut_xoa.addEventListener('click', async () => {
    if (await xacNhan({ tieu_de: `Xoá ${ten}?`, dong_y: 'Xoá', thoi: 'Không xoá', nguy_hiem: true }) && await xoaAnh(khoa)) {
      capNhat();
    }
  });

  anh.hidden = true;
  if (nut_chinh) nut_chinh.hidden = true;
  nut_xoa.hidden = true;
  if (coAnh(khoa)) capNhat();
  const cac_nut = [
    nut(nhan_chup, { bieu_tuong: 'camera', kieu: 'chinh', on: () => layTep(true) }),
    nhan_chon ? nut(nhan_chon, { bieu_tuong: 'photo', kieu: 'phu', on: () => layTep(false) }) : null,
    ve_ngay ? nut('Vẽ ngay', { bieu_tuong: 'brush', kieu: 'phu', on: veNgay }) : null,
    nut_chinh,
    nut_xoa,
  ];
  return { vung: h('div', { class: `khung-vung ${lop}`.trim() }, anh, cho_trong), cac_nut, capNhat };
}
