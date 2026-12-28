// Các khối riêng của Bài về nhà:
//   nv_moi   tên và ảnh tranh của nhân vật mới
//   nop_bai  nút Nộp bài cho thầy và trạng thái: đang gửi, thầy đã nhận lúc mấy giờ, chưa gửi được
// Bố mẹ chỉ bấm một nút, không phải gõ gì: máy chưa vào lớp thì vào lớp rồi gửi (nop_ket_qua.js nopBai).
import { lay, dat, coAnh, ghiHet } from '../db.js';
import { h, icon, nut, xacNhan, thongBao, gioPhut, ngayThang } from '../ui.js';
import { dich, ngonNgu } from '../dich.js';
import { khoaKhoi, khoiXong } from '../tien_do.js';
import { nvCoTen } from '../buoi3.js';
import { caiDatNop, trangThaiNop, suKienNop, nopBai, trangThaiBai, lopLink, lucThayXoa, MAY_CHU, CHU_CAC_THU } from '../nop_ket_qua.js';
import { oAnh } from './o_anh.js';

// Trình duyệt nằm trong Zalo, Facebook: có máy không mở được máy ảnh, hoặc tải lại trang lúc chụp xong.
const TRONG_ZALO = /zalo/i.test(navigator.userAgent);
const TRONG_FACEBOOK = /FBAN|FBAV|FB_IAB/.test(navigator.userAgent);

