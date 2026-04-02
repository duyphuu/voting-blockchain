import React, { useEffect, useState } from "react";

const Approve = ({ contract }) => {
  const [activeTab, setActiveTab] = useState("elections");

  const [pendingElections, setPendingElections] = useState([]);
  const [pendingCandidates, setPendingCandidates] = useState([]);
  const [pendingVoters, setPendingVoters] = useState([]);
  const [loading, setLoading] = useState(false);

  // Hàm load tất cả dữ liệu chờ duyệt
  const fetchAllPending = async () => {
    if (!contract) return;
    setLoading(true);

    let eList = [];
    let cList = [];
    let vList = [];
    let electionTitles = {};

    try {
      // BƯỚC 1: LẤY SỐ LƯỢNG BẦU CỬ
      const count = await contract.electionsCount();

      for (let i = 0; i < Number(count); i++) {
        // --- 1.1 Lấy thông tin Bầu cử ---
        try {
          const el = await contract.getElection(i);
          const elTitle = el.title || el[0] || `Bầu cử #${i}`;
          electionTitles[i] = elTitle;

          const isApproved = await contract.approvedElection(i);
          if (!isApproved) {
            eList.push({
              id: i,
              title: elTitle,
              startTime: Number(el.startTime || el[1] || 0),
              endTime: Number(el.endTime || el[2] || 0),
            });
          }
        } catch (e1) {
          console.error(`Lỗi đọc bầu cử ID ${i}:`, e1);
        }

        // --- 1.2 Lấy thông tin Ứng viên ---
        try {
          const approvedCands = await contract.getCandidates(i);

          let j = 0;
          let keepFetching = true;

          // Giới hạn tối đa 50 ứng viên mỗi cuộc bầu cử để tránh treo trình duyệt (Infinite Loop)
          while (keepFetching && j < 50) {
            try {
              const req = await contract.candidateRequests(i, j);

              // Hỗ trợ cả object lẫn array trả về từ tuple
              const reqName = req.name || req[0];
              const reqParty = req.party || req[1];
              const reqAddr = req.candidateAddr || req[2];

              // Nếu dữ liệu trống rỗng, tức là đã hết mảng (tuỳ cách contract viết)
              if (!reqName) {
                keepFetching = false;
                break;
              }

              // Kiểm tra xem đã duyệt chưa
              const alreadyApproved = approvedCands.some(
                (c) =>
                  (c.name || c[0]) === reqName &&
                  (c.party || c[1]) === reqParty,
              );

              if (!alreadyApproved) {
                cList.push({
                  electionId: i,
                  electionTitle: electionTitles[i],
                  requestId: j,
                  name: reqName,
                  party: reqParty,
                  address: reqAddr,
                });
              }
              j++;
            } catch (err) {
              // Bắt lỗi khi gọi quá index mảng candidateRequests
              keepFetching = false;
            }
          }
        } catch (e2) {
          console.error(`Lỗi quét ứng viên cho bầu cử ID ${i}:`, e2);
        }
      }

      // --- BƯỚC 2: QUÉT EVENT CỬ TRI (Tách biệt hoàn toàn để không ảnh hưởng bước 1) ---
      try {
        if (contract.filters.VoterRequested) {
          const voterFilter = contract.filters.VoterRequested();
          // Cẩn thận: Có thể giới hạn block từ block 0 đến "latest" nếu RPC lỗi
          const voterEvents = await contract.queryFilter(voterFilter);

          const uniqueRequests = [];
          const seen = new Set();

          for (let event of voterEvents) {
            const eId = Number(event.args.electionId || event.args[0]);
            const userAddress = event.args.user || event.args[1];
            const key = `${eId}-${userAddress}`;

            if (!seen.has(key)) {
              seen.add(key);
              const isPending = await contract.pendingVoters(eId, userAddress);
              if (isPending) {
                uniqueRequests.push({
                  electionId: eId,
                  electionTitle: electionTitles[eId] || `Bầu cử #${eId}`,
                  address: userAddress,
                });
              }
            }
          }
          vList = uniqueRequests;
        } else {
          console.warn("Contract không có event VoterRequested()");
        }
      } catch (evtErr) {
        console.warn(
          "Lỗi quét Event cử tri (RPC không hỗ trợ filter):",
          evtErr,
        );
      }
    } catch (error) {
      console.error("Lỗi mạng lõi khi lấy danh sách chờ duyệt:", error);
    } finally {
      // Luôn luôn cập nhật UI dù thành công hay lỗi
      setPendingElections(eList.reverse());
      setPendingCandidates(cList.reverse());
      setPendingVoters(vList.reverse());
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllPending();
  }, [contract]);

  // ================= CÁC HÀM XỬ LÝ PHÊ DUYỆT =================

  const handleApproveElection = async (id) => {
    try {
      const tx = await contract.approveElection(id);
      await tx.wait();
      alert(`✅ Đã phê duyệt cuộc bầu cử ID: ${id}`);
      fetchAllPending();
    } catch (error) {
      console.error("Lỗi duyệt bầu cử:", error);
      alert("❌ Lỗi duyệt bầu cử! Vui lòng kiểm tra quyền Authority.");
    }
  };

  const handleApproveCandidate = async (electionId, requestId) => {
    try {
      const tx = await contract.approveCandidate(electionId, requestId);
      await tx.wait();
      alert(`✅ Đã phê duyệt ứng cử viên!`);
      fetchAllPending();
    } catch (error) {
      console.error("Lỗi duyệt ứng viên:", error);
      alert("❌ Lỗi duyệt ứng viên!");
    }
  };

  const handleApproveVoter = async (electionId, address) => {
    try {
      const tx = await contract.approveVoter(electionId, address);
      await tx.wait();
      alert(`✅ Đã cấp quyền cử tri cho ví: ${address.substring(0, 6)}...`);
      fetchAllPending();
    } catch (error) {
      console.error("Lỗi duyệt cử tri:", error);
      alert("❌ Lỗi duyệt cử tri!");
    }
  };

  // ================= GIAO DIỆN =================

  return (
    <div className="max-w-5xl mx-auto p-6 font-sans text-slate-900 mt-6">
      <div className="flex items-center gap-4 mb-8 border-b border-slate-200 pb-5">
        <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center text-2xl shadow-sm border border-amber-200">
          ⚖️
        </div>
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 mb-1">
            Trung Tâm Kiểm Duyệt
          </h2>
          <p className="text-slate-600">
            Xử lý các yêu cầu từ hệ thống: Bầu cử, Ứng viên và Cử tri
          </p>
        </div>
      </div>

      <div className="flex gap-2 mb-6 bg-slate-100 p-1.5 rounded-xl inline-flex overflow-x-auto max-w-full">
        <button
          onClick={() => setActiveTab("elections")}
          className={`px-5 py-2.5 rounded-lg font-bold text-sm whitespace-nowrap transition-all ${activeTab === "elections" ? "bg-white text-amber-700 shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"}`}
        >
          🗳️ Bầu Cử ({pendingElections.length})
        </button>
        <button
          onClick={() => setActiveTab("candidates")}
          className={`px-5 py-2.5 rounded-lg font-bold text-sm whitespace-nowrap transition-all ${activeTab === "candidates" ? "bg-white text-amber-700 shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"}`}
        >
          👔 Ứng Viên ({pendingCandidates.length})
        </button>
        <button
          onClick={() => setActiveTab("voters")}
          className={`px-5 py-2.5 rounded-lg font-bold text-sm whitespace-nowrap transition-all ${activeTab === "voters" ? "bg-white text-amber-700 shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"}`}
        >
          🙋‍♂️ Cử Tri ({pendingVoters.length})
        </button>
        <button
          onClick={fetchAllPending}
          className="ml-auto px-4 py-2 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-lg text-sm font-bold transition-all flex items-center gap-1"
        >
          🔄 Làm mới
        </button>
      </div>

      {loading ? (
        <div className="text-center p-12 text-slate-500 font-bold bg-white rounded-2xl border border-slate-200">
          ⏳ Đang đồng bộ dữ liệu từ Blockchain...
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {activeTab === "elections" &&
            (pendingElections.length === 0 ? (
              <EmptyState message="Không có cuộc bầu cử nào đang chờ duyệt!" />
            ) : (
              pendingElections.map((el) => (
                <RequestCard
                  key={el.id}
                  badge="Bầu cử"
                  title={el.title}
                  id={el.id}
                  details={[
                    `Bắt đầu: ${new Date(el.startTime * 1000).toLocaleString("vi-VN")}`,
                    `Kết thúc: ${new Date(el.endTime * 1000).toLocaleString("vi-VN")}`,
                  ]}
                  onApprove={() => handleApproveElection(el.id)}
                />
              ))
            ))}

          {activeTab === "candidates" &&
            (pendingCandidates.length === 0 ? (
              <EmptyState message="Không có hồ sơ ứng cử viên nào đang chờ!" />
            ) : (
              pendingCandidates.map((cand, idx) => (
                <RequestCard
                  key={idx}
                  badge="Ứng viên"
                  title={`👤 ${cand.name}`}
                  id={`Bầu cử #${cand.electionId}`}
                  details={[
                    `Đảng/Tổ chức: ${cand.party}`,
                    `Thuộc cuộc bầu cử: ${cand.electionTitle}`,
                    `Ví ứng viên: ${cand.address}`,
                  ]}
                  onApprove={() =>
                    handleApproveCandidate(cand.electionId, cand.requestId)
                  }
                />
              ))
            ))}

          {activeTab === "voters" &&
            (pendingVoters.length === 0 ? (
              <EmptyState message="Không có người dân nào đang xin cấp quyền cử tri!" />
            ) : (
              pendingVoters.map((voter, idx) => (
                <RequestCard
                  key={idx}
                  badge="Cử tri"
                  title={`Ví: ${voter.address}`}
                  id={`Bầu cử #${voter.electionId}`}
                  details={[
                    `Xin cấp quyền bỏ phiếu cho:`,
                    `🎯 ${voter.electionTitle}`,
                  ]}
                  onApprove={() =>
                    handleApproveVoter(voter.electionId, voter.address)
                  }
                />
              ))
            ))}
        </div>
      )}
    </div>
  );
};

