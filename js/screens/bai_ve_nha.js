// Các khối riêng của Bài về nhà:
//   anh_giay  ảnh tờ giấy em đã viết sẵn, thay cho gõ lại từng câu
//   nv_moi    tên và ảnh tranh của nhân vật mới
//   nop_bai   nút Nộp bài cho thầy và trạng thái: đang gửi, thầy đã nhận lúc mấy giờ, chưa gửi được
// Nút nộp bài dùng mã lớp có sẵn trong link thầy gửi bố mẹ (app.js, nop_ket_qua.js maLopLink). Link không có mã thì hiện
// ô gõ mã lớp. Máy nộp được một lần thì các lần sau không cần mã nữa.
import { lay, dat, coAnh, ghiHet } from '../db.js';
import { h, icon, nut, xacNhan, thongBao, gioPhut, ngayThang } from '../ui.js';
import { khoaKhoi, khoiXong } from '../tien_do.js';
import { nvCoTen } from '../buoi3.js';
import { caiDatNop, trangThaiNop, suKienNop, nopBai, trangThaiBai, maLopLink, CHU_CAC_THU } from '../nop_ket_qua.js';
import { oAnh } from './o_anh.js';

const NHAN_CHON = 'Chọn ảnh có sẵn';

// Trình duyệt nằm trong Zalo, Facebook: có máy không mở được máy ảnh, hoặc tải lại trang lúc chụp xong.
const TRONG_ZALO = /zalo/i.test(navigator.userAgent);
const TRONG_FACEBOOK = /FBAN|FBAV|FB_IAB/.test(navigator.userAgent);

