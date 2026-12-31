// Dòng "Máy gửi những gì?" cạnh nút Nộp bài cho thầy và nút Vào lớp: bố mẹ chạm vào thì đọc được từng thứ máy gửi đi.
import { h } from '../ui.js';
import { dich, cuaEm } from '../dich.js';
import { CHU_CAC_THU } from '../nop_ket_qua.js';

export const mayGuiGi = () => h('details', {}, h('summary', { text: 'Máy gửi những gì?' }),
  h('p', { text: 'Máy gửi lên máy chủ của lớp:' }),
  h('ul', {}, dich(CHU_CAC_THU).split('; ').map((x) => h('li', {}, cuaEm(x)))),
  h('p', { text: 'Thầy xoá dữ liệu này khi khoá học kết thúc.' }));
