# Lecture 3 (Part IV): Performance, Gasper, Economic Finality & Async BFT

> **Nguồn:** `Lecture3-PartIV.pdf` (17 slides) | **Môn học:** Blockchain and Applications (FIT - HCMUS)

## 1. Mục tiêu / Tổng quan
- Định nghĩa các chỉ số hiệu năng đồng thuận: **finality latency**, **throughput**, **communication overhead** và **optimistic responsiveness**.
- Phân tích kiến trúc **Gasper** của Ethereum (kết hợp **LMD-GHOST** và **Casper FFG**) và so sánh với PBFT, Tendermint, Chained HotStuff.
- Đánh giá các cơ chế tăng tốc (aggregation, pipelining, committees, leader rotation), chi phí đi kèm, và các cận về **Economic Finality**.
- Mở rộng sang **Asynchronous BFT / DAG** và bài toán **thay đổi ngưỡng quorum ($\alpha_1, \alpha_2$)**.

---

## 2. Hiệu năng, Tối ưu hóa & So sánh giao thức

### 2.1. Các thước đo hiệu năng
- **Finality latency:** Thời gian từ khi đề xuất block đến khi block được chốt (*finalized*).
- **Throughput:** Số giao dịch (hoặc byte) được chốt mỗi giây.
- **Communication:** Lưu lượng vote, kích thước certificate, và truyền tải block (*block dissemination* — lưu ý: gom chữ ký *vote aggregation* không rút ngắn thời gian truyền block lớn).
- **Optimistic responsiveness:** Dưới điều kiện thuận lợi sau GST (đã đồng bộ view, leader trung thực), tốc độ tiến triển bám theo **độ trễ mạng thực tế**, không phải chờ cận trên $\Delta$.
- **Pipelining:** Chồng lấp các giai đoạn chứng nhận trên nhiều block để tăng thông lượng ổn định; mỗi block vẫn phải chờ đủ điều kiện commit riêng của nó.

### 2.2. Các cơ chế kỹ thuật & Đánh đổi

| Cơ chế | Lợi ích điển hình | Chi phí / Điều kiện chính |
|---|---|---|
| **Signature aggregation** | Giảm kích thước payload của QC | Chi phí thu thập và xác minh các phần chữ ký (*shares*) |
| **Pipelined certification** | Tăng throughput ở trạng thái ổn định | Block phải chờ qua nhiều block được chứng nhận trước khi commit |
| **Sampled committees** | Ít cử tri bỏ phiếu hơn mỗi quyết định | Sai số lấy mẫu & rủi ro ủy ban bị chiếm đa số Byzantine |
| **Faster leader rotation** | Giảm thời gian kẹt với proposer lỗi | Chi phí đồng bộ view và lưu lượng timeout |

### 2.3. So sánh commit evidence & phục hồi leader

| Giao thức | Bằng chứng Commit | Phục hồi / Đề xuất tiếp theo |
|---|---|---|
| **PBFT** | Prepare và Commit quorums | Prepared certificates trong `View-Change` |
| **Tendermint** | Precommit quorum tại 1 `(height, round)` | Round mới; quy tắc lock và `PoLC` |
| **Chained HotStuff** | 3 block liên tiếp có QC (**3-chain**) | `highQC` cao nhất + kiểm tra lock cục bộ (linear view change) |
| **Gasper (Ethereum)** | Các liên kết checkpoint của **Casper FFG** | Fork-choice **LMD-GHOST** và attestations |

---

## 3. Kiến trúc Gasper (LMD-GHOST + Casper FFG)
```
Block Proposer --(blocks)--> Attestations / LMD-GHOST --(head)--> Block Proposer
                                      |
                             (checkpoint votes)
                                      v
                                 Casper FFG --(finalized root)--> loại bỏ nhánh xung đột
```
- **LMD-GHOST** chọn *chain head* dựa trên các attestation mới nhất của validator; proposer mở rộng trên head hợp lệ đó.
- **Casper FFG** dùng supermajority checkpoint votes để *justify* và *finalize* các checkpoint.
- **LMD-GHOST phải loại trừ** mọi nhánh xung đột với checkpoint đã *finalized*.
- **Vòng đời giả định cho client:** `Fork Choice -> Checkpoint Finality -> Slashing Evidence -> Weak Subjectivity`.

---