// Component con giữ nguyên
const RequestCard = ({ badge, title, id, details, onApprove }) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 hover:shadow-md transition-all">
    <div className="flex-1 overflow-hidden">
      <div className="flex items-center gap-3 mb-2">
        <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-1 rounded-md">
          {badge}
        </span>
        <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2.5 py-1 rounded-md">
          ID: {id}
        </span>
      </div>
      <h3 className="text-xl font-bold text-slate-800 mb-3 truncate">
        {title}
      </h3>
      <div className="text-sm text-slate-600 flex flex-col gap-1 bg-slate-50 p-3 rounded-lg border border-slate-100">
        {details.map((text, i) => (
          <p key={i} className="truncate">
            {text}
          </p>
        ))}
      </div>
    </div>
    <div className="w-full md:w-auto flex flex-col gap-2 shrink-0">
      <button
        onClick={onApprove}
        className="w-full md:w-40 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-bold py-2.5 px-4 rounded-xl shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 hover:-translate-y-0.5 transition-all"
      >
        ✅ Phê Duyệt
      </button>
      <button
        onClick={() => alert("Chức năng từ chối đang được cập nhật!")}
        className="w-full md:w-40 bg-white text-slate-500 border border-slate-300 font-bold py-2.5 px-4 rounded-xl hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all"
      >
        ❌ Từ Chối
      </button>
    </div>
  </div>
);

const EmptyState = ({ message }) => (
  <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-slate-300">
    <div className="text-5xl mb-4 opacity-50">🎉</div>
    <h3 className="text-xl font-bold text-slate-700 mb-2">{message}</h3>
    <p className="text-slate-500">Tất cả yêu cầu đã được xử lý xong!</p>
  </div>
);

export default Approve;
