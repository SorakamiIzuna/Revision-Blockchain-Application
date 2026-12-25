# Lecture 5 (Part 2): Smart Accounts, ERC-4337 and dApp Authentication

> **Nguồn:** `Lecture5-PartII.pdf` (43 slides) | **Môn học:** Blockchain and Applications (FIT - HCMUS)

## 1. Mục tiêu / Tổng quan
- Hiểu cách **Smart Account** tách rời *địa chỉ tài khoản* khỏi *khóa ký*, chuẩn **ERC-1271** (`isValidSignature`), **EIP-7702**, và kiến trúc **ERC-4337** (`UserOperation`, `Bundler`, `EntryPoint`, `Paymaster`).
- Phân tích **giới hạn ủy quyền (session keys)**, bẫy **ngân sách tích lũy khi `validate` trước `execute` ($V_1, V_2, E_1, E_2$)**, và cơ chế **recovery / upgrade**.
- Phân biệt rõ 3 hành động trong dApp: **Connect wallet**, **Sign in (SIWE — ERC-4361)** và **Approve spending / ERC-2612 Permit**.
- Nắm cách tích hợp **Passkeys (WebAuthn)** vào smart account và kiểm kê **quyền nào còn sống sau khi khôi phục owner**.

---

## 2. Smart Accounts, ERC-1271 & Kiến trúc ERC-4337

### 2.1. Tách tài khoản khỏi khóa ký & Chuẩn hợp đồng
- **Smart account** kiểm tra chính sách ủy quyền bằng mã code trước khi thực thi -> đổi khóa/khôi phục mà **giữ nguyên địa chỉ tài khoản `A`**.
- **EIP-7702:** Cho phép EOA ủy quyền thực thi cho code; *lưu ý:* khóa EOA gốc vẫn giữ quyền lực và phải nằm trong mô hình đe dọa.
- **ERC-1271 (`isValidSignature(hash, signature)`):** Giao diện *read-only* để dịch vụ off-chain xác minh chữ ký của contract account (kết quả phụ thuộc owners/threshold hiện tại). Khác với `validateUserOp` của ERC-4337.

### 2.2. Luồng thực thi ERC-4337
```
Wallet --(UserOp)--> Bundler --(transaction)--> EntryPoint --(sponsor check)--> Paymaster
                                                    |
                                           (validate -> execute)
                                                    v
                                             Smart Account A --(call)--> Target Contract
```
- **Các trường chính của `UserOperation`:** `sender` (địa chỉ smart account `A`, không phải khóa ký), `callData` (VD: `execute(Token, 0, transfer(Bob, 50))`), `nonce`, giới hạn gas/phí, `signature` *(phải ràng buộc cả call, nonce, fee limits, chain ID và EntryPoint)*.
- **Thứ tự bắt buộc trong `EntryPoint` (VD EntryPoint v0.8.0):** Xác minh (**validation**) toàn bộ bundle chạy **trước** thực thi (**execution**) -> với 2 thao tác, thứ tự là **$V_1, V_2, E_1, E_2$**.
- **3 kết quả khác nhau của `UserOp`:**

| Kết quả | Điều xảy ra | Hệ quả |
|---|---|---|
| **Validation fails** | Sai chữ ký, nonce hoặc prefunding | Bundler nên loại; lỗi validate on-chain có thể revert cả bundle |
| **Execution reverts** | Qua validate nhưng call nội bộ/target lỗi | Nếu bundle hoàn tất: **vẫn trừ gas** và **vẫn tiêu thụ nonce** |
| **Execution succeeds** | Call hợp lệ hoàn tất | Thay đổi state (có thể cấp quyền tương lai) |

*(Transaction receipt báo included **không đồng nghĩa** mọi `UserOp` trong bundle đều thành công.)*

