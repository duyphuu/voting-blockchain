import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const Vote = ({ contract, account }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [election, setElection] = useState(null);
  const [candidates, setCandidates] = useState([]);

  // Các state quản lý quyền hạn và trạng thái vote
  const [hasVoted, setHasVoted] = useState(false);
  const [isVoting, setIsVoting] = useState(false);
  const [isApprovedVoter, setIsApprovedVoter] = useState(false);
  const [isAuthority, setIsAuthority] = useState(false);

  useEffect(() => {
    const fetchVotingData = async () => {
      if (!contract) return;
      try {
        // 1. Lấy thông tin cuộc bầu cử
        const el = await contract.getElection(id);
        setElection({
          id,
          title: el[0],
          startTime: Number(el[1]),
          endTime: Number(el[2]),
          candidateCount: Number(el[3]),
        });

        // 2. Kiểm tra phân quyền và trạng thái của User hiện tại
        if (account) {
          // 2a. Kiểm tra xem User có phải là Authority (Admin) không
          try {
            const adminAddress = await contract.authority();
            setIsAuthority(
              adminAddress.toLowerCase() === account.toLowerCase(),
            );
          } catch (error) {
            console.warn("Không lấy được authority:", error);
          }

          // 2b. Kiểm tra xem User đã vote chưa
          try {
            const voted = await contract.hasVoted(id, account);
            setHasVoted(voted);
          } catch (error) {
            console.warn("Lỗi kiểm tra trạng thái vote:", error);
          }

          // 2c. Kiểm tra xem User đã được phê duyệt làm cử tri chưa
          try {
            // Sử dụng đúng hàm isVoter() từ Smart Contract của bạn
            const approvedStatus = await contract.isVoter(id, account);
            setIsApprovedVoter(approvedStatus);
          } catch (error) {
            console.warn("Chưa lấy được trạng thái phê duyệt cử tri:", error);
          }
        }

        // 3. Lấy danh sách ứng viên
        let candList = [];
        for (let i = 0; i < Number(el[3]); i++) {
          const cand = await contract.getCandidate(id, i);
          candList.push({
            id: i,
            name: cand[0],
            party: cand[1],
          });
        }
        setCandidates(candList);
      } catch (error) {
        console.error("Lỗi lấy dữ liệu bỏ phiếu:", error);
      }
    };
    fetchVotingData();
  }, [contract, id, account]);

  const handleVote = async (candidateId) => {
    if (!isApprovedVoter) {
      alert("❌ Bạn chưa được phê duyệt để tham gia cuộc bầu cử này.");
      return;
    }

    if (
      !window.confirm(
        "Bạn có chắc chắn muốn bầu cho ứng viên này? (Không thể thay đổi sau khi vote)",
      )
    )
      return;

    setIsVoting(true);
    try {
      const tx = await contract.vote(id, candidateId);
      await tx.wait();
      alert("🎉 Bỏ phiếu thành công! Cảm ơn bạn đã thực hiện quyền công dân.");
      setHasVoted(true);
    } catch (error) {
      console.error(error);
      alert("❌ Bỏ phiếu thất bại! Có thể đã xảy ra lỗi trên Blockchain.");
    }
    setIsVoting(false);
  };

  if (!election)
    return (
      <div className="text-center p-10 text-slate-500 font-bold">
        Đang tải phòng bỏ phiếu...
      </div>
    );

  const currentTime = Math.floor(Date.now() / 1000);
  const isBeforeStart = currentTime < election.startTime;
  const isAfterEnd = currentTime > election.endTime;
  const isVotingActive = !isBeforeStart && !isAfterEnd;

  return (
    <div className="max-w-4xl mx-auto p-6 font-sans text-slate-900 mt-8">
      {/* Nút quay lại */}
      <button
        onClick={() => navigate("/")}
        className="mb-6 text-slate-500 hover:text-slate-800 font-semibold flex items-center gap-2 transition-colors"
      >
        ⬅ Quay Lại Trang Chủ
      </button>

      {/* Thẻ thông tin bầu cử */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200 mb-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 to-emerald-600"></div>
        <h2 className="text-3xl font-extrabold text-slate-800 mb-4 tracking-tight">
          {election.title}
        </h2>

        <div className="flex flex-wrap gap-4 text-sm font-medium bg-slate-50 p-4 rounded-xl border border-slate-100">
          <div className="flex items-center gap-2 text-green-700 bg-green-100 px-3 py-1.5 rounded-lg">
            <span>🟢 Bắt đầu:</span>{" "}
            {new Date(election.startTime * 1000).toLocaleString("vi-VN")}
          </div>
          <div className="flex items-center gap-2 text-red-700 bg-red-100 px-3 py-1.5 rounded-lg">
            <span>🔴 Kết thúc:</span>{" "}
            {new Date(election.endTime * 1000).toLocaleString("vi-VN")}
          </div>
        </div>

        {/* CẢNH BÁO TRẠNG THÁI / QUYỀN HẠN CỦA USER */}
        <div className="mt-6">
          {isAuthority ? (
            <div className="p-4 bg-purple-50 text-purple-700 border border-purple-200 rounded-xl font-bold flex items-center gap-3">
              🛡️ Quản trị viên (Authority) không có quyền tham gia bỏ phiếu.
            </div>
          ) : hasVoted ? (
            <div className="p-4 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl font-bold flex items-center gap-3 text-lg">
              ✅ Bạn đã hoàn thành việc bỏ phiếu cho cuộc bầu cử này!
            </div>
          ) : !isApprovedVoter ? (
            <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-xl font-bold flex items-center gap-3">
              ❌ Tài khoản của bạn chưa được duyệt làm cử tri cho cuộc bầu cử
              này.
            </div>
          ) : isBeforeStart ? (
            <div className="p-4 bg-amber-50 text-amber-700 border border-amber-200 rounded-xl font-bold">
              ⏳ Cuộc bầu cử này chưa mở cửa. Vui lòng quay lại sau!
            </div>
          ) : isAfterEnd ? (
            <div className="p-4 bg-slate-100 text-slate-600 border border-slate-200 rounded-xl font-bold">
              🛑 Cuộc bầu cử đã kết thúc. Bạn không thể bỏ phiếu nữa.
            </div>
          ) : (
            <div className="p-4 bg-sky-50 text-sky-700 border border-sky-200 rounded-xl font-bold flex items-center gap-2">
              🗳️ Phòng bỏ phiếu đang mở. Hãy lựa chọn ứng viên của bạn!
            </div>
          )}
        </div>
      </div>

      {/* Danh sách ứng viên */}
      <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
        👥 Danh Sách Ứng Cử Viên
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {candidates.map((cand) => (
          <div
            key={cand.id}
            className={`bg-white p-6 rounded-2xl border ${hasVoted || !isApprovedVoter ? "border-slate-200 opacity-70" : "border-emerald-100 hover:border-emerald-400 hover:shadow-lg"} transition-all flex flex-col justify-between`}
          >
            <div>
              <div className="w-16 h-16 bg-slate-100 text-3xl flex items-center justify-center rounded-full mb-4">
                👤
              </div>
              <h4 className="text-2xl font-bold text-slate-900 mb-1">
                {cand.name}
              </h4>
              <p className="text-slate-500 font-medium mb-6 flex items-center gap-2">
                🏛️ Đảng phái/Tổ chức:{" "}
                <span className="text-slate-700 font-bold">{cand.party}</span>
              </p>
            </div>

            {/* Chỉ render nút Bầu Chọn nếu KHÔNG PHẢI là Authority */}
            {!isAuthority && (
              <button
                disabled={
                  hasVoted || !isVotingActive || isVoting || !isApprovedVoter
                }
                onClick={() => handleVote(cand.id)}
                className={`w-full py-3.5 rounded-xl font-bold text-lg transition-all ${
                  hasVoted || !isVotingActive || !isApprovedVoter
                    ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-md hover:shadow-emerald-500/40 hover:-translate-y-1"
                }`}
              >
                {isVoting
                  ? "⏳ Đang xử lý..."
                  : hasVoted
                    ? "Đã Bầu Chọn"
                    : "Bầu Chọn"}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Vote;
