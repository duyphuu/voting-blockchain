import React, { useState } from "react";

const Create = ({ contract }) => {
  const [title, setTitle] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [candidates, setCandidates] = useState([{ name: "", party: "" }]);

  const addCandidate = () =>
    setCandidates([...candidates, { name: "", party: "" }]);

  const removeCandidate = (index) => {
    const newCandidates = [...candidates];
    newCandidates.splice(index, 1);
    setCandidates(newCandidates);
  };

  const handleCandidateChange = (index, field, value) => {
    const newCandidates = [...candidates];
    newCandidates[index][field] = value;
    setCandidates(newCandidates);
  };

  const createElection = async (e) => {
    e.preventDefault();
    try {
      const validCandidates = candidates.filter(
        (c) => c.name.trim() !== "" && c.party.trim() !== "",
      );
      if (validCandidates.length === 0)
        return alert("Vui lòng nhập ít nhất 1 ứng viên!");

      const startTime = Math.floor(new Date(start).getTime() / 1000);
      const endTime = Math.floor(new Date(end).getTime() / 1000);
      const nameArray = validCandidates.map((c) => c.name.trim());
      const partyArray = validCandidates.map((c) => c.party.trim());

      const tx = await contract.createElection(
        title,
        startTime,
        endTime,
        nameArray,
        partyArray,
      );
      await tx.wait();
      alert("🎉 Tạo cuộc bầu cử thành công!");

      setTitle("");
      setStart("");
      setEnd("");
      setCandidates([{ name: "", party: "" }]);
    } catch (error) {
      console.error(error);
      alert("❌ Lỗi khi tạo bầu cử! Đảm bảo bạn đang dùng ví Admin.");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4 font-sans text-slate-900">
      <div className="bg-white max-w-3xl w-full rounded-3xl shadow-xl border border-slate-100 p-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-50 mb-4 text-3xl">
            👑
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight mb-2">
            Khởi Tạo Bầu Cử
          </h2>
          <p className="text-slate-500 font-medium">
            Thiết lập cuộc bầu cử mới đưa lên Blockchain
          </p>
        </div>

        <form onSubmit={createElection} className="space-y-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-slate-700">
              📝 Tiêu đề cuộc bầu cử
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Bầu cử Trưởng thôn nhiệm kỳ 2026..."
              className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-slate-700">
                🕒 Thời gian bắt đầu
              </label>
              <input
                type="datetime-local"
                required
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-slate-700">
                🛑 Thời gian kết thúc
              </label>
              <input
                type="datetime-local"
                required
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <label className="text-sm font-bold text-slate-700 mb-4 block">
              👥 Danh sách Ứng cử viên ban đầu
            </label>
            <div className="space-y-3">
              {candidates.map((candidate, index) => (
                <div
                  key={index}
                  className="flex gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200"
                >
                  <input
                    type="text"
                    required
                    placeholder={`Tên ứng viên ${index + 1}`}
                    value={candidate.name}
                    onChange={(e) =>
                      handleCandidateChange(index, "name", e.target.value)
                    }
                    className="flex-1 px-4 py-2 bg-white border rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Đảng phái"
                    value={candidate.party}
                    onChange={(e) =>
                      handleCandidateChange(index, "party", e.target.value)
                    }
                    className="flex-1 px-4 py-2 bg-white border rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
                  />
                  {candidates.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeCandidate(index)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      ❌
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addCandidate}
              className="mt-4 w-full py-3 border-2 border-dashed border-indigo-300 text-indigo-600 font-semibold rounded-xl hover:bg-indigo-50 transition-colors"
            >
              ➕ Thêm Ứng Viên Khác
            </button>
          </div>

          <button
            type="submit"
            className="w-full mt-6 py-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-lg font-bold rounded-xl shadow-lg hover:-translate-y-1 transition-transform"
          >
            🚀 Đưa Lên Blockchain
          </button>
        </form>
      </div>
    </div>
  );
};

export default Create;