- **Bundler:** Có thể mô phỏng (simulation phụ thuộc state lúc chạy), trì hoãn hoặc bỏ qua `UserOp`, nhưng **không thể** sửa tham số đã ký mà qua mặt account check hợp lệ.
- **Ai trả gas khi có Paymaster?** Bundler trả native asset cho giao dịch ngoài -> `EntryPoint` trừ tiền từ deposit của account hoặc **Paymaster** rồi trả cho beneficiary (bundler). *(VD: `80,000 gas × 20 gwei = 0.0016 ETH` — tài trợ chỉ **đổi người trả**, không xóa chi phí gas.)*
  - *Bài học (Unbounded Sponsor):* Paymaster chỉ giới hạn gas *mỗi `UserOp`* mà không có tổng ngân sách / điều kiện eligibility sẽ bị rút cạn bởi kẻ tạo hàng loạt tài khoản rẻ tiền -> giới hạn theo địa chỉ vô hiệu nếu không có chi phí tạo danh tính. **Account bảo vệ quyền user; Paymaster bảo vệ quỹ tài trợ.**

---

## 3. Delegation, Cumulative Limits, Recovery & Upgrades

- **Session key an toàn:** Phải ràng buộc chặt **contract + method + đối số (recipient)**, **ngân sách tích lũy theo chu kỳ**, **thời hạn (expiry)**, và **cấm thao tác quản trị** (thêm signer, nâng cấp contract, tự đổi quyền).
  - *Lỗi allowlist quá rộng:* Cho phép gọi *mọi hàm* trên token `T` -> khóa session gọi `approve(Mallory, largeAmount)` thay vì `transfer` nhỏ. (Cần kiểm soát cả lệnh batch/nested.)
- **Bẫy ngân sách tích lũy qua 2 thao tác ($V_1, V_2, E_1, E_2$):** Ngân sách ngày = `100`, `spent = 0`, 2 `UserOp` liên tiếp cùng xin `80`:
  - Nếu chỉ kiểm tra `spent + amount <= 100` ở pha **Validation** (không đặt chỗ/ghi nhận trước): `V1` thấy `0` (Pass), `V2` thấy `0` (Pass), sau đó `E1` chuyển `80` (`spent = 80`), `E2` chuyển tiếp `80` (`spent = 160` -> **vượt trần!**).
  - **Cách sửa:** Kiểm tra lại policy và **cập nhật `spent` trong pha Execution TRƯỚC khi gọi token ngoài** (nếu transfer lỗi cần revert để hoàn tác `spent`).
- **Recovery (2-of-3 guardian + delay 48h):**
  - *Lost key* (mất khóa -> cần khôi phục mà **không cần** khóa cũ) vs *Stolen key* (bị trộm -> kẻ gian có thể rút tiền trong lúc chờ delay hoặc hủy recovery nếu khóa cũ có quyền hủy). Delay chỉ có ích nếu có người phát hiện & phản ứng; **không chặn được guardian quorum độc hại**.
- **Upgrade authority:** Quyền nâng cấp mã account **vượt mặt mọi giới hạn chi tiêu** -> phải đặt dưới chính sách kiểm soát tương đương spending & recovery (hoặc dùng implementation cố định).
- *ERC-4337 không chuẩn hóa một cơ chế recovery/session duy nhất — đây là policy riêng của từng account.*

---

## 4. Xác thực dApp: Connect, SIWE & ERC-2612 Permit

| Hành động | Xác lập điều gì | Ai thực thi |
|---|---|---|
| **Connect wallet** | dApp đọc info tài khoản cho phép & gửi yêu cầu | Hệ thống quyền của wallet/provider |
| **Sign in (SIWE)** | Dịch vụ chấp nhận bằng chứng kiểm soát tài khoản & mở session | Backend dịch vụ |
| **Approve / Permit** | Cấp token allowance on-chain cho spender | Token contract |

*(Ngắt kết nối ví **không** tự động đóng session server hay hủy token allowance.)*