## 4. Economic Finality, Validator Churn & Ngưỡng biến thiên

### 4.1. Cận trách nhiệm kinh tế (Accountability Bound)
- Trong Casper FFG với snapshot trọng số cố định, hai checkpoint xung đột cùng *finalized* kéo theo:
  $$W_{\text{slashable}} \ge \frac{W}{3}$$
- **Ví dụ định giá:** Nếu $W = 10^6$ ETH và giá 1 ETH = \$2,000, lượng trọng số tối thiểu bị *slashable* là $W/3 \approx 333{,}333.3$ ETH, tương đương giá trị danh nghĩa (*gross notional value*):
  $$\frac{10^6}{3} \times \$2{,}000 \approx \$667\text{ triệu}$$
- *Phân biệt quan trọng:* $W/3$ trọng số **slashable** $\neq$ $W/3$ stake **thực tế bị đốt (burned)**. Tổn thất thực còn phụ thuộc quy tắc phạt, phần stake còn nằm trong cửa sổ rút/slashing (*withdrawal & slashing windows*), và việc bằng chứng có được ghi nhận trên chuỗi hay không.
- **Validator churn:** Khi validator ra/vào hoặc thay đổi số dư hiệu dụng, cần quy tắc chuyển tiếp trọng số mà vẫn bảo toàn lịch sử đã chốt; client mới hoặc offline lâu dùng **weak-subjectivity checkpoint** gần đây để từ chối nhánh long-range do validator cũ đã rút stake ký.

### 4.2. Thay đổi ngưỡng Quorum ($\alpha_1, \alpha_2$)
Với hai chứng nhận dùng hai ngưỡng $\alpha_1 W$ và $\alpha_2 W$ trên cùng tập validator cố định (tối đa $\beta W$ Byzantine):
$$w(Q_1 \cap Q_2) \ge (\alpha_1 + \alpha_2 - 1)W$$
Đảm bảo có ít nhất 1 validator trung thực trong phần giao khi:
$$\alpha_1 + \alpha_2 > 1 + \beta$$
*(Phải kiểm tra điều kiện này cho **mọi cặp** certificate có thể xung đột; nếu tập validator thay đổi cần thêm chứng minh riêng.)*

---

## 5. Asynchronous BFT & Fast Paths
- **Mô hình bất đồng bộ (Asynchronous BFT):** Thông điệp cuối cùng sẽ đến nhưng **không có cận trên thời gian trễ**. Giao thức ngẫu nhiên hóa (*randomized*) giúp đạt kết thúc (*termination*) bất chấp kết quả bất khả thi **FLP**.
- **Các giao thức tiêu biểu:**
  - **HoneyBadgerBFT:** Đồng thuận bất đồng bộ + **threshold encryption** để ẩn batch giao dịch cho đến khi chốt thứ tự.
  - **Narwhal / Tusk / Bullshark:** *Narwhal* tách rời lan truyền dữ liệu khỏi đồng thuận; *Tusk* và *Bullshark* sắp thứ tự bất đồng bộ trên đồ thị **DAG**.
  - **Jolteon:** Đồng bộ từng phần (*partially synchronous*); *Bullshark* cũng tận dụng các giai đoạn mạng ổn định (*fast path*) để giảm độ trễ.

---

## Tóm tắt nhanh (Key Takeaways)
1. **Pipelining** tăng throughput nhưng **không tự động** giảm finality latency của từng block riêng lẻ (block vẫn cần qua đủ số bước/QC commit).
2. **Gasper** = **LMD-GHOST** (chọn head theo attestation mới nhất) + **Casper FFG** (chốt checkpoint, khóa nhánh xung đột).
3. **HotStuff** đạt linear view change và optimistic responsiveness nhờ dùng `highQC` cao nhất + kiểm tra lock cục bộ.
4. **Accountability bound:** $W_{\text{slashable}} \ge W/3$ là **trọng số bị phát hiện vi phạm**, khác với lượng tiền thực bị đốt (phụ thuộc quy tắc phạt & enforcement).
5. **Hai ngưỡng quorum khác nhau** trên cùng snapshot đảm bảo giao trung thực khi **$\alpha_1 + \alpha_2 > 1 + \beta$**.
6. **Async BFT** vượt rào cản FLP nhờ ngẫu nhiên hóa (HoneyBadgerBFT, Narwhal+Tusk/Bullshark).
