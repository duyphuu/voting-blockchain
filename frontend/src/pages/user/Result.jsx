import React, { useEffect, useState } from "react";

const Result = ({ contract }) => {
  const [electionsData, setElectionsData] = useState([]);

  useEffect(() => {
    const fetchResults = async () => {
      if (!contract) return;
      try {
        const count = await contract.electionsCount();
        let allData = [];

        for (let i = 0; i < Number(count); i++) {
          const isApproved = await contract.approvedElection(i);
          if (!isApproved) continue; // Bỏ qua nếu chưa được duyệt

          const el = await contract.getElection(i);
          const candCount = Number(el[3]);

          let candidates = [];
          let totalVotes = 0;
          let highestVote = 0;

          // Lấy ứng viên và đếm tổng số phiếu
          for (let j = 0; j < candCount; j++) {
            const cand = await contract.getCandidate(i, j);
            const votes = Number(cand[2]); // Giả sử cand[2] là voteCount
            totalVotes += votes;
            if (votes > highestVote) highestVote = votes;

            candidates.push({
              id: j,
              name: cand[0],
              party: cand[1],
              voteCount: votes,
            });
          }

          // Sắp xếp ứng viên từ phiếu cao xuống thấp
          candidates.sort((a, b) => b.voteCount - a.voteCount);

          allData.push({
            id: i,
            title: el[0],
            endTime: Number(el[2]),
            totalVotes,
            highestVote,
            candidates,
          });
        }
        setElectionsData(allData.reverse());
      } catch (error) {
        console.error("Lỗi tải kết quả:", error);
      }
    };
    fetchResults();
  }, [contract]);

  return (
    <div className="max-w-5xl mx-auto p-6 font-sans text-slate-900 mt-6">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">
          📊 Bảng Vàng Kết Quả
        </h2>
        <p className="text-lg text-slate-600">
          Trực quan hóa dữ liệu phiếu bầu từ mạng lưới Blockchain
        </p>
      </div>

      <div className="flex flex-col gap-10">
        {electionsData.length === 0 ? (
          <div className="text-center p-10 bg-white rounded-2xl shadow-sm border border-slate-200 text-slate-500">
            Chưa có dữ liệu kết quả nào.
          </div>
        ) : (
          electionsData.map((el) => {
            const isEnded = Math.floor(Date.now() / 1000) > el.endTime;

            return (
              <div
                key={el.id}
                className="bg-white rounded-3xl p-8 shadow-md border border-slate-100"
              >
                {/* Header Kết quả */}
                <div className="flex flex-wrap justify-between items-end border-b border-slate-100 pb-4 mb-6 gap-4">
                  <div>
                    <h3 className="text-2xl font-bold text-sky-800 mb-2">
                      {el.title}
                    </h3>
                    <div className="flex gap-3">
                      <span
                        className={`px-3 py-1 text-xs font-bold rounded-md ${isEnded ? "bg-slate-200 text-slate-700" : "bg-green-100 text-green-700 animate-pulse"}`}
                      >
                        {isEnded ? "🛑 Đã chốt kết quả" : "🟢 Đang diễn ra"}
                      </span>
                      <span className="bg-sky-50 text-sky-700 px-3 py-1 text-xs font-bold rounded-md border border-sky-100">
                        Tổng phiếu: {el.totalVotes}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Danh sách thanh tiến trình */}
                <div className="space-y-6">
                  {el.candidates.map((cand, index) => {
                    // Tính phần trăm phiếu bầu
                    const percentage =
                      el.totalVotes > 0
                        ? ((cand.voteCount / el.totalVotes) * 100).toFixed(1)
                        : 0;
                    // Kiểm tra xem có phải là người dẫn đầu không
                    const isWinner =
                      cand.voteCount === el.highestVote && cand.voteCount > 0;

                    return (
                      <div key={cand.id} className="relative">
                        <div className="flex justify-between items-end mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-lg text-slate-800">
                              {cand.name}
                            </span>
                            <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                              ({cand.party})
                            </span>
                            {isWinner && isEnded && (
                              <span
                                className="text-xl"
                                title="Người chiến thắng"
                              >
                                🏆
                              </span>
                            )}
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-sky-600 text-lg">
                              {cand.voteCount}
                            </span>
                            <span className="text-sm text-slate-500 ml-1">
                              phiếu
                            </span>
                          </div>
                        </div>

                        {/* Thanh Progress Bar */}
                        <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden shadow-inner">
                          <div
                            className={`h-4 rounded-full transition-all duration-1000 ease-out ${
                              isWinner
                                ? "bg-gradient-to-r from-sky-400 to-blue-600"
                                : "bg-slate-300"
                            }`}
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <div className="text-right text-xs text-slate-400 mt-1 font-mono">
                          {percentage}%
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Result;
