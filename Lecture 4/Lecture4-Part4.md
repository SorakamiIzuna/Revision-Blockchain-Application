# Lecture 4 (Part 4): Data Availability Sharding, Execution Sharding & Integrated Scalability

> **Nguồn:** `Lecture4-Part4.pdf` (25 slides) | **Môn học:** Blockchain and Applications (FIT - HCMUS)

## 1. Mục tiêu / Tổng quan
- Trình bày **DA Sharding** theo nguyên lý `commit -> encode -> sample` (2D Reed–Solomon, KZG/NMT, và tính số mẫu $s$ cho xác suất bỏ sót $< 2^{-\lambda}$).
- Phân tích **Ethereum roadmap** (EIP-4844 proto-danksharding -> danksharding) và mô hình **Celestia-style DA layer**.
- Mô hình hóa **Execution Sharding** (Polkadot parachains, NEAR Nightshade), **reconfiguration**, và 3 mẫu nguyên tử xuyên shard (**2PC**, **Async receipts**, **HTLC-style**).
- Tổng hợp kiến trúc mở rộng tích hợp `L1 DA + L2 rollups + (optional) execution shards`, các điểm nghẽn chính và anti-patterns.

---

## 2. DA Sharding: Erasure Coding, Commitments & Sampling

### 2.1. Bất biến & Cơ chế cốt lõi
- **Mục tiêu:** Tăng thông lượng dữ liệu công bố mà vẫn giữ xác minh nhẹ (*light verification*).
- **2 bất biến:** (i) Nếu dữ liệu không được công bố, light client phát hiện với xác suất áp đảo; (ii) Full node tái tạo được toàn bộ dữ liệu từ bất kỳ tập con đủ lớn nào.
- **2D Reed–Solomon (Erasure coding):** Mở rộng khối dữ liệu $k \times k$ thành ma trận mở rộng $2k \times 2k$ (Extended Data Square — EDS) có dữ liệu chẵn lẻ (*parity*). Chỉ cần **$\ge 50\%$ số share trên mỗi hàng/cột** là đủ tái tạo toàn bộ.
- **Cam kết ngắn gọn (Succinct Commitment):** Bắt buộc ghép sampling với commitment (**polynomial/KZG** hoặc **Namespaced Merkle Tree — NMT**). Mỗi share lấy mẫu kèm proof đối chiếu với commitment; chỉ cần 1 cặp share/proof sai là đánh dấu block không khả dụng mà không tải hết dữ liệu.

### 2.2. Định cỡ số mẫu $s$ (Data Availability Sampling — DAS)
Nếu kẻ tấn công giấu tỷ lệ $f$ số share (độc lập theo từng mẫu), xác suất cả $s$ mẫu đều trượt vùng bị giấu xấp xỉ:
$$\Pr[\text{miss}] \approx (1 - f)^s \le 2^{-\lambda} \iff s \ge \left\lceil \frac{\lambda \ln 2}{-\ln(1 - f)} \right\rceil$$
- **Ví dụ 1 (Slide 7):** $f = 0.25, \lambda = 40$:
  $$s \ge \frac{40 \ln 2}{-\ln(0.75)} = \frac{27.73}{0.288} \approx 96.4 \quad (\text{slide làm tròn } \approx 100)$$
- **Ví dụ 2 (Slide 21):** $f = 0.1, \lambda = 60$: theo công thức đúng cho $s \ge \lceil 41.59 / 0.1054 \rceil = 395$ mẫu *(lưu ý: slide gốc ghi nhầm $s \approx 921$ — vẫn rất nhỏ so với tải cả triệu share)*.

### 2.3. Triển khai thực tế
- **Ethereum roadmap:**
  - *Proto-danksharding (EIP-4844):* Thêm giao dịch **blob** (lưu tạm trên consensus layer), gắn **KZG commitment**, cung cấp DA rẻ cho rollup.
  - *Danksharding (mục tiêu):* Lấy mẫu dữ liệu phân tán quy mô lớn trên nhiều blob (không dùng các *execution shard chain* cổ điển). L1 đóng vai trò lớp settlement/DA.
- **Celestia-style DA layer:** Dùng **2D Reed–Solomon EDS** + **Namespaced Merkle Trees (NMTs)** (chứng minh bao hàm theo namespace từng ứng dụng/rollup) + fraud proof cho mã hóa lỗi (*bad encoding*).

---

## 3. Execution Sharding & Giao dịch xuyên Shard

### 3.1. Mô hình & Tái cấu hình
- Chia không gian khóa toàn cục thành các **shard**, mỗi shard có committee validator riêng và luồng block riêng; một **root/beacon chain** chốt header shard và điều phối tái cấu hình.
- **Reconfiguration:** Cuối mỗi epoch, xáo trộn ngẫu nhiên validator giữa các shard để chống **adaptive corruption** (kẻ tấn công chiếm dụng committee).
- **Tính khả tuần tự hóa toàn cục:** Mỗi shard đảm bảo tuần tự hóa cục bộ; root chain xác lập thứ tự từng phần xuyên shard -> lịch sử toàn cục là DAG các block shard. Thứ tự xử lý thông điệp ở đích **phải tinh chỉnh (*refine*)** thứ tự cam kết trên root chain.

### 3.2. Ba mẫu nguyên tử xuyên Shard (Cross-Shard Atomicity)