- **EIP-1193 context change:** Khi user phát sinh `accountsChanged` hoặc `chainChanged` giữa lúc thao tác -> dApp phải **hủy state phụ thuộc** (báo giá, địa chỉ contract, request đang chờ) và dựng lại đúng ngữ cảnh mới.
- **Sign-In with Ethereum (SIWE — ERC-4361, định dạng `ERC-191`):**
  1. Server tạo **challenge (nonce)** tươi -> Wallet hiện thông điệp gồm `domain, URI, account, chain ID, nonce, issuedAt, expirationTime` -> User ký -> Server kiểm tra mọi trường khớp yêu cầu chờ, xác thực chữ ký (EOA qua **ERC-191**, contract account qua **ERC-1271** trên đúng chain), **tiêu thụ nonce 1 lần duy nhất**, và cấp session.
  2. **One Challenge, One Login (chống race condition):** Phải chuyển trạng thái nonce từ `pending -> consumed` **nguyên tử (atomic)**; chỉ request thực hiện chuyển đổi này mới được tạo session. *(Tính ngẫu nhiên chống đoán; tiêu thụ 1 lần chống tái sử dụng — giải quyết 2 bài toán khác nhau.)*
- **ERC-2612 Permit (định dạng `EIP-712`):**
  - Cho phép ký **gasless** cấp allowance (`spender, value, nonce, deadline`) rồi relayer nộp lên chuỗi.
  - **Cảnh báo:** `deadline` của permit **chỉ giới hạn thời điểm nộp permit**, **KHÔNG tự hết hạn allowance** sau khi đã nộp thành công! *(Dù không tốn gas và hạn 5 phút, ký nhầm permit = mất toàn bộ số token đã cấp.)*

---

## 5. Passkeys (WebAuthn) & Vòng đời sau Recovery

- **Quy trình Passkey trong Smart Account:** `Enrollment` (ghi public key vào account) -> `Request` (dùng **UserOperation hash** làm WebAuthn challenge) -> `Authentication` (chữ ký assertion trên authenticator) -> `Account verification` (kiểm tra bằng **public key đã đăng ký**).
- **Những gì WebAuthn assertion phải ràng buộc:**
  1. **Operation:** `challenge` trả về khớp đúng `UserOp hash`.
  2. **Relying party:** Kiểm tra `RP ID hash` và `origin` (chống phishing khác tên miền; *lưu ý: trang hợp lệ bị chiếm quyền vẫn xin được lệnh độc hại*).
  3. **User interaction:** Cờ `user-presence` (UP) và `user-verification` (UV).
  4. **Credential:** Lược đồ ES256 dùng **P-256 ECDSA** (không phải `secp256k1` của EOA Ethereum).
  - *Rủi ro đồng bộ:* Passkey đồng bộ đám mây trên 2 thiết bị vẫn phụ thuộc chung vào 1 tài khoản cloud.
- **Thứ gì còn sống sau khi Recovery đổi `owner`?** *(Bài tập Phone Compromise)*

| Quyền cũ | Tự động vô hiệu khi đổi `owner`? | Việc cần làm thêm |
|---|---|---|
| **Owner credential cũ** | **Có** (chắc chắn đổi) | — |
| **Session key** | **Không** | Phải revoke tường minh hoặc tăng `policy version` |
| **Token allowance** (trên contract `T`) | **Không** | Account `A` phải gọi lệnh revoke/giảm allowance on-chain |
| **Web session** (trên dApp backend) | **Không** | Backend phải invalidate hoặc revalidate định kỳ |

---

## Tóm tắt nhanh (Key Takeaways)
1. **ERC-4337:** `UserOp -> Bundler -> EntryPoint -> (Paymaster) -> Smart Account`. Validation toàn bundle chạy **trước** Execution (**$V_1, V_2, E_1, E_2$**); tx included $\neq$ `UserOp` execution succeeded.
2. **Paymaster** phải tự đặt điều kiện eligibility & tổng ngân sách (giới hạn per-op / per-address không chống được tạo tài khoản rác).
3. **Ngân sách tích lũy session key** phải kiểm tra lại và cập nhật `spent` **trong pha Execution trước khi gọi external contract** (và allowlist phải chặn `method + args` để ngừa `approve`).
4. **Connect $\neq$ SIWE (`ERC-191`, atomic nonce consume) $\neq$ ERC-2612 Permit (`EIP-712`)**; `deadline` của permit không làm allowance tự hết hạn.
5. **WebAuthn/Passkeys** (P-256) gắn challenge vào `UserOp hash` + `RP ID/origin`; sau khi **recovery đổi `owner`**, **session key, token allowance và web session vẫn sống** nếu không thu hồi riêng.
