/**
 * ORDER_STATUS_MAP: Chuẩn hóa 8 trạng thái đơn sửa chữa theo CSDL (Phong cách Flat Minimalist)
 */
export const ORDER_STATUS_MAP = {
  1: {
    id: 1,
    name: 'Chờ xác nhận',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  2: {
    id: 2,
    name: 'Đã tiếp nhận',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    dotClass: 'bg-blue-500',
  },
  3: {
    id: 3,
    name: 'Đang kiểm tra',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    dotClass: 'bg-indigo-500',
  },
  4: {
    id: 4,
    name: 'Chờ linh kiện',
    badgeClass: 'bg-orange-50 text-orange-800 border-orange-200',
    dotClass: 'bg-orange-500',
  },
  5: {
    id: 5,
    name: 'Đang sửa chữa',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    dotClass: 'bg-sky-500',
  },
  6: {
    id: 6,
    name: 'Hoàn thành sửa',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  7: {
    id: 7,
    name: 'Đã bàn giao / Thu tiền',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
    dotClass: 'bg-teal-500',
  },
  8: {
    id: 8,
    name: 'Đã hủy',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    dotClass: 'bg-rose-500',
  },
};

export const ROLES = {
  ADMIN: 'Admin',
  TECHNICIAN: 'Technician',
  CUSTOMER: 'Customer',
};
