# Lecture 3 (Part II): Protocol Families and Practical Finality (PBFT, Tendermint, HotStuff)

> **Nguồn:** `Lecture3-PartII.pdf` (17 slides) | **Môn học:** Blockchain and Applications (FIT - HCMUS)

## 1. Mục tiêu / Tổng quan
- Xác định bằng chứng commit (*commit evidence*) của 3 họ giao thức BFT kinh điển: **PBFT**, **Tendermint** và **Chained HotStuff**.
- Theo dõi cách khóa (*locks*) và thông điệp đổi leader (*view-change / New-View*) ràng buộc các đề xuất ở vòng sau để đảm bảo Safety xuyên suốt các vòng.
- Hiểu vai trò của **Pacemaker / Timeout** để khôi phục tiến triển sau GST và khái niệm **Optimistic Responsiveness**.
- So sánh chi phí truyền thông phiếu bầu và cơ chế phục hồi leader giữa ba giao thức.

*Giả định chung (từ Part I):* $n = 3f + 1$ replica, tối đa $f$ Byzantine, $q = 2f + 1$, thông điệp có xác thực, partial synchrony (trễ $\le \Delta$ sau GST).

---

## 2. So sánh tổng quan 3 giao thức BFT

| Tiêu chí | PBFT | Tendermint | Chained HotStuff |
|---|---|---|---|
| **Số pha phiếu / vòng** | `prepare` + `commit` | `prevote` + `precommit` | `1 vote / view` (pipeline) |
| **Bằng chứng commit** | Commit quorum ($2f+1$) | Precommit quorum ($2f+1$) | **3-chain của các QC** liên tiếp |
| **Cơ chế khóa / ràng buộc** | `prepared-local` + `View-Change` | Khóa tại `PoLC` ($2f+1$ prevotes) | `lockedQC` cập nhật theo **2-chain** |
| **Phục hồi leader** | Thu $2f+1$ View-Change -> `New-View` | Đổi round, proposer trích dẫn `PoLC` cũ | Leader chọn `highQC` cao nhất từ `New-View` |
| **Lưu lượng vote\*** | $O(n^2)$ | $O(n^2)$ | **$O(n)$** |

*\*Lưu lượng phiếu all-to-all chuẩn của PBFT/Tendermint so với phiếu do leader gom kèm QC nén của HotStuff (không tính truyền tải block).*

---

## 3. Chi tiết từng giao thức & Phác thảo chứng minh Safety

### 3.1. PBFT (`Pre-Prepare -> Prepare -> Commit`)
- **Pre-prepare:** Primary gán digest yêu cầu $d$ vào số thứ tự $s$ trong view $v$.
- **Prepare:** Backup gửi multicast `Prepare` tương ứng. Đạt **`prepared-local`** khi có 1 `Pre-Prepare` khớp và $2f$ `Prepare` từ các backup khác nhau (tổng $2f+1$ replica biết).
- **Commit:** Sau khi `prepared-local`, đạt **`committed-local`** khi nhận $2f+1$ thông điệp `Commit` khớp.
- **View-Change Safety (phác thảo):**
  1. Một `committed-local` có $2f+1$ người gửi `Commit` -> ít nhất **$f+1$ nút trung thực** đã đạt `prepared`.
  2. Mọi tập $2f+1$ báo cáo `View-Change` đều **giao** với tập trung thực đó -> giữ lại bằng chứng về request đã `prepared`.
  3. Với mỗi số thứ tự $s$, primary mới phải chọn **prepared certificate có view cao nhất** được báo cáo; các replica kiểm tra bằng chứng trong `New-View`.

### 3.2. Tendermint (`Prevote -> Precommit`)
- **Proposal:** Đề xuất block $b$ tại `(height h, round r)`, có thể trích dẫn một *valid round* trước đó.
- **Prevote:** Bầu cho block hợp lệ, tương thích với lock, hoặc `nil`.
- **PoLC & Precommit:** $2f+1$ prevotes cho $b$ ở round $r$ tạo thành **PoLC** (*Proof of Lock Change*), khiến validator khóa/cập nhật khóa lên $b$ và gửi `precommit(b)`; ngược lại có thể `precommit(nil)`.
- **Commit:** $2f+1$ precommits cho cùng block $b$ tại `(h, r)`.
- **Mở khóa (Unlock):** Một **PoLC ở round sau** có thể biện minh cho block mới; một **PoLC cho `nil`** giải phóng khóa.
- **Safety xuyên vòng (phác thảo):**
  1. Precommit quorum cho $b$ ở round $r$ để lại ít nhất $f+1$ nút trung thực đang khóa trên $b$.
  2. Giả sử có commit xung đột ở sau; gọi $r' > r$ là round **sớm nhất** xuất hiện PoLC cho $x \ne b$ (có thể là `nil`).
  3. Vì chưa có PoLC xung đột nào trước $r'$, $f+1$ nút đó **không thể** prevote cho $x$ tại $r'$.
  4. Tối đa chỉ còn $2f$ validator có thể prevote cho $x$ -> mâu thuẫn ngưỡng $2f+1$.

