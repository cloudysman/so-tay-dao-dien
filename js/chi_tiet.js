// Chi tiết bài làm gửi cho thầy khi người lớn bật Nộp kết quả cho thầy (xem nop_ket_qua.js). Mỗi buổi một gói tự mô tả,
// để Sổ lớp của thầy hiện được mà không cần biết nội dung app:
//   { v: 1, so, hd: [{ id, ten, nop?, muc: [{ nhan, chu?, kq?, them?, anh?, tieu_de? }] }] }
// nop: lúc bố mẹ bấm Nộp bài cho thầy ở bài về nhà (chưa bấm thì không có);
// nhan: câu hỏi hoặc chữ trên thẻ; chu: em trả lời (chữ em viết, đáp án em chọn); kq: 'dung' (đúng ngay lần thử đầu)
// hoặc 'thu' (cần thử thêm); them: ghi chú (đáp án, chỗ em đặt thử); anh: các tranh, ảnh của mục [{ khoa, luc }]
// (luc: lúc ảnh thu nhỏ đã gửi lên, 0 nếu chưa gửi); tieu_de: dòng tiêu đề nhỏ.
// Chỉ có hoạt động em đã làm. Chữ dài quá TOI_DA_CHU ký tự thì cắt. Không có biệt danh hay mã máy (gửi riêng).
import { BUOI, TANG, PHAN } from './content.js';
import { DO_VUI, TANG_NAO, AI_LAM } from './noi_dung_b1.js';
import { lay, coAnh } from './db.js';
import { khoaKhoi, khoaXong } from './tien_do.js';
import { docDapAn, demDung, docTuiMu } from './ket_qua.js';
import { MAY_CHIEU, CUU_DIEU, CAU_NAY } from './noi_dung_b2.js';
import { docMayChieu, docCuuDieu, docCauNay, soDung, theChuyen, cachPhim, cauKhung } from './buoi2.js';
import { soCanh, caoTrao, nvChinh, nvCoTen, canhCua, noiSo, cauGioiThieu } from './buoi3.js';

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

// ----- Trò chơi buổi 1, buổi 2 -----

const TRO = {
  'do-vui': { tong: DO_VUI.cau.length, don_vi: 'câu' },
  'tang-nao': { tong: TANG_NAO.the.length, don_vi: 'thẻ', tenCho: (id) => TANG[id]?.ten || id },
  'ai-lam': { tong: AI_LAM.the.length, don_vi: 'thẻ', tenCho: (id) => AI_LAM.o.find((x) => x.id === id)?.ten || id },
  'cau-nay': { tong: CAU_NAY.the.length, don_vi: 'câu', tenCho: (id) => PHAN[id]?.ten || id },
};

function tomLuot(luot, { tong, don_vi }) {
  const da_lam = luot.muc.length;
  return `Đúng ngay lần đầu ${demDung(luot)}/${da_lam} ${don_vi}${da_lam < tong ? ` (đã làm ${da_lam}/${tong} ${don_vi})` : ''}`;
}

function mucMayChieu() {
  const v = docMayChieu();
  const lan = (nhan, ds) => (ds ? [mot(nhan, { chu: `${ds.join(', ')} (đúng chỗ ${soDung(ds)}/4 thẻ)` })] : []);
  return [
    ...lan('Xếp lần đầu, theo trí nhớ', v.lan_1),
    ...lan('Sau khi xem lại phim', v.lan_2),
    ...(v.lo_nhat ? [mot('Thẻ bé lo nhất', { chu: `${v.lo_nhat}. ${theChuyen(v.lo_nhat).chu}` })] : []),
  ];
}

const boDauCuoi = (chu) => chu.replace(/[.?]$/, '');

function mucCuuDieu() {
  const v = docCuuDieu();
  const ra = [];
  if (v.kho) ra.push(mot('Chuyện khó bé chọn', { chu: boDauCuoi(CUU_DIEU.kho.find((x) => x.id === v.kho).chu) }));
  for (const g of CUU_DIEU.goi_y) if (v.xet[g.id]) ra.push(mot(`AI gợi ý ${g.so}. ${boDauCuoi(g.chu)}`, { chu: CUU_DIEU.xet[v.xet[g.id]].chu }));
  if (v.chon && v.da_xem) ra.push(mot('Cách bé lấy cho phim', { chu: cachPhim(v.chon).chu }));
  return ra;
}

function mucCauNay() {
  const v = docCauNay();
  return v.xet ? [mot(`AI gợi ý: ${boDauCuoi(CAU_NAY.goi_y_ai)}`, { chu: `${CUU_DIEU.xet[v.xet].chu}. Vì sao: ${v.ly_do}` })] : [];
}

