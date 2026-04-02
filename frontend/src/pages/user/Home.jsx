import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const Home = ({ contract, account }) => {
  const [elections, setElections] = useState([]);
  const [candidateForms, setCandidateForms] = useState({});
  const [pendingStatus, setPendingStatus] = useState({
    voters: {},
    candidates: {},
  });

  useEffect(() => {
    const fetchElections = async () => {
      if (!contract) return;
      try {
        const count = await contract.electionsCount();
        let elList = [];
        for (let i = 0; i < Number(count); i++) {
          const el = await contract.getElection(i);
          const isApproved = await contract.approvedElection(i);

          let isVoter = false;
          if (account) {
            isVoter = await contract.isVoter(i, account);
          }

          elList.push({
            id: i,
            title: el[0],
            startTime: Number(el[1]),
            endTime: Number(el[2]),
            isApproved,
            isVoter,
          });
        }
        setElections(elList);
      } catch (error) {
        console.error("Lỗi lấy danh sách:", error);
      }
    };
    fetchElections();
  }, [contract, account]);

  const requestVoter = async (id) => {
    try {
      const tx = await contract.requestVoter(id);
      await tx.wait();
      setPendingStatus((prev) => ({
        ...prev,
        voters: { ...prev.voters, [id]: true },
      }));
    } catch (error) {
      alert("Lỗi hoặc bạn đã gửi yêu cầu rồi!");
    }
  };

  const requestCandidate = async (id) => {
    const form = candidateForms[id];
    if (!form || !form.name || !form.party)
      return alert("Vui lòng nhập đầy đủ!");

    try {
      const tx = await contract.requestCandidate(id, form.name, form.party);
      await tx.wait();
      setPendingStatus((prev) => ({
        ...prev,
        candidates: { ...prev.candidates, [id]: true },
      }));
    } catch (error) {
      alert("Lỗi khi gửi yêu cầu ứng cử!");
    }
  };

  return (
    <div className="max-w-[1000px] mx-auto p-6 font-sans text-slate-900 mt-6">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-extrabold text-slate-900 mb-2">
          🗳️ Cổng Bầu Cử
        </h2>
        <p className="text-slate-600">
          Đăng ký tham gia các cuộc bầu cử đang diễn ra
        </p>
      </div>

      <div className="flex flex-col gap-6">
        {elections.map((el) => {
          // KIỂM TRA THỜI GIAN KẾT THÚC:
          // So sánh thời gian hiện tại (tính bằng giây) với el.endTime
          const currentTime = Math.floor(Date.now() / 1000);
          const isEnded = currentTime > el.endTime;

          return (
            <div
              key={el.id}
              className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
                <h3 className="text-xl font-bold text-sky-700">{el.title}</h3>

                {/* Thêm nhãn báo hiệu Đã Kết Thúc nếu quá thời gian */}
                {isEnded ? (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-600">
                    🛑 Đã kết thúc
                  </span>
                ) : (
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      el.isApproved
                        ? "bg-green-100 text-green-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {el.isApproved
                      ? "✅ Đã duyệt"
                      : "⏳ Hệ thống đang chờ duyệt"}
                  </span>
                )}
              </div>

              {/* NẾU CHƯA KẾT THÚC THÌ HIỂN THỊ KHU VỰC ĐĂNG KÝ */}
              {!isEnded ? (
                <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                  <h4 className="font-semibold text-slate-800 mb-3">
                    📝 Khu vực Đăng ký
                  </h4>

                  <div className="flex flex-col gap-4">
                    {/* Dòng 1: Cử tri */}
                    <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-slate-200">
                      <span className="text-sm font-medium">
                        Quyền Cử Tri (Voter)
                      </span>
                      {el.isVoter ? (
                        <span className="text-green-600 font-bold text-sm">
                          ✅ Đã là cử tri
                        </span>
                      ) : pendingStatus.voters[el.id] ? (
                        <span className="text-amber-600 font-bold text-sm">
                          ⏳ Đang chờ duyệt...
                        </span>
                      ) : (
                        <button
                          onClick={() => requestVoter(el.id)}
                          className="bg-sky-50 text-sky-600 border border-sky-200 px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-sky-100 transition"
                        >
                          🙋‍♂️ Xin cấp quyền
                        </button>
                      )}
                    </div>

                    {/* Dòng 2: Ứng viên */}
                    <div className="bg-white p-3 rounded-lg border border-slate-200">
                      <span className="text-sm font-medium block mb-2">
                        Quyền Ứng Cử Viên (Candidate)
                      </span>
                      {pendingStatus.candidates[el.id] ? (
                        <div className="text-center py-2 bg-amber-50 rounded-lg text-amber-600 font-bold text-sm border border-amber-100">
                          ⏳ Yêu cầu ứng cử của bạn đang chờ duyệt...
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Tên..."
                            onChange={(e) =>
                              setCandidateForms({
                                ...candidateForms,
                                [el.id]: {
                                  ...candidateForms[el.id],
                                  name: e.target.value,
                                },
                              })
                            }
                            className="flex-1 px-3 py-1.5 border rounded-lg text-sm"
                          />
                          <input
                            type="text"
                            placeholder="Đảng..."
                            onChange={(e) =>
                              setCandidateForms({
                                ...candidateForms,
                                [el.id]: {
                                  ...candidateForms[el.id],
                                  party: e.target.value,
                                },
                              })
                            }
                            className="flex-1 px-3 py-1.5 border rounded-lg text-sm"
                          />
                          <button
                            onClick={() => requestCandidate(el.id)}
                            className="bg-orange-500 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-orange-600 transition"
                          >
                            👔 Ứng cử
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                // NẾU ĐÃ KẾT THÚC THÌ HIỂN THỊ THÔNG BÁO NÀY THAY VÌ FORM ĐĂNG KÝ
                <div className="bg-slate-100 rounded-xl p-4 text-center text-slate-500 font-medium border border-slate-200">
                  Cuộc bầu cử này đã khép lại. Không thể gửi thêm yêu cầu.
                </div>
              )}

              {/* Nút Bỏ phiếu (Hoặc xem kết quả) */}
              {el.isApproved && el.isVoter && (
                <div className="mt-4 text-right">
                  <Link to={`/vote/${el.id}`}>
                    <button className="bg-green-500 text-white px-6 py-2 rounded-full font-bold shadow-md hover:bg-green-600 transition">
                      {isEnded ? "📊 Xem Kết Quả" : "🗳️ Vào Phòng Bỏ Phiếu"}
                    </button>
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Home;
