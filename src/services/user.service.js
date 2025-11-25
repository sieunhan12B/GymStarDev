
import { http } from "./config";

export const userService = {
  getAll: async () => {
    try {
      return await http.get(
        "/QuanLyNguoiDung/LayDanhSachNguoiDung?page=0&limit=0"
      );
    } catch (error) {
      console.error("Lỗi trong userService:", error);
      throw error;
    }
  },

  updateInfo: async (id, data) => {
    try {
      return await http.put(`/QuanLyNguoiDung/CapNhatThongTin/${id}`, data);
    } catch (error) {
      console.error("Lỗi cập nhật thông tin người dùng:", error);
      throw error;
    }
  },

  updateStatus: async (id, data) => {
    try {
      return await http.put(`/QuanLyNguoiDung/CapNhatTrangThai/${id}`, data);
    } catch (error) {
      console.error("Lỗi cập nhật trạng thái người dùng:", error);
      throw error;
    }
  },
};
