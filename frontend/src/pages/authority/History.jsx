import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const History = ({ contract }) => {
  const [activeTab, setActiveTab] = useState("elections"); // 'elections', 'candidates', 'voters'

  const [approvedElections, setApprovedElections] = useState([]);
  const [approvedCandidates, setApprovedCandidates] = useState([]);
  const [approvedVoters, setApprovedVoters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllHistory = async () => {
      if (!contract) return;
      try {
        setLoading(true);
        const count = await contract.electionsCount();
        let eList = [];
        let cList = [];
        let electionTitles = {};

        // 1. LẤY LỊCH SỬ BẦU CỬ & ỨNG VIÊN
        for (let i = 0; i < Number(count); i++) {
          const el = await contract.getElection(i);
          electionTitles[i] = el[0]; // Lưu lại title để dùng chung

          const isApproved = await contract.approvedElection(i);

          // Bầu cử đã duyệt
          if (isApproved) {
            eList.push({
              id: i,
              title: el[0],
              startTime: Number(el[1]),
              endTime: Number(el[2]),
              candidateCount: Number(el[3]),
            });
          }

          // Ứng viên đã duyệt (Trong contract của bạn, khi duyệt thì mới push vào mảng candidates)
          const cands = await contract.getCandidates(i);
          cands.forEach((c) => {
            cList.push({
              electionId: i,
              electionTitle: el[0],
              name: c.name,
              party: c.party,
            });
          });
        }

        setApprovedElections(eList.reverse());
        setApprovedCandidates(cList.reverse());

        // 2. LẤY LỊCH SỬ CỬ TRI (Thông qua Event Logs do contract không có hàm getVoters)
        try {
          // Tìm các event VoterApproved đã phát ra trên blockchain
          const voterFilter = contract.filters.VoterApproved();
          const voterEvents = await contract.queryFilter(voterFilter);

          const vList = voterEvents.map((event) => {
            // Lấy arguments từ event: event VoterApproved(uint electionId, address user)
            const eId = Number(event.args[0] || event.args.electionId);
            const address = event.args[1] || event.args.user;

            return {
              electionId: eId,
              electionTitle: electionTitles[eId] || `Bầu cử #${eId}`,
              address: address,
            };
          });

          // Lọc trùng lặp nếu có
          const uniqueVoters = vList.filter(
            (v, index, self) =>
              index ===
              self.findIndex(
                (t) => t.electionId === v.electionId && t.address === v.address,
              ),
          );

          setApprovedVoters(uniqueVoters.reverse());
        } catch (evtError) {
          console.warn(
            "Chưa thể quét Event Cử tri. Đảm bảo RPC của bạn hỗ trợ queryFilter.",
            evtError,
          );
        }
      } catch (error) {
        console.error("Lỗi lấy lịch sử:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllHistory();
  }, [contract]);

  return (
    <div className="max-w-6xl mx-auto p-6 font-sans text-slate-900 mt-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 border-b border-slate-200 pb-6 gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 mb-2">
            📜 Quản Lý Lịch Sử Phê Duyệt
          </h2>
          <p className="text-slate-600">
            Tra cứu các quyết định kiểm duyệt liên quan đến Bầu cử, Ứng viên và
            Cử tri
          </p>
        </div>
      </div>

      {/* TABS NAVIGATION */}
      <div className="flex gap-2 mb-6 bg-slate-100 p-1.5 rounded-xl inline-flex">
        <button
          onClick={() => setActiveTab("elections")}
          className={`px-5 py-2.5 rounded-lg font-bold text-sm transition-all ${activeTab === "elections" ? "bg-white text-amber-700 shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"}`}
        >
          🗳️ Bầu Cử ({approvedElections.length})
        </button>
        <button
          onClick={() => setActiveTab("candidates")}
          className={`px-5 py-2.5 rounded-lg font-bold text-sm transition-all ${activeTab === "candidates" ? "bg-white text-amber-700 shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"}`}
        >
          👔 Ứng Viên ({approvedCandidates.length})
        </button>
        <button
          onClick={() => setActiveTab("voters")}
          className={`px-5 py-2.5 rounded-lg font-bold text-sm transition-all ${activeTab === "voters" ? "bg-white text-amber-700 shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"}`}
        >
          🙋‍♂️ Cử Tri ({approvedVoters.length})
        </button>
      </div>

      {loading ? (
        <div className="text-center p-12 text-slate-500 font-bold bg-white rounded-2xl border border-slate-200">
          ⏳ Đang trích xuất dữ liệu từ Blockchain...
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              {/* HEADER THEO TAB */}
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm uppercase tracking-wider">
                  {activeTab === "elections" && (
                    <>
                      <th className="p-4 font-semibold">ID</th>
                      <th className="p-4 font-semibold">Tên Cuộc Bầu Cử</th>
                      <th className="p-4 font-semibold">Thời Gian Diễn Ra</th>
                      <th className="p-4 font-semibold text-center">
                        Tình Trạng
                      </th>
                      <th className="p-4 font-semibold text-center">
                        Hành Động
                      </th>
                    </>
                  )}
                  {activeTab === "candidates" && (
                    <>
                      <th className="p-4 font-semibold text-center">
                        Bầu Cử ID
                      </th>
                      <th className="p-4 font-semibold">Cuộc Bầu Cử</th>
                      <th className="p-4 font-semibold">Tên Ứng Viên</th>
                      <th className="p-4 font-semibold">Đảng / Tổ chức</th>
                    </>
                  )}
                  {activeTab === "voters" && (
                    <>
                      <th className="p-4 font-semibold text-center">
                        Bầu Cử ID
                      </th>
                      <th className="p-4 font-semibold">Cuộc Bầu Cử</th>
                      <th className="p-4 font-semibold">
                        Địa chỉ Ví (Address)
                      </th>
                    </>
                  )}
                </tr>
              </thead>

              {/* BODY THEO TAB */}
              <tbody className="divide-y divide-slate-100">
                {/* 1. HIỂN THỊ BẦU CỬ */}
                {activeTab === "elections" &&
                  (approvedElections.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="p-8 text-center text-slate-500"
                      >
                        Chưa có dữ liệu.
                      </td>
                    </tr>
                  ) : (
                    approvedElections.map((el) => {
                      const currentTime = Math.floor(Date.now() / 1000);
                      const isRunning =
                        currentTime >= el.startTime &&
                        currentTime <= el.endTime;
                      const isEnded = currentTime > el.endTime;

                      return (
                        <tr
                          key={el.id}
                          className="hover:bg-amber-50/50 transition-colors"
                        >
                          <td className="p-4 font-mono font-bold text-slate-500">
                            #{el.id}
                          </td>
                          <td className="p-4 font-bold text-slate-800">
                            {el.title}
                          </td>
                          <td className="p-4 text-sm text-slate-600">
                            <div>
                              <span className="text-green-600 font-medium">
                                Từ:
                              </span>{" "}
                              {new Date(el.startTime * 1000).toLocaleString(
                                "vi-VN",
                              )}
                            </div>
                            <div>
                              <span className="text-red-500 font-medium">
                                Đến:
                              </span>{" "}
                              {new Date(el.endTime * 1000).toLocaleString(
                                "vi-VN",
                              )}
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            {isRunning ? (
                              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>{" "}
                                Đang chạy
                              </span>
                            ) : isEnded ? (
                              <span className="bg-slate-200 text-slate-700 px-3 py-1 rounded-full text-xs font-bold">
                                Đã đóng
                              </span>
                            ) : (
                              <span className="bg-sky-100 text-sky-700 px-3 py-1 rounded-full text-xs font-bold">
                                Sắp mở
                              </span>
                            )}
                          </td>
                          <td className="p-4 text-center">
                            <Link
                              to={`/vote/${el.id}`}
                              className="text-amber-600 font-bold hover:text-amber-700 underline text-sm"
                            >
                              Xem phòng
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  ))}

                {/* 2. HIỂN THỊ ỨNG VIÊN */}
                {activeTab === "candidates" &&
                  (approvedCandidates.length === 0 ? (
                    <tr>
                      <td
                        colSpan="4"
                        className="p-8 text-center text-slate-500"
                      >
                        Chưa có dữ liệu.
                      </td>
                    </tr>
                  ) : (
                    approvedCandidates.map((cand, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-amber-50/50 transition-colors"
                      >
                        <td className="p-4 font-mono font-bold text-slate-500 text-center">
                          #{cand.electionId}
                        </td>
                        <td className="p-4 text-slate-600 text-sm font-semibold">
                          {cand.electionTitle}
                        </td>
                        <td className="p-4 font-bold text-slate-800 text-lg flex items-center gap-2">
                          👤 {cand.name}
                        </td>
                        <td className="p-4 text-sm text-slate-600">
                          <span className="bg-slate-100 px-3 py-1 rounded border border-slate-200 font-medium">
                            {cand.party}
                          </span>
                        </td>
                      </tr>
                    ))
                  ))}

                {/* 3. HIỂN THỊ CỬ TRI */}
                {activeTab === "voters" &&
                  (approvedVoters.length === 0 ? (
                    <tr>
                      <td
                        colSpan="3"
                        className="p-8 text-center text-slate-500"
                      >
                        Chưa có dữ liệu hoặc RPC không hỗ trợ Event logs.
                      </td>
                    </tr>
                  ) : (
                    approvedVoters.map((voter, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-amber-50/50 transition-colors"
                      >
                        <td className="p-4 font-mono font-bold text-slate-500 text-center">
                          #{voter.electionId}
                        </td>
                        <td className="p-4 text-slate-600 text-sm font-semibold">
                          {voter.electionTitle}
                        </td>
                        <td className="p-4">
                          <span className="font-mono text-sm bg-sky-50 text-sky-700 px-3 py-1.5 rounded-lg border border-sky-100">
                            {voter.address}
                          </span>
                        </td>
                      </tr>
                    ))
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default History;
