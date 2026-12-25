# Lecture 4 (Part 3): Rollups (Optimistic & ZK), Data Availability & Bridging

> **Nguồn:** `Lecture4-Part3.pdf` (21 slides) | **Môn học:** Blockchain and Applications (FIT - HCMUS)

## 1. Mục tiêu / Tổng quan
- Hiểu kiến trúc **Rollup**: chuyển phần thực thi (*execution*) ra ngoài L1 nhưng neo tính toàn vẹn (*integrity*) trên L1.
- So sánh hai thiết kế chính: **Optimistic Rollup (OPRollup)** (*fraud proofs*) và **ZK Rollup (zkRollup)** (*validity proofs* — SNARK/STARK).
- Phân tích vai trò của lớp **Data Availability (DA)**: `calldata` (vĩnh viễn) vs `blobs` EIP-4844 (giới hạn thời gian) vs **external DA**.
- Tính toán **timeline chốt sổ end-to-end**, cơ chế **force-inclusion** chống kiểm duyệt, và nguyên tắc **truyền thông điệp bất đồng bộ** giữa các miền (`L2 <-> L1 <-> L2`).

---

## 2. Thành phần & 3 Bất biến cốt lõi của Rollup

- **Các thành phần:**
  - **Sequencer:** Sắp thứ tự giao dịch L2, tạo block/batch L2.
  - **DA layer:** Công bố dữ liệu L2 (`calldata` hoặc `blobs`) để bất kỳ ai cũng tái tạo được trạng thái.
  - **Settlement/Bridge contracts trên L1:** Xác minh assertion/proof; quản lý nạp/rút tài sản.
  - **Prover / Verifier:** Tạo & xác minh *validity proof* (zkRollup) hoặc xác minh *fraud proof* khi có tranh chấp (OPRollup).
  - *Tách rời DA và Settlement:* Nếu dùng external DA ngoài L1 -> phát sinh thêm **giả định tin cậy ủy ban (*committee assumptions*)**.
- **3 bất biến cấp cao:**
  1. **Safety (Integrity):** L1 đảm bảo chỉ `state root` L2 hợp lệ mới mở khóa được tài sản L1.
  2. **Liveness:** Người dùng vẫn gửi giao dịch / rút tiền được ngay cả khi sequencer lỗi/kiểm duyệt (qua **L1 escape / force-inclusion**).
  3. **Data availability:** Đủ dữ liệu L2 được công bố để mọi bên trung thực xác minh hoặc tái tạo trạng thái.

---

## 3. Optimistic Rollup vs ZK Rollup

| Tiêu chí | Optimistic Rollup (OPRollup) | ZK Rollup (zkRollup) |
|---|---|---|
| **Cơ chế cốt lõi** | Hoãn xác minh (*defer verification*): đăng `(prevRoot, newRoot, data commitment)`, mặc định đúng trừ khi bị phản đối trong $W_{\text{ch}}$ | Xác minh trước (*verify upfront*): prover tạo **validity proof $\pi$** chứng minh áp batch $B$ lên $R$ ra $R'$ |
| **Giả định đúng đắn** | Ít nhất **1 challenger trung thực** trong cửa sổ $W_{\text{ch}}$; cơ chế fraud proof đúng | Proof system **sound**, circuit/spec đúng, verifier L1 đúng |
| **Giả định DA** | Cần dữ liệu để tái tạo bước tranh chấp | Cần public inputs/dữ liệu để light client/bridge tái tạo trạng thái |
| **Giả định Prover** | Không cần | Đủ năng lực prover & liveness |
| **Thời gian chốt (L2 $\to$ L1)** | Chậm (đợi $W_{\text{ch}}$, thường nhiều ngày) | Nhanh (ngay sau khi proof được xác minh + L1 finality) |
| **Chi phí / Độ phức tạp** | Không cần circuit, chi phí proving thấp | Chi phí/độ trễ proving cao, thiết kế circuit phức tạp |
| **Chống kiểm duyệt** | Force-inclusion qua L1 delayed inbox | Cơ chế thoát L1 tương tự (tùy thiết kế) |

### 3.1. Fraud Proof tương tác (OPRollup)
1. Proposer đăng state root $R'$ cho batch $B$.
2. Challenger phản đối: *"R' sai."*
3. Giao thức thu hẹp tranh chấp xuống **1 bước chuyển duy nhất** (*bisection / step-by-step*).
4. L1 thực thi bước tối thiểu đó trên on-chain VM/precompile -> phán quyết cuối cùng, phạt hoặc hoàn tác đề xuất sai.

