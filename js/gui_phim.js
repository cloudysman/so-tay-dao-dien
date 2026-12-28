// Gửi một phim theo từng khúc, dùng chung cho app của bé (nop_ket_qua.js) và trang của thầy (may_chu_lop/public/js/phim_lop.js).
// Tệp này không tự gọi mạng:
//   xin(): mở một lượt gửi, trả về { g, khuc } (mã lượt, số byte mỗi khúc);
//   goi(g, tu, khuc): gửi khúc bắt đầu ở byte thứ tu, khuc null thì chỉ hỏi máy chủ đã nhận tới đâu; trả về { da } hoặc { xong: true, id? }.
// Cả hai ném lỗi có .ma. Mạng đứt hay máy chủ bận thì chờ rồi hỏi lại chỗ đang dở và gửi tiếp, không gửi lại từ đầu.
import { h, nut } from './ui.js';

const THU_LAI = [1500, 3000, 6000, 12000, 15000, 15000]; // ms chờ trước mỗi lần thử lại; hết số này thì để người dùng bấm gửi lại
const TAM_THOI = ['mang', 'loi_may_chu', 'cau_loi', 'het_luot']; // lỗi thử lại thì có thể được
const QUA_NHIEU = ['gui_qua_nhanh', 'qua_nhieu_phim'];
const KHONG_BAO = ['chua_noi_drive', 'da_xoa', 'the_sai']; // máy chủ chưa nối Drive, hoặc máy không còn trong lớp

const nghi = (ms) => new Promise((ok) => { setTimeout(ok, ms); });

// Trả về lượt gửi { tt, phan_tram, loi, id, gui(), huy(), nghe(viec) }. tt: '' (chưa gửi), 'xin' (đang mở lượt), 'gui', 'xong', 'hong'.
// id: mã tệp trên Drive, chỉ có khi máy chủ trả về. gui() bắt đầu, hoặc gửi tiếp sau khi hỏng; huy() thôi gửi, khúc đang gửi dở thì để nó
// đi nốt. nghe(viec): gọi viec(luot) ngay và mỗi khi có gì đổi. da_xong: phim này đã gửi từ trước.
export function taoLuotGui({ tep, xin, goi, da_xong = false }) {
  const cac_viec = [];
  let da_huy = false;
  const luot = {
    tt: da_xong ? 'xong' : '', phan_tram: 0, loi: null, id: '', gui,
    huy() { da_huy = true; },
    nghe(viec) {
      cac_viec.push(viec);
      viec(luot);
    },
  };
  const dat = (moi) => {
    Object.assign(luot, moi);
    cac_viec.forEach((viec) => viec(luot));
  };
  let phieu = null;

  async function guiHet() {
    let [tu, hong, hoi] = [0, 0, !!phieu]; // hoi: chưa rõ máy chủ đã nhận tới đâu, phải hỏi trước
    for (;;) {
      if (da_huy) throw Object.assign(new Error('da_huy'), { ma: 'da_huy' });
      try {
        phieu ||= await xin();
        if (luot.tt === 'xin') dat({ tt: 'gui' });
        const kq = await goi(phieu.g, tu, hoi ? null : tep.slice(tu, tu + phieu.khuc));
        if (kq.xong) return kq.id;
        if (!hoi) hong = 0;
        hoi = false;
        tu = kq.da;
        dat({ phan_tram: Math.floor((100 * tu) / tep.size) });
      } catch (e) {
        if (e.ma === 'het_luot') [phieu, tu] = [null, 0]; // lượt cũ đã hết: mở lượt mới, gửi lại từ đầu
        if (!TAM_THOI.includes(e.ma) || hong >= THU_LAI.length) throw e;
        await nghi(THU_LAI[hong]);
        hong += 1;
        hoi = !!phieu;
      }
    }
  }

  async function gui() {
    if (['xin', 'gui', 'xong'].includes(luot.tt)) return;
    dat({ tt: phieu ? 'gui' : 'xin', loi: null });
    try {
      const id = await guiHet();
      dat({ tt: 'xong', phan_tram: 100, id });
    } catch (e) {
      dat({ tt: 'hong', loi: e.ma || 'loi_may_chu' });
    }
  }
  return luot;
}

// Dòng trạng thái của một lượt gửi, đặt trong hộp lưu phim. chu: { dang(phần trăm), xong, nhieu, hong, lai }. Đang mở lượt, hoặc
// máy chủ không nhận phim của máy này thì dòng không hiện.
export function dongGui(luot, chu) {
  const el = h('p', { class: 'dong-gui', role: 'status' });
  luot.nghe(({ tt, phan_tram, loi }) => {
    const cau = tt === 'xong' ? chu.xong : tt === 'gui' ? chu.dang(phan_tram) : tt !== 'hong' || KHONG_BAO.includes(loi) ? '' : QUA_NHIEU.includes(loi) ? chu.nhieu : chu.hong;
    el.hidden = !cau;
    el.replaceChildren(h('span', { text: cau }), ...(tt === 'hong' ? [nut(chu.lai, { bieu_tuong: 'repeat', on: luot.gui })] : []));
  });
  return el;
}
