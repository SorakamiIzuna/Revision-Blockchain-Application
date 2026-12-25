# Lecture 5 (Part 1): Keys, Wallets and Custody (Khóa, Ví & Quyền lưu ký)

> **Nguồn:** `Lecture5-PartI.pdf` (48 slides) | **Môn học:** Blockchain and Applications (FIT - HCMUS)

## 1. Mục tiêu / Tổng quan
- Phân biệt rạch ròi **xác thực chữ ký (signature verification)** và **ủy quyền chi tiêu (spending authority)**; hiểu các lớp chống replay/thay thế (effect, `nonce`, `domain` EIP-712, `deadline`).
- Nắm vững kiến trúc ví **HD (BIP-39 + BIP-32)**: dẫn xuất non-hardened vs hardened, và lỗ hổng lộ **`xpub` + 1 child private key**.
- Hiểu quy trình **khôi phục & khám phá địa chỉ** (BIP-44 vs BIP-84, script descriptors, **gap limit**).
- Phân tích **Custody & Shared Control**: hardware wallet trust boundary, tấn công ERC-20 `approve` không cần trộm khóa, **on-chain multisig** vs **threshold signing (MPC)** vs **split backup**, và miền lỗi độc lập (*failure domains*).

---

## 2. Chữ ký số & Quyền chi tiêu (Signatures & Spending Authority)

### 2.1. Ví, Khóa, Địa chỉ & Trạng thái
- **Wallet software** chỉ khám phá số dư, dựng yêu cầu và quản lý ký; **trạng thái tài sản nằm trên sổ cái** (cài lại ví không đổi state).
- **Quy trình ủy quyền:** `Wallet (constructs request) -> Signer (signs) -> Verifier (checks signature + current state S) -> Ledger (updates state)`.
- **Ethereum:**
  - EOA `public key Q = (x, y)` (64 byte không nén, bỏ prefix):
    $$A = \text{last20}\big(\text{Keccak256}(x \parallel y)\big)$$
  - **EIP-55:** Dùng chữ hoa/thường làm checksum phát hiện lỗi nhập liệu; không đổi 20 byte nền và không xác thực ai sở hữu địa chỉ.
  - **Ví dụ EOA:** Alice có `3 ETH`, `nonce = 7`, gửi `1 ETH` (phí `0.002 ETH`, kèm `chain ID` EIP-155) -> còn `1.998 ETH`, `nonce = 8`. Gửi lại tx cũ thất bại ở **kiểm tra nonce** (dù chữ ký vẫn hợp lệ về mặt toán học).
  - *Contract account* cũng có địa chỉ 20 byte, nhưng **mã code** quyết định quyền ủy quyền.
- **Bitcoin (UTXO):**
  - Chi tiêu các output cũ và thường tạo *output người nhận + change output* -> khi khôi phục ví phải quét cả **change addresses** lẫn **receiving addresses**.
  - **P2WPKH** (commit hash khóa công khai) vs **P2WSH** (commit hash script, hỗ trợ nhiều người ký). Tiền tố `bc1q` tự nó không phân biệt hai loại này.

### 2.2. Verification $\neq$ Authorization & Bảo vệ chống Replay
$$\text{Accept}(m, \sigma, S) = \text{Verify}(pk, m, \sigma) \land \text{Policy}(pk, m, S)$$
- Chữ ký chỉ chứng minh khóa đó đã ký chuỗi byte đó — **không chứng minh người dùng hiểu ý nghĩa** (yêu cầu độc hại vẫn có thể mang chữ ký hợp lệ).
- **Lỗi Replay điển hình:** Hợp đồng chấp nhận chữ ký `Pay(Bob, 50)` nhưng không lưu bản ghi đã sử dụng -> relayer gửi lại nhiều lần rút sạch tiền mà **không cần giả mạo chữ ký**.
- **Ràng buộc yêu cầu đúng mục đích — `Pay(recipient, amount, nonce, deadline)`:**

| Thành phần | Mục đích bảo vệ |
|---|---|
| `recipient`, `amount` | Ràng buộc hiệu ứng thực thi (hợp đồng **phải dùng đúng giá trị đã ký**, không lấy từ caller) |
| `nonce` | Ràng buộc **1 lần dùng**; kiểm tra & tiêu thụ nguyên tử (*atomically*) cùng lúc thanh toán |
| `domain` (**EIP-712**) | Ràng buộc ứng dụng & chuỗi (`chain ID`, `verifying contract`) để chống **cross-contract / cross-chain replay** |
| `deadline` | Giới hạn thời gian chấp nhận *(riêng `deadline` vẫn cho phép replay nhiều lần trước khi hết hạn)* |

