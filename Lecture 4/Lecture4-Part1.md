# Lecture 4 (Part 1): Execution Model, Validity, Gas & Fees

> **Nguồn:** `Lecture4-Part1.pdf` (17 slides) | **Môn học:** Blockchain and Applications (FIT - HCMUS)

## 1. Mục tiêu / Tổng quan
- Hình thức hóa mô hình máy trạng thái (*state-machine model*): trạng thái $\sigma$, giao dịch `tx`, hàm chuyển trạng thái tất định $\delta$, và cấu trúc block $B$.
- Phân biệt quy tắc hợp lệ của **giao dịch (transaction validity)** và **block (block validity)**, cùng quy trình thực thi tất định (*deterministic execution pipeline*).
- So sánh hai mô hình thực thi **UTXO** và **Account/Balance**, và hai cấu trúc cam kết trạng thái **Merkle-Patricia Trie** vs **Verkle Tree**.
- Phân tích cơ chế **gas/weight**, **phí giao dịch (base fee + tip)**, rủi ro DoS/lạm dụng **refund** và các nguồn **bất tất định (non-determinism)** cần cấm.

---

## 2. Mô hình máy trạng thái & Quy tắc hợp lệ

### 2.1. Ký hiệu cơ bản
- Trạng thái toàn cục: $\sigma$; hàm chuyển trạng thái tất định:
  $$\delta : (\sigma, tx) \longrightarrow \sigma'$$
- Cấu trúc block: $B = (H, \text{txs}, \text{receipts})$, trong đó:
  - $H$ (*header*): con trỏ block cha (*parent pointer*), `state-root`, `receipts-root` (cam kết Merkle hoặc Verkle), và metadata.
  - $\text{txs} = [tx_1, \dots, tx_n]$; $\text{receipts} = [r_1, \dots, r_n]$ (status, gas used, logs, output).

### 2.2. Transaction Envelope & Validity
- **Ví dụ trường tối thiểu của envelope:** `chain id`, `nonce`, `to/create`, `value`, `data`, `gasLimit`, `maxFeePerGas`, `maxPriorityFeePerGas`, `signature (v, r, s)`.
- **4 điều kiện hợp lệ của `tx`:**
  1. **Authenticity:** Chữ ký hợp lệ và được ủy quyền.
  2. **Freshness:** `nonce` (số thứ tự) chính xác để chống replay.
  3. **Affordability:** Tài khoản gửi (hoặc tập UTXO) đủ trả giá trị đầu vào và chi phí ứng trước (*upfront cost*).
  4. **Resource budget:** `gasLimit` khai báo $\ge$ **intrinsic cost** (`base cost + calldata size + access list cost`).
- **Quy tắc bắt đầu thực thi:** Sau khi qua kiểm tra hợp lệ -> tăng `nonce` người gửi -> tạm giữ (*reserve*) gas/tiền ứng trước -> chạy $\delta$ có đo lường (*metering*).

### 2.3. Block Validity & Deterministic Execution Pipeline
- **4 điều kiện hợp lệ của block $B$:** `Parent linkage`, `Resource limits` (tổng gas/weight và kích thước $\le$ giới hạn block), `Commitment consistency` (tính lại `state-root` và `receipts-root` khớp header), và `Header sanity` (timestamp, version trong biên giao thức).
- **Pipeline thực thi tất định:**
  1. Lấy trạng thái tiền đề $\sigma_0$ từ header cha.
  2. Với $i = 1 \dots n$: kiểm tra envelope của $tx_i$ -> tính $\sigma_i \leftarrow \delta(\sigma_{i-1}, tx_i)$ -> tạo receipt $r_i$.
  3. Tính `state-root = Commit(σ_n)` và `receipts-root = Commit(r_1, ..., r_n)`.
  4. Chấp nhận block $\iff$ giới hạn block, độ khớp commitment và header sanity đều thỏa.

### 2.4. Nguồn Non-Determinism phải cấm & Edge Cases
- **Phải loại trừ khỏi $\delta$:**
  - *Unbounded wall-clock references* (đồng hồ cục bộ của máy).
  - *Uncommitted randomness* (bộ sinh số ngẫu nhiên cục bộ hoặc nguồn ngoài không cam kết trong block).
  - *Off-chain I/O* (gọi mạng, đọc file khác nhau giữa các nút, trừ khi đã cam kết on-chain).
- **Edge cases phải đặc tả đồng nhất (tránh fork do lệch implementation):** tràn số (*overflow/underflow*), công thức chỉnh base-fee, biên lệch timestamp, block rỗng (0 tx), nonce trùng, re-entrancy, self-call.