// ctx: { buoi, hd, doi, napAnhNho, ve, nghe, don } của màn hoạt động.
export function khoiBaiVeNha(ctx) {
  const { buoi, hd, nghe, don } = ctx;

  const anhGiayKhoi = (k) => {
    const khoa = khoaKhoi(buoi.so, hd, k);
    const o = oAnh(ctx, {
      khoa, ten: 'ảnh tờ giấy bài 1', cat: false, lop: 'phieu doc', nhan_chup: 'Chụp tờ giấy', nhan_chon: NHAN_CHON, kieu_chup: 'phu', trong: [],
    });
    const hien = () => { o.vung.hidden = !coAnh(khoa); }; // chưa có ảnh thì không để khung trống
    nghe.add(hien);
    hien();
    return h('section', { class: 'the khoi-giay rong' },
      h('p', { class: 'khoi-giay-hoi' }, icon('camera'), h('span', { text: k.hoi })),
      o.vung,
      h('div', { class: 'khoi-duoi' }, o.cac_nut));
  };

  const nvMoiKhoi = (k) => {
    const khoa = khoaKhoi(buoi.so, hd, k);
    const o_ten = h('input', {
      id: 'ten-nhan-vat-moi', class: 'o-nhap', type: 'text', maxlength: '40', value: lay(`${khoa}.ten`, ''),
      placeholder: 'Em viết tên vào đây…', autocomplete: 'off', enterkeyhint: 'done',
    });
    o_ten.addEventListener('input', () => { dat(`${khoa}.ten`, o_ten.value); ctx.doi(); });
    const o = oAnh(ctx, {
      khoa, ten: 'tranh nhân vật mới', cat: false, lop: 'phieu doc', nhan_chup: 'Chụp ảnh tranh', nhan_chon: NHAN_CHON,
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
      if (k.loai === 've_nv') {
        const chua_ve = nvCoTen().filter((nv) => !coAnh(`${khoa}.${nv.id}`)).length;
        if (chua_ve) ra.push(`tranh của ${chua_ve} nhân vật`);
      }
    }
    return ra.length > 1 ? `${ra.slice(0, -1).join(', ')} và ${ra.at(-1)}` : ra.join('');
  };

  const nopBaiKhoi = () => {
    let dang_bam = false; // đang chờ máy chủ trả lời lần bấm nộp
    let loi_bam = ''; // lời báo của lần bấm gần nhất
    let go_ma = false; // phải gõ mã lớp: link không kèm mã, hoặc mã trong link không còn đúng
    let da_ve = '';

    const trang_thai = h('p', { class: 'nop-trang-thai', role: 'status' });
    const o_ma = h('input', {
      id: 'ma-lop-bai', class: 'o-nhap bm-o-ma', type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: '9',
      spellcheck: 'false', enterkeyhint: 'done', placeholder: '6 số',
    });
    const vung_ma = h('div', { hidden: true }, h('label', { class: 'bm-nhan', for: 'ma-lop-bai', text: 'Mã lớp (6 số, thầy gửi bố mẹ)' }), o_ma);
    const nut_nop = nut('Nộp bài cho thầy', { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: () => nop() });
    const dong_y = h('div', { class: 'nop-dong-y' },
      h('p', { text: 'Bố mẹ bấm nộp là đồng ý gửi bài làm trong sổ của em cho thầy xem. Em dùng biệt danh, không ghi tên thật; ảnh chỉ chụp bài làm, không chụp mặt em.' }),
      h('details', {}, h('summary', { text: 'Máy gửi những gì?' }), h('p', { text: `Máy gửi lên máy chủ của lớp: ${CHU_CAC_THU}. Thầy xoá dữ liệu này khi khoá học kết thúc.` })));
    const cho_lop = h('p', { class: 'nop-lop' });

    // Máy cần mã lớp để nộp: chưa bật nộp lần nào, thầy đã xoá máy này, hoặc mã lớp đã đổi.
    const canMa = () => !caiDatNop() || trangThaiNop().ma_loi === 'the_sai';

    const xemTrangThai = () => {
      const bai = trangThaiBai(buoi.so, hd.id);
      const tt = trangThaiNop();
      const dang_gui = { kieu: 'gui', hinh: 'repeat', chu: 'Đang gửi bài… Em chờ một chút, đừng đóng trang nhé.' };
      if (dang_bam) return dang_gui;
      if (loi_bam) return { kieu: 'loi', hinh: 'alert_triangle', chu: loi_bam };
      if (!bai.bam) return null;
      if (bai.da_nhan && bai.khop) {
        return { kieu: 'xong', hinh: 'check',
          chu: `Thầy đã nhận bài của ${lay('ho_so')?.biet_danh || 'em'} lúc ${gioPhut(bai.nhan)} ngày ${ngayThang(bai.nhan)}. Em sửa bài thì bấm Nộp bài cho thầy lần nữa nhé.` };
      }
      if (bai.anh_loi) return { kieu: 'loi', hinh: 'alert_triangle', chu: 'Có ảnh chưa gửi được. Em chụp lại ảnh đó rồi bấm Nộp bài cho thầy nhé.' };
      if (bai.da_nhan) return { kieu: 'sua', hinh: 'pencil', chu: 'Em vừa sửa bài. Em bấm Nộp bài cho thầy để gửi bản mới nhé.' };
      if (!canMa() && !tt.loi && !tt.loi_anh && navigator.onLine !== false) return dang_gui;
      return { kieu: 'loi', hinh: 'alert_triangle', gui_lai: true, chu: 'Bài đã lưu trên máy, chưa gửi được cho thầy. Có mạng, em mở lại trang này rồi bấm Gửi lại nhé.' };
    };

    const ve = () => {
      const t = xemTrangThai();
      const c = caiDatNop();
      const can_ma = canMa();
      const chu_ky = JSON.stringify([t, c?.ten_lop, can_ma, go_ma]);
      if (chu_ky === da_ve) return;
      da_ve = chu_ky;
      trang_thai.className = `nop-trang-thai ${t?.kieu || ''}`.trim();
      trang_thai.hidden = !t;
      trang_thai.replaceChildren(...(t ? [icon(t.hinh, { co: 28 }), h('span', { text: t.chu })] : []));
      vung_ma.hidden = !(can_ma && (go_ma || !maLopLink()));
      dong_y.hidden = !!c;
      cho_lop.hidden = !c;
      cho_lop.textContent = c ? `Máy này nộp bài cho lớp ${c.ten_lop || c.ma}.` : '';
      nut_nop.disabled = t?.kieu === 'gui';
      nut_nop.querySelector('span').textContent = t?.gui_lai ? 'Gửi lại' : 'Nộp bài cho thầy';
      if (t?.kieu === 'xong') boMaKhoiDiaChi();
    };

    async function nop() {
      if (dang_bam) return;
      loi_bam = '';
      if (!trangThaiBai(buoi.so, hd.id).co_bai) {
        loi_bam = 'Em làm bài trước rồi bấm nộp nhé.';
        ve();
        return;
      }
      let ma = '';
      if (canMa()) {
        ma = vung_ma.hidden ? maLopLink() : o_ma.value.replace(/[^0-9]/g, '');
        if (ma.length !== 6) {
          loi_bam = 'Bố mẹ gõ mã lớp gồm 6 chữ số rồi bấm nộp nhé.';
          ve();
          o_ma.focus();
          return;
        }
      }
      const thieu = phanThieu();
      if (thieu && !await xacNhan({
        tieu_de: 'Nộp phần đã có?', loi: `Em còn thiếu ${thieu}. Em làm thêm hay nộp trước phần đã có?`, dong_y: 'Nộp trước', thoi: 'Làm thêm',
      })) return;
      dang_bam = true;
      ve();
      try {
        await ghiHet();
        await nopBai(buoi.so, hd.id, ma);
        go_ma = trangThaiNop().ma_loi === 'da_xoa';
        if (go_ma) loi_bam = 'Thầy đã xoá bài cũ của máy này. Bố mẹ mở lại link thầy gửi hoặc gõ mã lớp, rồi bấm nộp lại nhé.';
      } catch (e) {
        if (e.ma !== 'mang') { // mất mạng thì bài đã ghi là chờ gửi, xemTrangThai tự báo
          loi_bam = e.message;
          go_ma = true;
        }
      } finally {
        dang_bam = false;
        ve();
      }
    }
    o_ma.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      nop();
    });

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
      if (loi_bam && !go_ma) loi_bam = ''; // em làm thêm bài: bỏ lời nhắc cũ
      ve();
    });
    ve();
    return h('section', { class: 'the khoi-nop rong', 'aria-labelledby': 'tieu-de-nop-bai' },
      h('h2', { id: 'tieu-de-nop-bai', text: 'Nộp bài' }),
      nhacTrinhDuyet(buoi.so), vung_ma, trang_thai, h('div', { class: 'hang-nut' }, nut_nop), cho_lop, dong_y);
  };

  return { anh_giay: anhGiayKhoi, nv_moi: nvMoiKhoi, nop_bai: nopBaiKhoi };
}