function mucTroChoi(so, hd) {
  if (hd.id === 'may-chieu') return mucMayChieu();
  if (hd.id === 'cuu-dieu') return mucCuuDieu();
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
    return hd.id === 'cau-nay' ? [...ra, ...mucCauNay()] : ra;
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

// ----- Hoạt động có khối (buổi 1 phần cuối, buổi 2, buổi 3) -----

function mucKhoi(so, hd, k, lucAnh) {
  const khoa = khoaKhoi(so, hd, k);
  const m = (nhan, tuy = {}) => mot(nhan, tuy, lucAnh);
  switch (k.loai) {
    case 'muc':
      return [{ nhan: k.ten, tieu_de: true }];
    case 'o':
      return [m(k.tang ? `${TANG[k.tang].ten}. ${k.hoi}` : k.hoi, { chu: lay(khoa), anh: [`${khoa}.ve`] })];
    case 'nv_moi': {
      const ten = catChu(lay(`${khoa}.ten`));
      return [m(k.nhan, { chu: ten ? `Tên: ${ten}` : '', anh: [khoa] })];
    }
    case 'goi_y':
      return [m(k.hoi, { chu: lay(khoa) })];
    case 've':
      return [m(k.nhan, { anh: [khoa] })];
    case 'khung':
      return [m(`Khung ${PHAN[k.phan].ten}`, { chu: cauKhung(k.phan).du, anh: [khoa] })];
    case 'phim':
      return [m('Phim nháp', { chu: lay(khoa) === true ? 'Đã xem phim nháp' : '' })];
    case 'anh_phieu':
      return [m(k.nhan, { anh: [`${khoa}.1`, `${khoa}.2`] })];
    case 'so_canh': {
      const n = soCanh();
      return [m(k.hoi, { chu: n ? `${n} cảnh` : '' })];
    }
    case 'cao_trao': {
      const ct = caoTrao();
      return [m(k.hoi, { chu: ct.length ? `Cảnh ${noiSo(ct)}` : '' })];
    }
    case 'bang_nv': {
      const ds = nvCoTen();
      const chinh = nvChinh();
      if (!ds.length) return [m('Bảng Nhân vật × Cảnh')];
      return ds.map((nv) => {
        const canh = canhCua(nv);
        return m(`${nv.ten.trim()}${chinh?.id === nv.id ? ' (nhân vật chính)' : ''}`, { chu: canh.length ? `Có mặt ở cảnh ${noiSo(canh)}` : 'Chưa đánh dấu cảnh' });
      });
    }
    case 'anh_nv': {
      const chinh = nvChinh();
      return [m(k.nhan, { chu: chinh ? `Nhân vật chính: ${chinh.ten.trim()}` : '', anh: [khoa] })];
    }
    case 'cau_mau': {
      const muon = lay(khoa);
      return [m('Câu giới thiệu của em', { chu: typeof muon === 'string' && muon.trim() ? cauGioiThieu(muon) : '' })];
    }
    case 'dong_ho':
      return [m(`Tập nói ${k.giay} giây`, { chu: lay(khoa) === true ? `Đã tập nói đủ ${k.giay} giây` : '' })];
    case 've_nv': {
      const ds = nvCoTen();
      const chinh = nvChinh();
      if (!ds.length) return [m('Tranh các nhân vật')];
      return ds.map((nv) => {
        const vi_sao = lay(`${khoa}.${nv.id}.vi_sao`);
        return m(`${nv.ten.trim()}${chinh ? (chinh.id === nv.id ? ' (nhân vật chính)' : ' (nhân vật phụ)') : ''}`, {
          chu: typeof vi_sao === 'string' && vi_sao.trim() ? `Vì sao phim cần bạn ấy: ${vi_sao}` : '', anh: [`${khoa}.${nv.id}`],
        });
      });
    }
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
    const muc = x.tro_choi ? mucTroChoi(so, x) : x.khoi.flatMap((k) => mucKhoi(so, x, k, lucAnh));
    const nop = lucNop(so, x.id);
    if (muc.some(coNoiDung)) hd.push({ id: x.id, ten: x.ten, ...(nop ? { nop } : {}), muc });
  }
  return { v: 1, so, hd };
}

// Các buổi có hoạt động trong app, để gửi gói của từng buổi (gửi cả buổi thầy đang khoá).
export const CAC_BUOI_CO_HD = BUOI.filter((b) => b.hoat_dong).map((b) => b.so);