### 3.2. Hệ thống chứng minh (zkRollup)
- **SNARK:** Proof rất ngắn, xác minh nhanh, calldata nhỏ; nhiều lược đồ cần **trusted setup**.
- **STARK:** **Transparent setup** (không trusted setup), prover nhanh ở quy mô lớn; proof lớn hơn nên chi phí verify on-chain cao hơn (khả thi hơn nhờ **recursion**).
- **ZK-EVM vs Custom VM:** Tương đương EVM dễ chuyển hợp đồng; custom VM tối ưu hiệu năng prover nhưng cần transpile.

---

## 4. Data Availability, Force-Inclusion & Kinh tế Sequencer

- **Calldata vs Blobs (EIP-4844):**
  - **Calldata (vĩnh viễn):** Lưu trên execution layer L1, luôn truy xuất được nhưng đắt.
  - **Blobs (giới hạn thời gian):** Lưu trên consensus layer L1, rẻ nhưng chỉ giữ trong một cửa sổ giới hạn -> **watcher phải lấy/lấy mẫu trước khi hết hạn**.
- **Force-inclusion:** Khi sequencer kiểm duyệt, người dùng gửi tx vào **L1 delayed inbox/portal**; hợp đồng L1 bắt buộc đưa vào sau timeout (phí và độ trễ cao hơn, vẫn cần đăng dữ liệu DA).
- **Sequencer ordering & MEV:** Một sequencer đơn lẻ kiểm soát thứ tự trong batch -> **MEV tập trung ở L2**; *shared sequencer / PBS* giúp giảm tập trung nhưng tăng độ phức tạp. Chi phí gồm phí DA trên L1 + phí L2 (`base + tip`).

---

## 5. Timeline Finality & Truyền thông điệp bất đồng bộ

| Kịch bản | Công thức độ trễ chốt sổ (End-to-End) |
|---|---|
| **OPRollup `L2 -> L1` (rút tiền)** | $T_{\text{final}}^{\text{OPRollup}} \approx T_{\text{post}} + T_{\text{L1final}} + W_{\text{ch}}$ *(cộng $T_{\text{dispute}}$ nếu bị khiếu nại)* |
| **zkRollup `L2 -> L1` (rút tiền)** | $T_{\text{final}}^{\text{zkRollup}} \approx T_{\text{prove}} + T_{\text{post}} + T_{\text{L1final}}$ |
| **Xuyên rollup `L2(A) -> L2(B)` qua L1** | $T_{A \to B} = T_{A \to \text{L1}} + T_{\text{L1} \to B}$ |

- **Đánh đổi kích thước batch:** Batch lớn hơn giảm chi phí/tx nhưng tăng **$T_{\text{post}}$** (cả hai loại) và **$T_{\text{prove}}$** (zkRollup).
- **Soft confirmation vs Economic finality:** OPRollup xác nhận mềm nhanh trên L2 nhưng chỉ chốt kinh tế sau khi hết $W_{\text{ch}}$ trên L1.
- **Kỷ luật bridging & Anti-patterns:**
  - *Phải làm:* Thông điệp **bất đồng bộ & idempotent**, tránh cross-domain reentrancy, nêu rõ chiến lược DA và fallback khi proof pipeline tắc nghẽn.
  - *Tránh:* Coi thông điệp L2–L1 là **nguyên tử mặc định**, giả định external DA an toàn ngang L1 mà không có bằng chứng kinh tế mật mã, hoặc giấu xử lý lỗi sau "operator tin cậy".

---

## Tóm tắt nhanh (Key Takeaways)
1. **OPRollup:** *Fraud proof* (bisection trên L1) + cần $\ge 1$ challenger trung thực trong $W_{\text{ch}}$; rẻ nhưng rút chậm ($T_{\text{post}} + T_{\text{L1final}} + W_{\text{ch}}$).
2. **zkRollup:** *Validity proof* (SNARK/STARK) + soundness/prover liveness; rút nhanh ($T_{\text{prove}} + T_{\text{post}} + T_{\text{L1final}}$) nhưng nặng proving & circuit.
3. **Calldata** vĩnh viễn nhưng đắt; **Blobs (EIP-4844)** rẻ nhưng hết hạn -> watcher phải kéo dữ liệu trong cửa sổ lưu trữ; **external DA** thêm giả định tin cậy.
4. **Force-inclusion qua L1 inbox** bảo vệ Liveness khi sequencer kiểm duyệt.
5. **Cross-domain luôn bất đồng bộ:** tuyệt đối không giả định tính nguyên tử tức thời giữa `L2 <-> L1 <-> L2`.