---

## 3. So sánh mô hình UTXO vs Account/Balance & Commitments

| Tiêu chí | UTXO | Account/Balance |
|---|---|---|
| **Cập nhật trạng thái** | Tiêu thụ output cũ, tạo output mới (không sửa tại chỗ) | Sửa tại chỗ (*in-place*) số dư và storage |
| **Khả năng biểu đạt** | Hạn chế cho logic tổng quát nếu không có lớp bổ sung | Hỗ trợ smart contract & storage tổng quát |
| **Song song hóa** | Tự nhiên cao nếu output rời nhau | Cần khai báo *access-list* hoặc theo dõi R/W |
| **Kích thước bằng chứng** | Inclusion proof nhỏ cho từng output | Trie/storage proof lớn hơn (cải thiện nhờ Verkle) |
| **Dấu chân lưu trữ** | Nhiều output nhỏ; nguy cơ phân mảnh | Ít khóa hơn nhưng cấu trúc storage sâu hơn |
| **Bề mặt DoS** | Xác minh chữ ký, tập input lớn | Đọc/ghi storage nặng, calldata/logic phức tạp |
| **Chi phí xác minh** | Thân thiện SPV | Stateless/light client cần commitment tiên tiến |

- **State Commitments:**
  - **Merkle-Patricia Trie:** Key–value có xác thực, proof kích thước $O(\log N)$, phổ biến hiện nay.
  - **Verkle Tree:** Thay phân nhánh bằng *vector commitments* -> witness nhỏ hơn nhiều, thuận lợi cho **stateless clients** và xác minh nhẹ.

---

## 4. Gas/Weight, Fee Mechanics & Chống lạm dụng Refund

- **3 trục chi phí thực thi:**
  1. **Compute:** Số bước lệnh, phép toán mật mã.
  2. **Storage:** Đọc/ghi trạng thái bền vững (có thể kèm *rent* hoặc phí một lần).
  3. **Bandwidth:** Kích thước block, witness, calldata, proof.
- **Trường hợp bệnh lý (edge cases):** *Rẻ để gửi nhưng đắt để kiểm tra*, phình lưu trữ (*storage bloat*), và **lạm dụng refund** (VD: pattern *"gas token"* tận dụng hoàn gas khi xóa storage).
  - *Biện pháp giảm thiểu:* Bỏ một số nguồn refund, áp trần refund theo tỷ lệ gas đã dùng, tính phí dọn state, hoặc áp dụng mô hình **state rent**.
- **Cơ chế phí 2 thành phần (EIP-1559 style):**
  1. **Base fee:** Giao thức tự điều chỉnh theo tải tổng thể nhằm bám ngân sách mục tiêu (thường **bị đốt — burned**), mức thay đổi giữa 2 block bị chặn (VD: tối đa **$\pm 12.5\%$**; *lưu ý slide gốc hiển thị `±12.5` do thiếu escape ký tự `%`*).
  2. **Priority tip:** Tiền thưởng khuyến khích proposer đưa giao dịch vào block.
  - Chi phí thực tế người gửi trả = `base fee + tip`, bị chặn trên bởi các mức max fee khai báo.
- **Mempool, Latency & Throughput:** Mục tiêu thiết kế là tối đa hóa TPS dưới ràng buộc **tái thực thi tất định** và **chi phí full-node có cận trên**.

---

## Tóm tắt nhanh (Key Takeaways)
1. $\delta : (\sigma, tx) \to \sigma'$ phải **tuyệt đối tất định** — cấm wall-clock, RNG không cam kết, và off-chain I/O; đặc tả chặt mọi edge case (overflow, re-entrancy, timestamp drift).
2. **Transaction validity** (chữ ký, nonce, affordability, intrinsic gas) tách biệt với **Block validity** (parent link, block gas limit, state/receipts root khớp, header sanity).
3. **UTXO** dễ song song hóa & thân thiện SPV; **Account/Balance** mạnh cho smart contract nhưng cần *access-list* để song song hóa và *Verkle Tree* để thu nhỏ witness.
4. Gas/weight phải định giá đủ 3 trục (**compute, storage, bandwidth**) và kiểm soát **refund** để chặn DoS & *gas token*.
5. Cơ chế phí **base fee (burned, chỉnh có biên như $\pm 12.5\%$) + priority tip (cho proposer)** cân bằng tải block và khuyến khích bao hàm giao dịch.
