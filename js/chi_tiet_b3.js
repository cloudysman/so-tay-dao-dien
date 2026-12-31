// Bài làm buổi 3 viết thành từng mục cho thầy (Sổ lớp) và cho PDF tổng kết. Chỉ đọc, không ghi gì. Cách viết như chi_tiet_b2.js: chữ có sẵn
// trong app đi qua hàm d (bản gửi cho thầy giữ tiếng Việt, PDF theo ngôn ngữ của máy), chữ của em giữ nguyên.
import { BOI_CANH, BON_HOI, HANH_KHACH, HO_CHIEU, KIEM_DINH, RAP, TAU_MAU, TINH_MAT, VE_B3 } from './noi_dung_b3.js';
import { CHANG } from './noi_dung_b2.js';
import { coAnh } from './db.js';
import { dich } from './dich.js';
import { CHANG_4, KHOA_KHUNG } from './buoi2.js';
import { KHOA_GIAY, KHOA_PHAC, cauToa, docTau, docTT, dsNguoi, khoaToa, loiMoTa, loiThay, nguoiTau, noiTau, soChang, tenLuc, tenNoi, thieuCua, viecThay } from './buoi3.js';

const tenCua = (ds, id) => ds.find((x) => x.id === id)?.ten || '';
const noiChu = (ds, dau = ', ') => ds.filter(Boolean).join(dau);
const toaThu = (tau, id, d) => {
  const i = tau.toa.findIndex((t) => t.id === id);
  return i < 0 ? '' : d(`Toa ${i + 1}`);
};
// Tranh em vẽ hoặc chụp trong cửa sổ của một toa: tranh riêng của toa, chưa có thì khung tranh buổi 2.
const anhToa = (t) => (coAnh(khoaToa(t.id)) ? khoaToa(t.id) : KHOA_KHUNG[/^k[1-4]$/.test(t.tranh) ? t.tranh[1] - 1 : -1]);

// Sổ lớp đọc một toa theo bốn dòng "Ở đâu? …", "Khi nào? …"; PDF cần một câu liền.
const bonDong = (t, tau, d) => noiChu([tenNoi(t, d), tenLuc(t, d), dsNguoi(t, tau, d), t.lam].map((chu, i) => chu && `${d(BON_HOI[i].ten)} ${chu}`), '\n');

