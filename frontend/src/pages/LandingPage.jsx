import React from 'react';

const LandingPage = ({ connectWallet }) => {
  return (
    // Nền tối gradient bao phủ toàn màn hình
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950 font-sans p-4">
      
      {/* Thẻ Glassmorphism (Kính mờ) */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 p-8 md:p-12 rounded-[24px] text-center shadow-2xl max-w-lg w-full transform transition-all duration-700 animate-[fadeIn_1s_ease-in-out]">
        
        <div className="text-6xl mb-6">🗳️</div>
        
        {/* Tiêu đề gradient */}
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent mb-2">
          V-Vote
        </h1>
        
        <p className="text-lg text-slate-400 font-medium mt-2 mb-8">
          Hệ Thống Bầu Cử Cốt Lõi Blockchain
        </p>
        
        <p className="text-slate-300 text-base leading-relaxed mb-10">
          Minh bạch tuyệt đối. An toàn tối đa. Tương lai của nền dân chủ số.
        </p>
        
        {/* Nút bấm kết nối ví */}
        <button 
          onClick={connectWallet}
          className="bg-gradient-to-br from-blue-500 to-indigo-500 text-white border-none py-4 px-8 text-lg font-semibold rounded-xl cursor-pointer transition-all duration-300 shadow-[0_4px_15px_rgba(59,130,246,0.4)] hover:-translate-y-1 hover:shadow-[0_6px_20px_rgba(59,130,246,0.6)] w-full sm:w-auto"
        >
          Kết Nối Ví Web3
        </button>

      </div>
    </div>
  );
};

export default LandingPage;