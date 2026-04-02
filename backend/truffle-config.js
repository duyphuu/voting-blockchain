module.exports = {
  networks: {
    // Cấu hình kết nối local (Ganache)
    development: {
      host: "127.0.0.1", // Địa chỉ Localhost (lấy từ ảnh)
      port: 7545, // Cổng RPC của Ganache (lấy từ ảnh)
      network_id: 1337, // Network ID của Ganache (lấy từ ảnh)
    },
  },

  compilers: {
    solc: {
      version: "0.8.0", // Giữ nguyên phiên bản compiler
    },
  },
};
