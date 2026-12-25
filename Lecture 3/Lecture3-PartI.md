# Lecture 3 (Part I): Quorums, Certificates, and Locking (BFT Foundations)

> **Nguồn:** `Lecture3-PartI.pdf` (25 slides) | **Môn học:** Blockchain and Applications (FIT - HCMUS)

## 1. Mục tiêu / Tổng quan
- Suy ra ngưỡng quorum khả thi $q$ cho hệ thống $n$ validator có tối đa $f$ lỗi Byzantine.
- Chứng minh **Bổ đề giao quorum (Quorum Intersection)** và **Bổ đề duy nhất QC trong cùng một vòng (Same-Round QC Uniqueness)**, kèm phản ví dụ cho tính chặt ($n = 3f$).
- Áp dụng quy tắc bỏ phiếu dựa trên khóa (*lock-based voting rule*) kiểu HotStuff cho các đề xuất xung đột.
- Xác định các điều kiện bổ sung cần có để chứng minh tính chốt (*finality*) qua nhiều vòng.

---

## 2. Mô hình hệ thống & Đồng bộ từng phần (Partial Synchrony)
- **Tập validator:** $N = \{1, 2, \dots, n\}$, tối đa $f$ nút Byzantine; phiếu bầu có xác thực (*authenticated votes*); nút trung thực tuân thủ đúng giao thức.
- **Tiến trình:** Thực thi theo từng vòng (*round/view*), mỗi vòng có một proposer được chỉ định; ngưỡng phiếu để tạo Quorum Certificate là $q$.
- **Mô hình thời gian — Partial Synchrony:**
  - Trước **GST** (*Global Stabilization Time*): độ trễ thông điệp giữa các nút trung thực có thể **tùy ý**.
  - Sau **GST**: mọi thông điệp giữa các nút trung thực đến nơi trong giới hạn $\Delta$.
  - Timeout tăng dần (*growing timeouts*) cuối cùng sẽ vượt qua $\Delta$ sau GST.
- **Safety:** Không có hai validator trung thực nào chốt (*commit*) hai block xung đột nhau (đúng ngay cả trước GST).
- **Liveness:** Sau GST, các validator trung thực cuối cùng sẽ chốt thêm block mới (giả định timeout phù hợp và lịch chọn proposer công bằng về sau — *eventually fair proposer schedule*).

---

## 3. Quorum, Ngưỡng khả thi & Các bổ đề cốt lõi

### 3.1. Định nghĩa
- **Quorum:** Tập $Q \subseteq N$ thỏa $|Q| \ge q$.
- **Quorum Certificate $QC(b, r)$:** Tập hợp phiếu từ ít nhất $q$ validator phân biệt bầu cho block $b$ trong **cùng vòng $r$ và cùng pha (*phase*)**.
- **Quy tắc bỏ phiếu cơ bản:** Mỗi validator trung thực ký tối đa **1 block trong mỗi (round, phase)**.

### 3.2. Suy ra ngưỡng $n$ và $q$
1. **Điều kiện giao quorum (Safety):** Với hai quorum bất kỳ $Q_1, Q_2$:
   $$|Q_1 \cap Q_2| = |Q_1| + |Q_2| - |Q_1 \cup Q_2| \ge 2q - n$$
   Để đảm bảo có ít nhất **1 validator trung thực** trong phần giao:
   $$2q - n \ge f + 1 \iff q \ge \left\lceil \frac{n + f + 1}{2} \right\rceil$$
2. **Điều kiện sẵn sàng (Availability / Liveness):** Quorum vẫn phải hình thành ngay cả khi cả $f$ nút Byzantine từ chối bỏ phiếu:
   $$q \le n - f$$
3. **Kết hợp hai cận:**
   $$\left\lceil \frac{n + f + 1}{2} \right\rceil \le q \le n - f$$
   Khoảng giá trị khác rỗng khi và chỉ khi:
   $$\frac{n + f + 1}{2} \le n - f \iff n \ge 3f + 1$$
4. **Tại biên tối thiểu $n = 3f + 1$:** Hai cận trùng nhau tại $2f + 1 \le q \le 2f + 1 \implies \mathbf{q = 2f + 1}$.

### 3.3. Hai bổ đề nền tảng
- **Lemma 1 (Quorum Intersection):** Với $n = 3f+1$ và $q = 2f+1$, mọi cặp quorum $Q_1, Q_2$ đều giao nhau tại ít nhất $f+1$ nút:
  $$|Q_1 \cap Q_2| \ge |Q_1| + |Q_2| - n \ge 2(2f+1) - (3f+1) = f + 1$$
  Vì có tối đa $f$ nút Byzantine, ít nhất **1 nút trong phần giao là trung thực**.
- **Lemma 2 (Same-Round QC Uniqueness):** Hai block xung đột $X, Y$ không thể cùng có QC trong cùng vòng $r$ và cùng pha (nếu nút trung thực ký tối đa 1 lần mỗi round & phase).
  - *Chứng minh phản chứng:* Giả sử có cả $QC(X, r)$ và $QC(Y, r)$. Theo Lemma 1, tập người ký giao nhau ít nhất $f+1$ nút -> tồn tại ít nhất 1 nút trung thực đã ký cả $X$ và $Y$ trong vòng $r$, mâu thuẫn quy tắc bỏ phiếu.