// Mỗi mục: { nhan, chu, kq, them, anh: [khoá ảnh] }; mục rỗng thì bỏ.
const MUC = {
  rap(d) {
    const { khung, thieu, ro } = docTT('rap');
    const i = CHANG_4.indexOf(khung);
    if (khung === 'ro') return [{ nhan: RAP.hoi, chu: d(RAP.ro_ca) }];
    return [{ nhan: RAP.hoi, chu: i < 0 ? '' : noiChu([d(`Khung ${i + 1}: ${CHANG[khung].ten}`), d(BON_HOI.find((x) => x.id === thieu)?.chua || '')]), them: ro ? d('Em đã làm rõ chỗ này ở đoàn tàu.') : '' }];
  },
  'ho-chieu'() {
    const { dau = [], viec = [] } = docTT('ho-chieu');
    const dem = (ds) => (ds.length ? `${ds.length}/${HO_CHIEU.noi.length}` : '');
    return [{ nhan: 'Đóng dấu đúng nơi', chu: dem(dau) }, { nhan: HO_CHIEU.them_viec, chu: dem(viec) }];
  },
  'tinh-mat'(d) {
    const v = docTT('tinh-mat');
    return TINH_MAT.cau.map((c, i) => ({ nhan: `Câu ${i + 1}. ${c.hoi_sau || c.hoi}`, chu: noiChu([d(TINH_MAT.lenh[v[c.id]] || ''), d(tenCua(TINH_MAT.ly_do, v[`v${i + 1}`]))], ' '), kq: v[c.id] === c.dung ? 'dung' : 'thu' }));
  },
  'tau-mau'(d) {
    const v = docTT('tau-mau');
    return [{ nhan: TAU_MAU.dem, chu: v.toa ? d(`${v.toa} cảnh`) : '' }, { nhan: TAU_MAU.tach_hoi, chu: d(tenCua(TAU_MAU.tach, v.tach)) }];
  },
  'doan-tau'(d) {
    const tau = docTau();
    return [...(tau?.toa || []).map((t, i) => {
      const thieu = thieuCua(t).map((id) => d(tenCua(BON_HOI, id)));
      return { nhan: `Toa ${i + 1}: ${CHANG[t.chang].ten}`, chu: (d === dich ? cauToa(t, tau, d) : bonDong(t, tau, d)) || d('Chưa điền'), them: noiChu([t.tet && d('Có Tết'), thieu.length && `${d('Còn thiếu')}: ${thieu.join(' ')}`], '. '), anh: [anhToa(t)] };
    }), { nhan: 'Ảnh tờ giấy vẽ tàu', anh: [KHOA_GIAY] }];
  },
  'hanh-khach'(d) {
    const tau = docTau();
    if (!tau) return [];
    const v = docTT('hanh-khach');
    const ten = (id) => nguoiTau(tau, d).find((x) => x.khoa === id)?.ten || '';
    const muon = v.chinh === 'nv' ? tau.nv.muon : v.muon;
    const nay = tau.toa.find((t) => t.id === v.truoc?.toa);
    const sua = nay && cauToa(nay, tau) !== v.truoc.cau;
    return [
      { nhan: 'Nhân vật chính', chu: ten(v.chinh) && noiChu([ten(v.chinh), muon && `${d(HANH_KHACH.muon)} ${muon}`], ' ') },
      { nhan: 'Nhân vật phụ', chu: v.phu === 'khong' ? d('Không có') : ten(v.phu) },
      { nhan: 'Các nơi trong chuyện', chu: v.toi ? noiChu(noiTau(tau, d).map((x) => `${x.ten} (${d(HANH_KHACH.o_toa(x.toa.join(', '), x.toa.length > 1))})`)) : '' },
      { nhan: 'Toa bạn thích nhất', chu: toaThu(tau, v.sao, d) },
      { nhan: 'Bạn muốn nghe rõ hơn', chu: v.hoi === 'ro' ? d(HANH_KHACH.ro_het) : noiChu([toaThu(tau, v.hoi, d), d(tenCua(BON_HOI, v.gi))]) },
      { nhan: 'Toa ấy lúc trước', chu: sua ? v.truoc.cau : '' },
      { nhan: 'Em tự sửa thành', chu: sua ? cauToa(nay, tau, d) : '' },
      { nhan: 'Toa em vẽ bối cảnh', chu: toaThu(tau, v.khoanh, d) },
    ];
  },
  'boi-canh'(d) {
    const v = docTT('boi-canh');
    const tau = docTau();
    const { xet = {} } = v;
    return [
      { nhan: BOI_CANH.ten_phac, chu: v.phac === 'giay' ? d(BOI_CANH.da_giay) : '', anh: [KHOA_PHAC] },
      { nhan: BOI_CANH.cau, chu: tau && v.do?.length ? loiMoTa(tau, d) : '', them: d(v.khong_ai ? 'Em dùng tranh tự vẽ, không dùng AI' : v.gui ? 'Em đã gửi thầy' : '') },
      { nhan: 'Ảnh AI vẽ theo lời em', chu: xet.nham ? d(BOI_CANH.nham) : xet.id ? noiChu([`${d(tenCua(BOI_CANH.ba, xet.id))}: ${xet.y || '…'}`, xet.vi], '. ') : '', them: xet.lai ? d('Em nhờ thầy tạo lại') : '' },
    ];
  },
  'kiem-dinh'(d) {
    const { dat = {} } = docTT('kiem-dinh');
    const loi = loiThay();
    return [...KIEM_DINH.tieu_chi.map((x) => ({ nhan: x.ten, chu: d({ true: KIEM_DINH.du, false: 'Em muốn sửa' }[dat[x.id]] || '') })),
      { nhan: 'Lời của thầy', chu: loi?.kq === 'duyet' ? d(KIEM_DINH.duyet) : loi?.kq === 'sua' ? viecThay(d).viec : '' }];
  },
  've-ra-cua'(d) {
    const v = docTT('ve-ra-cua');
    const tau = docTau();
    const nhieu = (ds, ma) => noiChu((ma || []).map((x) => d(tenCua(ds, x))), '; ');
    return [
      { nhan: VE_B3.c1, chu: d(tenCua(VE_B3.c1_chon, v.c1)) },
      { nhan: VE_B3.c2, chu: nhieu(VE_B3.c2_chon, v.c2) },
      { nhan: VE_B3.c3, chu: nhieu(VE_B3.c3_chon, v.c3) },
      { nhan: VE_B3.c4, chu: nhieu(VE_B3.c4_the, v.c4_giu) },
      { nhan: 'Toa em đã kể', chu: tau ? toaThu(tau, v.ke, d) : '' },
    ];
  },
};

export const mucB3 = (id, d = (chu) => chu) => MUC[id]?.(d).filter((x) => x.chu || x.anh?.some(coAnh)) || [];

// Câu ngắn ở trang đầu PDF tổng kết.
export function ketQuaB3(id) {
  const tau = docTau();
  switch (id) {
    case 'tinh-mat': {
      const ds = mucB3(id);
      return ds.length ? dich(`Đúng ngay lần đầu: ${ds.filter((x) => x.kq === 'dung').length}/${ds.length} ${dich('câu')}.`) : '';
    }
    case 'doan-tau': return tau ? dich(KIEM_DINH.so_chang(soChang(tau), tau.toa.length)) : '';
    case 'kiem-dinh': return loiThay()?.kq === 'duyet' ? dich(KIEM_DINH.duyet) : '';
    case 'rap': case 'hanh-khach': return mucB3(id, dich)[0]?.chu || '';
    default: return '';
  }
}
