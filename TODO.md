# TODO - Cấu hình & Khởi chạy dự án Blockchain Voting

## Phần 1: Cấu trúc thư mục hiện tại
Dự án được chia tách rõ ràng Frontend và Backend:


BLOCKCHAIN-VOTING/
├── backend/                    <-- Chứa toàn bộ code Blockchain
│   ├── .vscode/
│   ├── build/contracts/        <-- Chứa file ABI (.json) sau khi compile
│   ├── contracts/              <-- Các file Smart Contract (.sol)
│   ├── migrations/             <-- Kịch bản deploy contract
│   ├── test/                   <-- File test
│   └── truffle-config.js       <-- Cấu hình Truffle
├── frontend/                 <-- Chứa toàn bộ code Giao diện (React/Vite)
│   ├── src/
│   │   ├── contracts/        <-- Nơi nhận file .json tự động sau khi compile từ backend
│   │   ├── index.css         <-- Cấu hình Tailwind (@tailwind base;...)
│   │   ├── App.jsx           <-- Code giao diện chính
│   │   └── ...
│   ├── package.json          
│   ├── postcss.config.js     
│   ├── tailwind.config.js    
│   └── vite.config.js        
├── package.json              <-- Package quản lý chung (nếu có)
└── TODO.md                   <-- File này
---
## Phần 2: Các bước khởi chạy dự án
```text
Dự án yêu cầu chạy song song cả Backend (Smart Contract) và Frontend (Giao diện React/Vite). Cần mở 2 cửa sổ Terminal.

### 1. Khởi chạy Backend (Terminal 1)
- [ ] Mở Terminal 1, di chuyển vào thư mục backend: `cd backend`
- [ ] Khởi động mạng blockchain local cục bộ (Truffle Develop): `truffle develop`
- [ ] Tại dấu nhắc `truffle(develop)>`, tiến hành biên dịch và deploy contract: `migrate --reset`
*(Lưu ý: Không tắt Terminal này, cứ để nó chạy ngầm. Sau lệnh migrate, file ABI sẽ tự động được đẩy sang thư mục `frontend/src/contracts`)*

### 2. Khởi chạy Frontend (Terminal 2)
- [ ] Mở thêm một Terminal thứ 2 (giữ nguyên Terminal 1 đang chạy).
- [ ] Di chuyển vào thư mục frontend: `cd frontend`
- [ ] Chạy server giao diện: `npm run dev`
- [ ] Truy cập vào đường link Localhost hiển thị trên Terminal (thường là `http://localhost:5173`) để mở giao diện web.

### 3. Kết nối Ví MetaMask
- [ ] Mở tiện ích MetaMask trên trình duyệt.
- [ ] Thêm mạng Localhost (thường là cổng 8545 hoặc 9545 tuỳ vào cài đặt Truffle của bạn).
- [ ] Copy `Private Key` của một tài khoản hiển thị trên Terminal 1 lúc chạy lệnh `truffle develop`.
- [ ] Chọn "Import Account" (Nhập tài khoản) trên MetaMask và dán Private Key vào để có tài khoản chứa sẵn ETH ảo.
- [ ] Tương tác với giao diện DApp!