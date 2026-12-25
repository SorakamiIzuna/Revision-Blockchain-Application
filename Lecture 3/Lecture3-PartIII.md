# Lecture 3 (Part III): Stake-Weighted Quorums and Finality Gadgets (Casper FFG)

> **Nguồn:** `Lecture3-PartIII.pdf` (18 slides) | **Môn học:** Blockchain and Applications (FIT - HCMUS)

## 1. Mục tiêu / Tổng quan
- Chuyển đổi từ mô hình đếm nút ($2f+1$ trên $3f+1$) sang **quorum có trọng số theo cổ phần (*stake-weighted quorums*)**.
- Chứng minh bổ đề giao quorum có trọng số và điều kiện $2\alpha - 1 > \beta$.
- Trình bày **Epochs**, **Committees**, và cơ chế chốt checkpoint của **Casper FFG** (*Justified*, *Finalized*, *Double vote*, *Surround vote*).
- Phân tích **Accountable Safety** (cắt cọc ít nhất $W/3$), tính kinh tế của **Slashing**, và vấn đề **Weak Subjectivity** (*long-range forks*).

---

## 2. Quorum có trọng số (Stake-Weighted Quorums)

### 2.1. Ký hiệu & Định nghĩa
- Tập validator $V = \{v_1, \dots, v_n\}$ với trọng số $w_i > 0$ (cố định trong phân tích giao quorum).
- Tổng trọng số của tập con $S$: $w(S) = \sum_{v_i \in S} w_i$; tổng trọng số hoạt động: $W = w(V)$.
- Tập Byzantine $B \subseteq V$ có $W_B = w(B)$ và tỷ trọng $\beta = W_B / W$.
- **Quorum có trọng số:** $Q \subseteq V$ là quorum với ngưỡng $\alpha \in (1/2, 1]$ nếu:
  $$w(Q) = \sum_{v_i \in Q} w_i \ge \alpha W$$
  *(QC tính 1 phiếu cho mỗi định danh validator, nhân trọng số $w_i$.)*

### 2.2. Bổ đề giao quorum có trọng số & Ví dụ
- **Lemma (Weighted Quorum Intersection):** Với $w(Q_1), w(Q_2) \ge \alpha W$ và $w(B) \le \beta W$:
  $$w(Q_1 \cap Q_2) = w(Q_1) + w(Q_2) - w(Q_1 \cup Q_2) \ge (2\alpha - 1)W$$
  $$w\big((Q_1 \cap Q_2) \setminus B\big) \ge (2\alpha - 1 - \beta)W$$
  - Đảm bảo có phần giao trung thực khi **$2\alpha - 1 > \beta$**. Đặc biệt, **$\alpha = 2/3$ đủ khi $\beta < 1/3$**.
- **Ví dụ minh họa:** $W = 100$, $W_B = 30$, $\alpha = 2/3 \implies q = \alpha W = 66.\overline{6}$. Nếu $w(Q_1) = w(Q_2) = 67$:
  $$w(Q_1 \cap Q_2) \ge 67 + 67 - 100 = 34 \implies w\big((Q_1 \cap Q_2) \setminus B\big) \ge 34 - 30 = 4$$

---

## 3. Epochs và Committees
- **Epochs:** Giao thức cập nhật thành viên validator và trọng số hiệu dụng tại biên epoch ($V_k, \{w_i^{(k)}\}$). Bổ đề giao quorum cố định chỉ áp dụng **trong cùng một snapshot**; chứng minh finality xuyên epoch cần thêm **quy tắc tái cấu hình (*reconfiguration rule*)**.
- **Committees:** Một số giao thức PoS lấy mẫu giả ngẫu nhiên validator vào ủy ban nhỏ để attestation/aggregation. Tỷ trọng Byzantine của ủy ban **có thể khác** toàn tập validator -> dùng quorum cục bộ của ủy ban cần thêm cận riêng về thành phần ủy ban và quy tắc bỏ phiếu.

---

## 4. Casper FFG & Checkpoint Finality