// ctx: { buoi, hd, doi, napAnhNho, ve, nghe, don } của màn hoạt động.
export function khoiBaiVeNha(ctx) {
  const { buoi, hd, nghe, don } = ctx;

  const nvMoiKhoi = (k) => {
    const khoa = khoaKhoi(buoi.so, hd, k);
    const o_ten = h('input', {
      id: 'ten-nhan-vat-moi', class: 'o-nhap', type: 'text', maxlength: '40', value: lay(`${khoa}.ten`, ''),
      placeholder: 'Em viết tên vào đây…', autocomplete: 'off', enterkeyhint: 'done',
    });
    o_ten.addEventListener('input', () => { dat(`${khoa}.ten`, o_ten.value); ctx.doi(); });
    const o = oAnh(ctx, {
      khoa, ten: 'tranh nhân vật mới', cat: false, lop: 'phieu doc', nhan_chup: 'Chụp ảnh tranh', nhan_chon: 'Chọn ảnh có sẵn',
      trong: [icon('camera', { co: 40 }), h('span', { text: 'Chưa có ảnh tranh' })],
    });
    return h('section', { class: 'the khoi-nv-moi rong' },
      h('div', { class: 'nv-moi-ten' }, h('label', { class: 'nhan-o', for: 'ten-nhan-vat-moi', text: 'Tên nhân vật' }), o_ten),
      o.vung,
      h('div', { class: 'nv-moi-nut' },
        h('p', { class: 'nhac' }, h('span', { text: 'Bố mẹ chụp tranh giúp em, hoặc chọn ảnh đã chụp trong máy.' })),
        h('div', { class: 'khoi-duoi' }, o.cac_nut)));
  };

  // Các phần của bài còn thiếu, để hỏi lại trước khi nộp.
  const phanThieu = () => {
    const ra = [];
    const cau = hd.khoi.filter((k) => k.loai === 'o');
    const con = cau.filter((k) => !khoiXong(buoi.so, hd, k)).length;
    if (con) ra.push(con === cau.length ? 'cả bài 1' : `${con} câu của bài 1`);
    for (const k of hd.khoi) {
      const khoa = khoaKhoi(buoi.so, hd, k);
      if (k.loai === 'nv_moi') {
        const co_ten = !!lay(`${khoa}.ten`, '').trim();
        if (!co_ten && !coAnh(khoa)) ra.push('cả bài 2');
        else if (!co_ten) ra.push('tên nhân vật ở bài 2');
        else if (!coAnh(khoa)) ra.push('ảnh tranh ở bài 2');
      }
      if (k.loai === 'clip' && !khoiXong(buoi.so, hd, k)) ra.push('clip ở bài 2');
      if (k.loai === 've_nv') {
        const chua_ve = nvCoTen().filter((nv) => !coAnh(`${khoa}.${nv.id}`)).length;
        if (chua_ve) ra.push(`tranh của ${chua_ve} nhân vật`);
      }
    }
    const ds = ra.map(dich);
    return ds.length > 1 ? `${ds.slice(0, -1).join(', ')} ${dich('và')} ${ds[ds.length - 1]}` : ds.join('');
  };

  const nopBaiKhoi = () => {
    let dang_bam = false; // đang chờ máy chủ trả lời lần bấm nộp
    let loi_bam = ''; // lời báo của lần bấm gần nhất
    let da_ve = '';

    const trang_thai = h('p', { class: 'nop-trang-thai', role: 'status' });
    const nut_nop = nut('Nộp bài cho thầy', { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: () => nop() });
    const dong_y = h('div', { class: 'nop-dong-y' },
      h('p', { text: 'Bố mẹ bấm nộp là đồng ý gửi bài làm trong sổ của em cho thầy xem. Em dùng biệt danh, không ghi tên thật; ảnh chỉ chụp bài làm, không chụp mặt em.' }),
      h('details', {}, h('summary', { text: 'Máy gửi những gì?' }), h('p', { text: `Máy gửi lên máy chủ của lớp: ${CHU_CAC_THU}. Thầy xoá dữ liệu này khi khoá học kết thúc.` })));
    const cho_lop = h('p', { class: 'nop-lop' });

    const xemTrangThai = () => {
      const bai = trangThaiBai(buoi.so, hd.id);
      const tt = trangThaiNop();
      const dang_gui = { kieu: 'gui', hinh: 'repeat', chu: 'Đang gửi bài… Em chờ một chút, đừng đóng trang nhé.' };
      if (dang_bam) return dang_gui;
      if (loi_bam) return { kieu: 'loi', hinh: 'alert_triangle', chu: loi_bam };
      if (!bai.bam) {
        return lucThayXoa() ? { kieu: 'sua', hinh: 'repeat', chu: 'Thầy đã xoá bài cũ của máy này. Bố mẹ bấm Nộp bài cho thầy để gửi lại nhé.' } : null;
      }
      if (bai.da_nhan && bai.khop) {
        return { kieu: 'xong', hinh: 'check',
          chu: `Thầy đã nhận bài của ${lay('ho_so')?.biet_danh || 'em'} lúc ${gioPhut(bai.nhan)} ngày ${ngayThang(bai.nhan)}. Em sửa bài thì bấm Nộp bài cho thầy lần nữa nhé.` };
      }
      if (bai.anh_loi) return { kieu: 'loi', hinh: 'alert_triangle', chu: 'Có ảnh chưa gửi được. Em chụp lại ảnh đó rồi bấm Nộp bài cho thầy nhé.' };
      if (bai.da_nhan) return { kieu: 'sua', hinh: 'pencil', chu: 'Em vừa sửa bài. Em bấm Nộp bài cho thầy để gửi bản mới nhé.' };
      if (caiDatNop() && !tt.loi && !tt.loi_anh && navigator.onLine !== false) return dang_gui;
      return { kieu: 'loi', hinh: 'alert_triangle', gui_lai: true, chu: 'Bài đã lưu trên máy, chưa gửi được cho thầy. Có mạng, em mở lại trang này rồi bấm Gửi lại nhé.' };
    };

    const ve = () => {
      const t = xemTrangThai();
      const c = caiDatNop();
      const chu_ky = JSON.stringify([t, c?.ten_lop]);
      if (chu_ky === da_ve) return;
      da_ve = chu_ky;
      trang_thai.className = `nop-trang-thai ${t?.kieu || ''}`.trim();
      trang_thai.hidden = !t;
      trang_thai.replaceChildren(...(t ? [icon(t.hinh, { co: 28 }), h('span', { text: t.chu })] : []));
      dong_y.hidden = !!c;
      cho_lop.hidden = !c;
      cho_lop.textContent = c ? dich(`Máy này nộp bài cho lớp ${c.ten_lop || c.ma}.`) : '';
      nut_nop.disabled = t?.kieu === 'gui';
      nut_nop.querySelector('span').textContent = dich(t?.gui_lai ? 'Gửi lại' : 'Nộp bài cho thầy');
      if (t?.kieu === 'xong') donDiaChi();
    };

    async function nop() {
      if (dang_bam) return;
      loi_bam = '';
      if (!trangThaiBai(buoi.so, hd.id).co_bai) {
        loi_bam = 'Máy này chưa có bài. Em làm bài trước, hoặc mở máy em đã làm bài để nộp nhé.';
        ve();
        return;
      }
      const thieu = phanThieu();
      if (thieu && !await xacNhan({
        tieu_de: 'Nộp phần đã có?', loi: `Em còn thiếu ${thieu}. Em làm thêm hay nộp trước phần đã có?`, dong_y: 'Nộp trước', thoi: 'Làm thêm',
      })) return;
      dang_bam = true;
      ve();
      try {
        await ghiHet();
        await nopBai(buoi.so, hd.id);
      } catch (e) {
        if (e.ma !== 'mang') loi_bam = e.message; // mất mạng thì bài đã ghi là chờ gửi, xemTrangThai tự báo
      } finally {
        dang_bam = false;
        ve();
      }
    }

    const khiDoi = () => ve();
    suKienNop.addEventListener('doi', khiDoi);
    addEventListener('online', khiDoi);
    addEventListener('offline', khiDoi);
    don.add(() => {
      suKienNop.removeEventListener('doi', khiDoi);
      removeEventListener('online', khiDoi);
      removeEventListener('offline', khiDoi);
    });
    nghe.add(() => {
      loi_bam = ''; // em làm thêm bài: bỏ lời nhắc cũ
      ve();
    });
    ve();
    return h('section', { class: 'the khoi-nop rong', 'aria-labelledby': 'tieu-de-nop-bai' },
      h('h2', { id: 'tieu-de-nop-bai', text: 'Nộp bài' }),
      nhacTrinhDuyet(buoi.so), trang_thai, h('div', { class: 'hang-nut' }, nut_nop), cho_lop, dong_y);
  };

  return { nv_moi: nvMoiKhoi, nop_bai: nopBaiKhoi };
}

