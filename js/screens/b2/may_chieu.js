// Hoạt động 1 buổi 2, Máy chiếu chuyện, đi cùng slide trang 7 tới 10:
//   xep (trang 7): kéo 4 thẻ vào cuộn phim theo trí nhớ, bấm Chiếu thử thì máy cất lần đoán đầu và chiếu đúng thứ tự đó
//   cho_phim (trang 8): cả lớp xem lại phim trên màn hình của thầy
//   sua, lo (trang 9): đổi chỗ thẻ, rồi chọn thẻ làm em lo nhất cho bay lên đỉnh núi, chốt
//   cho_dap_an, dap_an (trang 10): xem phim đúng thứ tự, so với hai lần xếp của mình. Thầy bỏ qua số của trang này thì
//   đáp án tự mở khi cả lớp sang trò sau
// Bước nào mở theo số em gõ (mat_ma.js) và phần đã làm lưu ở b2.may-chieu.trang_thai.
import { MAY_CHIEU, HOAT_DONG_B2 } from '../../noi_dung_b2.js';
import { PHAN } from '../../content.js';
import { datNgay } from '../../db.js';
import { h, icon, nut, chanChamTrong } from '../../ui.js';
import { keu } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { truotCho, lapLanh, cuonToi } from '../../hieu_ung.js';
import { taoKeoTha } from '../../keo_tha.js';
import { napHinh } from '../../san_khau.js';
import { moRap } from '../../rap.js';
import { phongChieu, HINH_PHONG, RONG_PHONG, CAO_PHONG } from '../../phong_chieu.js';
import { daGo, phanMo, nutGoSo } from '../../mat_ma.js';
import { docMayChieu, theChuyen, soDung, KHOA_MAY_CHIEU } from '../../buoi2.js';
import { guiSom } from '../../nop_ket_qua.js';
import { khungTro, oLoiNhac, nutTiep } from '../b1/khung.js';
import { manGoSo, manCho, napRoiVe, nguonTranh } from './cho_so.js';

const MAU = ['p1', 'p2', 'p3', 'p4'].map((p) => PHAN[p]);
const HINH = [...HINH_PHONG, ...MAY_CHIEU.the.map((x) => x.anh)];

export const anhThe = (x, lop = '') => h('img', { class: lop, src: `img/b2/${x.anh}.webp`, alt: '', width: 720, height: 478, draggable: 'false' });

// Thẻ tranh nhỏ có chữ cái, dùng ở hàng so sánh, đỉnh núi.
const theNho = (id, lop = '') => h('span', { class: `mc-nho ${lop}`.trim() }, anhThe(theChuyen(id)), h('b', { text: id }));

