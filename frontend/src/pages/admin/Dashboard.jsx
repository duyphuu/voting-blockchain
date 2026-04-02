import React, { useEffect, useState } from "react";

const Dashboard = ({ contract }) => {
  const [elections, setElections] = useState([]);

  useEffect(() => {
    const fetchElections = async () => {
      if (!contract) return;
      try {
        const count = await contract.electionsCount();
        let elList = [];
        const currentTime = Math.floor(Date.now() / 1000);

        for (let i = 0; i < Number(count); i++) {
          const el = await contract.getElection(i);
          const isApproved = await contract.approvedElection(i);

          let statusStr = "";
          let statusColor = "";

          if (!isApproved) {
            statusStr = "Chờ Authority Duyệt";
            statusColor = "bg-amber-100 text-amber-700";
          } else if (currentTime < Number(el[1])) {
            statusStr = "Chưa Bắt Đầu";
            statusColor = "bg-slate-200 text-slate-700";
          } else if (
            currentTime >= Number(el[1]) &&
            currentTime <= Number(el[2])
          ) {
            statusStr = "Đang Diễn Ra";
            statusColor = "bg-green-100 text-green-700";
          } else {
            statusStr = "Đã Kết Thúc";
            statusColor = "bg-red-100 text-red-700";
          }

          elList.push({
            id: i,
            title: el[0],
            startTime: Number(el[1]),
            endTime: Number(el[2]),
            candidateCount: Number(el[3]),
            statusStr,
            statusColor,
          });
        }
        setElections(elList.reverse()); // Đảo ngược để bầu cử mới tạo lên đầu
      } catch (error) {
        console.error("Lỗi lấy dữ liệu:", error);
      }
    };
    fetchElections();
  }, [contract]);

  return (
    <div className="max-w-6xl mx-auto p-6 font-sans text-slate-900 mt-6">
      <div className="flex justify-between items-end mb-8 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 mb-2">
            📊 Bảng Điều Khiển (Admin)
          </h2>
          <p className="text-slate-600">
            Quản lý tổng quan tất cả các cuộc bầu cử trên hệ thống
          </p>
        </div>
        <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-bold border border-indigo-200">
          Tổng số: {elections.length} cuộc bầu cử
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm uppercase tracking-wider">
                <th className="p-4 font-semibold">ID</th>
                <th className="p-4 font-semibold">Tiêu đề</th>
                <th className="p-4 font-semibold">Thời gian</th>
                <th className="p-4 font-semibold text-center">Số Ứng Viên</th>
                <th className="p-4 font-semibold text-center">Trạng Thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {elections.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-500">
                    Chưa có dữ liệu. Hãy tạo cuộc bầu cử mới!
                  </td>
                </tr>
              ) : (
                elections.map((el) => (
                  <tr
                    key={el.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="p-4 font-mono font-bold text-slate-500">
                      #{el.id}
                    </td>
                    <td className="p-4 font-bold text-indigo-700">
                      {el.title}
                    </td>
                    <td className="p-4 text-sm text-slate-600">
                      <div>
                        <span className="text-green-600">Bắt đầu:</span>{" "}
                        {new Date(el.startTime * 1000).toLocaleString("vi-VN")}
                      </div>
                      <div>
                        <span className="text-red-500">Kết thúc:</span>{" "}
                        {new Date(el.endTime * 1000).toLocaleString("vi-VN")}
                      </div>
                    </td>
                    <td className="p-4 text-center font-bold text-lg">
                      {el.candidateCount}
                    </td>
                    <td className="p-4 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold inline-block ${el.statusColor}`}
                      >
                        {el.statusStr}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
