import { ethers } from "ethers";
// Import file JSON bạn vừa copy ở Bước 1
import ElectionManagerJSON from "../contracts/ElectionManager.json";

export const loadContract = async () => {
  // Kiểm tra xem trình duyệt có cài MetaMask chưa
  if (!window.ethereum) {
    alert("Vui lòng cài đặt MetaMask!");
    return null;
  }

  try {
    // Yêu cầu người dùng kết nối ví
    await window.ethereum.request({ method: "eth_requestAccounts" });

    // Khởi tạo provider từ MetaMask (Dùng ethers v6)
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const account = await signer.getAddress();

    // Lấy Network ID hiện tại (Ganache là 1337)
    const network = await provider.getNetwork();
    const networkId = network.chainId.toString();

    // Lấy địa chỉ contract từ file JSON dựa trên networkId
    const deployedNetwork = ElectionManagerJSON.networks[networkId];

    if (!deployedNetwork) {
      alert(
        "Smart contract chưa được deploy lên mạng này. Hãy kiểm tra lại MetaMask đang trỏ về Ganache chưa!",
      );
      return null;
    }

    // Khởi tạo đối tượng Contract
    const contract = new ethers.Contract(
      deployedNetwork.address,
      ElectionManagerJSON.abi,
      signer,
    );

    return { contract, account };
  } catch (error) {
    console.error("Lỗi khi kết nối contract:", error);
    return null;
  }
};
