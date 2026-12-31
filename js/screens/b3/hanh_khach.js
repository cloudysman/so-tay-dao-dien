// Hoạt động 6 (slide trang 22): ai là nhân vật chính, ai giúp chuyện thay đổi, nơi nào dùng lại được; rồi mời bạn xem tàu, sửa chỗ bạn chưa rõ
// và khoanh toa em sẽ vẽ bối cảnh. Người và nơi đều lấy từ đoàn tàu của em.
import { HANH_KHACH, BON_HOI } from '../../noi_dung_b3.js';
import { h, nut } from '../../ui.js';
import { cuaEm, dich } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { chuyenDong, cuonToi } from '../../hieu_ung.js';
import { cauToa, docTau, docTT, hinhNguoi, luuTau, luuTT, nguoiTau, noiKhacLuc, noiLuc, noiTau, nvPhu, toaKhoanh } from '../../buoi3.js';
import { hinhB3, khoAnh, khungB3, loiNhac, nhomChon, oViet } from './khung_b3.js';
import { dauTau, hinhMotNguoi, taoSan, toaCuaEm } from './tau.js';
import { thanhBuoc } from './buoc.js';
import { moiBanXem } from './moi_ban.js';
import { moTau, moiLapTau } from './mo_tau.js';

const KHONG = 'khong';