### 4.1. Đồ thị Checkpoint, Justified và Finalized
- Mỗi checkpoint $c$ có **epoch** (chiều cao checkpoint) $e(c)$ và **block root**.
- Phiếu bầu $(s, t)$ chỉ định tổ tiên nguồn (*source*) $s$ và đích muộn hơn (*target*) $t$, với $e(s) < e(t)$. Một **supermajority link** $s \to t$ được ủng hộ bởi ít nhất $2W/3$ trọng số.
- Ví dụ chuỗi: `Genesis C0 --(0.68W)--> C1 --(0.70W)--> C2 --(0.69W)--> C3`.
- **Justified:** `Genesis` mặc định là *justified*. Checkpoint $t$ trở thành *justified* khi có supermajority link $s \to t$ từ một checkpoint $s$ đã *justified* (*lưu ý: $s$ và $t$ không nhất thiết thuộc hai epoch kề nhau*).
- **Finalized:** Checkpoint *justified* $s$ được *finalized* khi có supermajority link $s \to t$ tới **con trực tiếp** trong cây checkpoint: **$e(t) = e(s) + 1$**.

### 4.2. Hai điều kiện Slashing của Casper FFG
Với hai phiếu bầu phân biệt $(s_1, t_1)$ và $(s_2, t_2)$ cùng do một validator ký ($e(s_i) < e(t_i)$):
1. **Double vote:** $e(t_1) = e(t_2)$ (bầu hai đích khác nhau ở cùng epoch).
2. **Surround vote:** Khoảng của phiếu này bao trọn nghiêm ngặt khoảng của phiếu kia, ví dụ:
   $$e(s_1) < e(s_2) < e(t_2) < e(t_1)$$
Vi phạm một trong hai điều kiện là **bằng chứng cắt cọc (*slashable evidence*)**.

### 4.3. Accountable Safety & Economic Finality
- **Accountable Safety (với trọng số cố định):** Hai checkpoint xung đột **không thể** cùng được *finalized*, trừ khi ít nhất **$W/3$** trọng số ký các phiếu vi phạm điều kiện slashing.
  - *Phác thảo chứng minh:*
    1. Hai supermajority link bất kỳ giao nhau ít nhất $W/3$ trọng số.
    2. Hai checkpoint *justified* xung đột ở cùng độ cao -> cần hai link khác nhau có cùng target epoch -> **double votes**.
    3. Hai checkpoint *finalized* xung đột ở khác độ cao -> một justification link ở nhánh này phải vắt ngang qua link chốt con trực tiếp ở nhánh kia -> **surround votes** (nếu không đã rơi vào bước 2).
- **Giới hạn của Slashing:** Hình phạt phụ thuộc quy tắc slashing và việc bằng chứng có được đưa vào chuỗi được chấp nhận hay không. Slashing làm tấn công **truy cứu được trách nhiệm (*attributable*) và tốn kém**, nhưng **không loại trừ tuyệt đối** tấn công bởi kẻ nắm đủ stake.

---

## 5. Weak Subjectivity (Tính chủ quan yếu)
- Validator có thể rút stake và rời tập hoạt động theo thời gian.
- **Tấn công Long-Range Fork:** Kẻ tấn công giữ khóa ký cũ tạo nhánh giả từ quá khứ — với một client mới đồng bộ từ Genesis, các chữ ký cũ đó vẫn trông hợp lệ.
- **Giải pháp:** Client mới hoặc offline quá lâu cần một **trusted checkpoint đủ gần** theo khoảng *weak-subjectivity period* của giao thức, sau đó mới tự xác minh các chuyển trạng thái đồng thuận tiếp theo.

---

## Tóm tắt nhanh (Key Takeaways)
1. **Stake-weighted intersection:** $w((Q_1 \cap Q_2) \setminus B) \ge (2\alpha - 1 - \beta)W$; an toàn khi $2\alpha - 1 > \beta$ (VD: $\alpha = 2/3, \beta < 1/3$).
2. Trọng số đổi theo **epoch** và mẫu **committee** có thể lệch tỷ trọng Byzantine -> cần thêm quy tắc tái cấu hình / cận xác suất riêng.
3. **Casper FFG:** *Justified* qua supermajority link $s \to t$ (không cần kề nhau); *Finalized* khi $s$ đã justified và $e(t) = e(s) + 1$.
4. Hai điều kiện slashing: **Double vote** ($e(t_1) = e(t_2)$) và **Surround vote** ($e(s_1) < e(s_2) < e(t_2) < e(t_1)$).
5. **Accountable Safety:** Hai checkpoint xung đột cùng finalize $\implies \ge W/3$ trọng số bị slashable (trong mô hình trọng số cố định).
6. **Weak Subjectivity:** Chống long-range fork của khóa đã rút stake bằng **recent trusted checkpoint**.
