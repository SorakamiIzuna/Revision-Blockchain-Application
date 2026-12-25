# Lecture 4 (Part 2): Parallel Execution & Deterministic Concurrency

> **Nguồn:** `Lecture4-Part2.pdf` (25 slides) | **Môn học:** Blockchain and Applications (FIT - HCMUS)

## 1. Mục tiêu / Tổng quan
- Thiết kế thực thi song song giữ nguyên hai bất biến: **consensus cố định thứ tự toàn phần** trong block, và **kết quả thực thi tất định** (không làm đổi `receipts`, `logs`, hay `state-root`).
- Xác định xung đột qua tập đọc/ghi $(R_i, W_i)$, đồ thị phụ thuộc (*precedence graph*) $G$, và định lý khả tuần tự hóa xung đột (*conflict serialisability*).
- So sánh hai họ song song hóa (**OCC / Speculative** vs **Static Declarations**) và thuật toán lập lịch (**greedy batching**, **Kahn's algorithm**).
- Ước lượng tăng tốc qua **định luật Amdahl theo tỷ lệ xung đột $\rho$**, mô hình điểm nóng (*hotspot*), chi phí **abort/replay**, và các mẫu thiết kế smart contract thân thiện song song.

---

## 2. Xung đột, Tập Đọc/Ghi & Tính khả tuần tự hóa

### 2.1. Tập Đọc/Ghi $(R_i, W_i)$ & Điều kiện giao hoán
- Mỗi giao dịch $tx_i$ có $R_i$ (khóa đọc) và $W_i$ (khóa ghi) trên khóa logic (account, storage slot, UTXO, object).
  - *Reads* gồm cả đọc ngầm (`balance`, `nonce`, `code hash`).
  - *Writes* gồm cả cập nhật metadata (`nonce++`, storage chạm tới).
- **Tiêu chí giao hoán (Commutativity):**
  $$(W_i \cap R_j) = (W_j \cap R_i) = (W_i \cap W_j) = \emptyset \implies tx_i \text{ và } tx_j \text{ giao hoán}$$
- **Edge case UTXO:** Hai giao dịch cùng tiêu thụ một UTXO (`#100`) có $W_1 \cap W_2 = \emptyset$ nhưng xung đột `R ∩ R` -> phải mô hình hóa input bị tiêu thụ như **write-locked (consume)** để đảm bảo dùng một lần.
- **Ví dụ:**
  - *Account transfers:* `Alice -> Bob` và `Alice -> Carol` xung đột trên `Alice.balance` (và `Alice.nonce`); các cặp người gửi/nhận rời nhau giao hoán -> tăng tốc gần tuyến tính.
  - *Contract hotspot:* Hai lệnh `swap` trong cùng pool `P` đều đọc/ghi `P.reserves` -> xung đột.

### 2.2. Đồ thị phụ thuộc & Định lý Conflict Serialisability
- Với thứ tự chỉ mục block $1 \dots n$, định nghĩa đồ thị $G = (V, E)$ với $V = \{1, \dots, n\}$:
  $$i \to j \iff i < j \;\land\; \big(W_i \cap (R_j \cup W_j)\big) \neq \emptyset$$
  *(Ghi chú: Slide gốc chỉ viết vế RAW/WAW trong định nghĩa $G$; đầy đủ theo tiêu chí giao hoán ở slide 3 còn cần tính cả xung đột WAR $R_i \cap W_j \neq \emptyset$.)*
- **Định lý:** Thực thi đúng khi và chỉ khi **$G$ không có chu trình (acyclic)** và commit theo một thứ tự tô-pô (*topological order*) của $G$ tinh chỉnh thứ tự chỉ mục.

---

## 3. Hai họ song song hóa & Thuật toán lập lịch

| Tiêu chí | Optimistic / Speculative (OCC) | Static Declarations |
|---|---|---|
| **Cơ chế** | Chạy song song giả định độc lập -> ghi $(R_i, W_i)$ & output -> validate -> abort/replay nếu xung đột | Tx khai báo trước access set -> scheduler chia đợt rời nhau |
| **Abort / Replay** | Có (tốn chi phí khi $\rho$ cao) | Không có abort |
| **Tính tất định** | Cần validator & commit theo index order | Tất định ngay từ thiết kế |

*(Có thể kết hợp **Hybrid**: nhân speculative + gợi ý khai báo để giảm abort.)*

### 3.1. Thuật toán lập lịch tất định
- **Static greedy batching:** Quét theo thứ tự chỉ mục; đặt $tx_i$ vào batch $B_k$ hiện tại $\iff (R_i \cup W_i)$ rời với $\bigcup_{t \in B_k}(R_t \cup W_t)$, nếu không mở batch mới $B_{k+1}$.
- **Graph-driven scheduler (Kahn's algorithm):** Dựng $G$ từ $(R_i, W_i)$ quan sát được (động) hoặc khai báo (tĩnh). Giữ tập sẵn sàng $Q = \{i \mid \text{in-degree}(i) = 0\}$ sắp theo chỉ mục; pop giao cho worker, hoàn thành thì gỡ cạnh và đẩy nút mới vào $Q$. **Tie-break theo index** -> cùng $G$ cho cùng lịch chạy.

### 3.2. Bộ thực thi song song tất định tối thiểu (5 pha)
1. **Phase 1 (Trace):** Chạy song song; ghi log $(R_i, W_i)$ và output.
2. **Phase 2 (Build $G$):** Tạo cạnh từ các tx xung đột đứng trước.
3. **Phase 3 (Topo schedule):** Kahn's algorithm với tie-break theo chỉ mục.
4. **Phase 4 (Commit):** Áp dụng output **chỉ theo thứ tự chỉ mục** (`index order`).
5. **Phase 5 (Retry):** Mọi tx xác minh thất bại được đẩy sang làn tuần tự (*serial lane*).

- **Cấu trúc dữ liệu & Giới hạn tài nguyên:** Phiên bản hóa trạng thái (MVCC/snapshot) cho mỗi worker; tiền băm khóa sang ID cố định + bộ lọc kiểu Bloom trước kiểm tra chính xác. Giới hạn số tx đang chạy (*in-flight*) và số lần thử lại mỗi tx $L$ (VD: 2–3 lần, vượt ngưỡng -> chạy tuần tự).
- **An toàn reorg (Reorg-safety):** Gắn kết quả speculative với `parent block hash`; khi reorg loại bỏ nhánh mồ côi và **không rò rỉ** trạng thái speculative qua RPC/index vượt quá tầm chốt (*reorg horizon*).

---

## 4. Mô hình hiệu năng: Amdahl, Hotspot & Chi phí Abort

- **Cận Amdahl theo tỷ lệ xung đột $\rho$** ($k$ luồng, $p = 1 - \rho$):
  $$S(k) = \frac{1}{(1 - p) + p/k} = \frac{1}{\rho + \frac{1 - \rho}{k}}$$
  - $\rho \to 0 \implies S(k) \approx k$ (gần tuyến tính); $\rho \to 1 \implies S(k) \approx 1$ (không tăng tốc).
- **Mô hình Hotspot (Poisson contention):** Với $m$ khóa và phân bố độ phổ biến $\pi$:
  $$\Pr[\text{hai tx đụng độ}] = \sum_x \pi(x)^2$$
  Phân bố đuôi nặng (*heavy-tail*, VD pool hot/mint) làm xác suất đụng độ tăng vọt -> tách khóa nóng thành các khóa con (*sub-keys / per-user lanes*).
- **Chi phí Abort trong OCC:** Với tỷ lệ abort $a$ và chi phí trung bình mỗi lần replay $c_r$ (so với 1 lần chạy):
  $$M = 1 + a \cdot c_r \implies \text{Tốc độ hiệu dụng} \approx \frac{S(k)}{M}$$
  *(VD trên slide: $a = 0.15, c_r = 1 \implies M = 1.15$, giảm ~13–15% mức tăng tốc.)*

---

## 5. Thiết kế Contract, Case Studies & Xử lý lỗi

- **Mẫu thân thiện song song (Parallel-friendly):** Chia vùng state (*per-user submaps*, tránh biến đếm toàn cục trên đường nóng); append-only logs; khai báo trước access set; thao tác **idempotent**.
- **Anti-patterns:** Biến khóa toàn cục (`currentEpoch` cập nhật mọi tx); pool AMM nguyên khối; gọi đồng bộ nhiều contract khi có thể pipeline -> đẩy $\rho \to 1$.
- **Case study A (Payments block):** 4 tx với `tx1 (A->B)`, `tx2 (C->D)`, `tx3 (A->E)`, `tx4 (F->G)`. `tx1` xung đột `tx3` trên `A` -> chạy đợt 1 `(1, 2, 4)` song song rồi đợt 2 `(3)` -> tăng tốc $\approx 3\times$ trên 3 nhân.
- **Case study B (AMM hotspot):** Refactor từ 1 cặp `(x, y)` ($\rho \approx 1$) sang state theo **bucket giá** `(x_b, y_b)` + aggregator định kỳ cập nhật toàn cục -> giảm mạnh $\Pr[\text{collision}]$ (đánh đổi tính nhất quán thanh khoản tức thời lấy *eventual consistency*).
- **Các chế độ lỗi & Khắc phục:**

| Lỗi | Cách khắc phục |
|---|---|
| **Nondeterminism** | Tie-break theo `index`, chỉ dùng hàm thuần túy (*pure functions*) |
| **Rollback storms** | Phát hiện hotspot, đẩy sang `serial lane`, dùng declaration hints |
| **Deadlock / Livelock** | Lập lịch phi chu trình, giới hạn số lần retry, back-off |
| **Reorg leakage** | Buffer theo finality depth, cache gắn theo `block hash` |

---

## Tóm tắt nhanh (Key Takeaways)
1. Song song hóa **chỉ tăng tốc thực thi**, không đổi thứ tự logic trong block hay `state-root`/`receipts-root`.
2. Dùng $(R_i, W_i)$ kiểm tra giao hoán (**chú ý UTXO phải coi input là write-locked**); đúng đắn $\iff$ đồ thị $G$ phi chu trình và commit theo thứ tự chỉ mục.
3. **OCC** linh hoạt nhưng tốn phí abort ($M = 1 + a \cdot c_r$); **Static Declarations** không abort nhưng đòi hỏi khai báo trước.
4. Hiệu năng bị chặn bởi **Amdahl** $S(k) = \frac{1}{\rho + (1-\rho)/k}$ và độ lệch phân bố khóa nóng ($\sum_x \pi(x)^2$).
5. Tránh **global counter/monolithic storage**; áp dụng sharded state, per-user maps, price buckets và bounded retry.
