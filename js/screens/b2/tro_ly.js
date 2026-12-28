// Hoạt động 5 (slide trang 16): trợ lý AI chỉ hỏi, em quyết định. Thầy gửi góp ý của AI về máy thì hiện "AI góp ý"; chưa có
// thì em trả lời câu hỏi soạn sẵn của Mai. Với từng chặng em giữ câu của mình hoặc sửa, rồi chốt kịch bản.
import { TRO_LY, HOI_BI, CHANG } from '../../noi_dung_b2.js';
import { dat, datNgay, coAnh } from '../../db.js';
import { h, icon, nut, thongBao } from '../../ui.js';
import { cuaEm } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { cuonToi, lac, lapLanh } from '../../hieu_ung.js';
import { suKienBuoi, theoDoiDen } from '../../mo_buoi.js';
import { CHANG_4, KHOA_ANH_NHAP, KHOA_ANH_CHOT, docTT, luuTT, docHat, cauNhap, cauChot, goiYAI, vietTrenGiay } from '../../buoi2.js';
import { khungB2, loiNhac, nhomChon, oViet, hinhB2, nhanAi, khoAnh, chupGiay } from './khung_b2.js';
import { chipChang, thayTen } from './viet.js';

export function manTroLy() {
  const k = khungB2('tro-ly');
  const luu = (moi, gui) => luuTT('tro-ly', moi, { gui });
  const { ten } = docHat();
  const co_nhap = CHANG_4.some(cauNhap) && !vietTrenGiay(); // không có: em viết trên giấy, sửa cũng trên giấy
  const kho = khoAnh(k);

  // Bảng góp ý: AI đã đọc xong thì hiện từng câu, chưa thì robot ngẫm nghĩ và Mai hỏi thay.
  const bang = h('section', { class: 'the n2-ai', 'aria-live': 'polite' });
  const veBang = (moi = false) => {
    const ai = goiYAI();
    const cau = ai || CHANG_4.slice(1).map((p) => thayTen(HOI_BI[p][0], ten));
    bang.classList.toggle('co-ai', !!ai);
    bang.classList.toggle('moi', moi);
    bang.replaceChildren(
      h('div', { class: `n2-ai-may${ai ? '' : ' nghi'}` }, hinhB2(ai ? 'ai_noi' : 'ai_nghi'), ai ? null : h('span', { class: 'n2-cham-nghi', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'))),
      h('div', { class: 'n2-ai-noi' }, h('p', { class: 'n2-ai-loi' }, ai ? TRO_LY.co : [TRO_LY.cho, ' ', TRO_LY.cho_ghi]),
        nhanAi(ai ? 'ai' : 'mai'), h('ul', { class: 'n2-ai-cau' }, cau.map((c, i) => h('li', { style: { '--tre': `${i * 0.35}s` } }, cuaEm(c))))));
    if (moi) keuCanh('bien_hinh');
  };
  // Góp ý của AI vừa về máy (hoặc thầy vừa gửi lại bản đã sửa). Em đã chốt trước đó thì quay lại bước xét để đọc, các câu
  // đã sửa vẫn còn.
  const nghe = () => {
    if (!goiYAI()) return;
    if (docTT('tro-ly').buoc && docTT('tro-ly').buoc !== 'xet') {
      luu({ buoc: 'xet' });
      ve();
    } else veBang(true);
    if (document.activeElement?.tagName === 'TEXTAREA') thongBao(TRO_LY.vua_ve, { ms: 3200 }); // em đang gõ thì để yên, chỉ báo một câu
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  suKienBuoi.addEventListener('goi-y', nghe);
  k.don.add(() => suKienBuoi.removeEventListener('goi-y', nghe));
  k.don.add(theoDoiDen(2)); // còn ở màn này thì máy hỏi thường xuyên hơn, góp ý của AI về là hiện

  const xet = () => {
    veBang();
    const tt = docTT('tro-ly');
    const chon = { ...tt.xet };
    const chot = nut(TRO_LY.chot, { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: () => {
      const thieu = CHANG_4.find((p) => !(chon[p] === 'sua' ? cauChot(p) : cauNhap(p)));
      if (thieu && co_nhap && !coAnh(KHOA_ANH_NHAP)) { // chặng trống trên máy mà đã có ảnh tờ nháp thì em viết ở giấy rồi
        const el = hang[thieu].el;
        nhac.hien('mai_chi', TRO_LY.thieu);
        cuonToi(el);
        lac(el);
        return;
      }
      for (const p of CHANG_4) if (chon[p] !== 'sua') datNgay(`b2.kich_ban.${p}`, cauNhap(p) || undefined);
      luu({ buoc: 'ly_do' }, true);
      keu('dung');
      ve();
    } });
    const nhac = loiNhac('mai_noi', co_nhap ? TRO_LY.xem : TRO_LY.giay);
    const kiem = () => {
      const du = !co_nhap || CHANG_4.every((p) => chon[p]);
      chot.disabled = !du;
      chot.classList.toggle('moi-bam', du);
    };
    const hang = Object.fromEntries(CHANG_4.map((p, i) => {
      const o = oViet({ nhan: `Bản chốt chặng ${CHANG[p].ten}`, goi_y: CHANG[p].hoi, dai: 200, gia_tri: cauChot(p) || cauNhap(p), khi_go: (chu) => dat(`b2.kich_ban.${p}`, chu) });
      const vung = h('div', { class: 'n2-sua', hidden: chon[p] !== 'sua' }, nhanAi('em'), o);
      const nhom = nhomChon({ nhan: `Chặng ${CHANG[p].ten}`, ds: [{ id: 'giu', ten: TRO_LY.giu }, { id: 'sua', ten: TRO_LY.sua }], chon: chon[p], lop: 'n2-giu-sua', khi_doi: (id) => {
        chon[p] = id;
        luu({ xet: { ...docTT('tro-ly').xet, [p]: id } }, true);
        vung.hidden = id !== 'sua';
        if (id === 'sua') {
          if (!cauChot(p)) { // chưa sửa lần nào, hoặc lần trước em xoá trắng: bắt đầu lại từ câu nháp
            o.value = cauNhap(p);
            datNgay(`b2.kich_ban.${p}`, o.value || undefined);
          }
          o.focus({ preventScroll: true });
          cuonToi(vung);
        }
        kiem();
      } });
      return [p, { el: h('li', { class: 'n2-xet-hang', style: { '--mau': CHANG[p].nen, '--nhat': CHANG[p].nhat } }, h('div', { class: 'n2-xet-dau' }, chipChang(p, i), h('p', { class: cauNhap(p) ? '' : 'trong' }, cauNhap(p) ? cuaEm(cauNhap(p)) : CHANG[p].hoi), nhom.el), vung) }];
    }));
    kiem();
    return [bang, co_nhap ? h('ol', { class: 'n2-xet' }, CHANG_4.map((p) => hang[p].el)) : anhChot(),
      h('p', { class: 'n2-la' }, icon('bulb', { co: 24 }), h('span', {}, TRO_LY.la, ' ', TRO_LY.an_toan)), h('div', { class: 'n2-duoi' }, nhac.el, chot)];
  };

  const anhChot = () => {
    const o = chupGiay(kho, { khoa: KHOA_ANH_CHOT, ten: 'ảnh bản chốt', chup: TRO_LY.chup_chot, chup_lai: TRO_LY.chup_lai });
    return h('section', { class: 'the n2-chup-nhap' }, o.vung, h('div', { class: 'hang-nut' }, o.cac_nut[0]));
  };

  let hen; // chạm nhanh hai nút: giữ lựa chọn sau, màn kết chỉ dựng một lần
  k.don.add(() => clearTimeout(hen));
  const lyDo = () => [h('section', { class: 'the n2-ly-do' }, hinhB2('pai_noi', 'n2-kho-hinh'), h('div', {}, h('h2', { text: TRO_LY.vi_sao }),
    nhomChon({ nhan: TRO_LY.vi_sao, ds: TRO_LY.ly_do, chon: docTT('tro-ly').ly_do, lop: 'n2-hai', khi_doi: (id, el) => {
      lapLanh(el, 7);
      luu({ ly_do: id, buoc: 'xong' }, true);
      clearTimeout(hen);
      hen = setTimeout(ve, 520);
    } }).el))];

  const xong = () => {
    const { xet: chon = {} } = docTT('tro-ly');
    const cot = (ten_cot, cau, lop) => h('div', { class: `n2-cot ${lop}` }, h('h3', { text: ten_cot }), h('ol', {}, CHANG_4.map((p, i) => h('li', { class: cauNhap(p) !== cauChot(p) ? 'khac' : '', style: { '--mau': CHANG[p].nen, '--nhat': CHANG[p].nhat } },
      h('b', { text: String(i + 1) }), h('span', {}, cuaEm(cau(p) || '…'))))));
    k.xong({ tieu_de: TRO_LY.xong, noi_dung: co_nhap ? h('section', { class: 'the n2-so-ban' }, cot(TRO_LY.truoc, cauNhap, 'truoc'), cot(TRO_LY.sau, cauChot, 'sau')) : h('p', { class: 'n2-loi-giua', text: TRO_LY.giay_xong }),
      xem_lai: Object.keys(chon).length ? () => { luu({ buoc: 'xet' }); ve(); } : null });
  };

  const ve = () => {
    if (!k.el.isConnected && k.than.hasChildNodes()) return;
    const { buoc = 'xet' } = docTT('tro-ly');
    if (buoc === 'xong') xong();
    else k.ve(buoc === 'ly_do' ? lyDo() : xet());
  };
  ve();
  return k;
}