export function manHanhKhach() {
  const k = khungB3('hanh-khach');
  const kho = khoAnh(k);
  const sang = (buoc, them = {}) => {
    luuTT('hanh-khach', { buoc, toi: Math.max(buoc, docTT('hanh-khach').toi || 1), ...them }, { gui: true });
    ve();
  };
  const buocDang = () => thanhBuoc(HANH_KHACH.buoc, docTT('hanh-khach').buoc || 1, docTT('hanh-khach').toi || 1, sang);
  const nutTiep = (viec, tat = false) => {
    const el = nut(HANH_KHACH.tiep, { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: `nut-to${tat ? '' : ' moi-bam'}`, on: viec });
    el.disabled = tat;
    return el;
  };
  const cacToa = (ds) => (ds.length > 1 && ds.length === docTau().toa.length ? HANH_KHACH.o_ca(ds.length) : HANH_KHACH.o_toa(ds.join(', '), ds.length > 1));
  const theNguoi = (tau, x, con = null) => [hinhMotNguoi(kho, hinhNguoi(x.khoa, tau, x.khoa === 'khac' ? x.ten : ''), 'b3-chan-dung'), h('b', {}, cuaEm(x.ten)), h('small', { text: cacToa(x.toa) }), con];

  // Bước 1: đội vương miện cho nhân vật chính, nhân vật phụ nhiều nhất một.
  const manNguoi = () => {
    const tau = docTau();
    const ds = nguoiTau(tau);
    if (!ds.length) return [buocDang(), moiLapTau(HANH_KHACH.chua_ai)];
    const tt = docTT('hanh-khach');
    let chinh = ds.find((x) => x.khoa === tt.chinh)?.khoa || (ds.find((x) => x.khoa === 'nv') || (ds.length === 1 ? ds[0] : null))?.khoa || '';
    let phu = nvPhu() || (tt.phu === KHONG ? KHONG : '');
    const o_phu = h('section', { class: 'b3-phu' });
    const o_muon = h('div', { class: 'b3-muon' });
    const tiep = nutTiep(() => sang(2, { chinh, phu: phu || KHONG }));
    const nhac = loiNhac('pai_gai_dau', HANH_KHACH.b1_nhac);
    const veMuon = () => {
      const x = ds.find((y) => y.khoa === chinh);
      o_muon.replaceChildren(...(x ? [h('p', {}, h('b', {}, cuaEm(x.ten)), ' ', h('span', { text: HANH_KHACH.muon })), oViet({
        nhan: HANH_KHACH.muon_goi, goi_y: HANH_KHACH.muon_goi, ngan: true, dai: 80, gia_tri: chinh === 'nv' ? tau.nv.muon : tt.muon || '',
        khi_go: (chu) => { if (chinh === 'nv') { tau.nv.muon = chu; luuTau(tau); } else luuTT('hanh-khach', { muon: chu }); },
      })] : []));
    };
    const vePhu = () => {
      const con_lai = ds.filter((x) => x.khoa !== chinh);
      if (phu === chinh) phu = '';
      o_phu.replaceChildren(...(chinh && con_lai.length ? [h('h2', { class: 'n2-cau-to', text: HANH_KHACH.b2 }), h('div', { class: 'b3-hang-nguoi' }, con_lai.map((x) => h('button', { type: 'button', class: 'n2-chon b3-nguoi-the', 'aria-pressed': String(phu === x.khoa), on: { click: () => {
        phu = phu === x.khoa ? KHONG : x.khoa;
        keu('lat');
        vePhu();
      } } }, theNguoi(tau, x, h('span', { class: 'b3-viec-phu', text: phu === x.khoa ? HANH_KHACH.viec_phu : HANH_KHACH.dung_nen }))))), h('p', { class: 'n2-loi-giua b3-loi-nen', text: HANH_KHACH.b2_nhac })] : []));
    };
    const cac = ds.map((x) => h('button', { type: 'button', class: 'n2-chon b3-nguoi-the chinh', 'aria-pressed': String(x.khoa === chinh), on: { click: (e) => {
      chinh = x.khoa;
      cac.forEach((y) => y.setAttribute('aria-pressed', String(y === e.currentTarget)));
      const mien = e.currentTarget.querySelector('.b3-mien');
      chuyenDong(mien, [{ transform: 'translateY(-90px) rotate(-18deg)', opacity: 0 }, { transform: 'translateY(6px)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], 420, 'ease-in').then(() => keu('mo'));
      veMuon();
      vePhu();
      tiep.disabled = false;
      tiep.classList.add('moi-bam');
    } } }, hinhB3('vuong_mien', 'b3-mien'), theNguoi(tau, x)));
    tiep.disabled = !chinh;
    tiep.classList.toggle('moi-bam', !!chinh);
    veMuon();
    vePhu();
    return [buocDang(), h('h2', { class: 'n2-cau-to', text: HANH_KHACH.b1 }), h('div', { class: 'b3-hang-nguoi' }, cac), o_muon, o_phu, h('div', { class: 'n2-duoi' }, nhac.el, h('div', { class: 'hang-nut' }, tiep))];
  };

  // Bước 2: nơi nào có mặt ở nhiều toa thì chỉ cần vẽ một lần.
  const manNoi = () => {
    const ds = noiTau(docTau());
    const co = ds.some((x) => x.toa.length > 1);
    const khac = noiKhacLuc(docTau());
    const loi = !ds.length ? HANH_KHACH.b3_chua : khac ? HANH_KHACH[khac.toi ? 'dung_lai_toi' : 'dung_lai'](khac.noi, khac.so, khac.luc) : co ? HANH_KHACH.b3_co : HANH_KHACH.b3_khong;
    return [buocDang(), h('h2', { class: 'n2-cau-to', text: HANH_KHACH.b3 }),
      h('div', { class: 'b3-hang-noi' }, ds.map((x) => h('div', { class: `b3-noi-the${x.toa.length > 1 ? ' lai' : ''}` }, x.khoa === 'khac' ? h('span', { class: 'b3-khong-tranh', text: '?' }) : hinhB3(`o_${x.khoa}`),
        h('b', {}, cuaEm(x.ten)), h('small', { text: cacToa(x.toa) }), x.toa.length > 1 ? h('span', { class: 'b3-ve-lai', text: HANH_KHACH.ve_mot_lan }) : null))),
      h('div', { class: 'n2-duoi' }, loiNhac(co ? 'mai_dap_dau' : 'mai_gai_dau', loi).el,
        h('div', { class: 'hang-nut' }, nut(HANH_KHACH.doi_mot_toa, { bieu_tuong: 'pencil', lop: 'nut-to', on: () => moTau() }), nutTiep(() => sang(3))))];
  };

  // Bước 3: bạn ngồi cạnh thì đưa máy, học qua mạng thì em chạm giúp bạn; không có bạn thì em tự xem lại.
  const manMoi = () => {
    const tau = docTau();
    const san = taoSan();
    san.dat(dauTau(), tau.toa.map((t) => toaCuaEm(kho, tau, t)));
    const moi = async (id) => {
      if (id === 'minh') { sang(4, { sao: '', hoi: '', gi: '', truoc: null }); return; }
      const kq = await moiBanXem(kho, tau, { qua_mang: id === 'mang' });
      if (!kq) return;
      const t = tau.toa.find((x) => x.id === kq.hoi);
      sang(4, { sao: kq.sao, hoi: kq.hoi, gi: kq.gi, khoanh: t ? t.id : kq.sao, truoc: t ? { toa: t.id, cau: cauToa(t, tau) } : null });
    };
    const cach = HANH_KHACH.cach.map((x) => h('button', { type: 'button', class: 'n2-chon', dataset: { id: x.id }, on: { click: () => moi(x.id) } }, hinhB3(x.hinh), h('b', { text: x.ten }), h('small', { text: x.viec })));
    return [buocDang(), h('h2', { class: 'n2-cau-to', text: HANH_KHACH.moi }), san.el, h('div', { class: 'b3-ba-cach' }, cach), h('div', { class: 'n2-duoi' }, loiNhac('pai_ho', HANH_KHACH.moi_loi).el)];
  };

  // Bước 4: lời của bạn, sửa toa ấy, khoanh toa sẽ vẽ bối cảnh.
  const manKhoanh = () => {
    const tau = docTau();
    const { hoi, gi, truoc, sao } = docTT('hanh-khach');
    const t_hoi = tau.toa.find((t) => t.id === hoi);
    const da_sua = t_hoi && truoc?.toa === t_hoi.id && truoc.cau !== cauToa(t_hoi, tau);
    let khoanh = toaKhoanh(tau).id;
    const san = taoSan();
    const xe = tau.toa.map((t, i) => {
      const el = toaCuaEm(kho, tau, t, { the: 'button', thuoc: { type: 'button', 'aria-label': HANH_KHACH.toa(i + 1), on: { click: () => chon(t.id) } } });
      if (t.id === sao) el.append(hinhB3('nhan_sao', 'b3-nhan-dan sao'));
      if (t.id === hoi && !da_sua) el.append(hinhB3('nhan_hoi', 'b3-nhan-dan hoi'));
      return el;
    });
    const vong = hinhB3('vong_khoanh', 'b3-vong');
    const sap_ve = h('p', { class: 'b3-sap-ve', role: 'status' });
    const chon = (id) => {
      khoanh = id;
      const i = tau.toa.findIndex((t) => t.id === id);
      xe[i].append(vong);
      sap_ve.replaceChildren(h('b', { text: HANH_KHACH.sap_ve(i + 1) }), h('span', {}, cuaEm(noiLuc(tau.toa[i]))));
      xe.forEach((x, j) => x.setAttribute('aria-pressed', String(i === j)));
      chuyenDong(vong, [{ clipPath: 'inset(0 100% 0 0)', transform: 'scale(1.1)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], 420);
      keu('lat');
      luuTT('hanh-khach', { khoanh: id }, { gui: true });
      san.toi(xe[i]);
    };
    san.dat(dauTau(), xe);
    const so = t_hoi ? tau.toa.indexOf(t_hoi) + 1 : 0;
    const ten_hoi = dich(BON_HOI.find((x) => x.id === gi)?.ten || '');
    const loi = !t_hoi ? HANH_KHACH.khong_hoi : da_sua ? HANH_KHACH.da_sua(so) : HANH_KHACH.sua(so, ten_hoi);
    const nut_sua = t_hoi && !da_sua ? nut(HANH_KHACH.mo_sua(so), { bieu_tuong: 'pencil', lop: 'nut-to', on: () => { luuTT('hanh-khach', { sua: true }); moTau(t_hoi.id); } }) : null;
    const el = [buocDang(), h('h2', { class: 'n2-cau-to', text: HANH_KHACH.khoanh }), san.el, sap_ve,
      h('div', { class: 'n2-duoi' }, loiNhac(t_hoi && !da_sua ? 'mai_gai_dau' : 'pai_chi_duong', [loi, HANH_KHACH.khoanh_nhac]).el, h('div', { class: 'hang-nut' }, nut_sua, nutTiep(() => { luuTT('hanh-khach', { khoanh }); sang(5); })))];
    requestAnimationFrame(() => { if (san.el.isConnected) { chon(khoanh); cuonToi(san.el); } });
    return el;
  };

  const ket = () => {
    const tau = docTau();
    const { chinh } = docTT('hanh-khach');
    const ds = nguoiTau(tau).filter((x) => x.khoa === chinh || x.khoa === nvPhu());
    const t = toaKhoanh(tau);
    k.xong({ tieu_de: HANH_KHACH.xong, xem_lai: () => sang(1), noi_dung: h('div', { class: 'b3-ket-khach' }, h('div', { class: 'b3-hang-nguoi' }, ds.map((x) => h('div', { class: 'b3-nguoi-the' }, x.khoa === chinh ? hinhB3('vuong_mien', 'b3-mien hien') : null, theNguoi(tau, x)))),
      h('div', { class: 'b3-toa-khoanh' }, toaCuaEm(kho, tau, t), hinhB3('vong_khoanh', 'b3-vong'))) });
  };

  const ve = () => {
    const tau = docTau();
    if (!tau) { k.ve(moiLapTau()); return; }
    const { buoc = 1 } = docTT('hanh-khach');
    if (buoc === 5) ket();
    else k.ve([manNguoi, manNoi, manMoi, manKhoanh][buoc - 1]?.() || manNguoi());
  };
  ve();
  return k;
}