### 3.3. Chained HotStuff (`3-Chain Commit`)
- **Cấu trúc chuỗi:** Mỗi đề xuất $B_k$ mang QC chứng nhận block cha: `B0 (QC) -> B1 (QC) -> B2 (QC) -> B3`. Các block $B_0, B_1, B_2$ được chứng nhận trong các **view liên tiếp** và nối cha–con trực tiếp. Khi xử lý $B_3$ kèm $QC(B_2)$, replica commit **$B_0$** và các tổ tiên chưa commit.
- **Trạng thái & Safe-Vote Rule:** Mỗi replica giữ `highQC` và `lockedQC`. Bầu cho proposal $b$ kèm $QC_j$ nếu:
  $$b \text{ extends } \text{lockedQC.block} \quad \lor \quad \text{view}(QC_j) > \text{view}(\text{lockedQC})$$
  - Bầu tối đa 1 lần mỗi view.
  - **2-chain** có QC cập nhật `lockedQC`; **3-chain** commit block cũ nhất ($B_0$).
  - Leader thu `New-View` và đề xuất nối vào `QC` cao nhất nhận được.
- **3-Chain Safety (phác thảo):**
  1. 3-chain được chứng nhận $B_0, B_1, B_2$ để lại ít nhất $f+1$ cử tri trung thực của $B_2$ đang khóa trên nhánh $B_0$.
  2. Xét QC đầu tiên ở view sau $B_2$ chứng nhận block xung đột với $B_0$. Quorum của nó phải chứa ít nhất 1 nút trong nhóm $f+1$ bị khóa đó.
  3. Nút đó cần một justifying QC xung đột có view cao hơn `lockedQC` — nhưng **không thể tồn tại** vì các view xen giữa đã thuộc về 3-chain.

---

## 4. Leader Rotation, Pacemaker & Optimistic Responsiveness

- **Pacemaker & Timeouts:**
  - Trước GST: thông điệp có thể đến sau timeout cục bộ -> liên tục đổi view (*repeated view changes*).
  - Sau GST: tiến triển đòi hỏi các replica **chồng lấp đủ lâu** (*overlap*) trong một view do nút trung thực làm leader.
  - Pacemaker tăng view và kéo dài timeout khi bị kẹt; ngân sách timeout phải bao gồm: *đồng bộ view (view sync) + đề xuất (proposal) + bỏ phiếu (vote)*.
- **Optimistic Responsiveness:** Trong mạng kịp thời và leader trung thực phù hợp, tốc độ tiến triển bám theo **độ trễ thực tế của thông điệp** thay vì phải chờ hết cận trên biết trước $\Delta$.
  - **HotStuff:** Sau khi đồng bộ view, leader tiến ngay khi nhận đủ proposal và vote.
  - **PBFT:** Đổi view đòi hỏi thu thập và xác minh các prepared certificates.
  - **Tendermint:** Proposer có thể phải chờ thêm thời gian để học được PoLC mới nhất trước khi validator tiến triển.
- **Các kịch bản sự cố (Failure Scenarios):**
  - *Faulty leader:* Nói hai lời hoặc giấu proposal làm treo round -> timeout kích hoạt đổi leader.
  - *Conflicting QCs:* HotStuff **có thể** tạo QC cho các fork ở **các view khác nhau**; một block chỉ được commit chắc chắn khi đạt đủ điều kiện **3-chain**.
  - *Delayed messages:* Ngay cả leader trung thực vẫn có thể bị timeout trước GST.

---

## Tóm tắt nhanh (Key Takeaways)
1. **PBFT:** 3 pha (`pre-prepare, prepare, commit`); $O(n^2)$ vote; `View-Change` bảo lưu prepared certificate có view cao nhất.
2. **Tendermint:** 2 pha (`prevote, precommit`); $O(n^2)$ vote; khóa theo **PoLC**, chỉ mở khóa khi có PoLC ở round cao hơn hoặc PoLC cho `nil`.
3. **Chained HotStuff:** 1 vote/view với **$O(n)$** vote traffic; **2-chain** cập nhật `lockedQC`, **3-chain** liên tiếp (kích hoạt bởi $B_3$ kèm $QC(B_2)$) commit $B_0$.
4. **Pacemaker** đảm bảo sau GST các nút trung thực trùng nhau đủ lâu trong một view có leader tốt để đạt Liveness.
5. **Optimistic Responsiveness** cho phép giao thức (đặc biệt là HotStuff) chạy theo độ trễ mạng thực thay vì chờ cận trên $\Delta$.