// Trang mở trong Zalo, Facebook: nhắc bố mẹ mở bằng trình duyệt của máy nếu không lấy được ảnh. Link chép ra là link thầy
// gửi (trang /nop-bai của máy chủ), để sang trình duyệt khác vẫn còn mã lớp và luôn là bản app mới.
function nhacTrinhDuyet(so) {
  if (!TRONG_ZALO && !TRONG_FACEBOOK) return null;
  const chep = async () => {
    try {
      await navigator.clipboard.writeText(maLopLink() ? `${location.origin}/nop-bai#${so}/${maLopLink()}` : location.href);
      thongBao('Đã chép link. Bố mẹ dán vào Safari hoặc Chrome nhé.', { ms: 4000 });
    } catch {
      thongBao('Chưa chép được. Bố mẹ giữ vào link thầy gửi để chép nhé.', { ms: 5000 });
    }
  };
  return h('div', { class: 'nop-trinh-duyet' },
    h('p', { text: `Trang đang mở trong ${TRONG_ZALO ? 'Zalo' : 'Facebook'}. Nếu không chụp hoặc chọn được ảnh, bố mẹ mở link này bằng Safari hoặc Chrome.` }),
    nut('Chép link', { bieu_tuong: 'copy', kieu: 'phu', on: chep }));
}

// Thầy đã nhận bài thì bỏ mã lớp khỏi địa chỉ trang (#/b/1/ve_nha/<mã>). Trước đó giữ nguyên, để bố mẹ chuyển trang từ
// Zalo sang trình duyệt khác vẫn còn mã.
function boMaKhoiDiaChi() {
  const moi = location.hash.replace(/\/\d{6}$/, '');
  if (moi !== location.hash) history.replaceState(null, '', moi);
}