// Trang mở trong Zalo, Facebook: nhắc bố mẹ mở bằng trình duyệt của máy nếu không lấy được ảnh. Link chép ra là link thầy
// gửi (trang /nop-bai của máy chủ), để sang trình duyệt khác vẫn đúng bài, đúng lớp và luôn là bản app mới.
function nhacTrinhDuyet(so) {
  if (!TRONG_ZALO && !TRONG_FACEBOOK) return null;
  const chep = async () => {
    try {
      const lop = lopLink() || caiDatNop()?.ma;
      await navigator.clipboard.writeText(`${MAY_CHU || location.origin}/${ngonNgu() === 'en' ? 'homework' : 'nop-bai'}#${so}${lop ? `/${lop}` : ''}`);
      thongBao('Đã chép link. Bố mẹ dán vào Safari hoặc Chrome nhé.', { ms: 4000 });
    } catch {
      thongBao('Chưa chép được. Bố mẹ giữ vào link thầy gửi để chép nhé.', { ms: 5000 });
    }
  };
  return h('div', { class: 'nop-trinh-duyet' },
    h('p', { text: `Trang đang mở trong ${TRONG_ZALO ? 'Zalo' : 'Facebook'}. Nếu không chụp hoặc chọn được ảnh, bố mẹ mở link này bằng Safari hoặc Chrome.` }),
    nut('Chép link', { bieu_tuong: 'copy', kieu: 'phu', on: chep }));
}

// Thầy đã nhận bài thì địa chỉ trang trở về #/b/1/ve_nha. Trước đó giữ nguyên như link thầy gửi, để bố mẹ chuyển trang từ
// Zalo sang trình duyệt khác vẫn vào đúng chỗ nộp bài.
function donDiaChi() {
  const moi = location.hash.replace(/\/(?:nop(?:-[A-Z0-9]{2,12})?|\d{6})$/, '');
  if (moi !== location.hash) history.replaceState(null, '', moi);
}