- **Lưu ý EIP-712:** Hỗ trợ hiển thị dữ liệu có cấu trúc (*typed data*), nhưng **không tự động** kiểm tra `nonce` hay policy — ứng dụng phải tự thực thi.
- *Bài học bài tập (Incomplete Payment Request):* Nếu chỉ ký `Pay(amount, nonce)` mà `recipient` lấy từ caller và thiếu `domain` -> relayer có thể (1) **thay thế người nhận (*recipient substitution*)** bằng địa chỉ của chính mình, và (2) **cross-contract replay** sang hợp đồng khác dùng cùng format.

---

## 3. Ví HD (Hierarchical Deterministic Wallets) & Sao lưu

### 3.1. Chuỗi dẫn xuất BIP-39 $\to$ BIP-32
```
Entropy + Checksum -> BIP-39 Mnemonic (12/24 từ)
                   --(+ Optional Passphrase, PBKDF2)--> 64-byte Seed
                   --(BIP-32)--> Master Key & Descendants
```
- **Ưu & nhược điểm HD:** Một bản sao lưu gốc khôi phục được mọi khóa tương lai; nhưng **lộ root secret = lộ toàn bộ mọi nhánh**.
- **Phân biệt 3 khái niệm hay nhầm:**
  - *Mnemonic checksum:* Phát hiện gõ sai vài từ; **không mã hóa** bản sao lưu.
  - *BIP-39 passphrase:* Tham gia trực tiếp vào PBKDF2 -> gõ sai thường sinh ra **ví hợp lệ khác** chứ không báo lỗi. (Passphrase yếu không cứu được nếu mnemonic bị lộ.)
  - *Wallet password / PIN:* Bảo vệ bản sao cục bộ hoặc thiết bị.

### 3.2. Extended Keys & Dẫn xuất Non-hardened vs Hardened
- **Extended keys:** Private `(k, c)`, Public `(K, c)` với $K = kG$, `c` là *chain code* (được **đưa công khai vào `xpub`**, không phải bí mật sau khi chia sẻ `xpub`).
- **Non-hardened derivation (chỉ số $i$ không có dấu `'`):** Tính offset $\delta_i$ và chain code mới từ `HMAC(key=c_p, data=K_p || i)`:
  $$k_i = (k_p + \delta_i) \bmod n, \qquad K_i = K_p + \delta_i G$$
  -> Máy chủ hóa đơn online dùng `xpub` để sinh địa chỉ nhận ($K_i$), còn ví offline giữ khóa ký ($k_i$).
- **Tấn công lộ `xpub` + 1 child private key $k_i$:**
  - Từ `xpub` kẻ tấn công có $(K_p, c_p)$ -> tính lại $\delta_i$ -> khôi phục **khóa bí mật cha**:
    $$k_p = k_i - \delta_i \pmod n$$
  - Vì đã biết $c_p$, kẻ tấn công có toàn bộ extended private key cha -> **lộ mọi khóa con cháu (gồm cả change và địa chỉ tương lai)**.
- **Hardened derivation (ký hiệu `'`):** Đưa **khóa bí mật cha $k_p$** vào HMAC -> `xpub` cha **không thể** tính offset hay public key con. *Chi phí:* dịch vụ watch-only không sinh được nhánh hardened từ `xpub` cha.
- **Đọc đường dẫn BIP-84:** `m / 84' / 0' / 0' / 0 / 17`
  - `84'`: native SegWit (BIP-84) | `0'`: coin type Bitcoin *(khác `chain ID` Ethereum)* | `0'`: Account 0 (hardened boundary) | `0`: nhánh nhận (`1` là nhánh change) | `17`: address index.
- *Bài học bài tập (Scope of Key Leak):* Lộ `xpub` của `m/84'/0'/0'` + private key `m/84'/0'/0'/0/17` -> kẻ tấn công khôi phục toàn bộ nhánh `0` rồi lên **toàn bộ account `0'`**, nhưng **bị chặn bởi biên hardened nên không sang được account `1'`**. Xóa key đã lộ không thu hồi được quyền ký -> bắt buộc di chuyển tiền ngay.

---

## 4. Khôi phục ví & Khám phá địa chỉ (Restoration & Discovery)

- **4 bước bắt buộc khi khôi phục:** (1) Đúng Seed (mnemonic + passphrase); (2) Đúng phân cấp đường dẫn (`path`); (3) Đúng quy ước địa chỉ/script và mạng; (4) Quét đủ lịch sử nhánh **receiving** lẫn **change**. *(Qua checksum hay thấy số dư 0 đều chưa kết luận được bước nào đúng/sai.)*
- **Path & Script type phải khớp:**
  - **BIP-44** (`m/44'/0'/a'`) $\to$ **P2PKH** (legacy)
  - **BIP-84** (`m/84'/0'/a'`) $\to$ **P2WPKH** (native SegWit)
  - *(Đổi purpose index = đổi khóa; `xpub` tự nó không đặc tả script — cần gợi ý `ypub`/`zpub` hoặc **output descriptor** BIP-380 như `wpkh(X/0/*)`.)*