export function manMayChieu() {
  const k = khungTro(2, 'may-chieu', HOAT_DONG_B2);
  let don_buoc = null; // việc dọn của bước đang hiện
  k.don.add(() => don_buoc?.());
  const luu = (moi) => datNgay(KHOA_MAY_CHIEU, { ...docMayChieu(), ...moi });

  const buocNao = () => {
    const tt = docMayChieu();
    // Gõ số trang 10 là xem đáp án cùng cả lớp, dù em chưa làm xong bước trước; mở theo cách khác thì em chơi đủ các bước.
    if (daGo('chuyen_3') || (tt.chot && phanMo('chuyen_3'))) return 'dap_an';
    if (!tt.lan_1) return phanMo('chuyen_1') ? 'xep' : 'go_so';
    if (!phanMo('chuyen_2')) return 'cho_phim';
    if (!tt.xong_sua) return 'sua';
    return tt.chot ? 'cho_dap_an' : 'lo';
  };

  const chieu = (thu_tu, { dung = false, khi_thoat } = {}) => moRap({
    nhan: dung ? 'Phim đúng thứ tự' : 'Phim theo thứ tự của em',
    rong: RONG_PHONG, cao: CAO_PHONG, chuyen: 0, co_nhac: dung, tu_dong: !dung, khi_thoat,
    nap: napHinh(HINH),
    doan: phongChieu({ the: thu_tu.map(theChuyen), ...(dung ? { noi_tu: MAY_CHIEU.noi, mau: MAU, bai_hoc: MAY_CHIEU.bai_hoc, dai_tranh: 2.8 } : {}) }),
  });

  // Cuộn phim 4 ô và (ở bước xếp) khay thẻ bên dưới. Kéo thẻ vào ô, hoặc chạm thẻ rồi chạm ô, chạm thẻ rồi chạm thẻ kia
  // để đổi chỗ. o: mã thẻ đang nằm ở từng ô (null: ô trống).
  const banXep = ({ o, co_khay, khi_doi, khi_chon, khi_cham_trong }) => {
    const the = Object.fromEntries(MAY_CHIEU.the.map((x) => [x.id, h('button', { type: 'button', class: 'mc-the', dataset: { id: x.id } },
      anhThe(x), h('b', { class: 'mc-chu-cai', text: x.id }), h('span', { class: 'mc-the-chu', text: x.chu }))]));
    const cho = o.map((_, i) => {
      const nen = h('button', { type: 'button', class: 'mc-o-nen', 'aria-label': `Ô ${i + 1}` }, h('span', { text: String(i + 1) }));
      return { nen, el: h('div', { class: 'mc-o', style: { '--mau': MAU[i].nen } }, nen) };
    });
    const khay = h('div', { class: 'mc-khay' });
    const san = h('div', { class: `kt-san mc-san${co_khay ? '' : ' mc-rong'}` }, h('div', { class: 'mc-cuon' }, cho.map((x) => x.el)), co_khay ? khay : null);
    const cho_cua = (id) => o.indexOf(id);
    const dat = () => {
      cho.forEach((x, i) => {
        if (o[i]) x.el.append(the[o[i]]);
        x.nen.tabIndex = o[i] ? -1 : 0;
      });
      if (co_khay) for (const x of MAY_CHIEU.the) if (cho_cua(x.id) < 0) khay.append(the[x.id]);
      san.classList.toggle('het-khay', !co_khay || !khay.children.length);
    };
    // Đưa thẻ a vào ô i; ô đang có thẻ b thì b về chỗ cũ của a.
    const vaoO = (a, i) => {
      const cu = cho_cua(a);
      if (cu === i) return;
      const b = o[i];
      o[i] = a;
      if (cu >= 0) o[cu] = b;
    };
    const doiCho = (viec, the_keo) => {
      truotCho(Object.values(the), () => {
        the_keo?.classList.remove('dang-keo');
        if (the_keo) the_keo.style.transform = '';
        viec();
        dat();
      });
      keu('lat');
      khi_doi();
    };
    const kt = taoKeoTha({
      goc: san,
      cho_dat: [...cho.map((x, i) => ({ id: String(i), el: x.nen })), ...(co_khay ? [{ id: 'khay', el: khay }] : [])],
      khiDat: (el, dich) => {
        const id = el.dataset.id;
        if (dich === 'khay') {
          const i = cho_cua(id);
          if (i < 0) return false;
          doiCho(() => { o[i] = null; }, el);
          return true;
        }
        if (cho_cua(id) === Number(dich)) return false;
        doiCho(() => vaoO(id, Number(dich)), el);
        return true;
      },
      khiChon: khi_chon,
      khiChamTrong: (dich) => { if (dich !== 'khay') khi_cham_trong?.(); },
      khiHaiThe: (a, b) => {
        const [ia, ib] = [cho_cua(a.dataset.id), cho_cua(b.dataset.id)];
        if (ia < 0 && ib < 0) return false;
        doiCho(() => {
          if (ib >= 0) vaoO(a.dataset.id, ib);
          else vaoO(b.dataset.id, ia);
        });
        return true;
      },
    });
    Object.values(the).forEach((x) => kt.them(x));
    dat();
    return { san, the };
  };

  const hangNho = (ds, so_voi = null) => h('div', { class: 'mc-hang-nho' }, ds.map((id, i) => {
    const dung = so_voi && id === so_voi[i];
    return h('span', { class: `mc-so-o${dung ? ' dung' : ''}`, 'aria-label': so_voi ? `Ô ${i + 1}: thẻ ${id}, ${dung ? 'đúng chỗ' : 'chưa đúng chỗ'}` : `Ô ${i + 1}: thẻ ${id}` },
      theNho(id), dung ? icon('check', { co: 20, lop: 'mc-tich' }) : null);
  }));

  // Ngọn núi: thẻ em lo nhất nằm trên đỉnh, đập theo nhịp tim; chưa chọn thì đỉnh núi có ô chờ.
  const nui = (id) => {
    const dinh = h('div', { class: 'mc-dinh' }, id ? theNho(id, 'dap') : h('i', { class: 'mc-dinh-cho', text: '?' }));
    return { el: h('div', { class: 'mc-nui' }, dinh), dinh };
  };

  const BUOC = {
    go_so: () => manGoSo({ khi_dung: ve }),

    xep: () => {
      const o = [null, null, null, null];
      const nhac = oLoiNhac('pai_co_y_tuong', MAY_CHIEU.loi_xep);
      const nut_chieu = nut('Chiếu thử', { bieu_tuong: 'player_play', kieu: 'chinh', lop: 'nut-to', on: () => {
        const thu_tu = [...o];
        luu({ lan_1: thu_tu });
        chieu(thu_tu, { khi_thoat: ve });
      } });
      nut_chieu.disabled = true;
      const ban = banXep({
        o, co_khay: true,
        khi_chon: () => { if (o.includes(null)) nhac.hien('mai_giai_thich', MAY_CHIEU.da_chon); },
        khi_cham_trong: () => nhac.hien('mai_giai_thich', MAY_CHIEU.chua_chon),
        khi_doi: () => {
          const du = !o.includes(null);
          if (du && nut_chieu.disabled) nhac.hien('pai_cuoi_lon', MAY_CHIEU.du_the, 'dung');
          nut_chieu.disabled = !du;
          nut_chieu.classList.toggle('moi-bam', du);
          if (du) cuonToi(nut_chieu);
        },
      });
      return { el: [ban.san, h('div', { class: 'mc-duoi' }, nhac.el, nut_chieu)] };
    },

    cho_phim: () => {
      const { lan_1 } = docMayChieu();
      return { el: manCho({
        loi: MAY_CHIEU.cho_phim,
        truoc: h('div', { class: 'mc-da-khoa' }, h('p', {}, icon('lock', { co: 22 }), h('span', { text: MAY_CHIEU.da_khoa })), hangNho(lan_1)),
        cac_nut: [nutGoSo({ khi_dung: ve }), nut('Chiếu lại phim của em', { bieu_tuong: 'player_play', kieu: 'phu', lop: 'nut-to', on: () => chieu(lan_1) })],
      }) };
    },

    sua: () => {
      const tt = docMayChieu();
      const o = [...(tt.lan_2 || tt.lan_1)];
      const nhac = oLoiNhac('mai_soi_kinh_lup', MAY_CHIEU.loi_sua);
      const ban = banXep({ o, co_khay: false, khi_chon: () => nhac.hien('mai_giai_thich', MAY_CHIEU.da_chon_doi), khi_doi: () => luu({ lan_2: [...o] }) });
      const xong = nut('Em xếp xong rồi', { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: () => {
        luu({ lan_2: [...o], xong_sua: true });
        keu('dung');
        ve();
      } });
      return { el: [ban.san, h('div', { class: 'mc-duoi' }, nhac.el, xong)] };
    },

    lo: () => {
      const tt = docMayChieu();
      let chon = tt.lo_nhat;
      const nhac = oLoiNhac('pai_ngac_nhien', MAY_CHIEU.loi_lo);
      const n = nui(chon);
      const chot = nut('Chốt', { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: () => {
        luu({ lo_nhat: chon, chot: Date.now() });
        k.xong();
        guiSom();
        ve();
      } });
      chot.disabled = !chon;
      const the = tt.lan_2.map((id) => h('button', {
        type: 'button', class: 'mc-the mc-chon', 'aria-pressed': String(id === chon), dataset: { id },
        on: { click: (e) => {
          chon = id;
          the.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.id === id)));
          const bay = theNho(id, 'dap');
          n.dinh.replaceChildren(bay);
          const [a, b] = [e.currentTarget.getBoundingClientRect(), bay.getBoundingClientRect()];
          bay.animate?.([
            { transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})` },
            { transform: 'none' },
          ], { duration: 620, easing: 'cubic-bezier(.3,1.3,.5,1)' });
          keuCanh('vut');
          setTimeout(() => { if (bay.isConnected) { keuCanh('tim_dap'); lapLanh(bay, 8); } }, 560);
          chot.disabled = false;
          chot.classList.add('moi-bam');
          cuonToi(chot);
        } },
      }, anhThe(theChuyen(id)), h('b', { class: 'mc-chu-cai', text: id }), h('span', { class: 'mc-the-chu', text: theChuyen(id).chu })));
      return { el: h('div', { class: 'mc-buoc-lo' },
        h('div', { class: 'mc-lo' }, h('div', { class: 'mc-lo-the' }, the), n.el), h('div', { class: 'mc-duoi' }, nhac.el, chot)) };
    },

    cho_dap_an: () => {
      const tt = docMayChieu();
      return { el: manCho({
        loi: MAY_CHIEU.da_chot,
        truoc: h('div', { class: 'mc-da-khoa' }, h('p', {}, icon('lock', { co: 22 }), h('span', { text: MAY_CHIEU.da_cat })), hangNho(tt.lan_2 || tt.lan_1), nui(tt.lo_nhat).el),
        cac_nut: [nutGoSo({ khi_dung: ve })],
      }) };
    },

    dap_an: () => {
      const tt = docMayChieu();
      const hai = tt.lan_1 ? [soDung(tt.lan_1), tt.lan_2 ? soDung(tt.lan_2) : null] : null;
      const loi_so = !hai ? MAY_CHIEU.loi_dap_an_muon
        : hai[0] === 4 ? 'Em nhớ đúng cả 4 thẻ ngay từ lần đầu.'
          : hai[1] > hai[0] ? `Xem lại phim xong, em xếp đúng thêm ${hai[1] - hai[0]} thẻ.` : MAY_CHIEU.loi_dap_an;
      const nhac = oLoiNhac('pai_cuoi_lon', loi_so);
      const loi_lo = !tt.lo_nhat ? '' : tt.lo_nhat === MAY_CHIEU.dung[1] ? MAY_CHIEU.lo_giong : `Em thấy thẻ ${tt.lo_nhat} lo nhất. Em nói lý do cho cả lớp nghe nhé.`;
      const hang = (ten, ds) => (ds ? h('div', { class: 'mc-so-hang' }, h('span', { class: 'mc-so-ten', text: ten }), hangNho(ds, MAY_CHIEU.dung)) : null);
      const duong_nui = h('div', { class: 'mc-duong' }, MAY_CHIEU.dung.map((id, i) => h('div', { class: `mc-moc mc-moc-${i + 1}` },
        h('span', { class: 'mc-phan', style: { '--nen': MAU[i].nen } }, h('b', { text: String(i + 1) }), h('span', { text: MAU[i].ten })), theNho(id))));
      const xem = nut('Chiếu phim đúng thứ tự', { bieu_tuong: 'player_play', kieu: 'chinh', lop: 'nut-to moi-bam', on: () => {
        xem.classList.remove('moi-bam');
        chieu(MAY_CHIEU.dung, { dung: true, khi_thoat: () => {
          k.xong();
          if (k.el.isConnected) nhac.hien('mai_giai_thich', MAY_CHIEU.ket, 'dung');
        } });
      } });
      return { el: [
        h('div', { class: 'mc-dap-an' }, duong_nui,
          h('div', { class: 'mc-ben' }, nhac.el, hang('Lần đầu', tt.lan_1), hang('Lần hai', tt.lan_2), loi_lo ? h('p', { class: 'mc-loi-lo', text: loi_lo }) : null)),
        h('div', { class: 'hang-nut mc-cuoi' }, xem, phanMo('dieu_1') ? nutTiep('Trò tiếp theo: Cứu diều', '#/b2/cuu-dieu') : nutGoSo({ khi_dung: ve })),
      ] };
    },
  };

  function ve() {
    if (!k.el.isConnected && k.than.hasChildNodes()) return; // rạp đóng sau khi em đã rời màn
    don_buoc?.();
    const buoc = buocNao();
    const b = BUOC[buoc]();
    don_buoc = b.don_dep || null;
    k.than.replaceChildren(...[b.el].flat(), ...(buoc === 'go_so' ? [] : [nguonTranh()]));
    window.scrollTo(0, 0);
    chanChamTrong(k.than);
  }
  napRoiVe(k, HINH, ve);
  return { el: k.el, don_dep: k.don_dep };
}
