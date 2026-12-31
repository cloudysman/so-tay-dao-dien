// Chi tiết bài làm gửi cho thầy khi người lớn bật Nộp kết quả cho thầy (xem nop_ket_qua.js). Mỗi buổi một gói tự mô tả,
// để Sổ lớp của thầy hiện được mà không cần biết nội dung app:
//   { v: 1, so, hd: [{ id, ten, nop?, muc: [{ nhan, chu?, kq?, them?, anh?, tieu_de? }] }] }
// nop: lúc bố mẹ bấm Nộp bài cho thầy ở bài về nhà (chưa bấm thì không có);
// nhan: câu hỏi hoặc chữ trên thẻ; chu: em trả lời (chữ em viết, đáp án em chọn); kq: 'dung' (đúng ngay lần thử đầu)
// hoặc 'thu' (cần thử thêm); them: ghi chú (đáp án, chỗ em đặt thử); anh: các tranh, ảnh của mục [{ khoa, luc }]
// (luc: lúc ảnh thu nhỏ đã gửi lên, 0 nếu chưa gửi); tieu_de: dòng tiêu đề nhỏ.
// Chỉ có hoạt động em đã làm. Chữ dài quá TOI_DA_CHU ký tự thì cắt. Không có biệt danh hay mã máy (gửi riêng).
import { BUOI, TANG } from './content.js';
import { DO_VUI, TANG_NAO, AI_LAM } from './noi_dung_b1.js';
import { lay, coAnh } from './db.js';
import { khoaKhoi, khoaXong } from './tien_do.js';
import { docDapAn, demDung, docTuiMu } from './ket_qua.js';
import { mucB2, mucPhimNha } from './chi_tiet_b2.js';
import { chuChoSua } from './buoi2.js';
import { mucB3 } from './chi_tiet_b3.js';

export const TOI_DA_CHU = 500;

function catChu(v) {
  if (typeof v !== 'string') return '';
  const ky_tu = [...v.trim()];
  return ky_tu.length > TOI_DA_CHU ? `${ky_tu.slice(0, TOI_DA_CHU - 1).join('')}…` : ky_tu.join('');
}

// Một mục; bỏ trường rỗng. anh: các khoá ảnh, chỉ giữ ảnh có trên máy.
function mot(nhan, { chu = '', kq = null, them = '', anh = [] } = {}, lucAnh = () => 0) {
  const m = { nhan };
  const c = catChu(chu);
  if (c) m.chu = c;
  if (kq) m.kq = kq;
  if (them) m.them = catChu(them);
  const a = anh.filter((k) => coAnh(k)).map((khoa) => ({ khoa, luc: lucAnh(khoa) || 0 }));
  if (a.length) m.anh = a;
  return m;
}

const coNoiDung = (m) => !m.tieu_de && (m.chu || m.anh);
const CHU_CLIP = { co: 'Bố mẹ đồng ý gửi clip cho thầy.', khong: 'Bố mẹ giữ clip ở nhà.' };

// ----- Trò chơi buổi 1, hoạt động trên bản đồ của buổi 2, buổi 3 -----

const MUC_BUOI = { 2: (id) => mucB2(id), 3: (id) => mucB3(id) }; // gọi lúc cần: tệp này nằm trong một vòng nạp mã

const TRO = {
  'do-vui': { tong: DO_VUI.cau.length, don_vi: 'câu' },
  'tang-nao': { tong: TANG_NAO.the.length, don_vi: 'thẻ', tenCho: (id) => TANG[id]?.ten || id },
  'ai-lam': { tong: AI_LAM.the.length, don_vi: 'thẻ', tenCho: (id) => AI_LAM.o.find((x) => x.id === id)?.ten || id },
};

function tomLuot(luot, { tong, don_vi }) {
  const da_lam = luot.muc.length;
  return `Đúng ngay lần đầu ${demDung(luot)}/${da_lam} ${don_vi}${da_lam < tong ? ` (đã làm ${da_lam}/${tong} ${don_vi})` : ''}`;
}