### 3.4. Phản ví dụ chứng minh tính chặt ($n = 3f, q = 2f$)
- Chia $n = 3f$ validator thành 3 tập rời nhau, mỗi tập cỡ $f$: $H_1, H_2$ (trung thực) và $B$ (Byzantine).
- Đặt $Q_X = H_1 \cup B$ và $Q_Y = H_2 \cup B$ (cả hai có $|Q| = 2f$), khi đó $Q_X \cap Q_Y = B$ (toàn bộ là Byzantine).
- Trong cùng một vòng: $H_1$ ký $X$, $H_2$ ký $Y$, $B$ ký **cả hai** -> cả hai QC xung đột đều hình thành mà **không có nút trung thực nào double-vote**.

---

## 4. Xuyên suốt nhiều vòng & Quy tắc bỏ phiếu có khóa (Locking)

- **Vấn đề giữa các vòng:** Lemma 2 chỉ cố định một `(round, phase)`. Với $r_1 < r_2$, một nút trung thực *có thể* ký $X$ ở $r_1$ và block xung đột $Y$ ở $r_2$ nếu giao thức không ràng buộc.
- **Khung giao thức (Protocol Skeleton):**
  1. Proposer phát quảng bá block $b$ kèm một **justifying QC**.
  2. Validator kiểm tra tính hợp lệ của $b$ và vị từ **safe-vote**.
  3. $\ge q$ phiếu hợp lệ tạo thành $QC(b)$.
  4. Quy tắc đa pha (*multi-phase*) hoặc chuỗi QC (*chained-QC*) quyết định việc commit.
- **Trạng thái mỗi validator theo dõi:** `locked value` (block ràng buộc phiếu sau), `locked round` (vòng tương ứng với lock), `high QC` (QC có vòng cao nhất từng thấy).
- **Quy tắc bỏ phiếu kiểu HotStuff (Safe-Vote Predicate):** Chấp nhận đề xuất hợp lệ $b$ nếu thỏa một trong hai:
  1. $b$ **mở rộng** (*extends*) `locked value`, **hoặc**
  2. `justifying QC` của $b$ có `round > locked round`.

### 4.1. Ví dụ minh họa ($n=4$: A, B, C trung thực; D Byzantine; $f=1, q=3$)
- **Vòng $r_1$:** A đề xuất $X$; A, B, C bầu -> tạo $QC(X, r_1)$.
- **Tình huống 1 (Tất cả khóa trên $X$):** A, B, C đều khóa tại $(X, r_1)$. Sang vòng $r_2$, D đề xuất block xung đột $Y$ kèm justifying QC từ vòng $\le r_1$. A, B, C đều từ chối -> chỉ có tối đa phiếu của D -> **không thể tạo $QC(Y, r_2)$**.
- **Tình huống 2 (Chỉ một phần khóa trên $X$):** Trước $r_2$, chỉ A khóa trên $X$, còn B và C vẫn khóa ở tổ tiên chung của $X$ và $Y$. Khi đó B và C *được phép* bầu $Y$ (vì $Y$ mở rộng lock của họ). Cộng thêm phiếu của D -> tạo được **$QC(Y, r_2)$**. Như vậy **vẫn có thể tồn tại hai QC xung đột ở hai vòng khác nhau**.

### 4.2. Điều kiện cần để chứng minh Finality đầy đủ
Một giao thức cụ thể bắt buộc phải chỉ rõ:
1. **Khi nào** validator thiết lập hoặc cập nhật `lock`.
2. **QC nào** được phép biện minh (*justify*) cho một phiếu bầu ngoài nhánh đang khóa.
3. **Chuỗi QC hoặc các pha bỏ phiếu nào** kích hoạt điều kiện `commit`.
Từ đó, chứng minh Safety phải loại trừ khả năng hai block xung đột cùng thỏa mãn điều kiện commit.

---

## Tóm tắt nhanh (Key Takeaways)
1. Hai ràng buộc quorum: **Giao (Safety)** $q \ge \lceil (n+f+1)/2 \rceil$ và **Sẵn sàng (Availability)** $q \le n - f \implies n \ge 3f+1$; biên tối thiểu $n = 3f+1 \implies q = 2f+1$.
2. Với $n = 3f+1, q = 2f+1$, hai quorum bất kỳ giao ít nhất **$f+1$ nút** ($\ge 1$ trung thực) -> đảm bảo **Same-Round QC Uniqueness**.
3. $n = 3f, q = 2f$ không an toàn vì phần giao có thể nằm hoàn toàn trong tập $B$ (cỡ $f$) Byzantine.
4. **Partial Synchrony:** Safety giữ được cả trước GST; Liveness chỉ đảm bảo sau GST (khi trễ $\le \Delta$ và timeout vượt $\Delta$).
5. **Safe-vote predicate** kiểu HotStuff: bầu $b$ nếu $b$ extends `locked value` **hoặc** `justifyingQC.round > locked round`. Chốt finality đòi hỏi xác định chặt cả **lock update** và **commit rule**.
