import React from "react";
import { Link } from "react-router-dom";

const Navbar = ({ account, role }) => {
  return (
    <nav className="bg-slate-900 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Menu Trái */}
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="text-xl font-bold text-sky-400 hover:text-sky-300 transition"
            >
              BlockVote
            </Link>

            <div className="flex gap-4 text-sm font-medium">
              <Link to="/" className="hover:text-sky-300">
                🏠 Trang Chủ
              </Link>
              <Link to="/result" className="hover:text-sky-300">
                📊 Xem Kết Quả
              </Link>

              {/* Menu cho Admin */}
              {role === "Admin" && (
                <div className="flex gap-4 border-l border-slate-700 pl-4 ml-2">
                  <Link
                    to="/admin"
                    className="text-indigo-400 hover:text-indigo-300"
                  >
                    Quản Lý Chung
                  </Link>
                  <Link
                    to="/admin/create"
                    className="text-indigo-400 hover:text-indigo-300"
                  >
                    Tạo Bầu Cử
                  </Link>
                </div>
              )}

              {/* Menu cho Authority */}
              {role === "Authority" && (
                <div className="flex gap-4 border-l border-slate-700 pl-4 ml-2">
                  <Link
                    to="/authority"
                    className="text-amber-400 hover:text-amber-300"
                  >
                    Duyệt Yêu Cầu
                  </Link>
                  <Link
                    to="/authority/history"
                    className="text-amber-400 hover:text-amber-300"
                  >
                    Lịch Sử Duyệt
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* User Info Phải */}
          <div className="flex items-center gap-3 text-sm">
            <span className="bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
              Quyền:{" "}
              <strong
                className={
                  role === "Admin"
                    ? "text-indigo-400"
                    : role === "Authority"
                      ? "text-amber-400"
                      : "text-green-400"
                }
              >
                {role}
              </strong>
            </span>
            <span className="bg-slate-800 px-3 py-1 rounded-full border border-slate-700 font-mono">
              {account
                ? `${account.substring(0, 6)}...${account.slice(-4)}`
                : "Chưa kết nối ví"}
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