| Mẫu | Cơ chế & Độ trễ | Ưu / Nhược điểm & Rủi ro |
|---|---|---|
| **2PC (Two-Phase Commit)** | Coordinator gửi `Prepare` khóa tài khoản ở A & B ($\le \Delta$), thành công thì `Commit` cả hai, ngược lại `Abort` ($\text{latency} \approx 2\Delta$) | Nguyên tử thực sự nhưng **blocking** nếu coordinator lỗi; cần neo kết quả lên root chain để tránh shard reorg |
| **Async Receipts** | A ghi receipt (cam kết trên root chain); sau root finality, B chứng minh bao hàm và thực thi ($\text{latency} \approx T_{A\to\text{L1}} + T_{\text{L1}\to B}$) | **Không bao giờ commit nửa vời** (nếu A revert trước finality thì receipt biến mất); đơn giản, chịu reorg tốt; không có nguyên tử tức thời |
| **HTLC-style** | Điều kiện hash/time-lock xuyên shard | Tránh được coordinator trung tâm nhưng áp **timeout** và **khóa thanh khoản** |

*(Không có bữa trưa miễn phí: độ trễ thấp hơn $\iff$ giả định đồng bộ mạnh hơn hoặc rủi ro blocking cao hơn.)*

### 3.3. Hai kiến trúc thực tế
- **Polkadot Parachains:** Kết nối qua **relay chain**; giao tiếp xuyên chuỗi bằng **XCM/XCMP** (trực tiếp giữa parachain hoặc chuyển tiếp qua relay chain kèm hàng đợi & công bằng). *Bài học:* root chain dùng chung chỉ cần sắp thứ tự thông điệp.
- **NEAR Nightshade:** Một chuỗi logic duy nhất bao phủ mọi shard; validator chỉ giữ trạng thái shard được giao. Giao dịch xuyên shard nhúng trong block logic và truyền receipt sau finality. *Bài học:* trừu tượng hóa 1 chuỗi nhưng phân tán công việc bên dưới.

---

## 4. Kiến trúc mở rộng tích hợp, Điểm nghẽn & Thiết kế

- **Ghép nối đảm bảo end-to-end:** `DA (publish) ∧ Settlement (verify) ∧ Messaging (order)`.
- **Công thức timeline:**
  - $T_{\text{L2}\to\text{L1}}^{\text{OPRollup}} \approx T_{\text{DA}} + T_{\text{L1f}} + W_{\text{ch}}$
  - $T_{\text{L2}\to\text{L1}}^{\text{zkRollup}} \approx T_{\text{prove}} + T_{\text{DA}} + T_{\text{L1f}}$
  - $T_{A\to B} = T_{A\to\text{L1}}^{(\cdot)} + T_{\text{L1}\to B}$
- **Băng thông DA & thị trường phí:** Tổng thông lượng $\propto$ `blobs per slot × blob size`. Khi nhiều rollup cạnh tranh không gian DA -> xuất hiện thị trường phí blob; **quy hoạch dung lượng DA là nút thắt cổ chai số 1 của L2 scaling**.

| Điểm nghẽn | Khi nào chi phối | Cách giảm thiểu |
|---|---|---|
| **DA bandwidth** | Nhiều rollup hoạt động mạnh | Tăng dung lượng blob; tối ưu hiệu quả sampling |
| **ZK proving time** | Tải nặng chứng minh | Recursion, batched circuits, tăng tốc phần cứng |
| **Cross-domain latency** | Ứng dụng nặng bridge | Thiết kế bất đồng bộ, batch thông điệp, optimistic fast path có bảo hiểm |
| **Sequencer MEV / kiểm duyệt** | Sắp thứ tự tập trung | Shared sequencer / PBS, cơ chế `force-inclusion` |

- **Anti-patterns cần tránh:** Giả định nguyên tử tức thời xuyên miền; dùng DA ngoài L1 mà thiếu lập luận khả dụng/fraud-proof; tập trung hóa sequencer mà không có `force-inclusion` hay cửa thoát (*exit hatch*).

---

## Tóm tắt nhanh (Key Takeaways)
1. **DA Sharding = Commit $\to$ Encode (2D Reed–Solomon) $\to$ Sample (DAS)**; cần tối thiểu $\ge 50\%$ share mỗi hàng/cột để tái tạo, và $s \ge \lceil \frac{\lambda \ln 2}{-\ln(1-f)} \rceil$ mẫu để giảm xác suất bỏ sót xuống $\le 2^{-\lambda}$.
2. **EIP-4844 (blobs + KZG)** và **Celestia (2D RS + NMT)** đều biến băng thông DA thành giới hạn chính của thông lượng L2.
3. **Execution Sharding** (Polkadot, NEAR) đòi hỏi **xáo trộn committee theo epoch** để chống adaptive corruption.
4. **Cross-shard atomicity:** **2PC** (nhanh, $\approx 2\Delta$, blocking) vs **Async receipts** (chậm hơn, không half-commit, chịu reorg tốt) vs **HTLC** (khóa thanh khoản).
5. Kiến trúc mở rộng hiện đại ghép nối **DA + Settlement + Asynchronous Messaging** — luôn đánh giá điểm nghẽn chi phối (DA bandwidth, proving time, cross-domain latency, sequencer centralization).
