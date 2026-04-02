import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { loadContract } from "./utils/loadContract";

// Import LandingPage và Navbar
import LandingPage from "./pages/LandingPage";
import Navbar from "./components/Navbar";

// User Pages
import Home from "./pages/user/Home";
import Vote from "./pages/user/Vote";
import Result from "./pages/user/Result";
// Admin Pages
import Dashboard from "./pages/admin/Dashboard";
import Create from "./pages/admin/Create";
// Authority Pages
import Approve from "./pages/authority/Approve";
import History from "./pages/authority/History";

function App() {
  const [account, setAccount] = useState("");
  const [contract, setContract] = useState(null);
  const [role, setRole] = useState("Voter");

  const init = async () => {
    try {
      const data = await loadContract();
      if (data && data.account) {
        setAccount(data.account);
        setContract(data.contract);
        await checkRoles(data.contract, data.account);
      }
    } catch (error) {
      console.error("Chưa kết nối ví hoặc có lỗi:", error);
    }
  };

  useEffect(() => {
    // ĐÃ XÓA init() Ở ĐÂY: Hệ thống sẽ không tự động kết nối ví khi mở trang nữa.

    if (window.ethereum) {
      window.ethereum.on("accountsChanged", () => window.location.reload());
      window.ethereum.on("chainChanged", () => window.location.reload());
    }
  }, []);

  // Hàm kích hoạt MetaMask khi bấm nút ở LandingPage
  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("Vui lòng cài đặt ví MetaMask (hoặc ví Web3 tương tự)!");
      return;
    }
    try {
      // 1. Yêu cầu popup MetaMask bật lên để chọn ví
      await window.ethereum.request({ method: "eth_requestAccounts" });

      // 2. Sau khi xác nhận xong mới gọi init() để load dữ liệu
      await init();
    } catch (error) {
      console.error("Người dùng từ chối hoặc có lỗi khi kết nối ví:", error);
    }
  };

  const checkRoles = async (contractInstance, currentAccount) => {
    try {
      const adminAddr = await contractInstance.owner();
      const authAddr = await contractInstance.authority();
      const acc = currentAccount.toLowerCase();

      if (acc === adminAddr.toLowerCase()) setRole("Admin");
      else if (acc === authAddr.toLowerCase()) setRole("Authority");
      else setRole("Voter");
    } catch (error) {
      console.error("Lỗi phân quyền:", error);
    }
  };

  // NẾU CHƯA CÓ ACCOUNT: Hiển thị giao diện chào mừng (Luôn hiện ra đầu tiên)
  if (!account) {
    return <LandingPage connectWallet={connectWallet} />;
  }

  // NẾU ĐÃ KẾT NỐI VÍ: Hiển thị hệ thống ứng dụng chính
  return (
    <Router>
      <Navbar account={account} role={role} />
      <div className="bg-slate-50 min-h-screen">
        <Routes>
          {/* Public / User Routes */}
          <Route
            path="/"
            element={<Home contract={contract} account={account} />}
          />
          <Route
            path="/vote/:id"
            element={<Vote contract={contract} account={account} />}
          />
          <Route path="/result" element={<Result contract={contract} />} />

          {/* Admin Routes */}
          {role === "Admin" && (
            <>
              <Route
                path="/admin"
                element={<Dashboard contract={contract} />}
              />
              <Route
                path="/admin/create"
                element={<Create contract={contract} />}
              />
            </>
          )}

          {/* Authority Routes */}
          {role === "Authority" && (
            <>
              <Route
                path="/authority"
                element={<Approve contract={contract} />}
              />
              <Route
                path="/authority/history"
                element={<History contract={contract} />}
              />
            </>
          )}
        </Routes>
      </div>
    </Router>
  );
}

export default App;