function mucTroChoi(so, hd, lucAnh) {
  if (MUC_BUOI[so]) return MUC_BUOI[so](hd.id).map(({ nhan, ...tuy }) => mot(nhan, tuy, lucAnh));
  const xong = lay(khoaXong(so, hd.id)) === true;
  const tro = TRO[hd.id];
  const da = tro ? docDapAn(hd.id, so) : null;
  if (da) {
    const ra = [mot('Lượt chơi đầu', { chu: tomLuot(da.lan_dau, tro) })];
    if (hd.id === 'do-vui') {
      da.lan_dau.muc.forEach((m, i) => {
        const chon = Array.isArray(m.chon) && m.chon.length ? m.chon.join(', ') : 'chưa chọn';
        const dap_an = Array.isArray(m.dap_an) ? m.dap_an.join(', ') : '';
        ra.push(mot(`Câu ${i + 1}. ${m.hoi}`, { chu: `Bé chọn: ${chon}`, kq: m.dung ? 'dung' : 'thu', them: m.dung ? '' : `Đáp án: ${dap_an}` }));
      });
    } else {
      for (const m of da.lan_dau.muc) {
        const sai = Array.isArray(m.sai) ? m.sai : [];
        ra.push(mot(m.chu, { chu: tro.tenCho(m.dung), kq: sai.length ? 'thu' : 'dung', them: sai.length ? `Bé đặt thử: ${sai.map(tro.tenCho).join(', ')}` : '' }));
      }
    }
    if (da.so_luot > 1 && da.gan_nhat && da.gan_nhat.bat_dau !== da.lan_dau.bat_dau) {
      ra.push(mot('Các lượt sau', { chu: `Chơi ${da.so_luot} lượt. Lượt gần nhất: ${tomLuot(da.gan_nhat, tro).toLowerCase()}` }));
    }
    return ra;
  }
  if (hd.id === 'tui-mu') {
    const tm = docTuiMu();
    if (!tm) return [];
    const ten = (v) => v || 'chưa bốc';
    const ra = [mot('Các túi đã bốc', { chu: `Nhân vật: ${ten(tm.mon.nhan_vat)}. Làm gì: ${ten(tm.mon.lam_gi)}. Ở đâu: ${ten(tm.mon.o_dau)}.` })];
    if (tm.cau) ra.push(mot('Câu của lớp', { chu: tm.cau }));
    for (const x of tm.soi) if (x.kq !== null) ra.push(mot(x.hoi, { chu: x.kq ? 'Đúng' : 'Chưa đúng' }));
    return ra;
  }
  if (tro && xong) return [mot('Trò chơi', { chu: 'Đã xong, chưa có chi tiết (bé chơi trước khi app ghi đáp án).' })];
  return xong ? [mot('Trò chơi', { chu: 'Đã chơi xong' })] : [];
}

// ----- Hoạt động có khối (bài về nhà của các buổi, phim em yêu thích) -----

function mucKhoi(so, hd, k, lucAnh) {
  const khoa = khoaKhoi(so, hd, k);
  const m = (nhan, tuy = {}) => mot(nhan, tuy, lucAnh);
  switch (k.loai) {
    case 'muc':
      return [{ nhan: k.ten, tieu_de: true }];
    case 'o': {
      const cho_sua = k.kem === 'cho_sua' && chuChoSua((chu) => chu); // mục mới chỉ thêm khi em có làm: bài đã nộp không bị coi là vừa sửa
      return [cho_sua && m('Chỗ em muốn sửa', { chu: cho_sua }), m(k.tang ? `${TANG[k.tang].ten}. ${k.hoi}` : k.hoi, { chu: lay(khoa), anh: [`${khoa}.ve`] })].filter(Boolean);
    }
    case 'nv_moi': {
      const ten = catChu(lay(`${khoa}.ten`));
      return [m(k.nhan, { chu: ten ? `Tên: ${ten}` : '', anh: [khoa] })];
    }
    case 've':
      return [m(k.nhan, { anh: [khoa] })];
    case 'clip':
    case 'clip_tau':
      return [m('Clip kể chuyện', { chu: lay(khoa) === true ? `Đã quay xong. ${CHU_CLIP[lay(`${khoa}.dong_y`)] || ''}` : '' })];
    case 'thu_thach': // chữ em gõ lúc thẻ này còn là một ô viết, rồi tới phim ở nhà
    {
      const phim = mucPhimNha().map(({ nhan, tieu_de, ...tuy }) => (tieu_de ? { nhan, tieu_de } : m(nhan, tuy)));
      return [...(lay(khoa) || !phim.length ? [m('Thử thách thêm', { chu: lay(khoa) })] : []), ...phim];
    }
    case 'tau': // từng toa một mục: em sửa tàu sau khi nộp thì máy biết bài đã đổi
      return mucB3('doan-tau').map(({ nhan, ...tuy }) => m(nhan, tuy));
    case 've_nv':
      return [m('Bản phác nhân vật chính', { anh: [khoa] })];
    default:
      return [];
  }
}

// Gói chi tiết của một buổi. lucAnh(khoa): lúc ảnh thu nhỏ của khoá đó đã gửi lên (0 nếu chưa); lucNop(so, id): lúc bố
// mẹ bấm nộp bài đó (0 nếu chưa).
export function goiChiTiet(so, { lucAnh = () => 0, lucNop = () => 0 } = {}) {
  const buoi = BUOI.find((b) => b.so === so);
  const hd = [];
  for (const x of buoi?.hoat_dong || []) {
    const muc = x.tro_choi ? mucTroChoi(so, x, lucAnh) : x.khoi.flatMap((k) => mucKhoi(so, x, k, lucAnh));
    const nop = lucNop(so, x.id);
    if (muc.some(coNoiDung)) hd.push({ id: x.id, ten: x.ten, ...(nop ? { nop } : {}), muc });
  }
  return { v: 1, so, hd };
}

// Các buổi có hoạt động trong app, để gửi gói của từng buổi (gửi cả buổi thầy đang khoá).
export const CAC_BUOI_CO_HD = BUOI.filter((b) => b.hoat_dong).map((b) => b.so);