- **Address Gap Limit:** Nếu trình quét dừng sau **20 địa chỉ liên tiếp chưa dùng**, giao dịch ở `index 5` và `index 27` (với `6..26` trống) sẽ khiến trình quét dừng tại `25` và **bỏ sót `index 27`** -> phải tăng phạm vi quét.
- **Đánh đổi sao lưu:** Bảo mật **secret backup** (mnemonic + passphrase) + lưu **discovery metadata** (paths, scripts, địa chỉ đã biết). Nhiều bản sao tăng sẵn sàng nhưng tăng bề mặt bị đánh cắp; lưu chung 1 cloud tạo **điểm lỗi đơn (single failure point)**.

---

## 5. Lưu ký (Custody) & Kiểm soát chia sẻ (Shared Control)

### 5.1. Hardware Wallet & Tấn công không trộm khóa
- **Ranh giới tin cậy (Trust Boundary):** Host tạo yêu cầu -> **Hardware wallet phải tự parse & hiển thị các trường quyết định hiệu ứng** trước khi ký. *Nhãn do host hiển thị không phải bằng chứng; **blind-signing** khiến người dùng không thể đối chiếu ý định.*
- **Ví dụ ERC-20 Approval không cần trộm khóa:** Alice ký `approve(Mallory, 1000)` trên ví cứng -> Mallory gọi `transferFrom(Alice, Mallory, 800)`. **Ngắt kết nối dApp hay khôi phục seed đều KHÔNG xóa allowance** -> Alice bắt buộc gọi giao dịch `revoke`/giảm allowance on-chain.

### 5.2. So sánh các cơ chế thực thi chính sách chi tiêu

| Cơ chế | Nơi thực thi | Hệ quả / Đặc điểm |
|---|---|---|
| **On-chain Multisig** (VD: 2-of-3) | Script / account contract | Chuỗi trực tiếp từ chối giao dịch dưới ngưỡng; chống trùng người ký |
| **Threshold Signing (MPC)** | Các bên giữ share ngoài chuỗi | Không tái tạo khóa đầy đủ khi ký; chuỗi chỉ thấy **1 chữ ký thường** *(phụ thuộc lược đồ: threshold Schnorr $\neq$ ECDSA)* |
| **Split Backup** | Thiết bị ký khi tái tạo | Khi ghép lại, thiết bị đó có **toàn quyền ký** |
| **Wallet UI Limit** | Ứng dụng ví | Yếu: đường ký khác có thể **vượt mặt (bypass)** quy tắc UI |

- **Độc lập miền lỗi (*Failure domains*):** Một chính sách chỉ mạnh bằng **tập mọi đường có thể ủy quyền** (gồm cả đường **recovery, admin reset, upgrade**).
- *Bài học bài tập (Treasury 2-of-3):* Alice & Bob lưu backup dưới cùng 1 admin cloud công ty, và có 1 emergency admin thay được signer set không cần quorum -> (1) admin cloud có thể gom 2 khóa, (2) emergency admin vượt mặt ngưỡng 2-of-3. Phải tách backup độc lập và dùng quorum cho recovery.

---

## Tóm tắt nhanh (Key Takeaways)
1. **Verification $\neq$ Authorization:** Cần ràng buộc đủ `effect` (`recipient, amount`), `nonce` (1 lần dùng, tiêu thụ nguyên tử), `domain` (**EIP-712** chống cross-contract/chain) và `deadline`.
2. **BIP-32 non-hardened leak:** Lộ **`xpub` + 1 child private key** = lộ toàn bộ extended private key cha và mọi nhánh con cháu. **Hardened (`'`)** chặn đường rò rỉ này.
3. **Khôi phục ví** cần đủ 4 thứ: đúng Seed (+ passphrase), đúng Path (BIP-44 vs BIP-84), đúng Script/Descriptor (BIP-380), và quét vượt qua **gap limit**.
4. **Hardware wallet** không chặn được *blind-signing* hay `approve()` độc hại (khóa vẫn an toàn nhưng tài sản vẫn mất).
5. **Multisig/MPC** chỉ đạt an toàn thực sự khi các người ký và bản sao backup nằm trên **các miền kiểm soát độc lập**, không có cửa sau *emergency reset* đơn phương.
