const ElectionManager = artifacts.require("ElectionManager");

// Thêm tham số 'accounts' vào function để lấy danh sách ví từ Ganache
module.exports = function (deployer, network, accounts) {
  // Lấy ví thứ 2 trong Ganache (index 1) làm Authority
  const authorityAddress = accounts[1];

  // Truyền authorityAddress vào làm tham số thứ 2 của hàm deploy
  deployer.deploy(ElectionManager, authorityAddress);
};
