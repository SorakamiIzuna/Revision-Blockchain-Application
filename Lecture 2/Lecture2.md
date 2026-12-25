# Lecture 2: Networking and Consensus (Mạng P2P và Đồng thuận)

> **Nguồn:** `Lecture2.pdf` (30 slides) | **Môn học:** Blockchain and Applications (FIT - HCMUS)

## 1. Mục tiêu / Tổng quan
- Giải thích vai trò của độ trễ lan truyền (*propagation delay*) trong mạng P2P overlay đối với việc sinh block cạnh tranh (*competing blocks*) và *stale rate*.
- Phân tích cơ chế chuyển tiếp block (notice–request–data, compact blocks, rate limiting, mempool policy) và các chỉ số cần đo đạc.
- Trình bày mô hình tấn công mạng (Eclipse, Sybil, Flooding/Queue exhaustion, Mempool spam) cùng các biện pháp phòng thủ và vận hành.
- Liên hệ giữa độ trễ mạng, chu kỳ block $T$, độ sâu xác nhận $k$ và ba thuộc tính của giao thức Nakamoto longest-chain (**Common Prefix**, **Chain Growth**, **Chain Quality**).

---

## 2. Lan truyền block trong mạng P2P Overlay

### 2.1. Thuật ngữ & Ví dụ
- **Peer / Overlay:** Kết nối trực tiếp / đồ thị các kết nối peer đang hoạt động.
- **Announcement:** Định danh ngắn hoặc header của block gửi trước khi truyền dữ liệu block đầy đủ.
- **Fan-out:** Số lượng peer được chọn để gửi announcement.
- **Time-to-reach (TTR):** Thời gian từ lúc block phát sinh đến khi bên nhận tải và kiểm tra hợp lệ xong; $t_{90}$ là phân vị thứ 90 (90th percentile).
- **Stale rate:** Tỷ lệ các block hợp lệ đã tạo nhưng không nằm trên chuỗi được chấp nhận trong khoảng thời gian đo.
- *Ví dụ độ trễ cộng dồn:* `S -> A (80 ms) -> B (90 ms) -> D (70 ms)` = `240 ms` một chiều, chưa tính RTT của request, truyền dữ liệu và thời gian validation.

### 2.2. Quy trình Announcement – Request – Data & Cơ chế tối ưu
```
S --notice (short ID)--> A --request (pull if missing)--> S --data (full block)--> A
   (sau khi A nhận & validate xong mới gửi notice tiếp tới B)
```
- **Announcement giảm trùng lặp payload**, nhưng bước `request` tốn thêm một vòng RTT; relay băng thông cao có thể gửi dữ liệu nén (*compact data*) ngay.
- **Các cơ chế điều khiển relay (Relay Controls):**
  - **Deduplication:** Lưu danh sách block ID đã thấy gần đây để chặn notice/request lặp.
  - **Fan-out:** Tăng hàng xóm giúp giảm số hop nhưng tăng lưu lượng notice.
  - **Compact blocks:** Tái tạo block từ các giao dịch đã có sẵn trong mempool cục bộ; chỉ request giao dịch còn thiếu khi tái tạo thất bại (*fallback fetch*).
  - **Budgets & queues:** Giới hạn tài nguyên mỗi peer, nhưng dành riêng năng lực cho dữ liệu block.
  - **Validation:** Kiểm tra header và payload trước khi chấp nhận block hợp lệ.

### 2.3. Xác suất đua block & Chỉ số đo đạc
- Khi độ trễ lan truyền $d$ lớn so với chu kỳ block trung bình $T$, dễ sinh block cạnh tranh trên tip cũ.
- Với mô hình sinh block **Poisson**:
  $$\Pr[\text{có block khác trong khoảng } d] = 1 - e^{-d/T}$$
  *(Lưu ý: đây chỉ là xác suất cuộc đua minh họa, không phải công thức tính trực tiếp stale rate toàn mạng.)*
- **Cần đo đạc:** Độ trễ nhận & validate theo **median, $t_{90}$, tail**; tỷ lệ thành công của compact block & fallback fetch; độ đầy hàng đợi (*queue occupancy*), số gói rớt (*drops*), băng thông; stale rate trong các cửa sổ đo tương đương cùng tải mạng/tải block.

---

## 3. Mô hình đe dọa & Phòng thủ tầng mạng

### 3.1. Năng lực & Mục tiêu kẻ tấn công
- **Năng lực:** Vận hành nhiều peer, quảng bá nhiều địa chỉ mạng; kiểm soát nội dung/thời điểm gửi tin; làm cạn băng thông, bộ nhớ, CPU validation; chi phối lựa chọn peer của nạn nhân.
- **Mục tiêu:** Cô lập nút (*isolate*), làm trễ block, hoặc lấn át lưu lượng block/giao dịch hợp lệ.

### 3.2. Các dạng tấn công & Biện pháp giảm thiểu

| Tấn công | Cơ chế & Dấu hiệu | Phòng thủ chính |
|---|---|---|
| **Eclipse Attack** | Các peer của kẻ tấn công chiếm phần lớn kết nối của nạn nhân -> nhận block trễ/chọn lọc, tiếp tục trên tip cũ. *(Dấu hiệu: tập trung peer & độ trễ nhận tin bất thường kéo dài — nhưng từng dấu hiệu đơn lẻ chưa đủ kết luận.)* | Giới hạn tập trung peer theo mạng/ASN/dải IP độc lập; duy trì **outbound** độc lập với yêu cầu **inbound**; dùng nhiều nguồn khám phá địa chỉ; xoay vòng & kiểm thử peer; đối chiếu notice giữa các peer độc lập. |
| **Sybil Peers** | Một tác nhân tạo hàng loạt khóa công khai giá rẻ để giả làm nhiều peer, chiếm nhiều slot hàng xóm. | Đa dạng IP/ASN, giới hạn kết nối, chọn outbound ngẫu nhiên, phạt theo hành vi. **Trọng số đồng thuận phải đến từ cơ chế consensus, không phải số kết nối mạng.** |
| **Flooding & Queue Exhaustion** | Gửi ồ ạt notice/payload để làm nghẽn băng thông hoặc hàng đợi validation. | Giới hạn kích thước thông điệp, request, chi phí validation và tốc độ mỗi peer; deduplicate sớm, loại gói sai trước xử lý nặng; **tách hàng đợi** giữa block data và gossip giao dịch; **rate-limit cả control message** (tránh bị flood lớp ưu tiên cao). |
| **Mempool Spam** | Nhồi giao dịch rác/phụ thuộc để chiếm bộ nhớ và CPU kiểm tra. | Pipeline: `received tx -> parse & size -> verify signature -> policy checks -> insert into mempool`. Giới hạn kích thước mempool, chuỗi orphan/dependency; dùng **fee-based admission & eviction**; với account-based kiểm tra thêm **nonce** & quy tắc thay thế (chính sách khác nhau giữa UTXO và account-based). |

- **Ví dụ phân bổ băng thông (Busy Uplink):** Giả sử uplink = `1.5 MB/s`. Token bucket mỗi peer tối đa `15%` = `0.225 MB/s`, đồng thời áp trần tổng `1.5 MB/s`. Ưu tiên notice block đã xác thực (có rate-limit riêng); khi nghẽn, bỏ bớt transaction gossip dư thừa trước khi làm đói dữ liệu block được yêu cầu.
- **Giám sát & Kiểm tra vận hành:** Phân biệt peer chậm do topology trước khi phạt; khi nghi ngờ phân vùng/eclipse, tạm dừng chốt giao dịch giá trị cao hoặc tăng yêu cầu xác nhận. Không một quy tắc đa dạng/chấm điểm đơn lẻ nào chặn được kẻ tấn công kiểm soát đủ rộng trên mạng.

---

## 4. Quan hệ giữa Mạng & Đồng thuận Nakamoto

### 4.1. Mô hình & 3 Thuộc tính cốt lõi
- Xét giao thức **Nakamoto longest-chain** với sản xuất block ngẫu nhiên; giả định sức mạnh sản xuất block đối nghịch bị chặn và độ trễ mạng nằm trong vùng phân tích an toàn.
  - *Lưu ý:* Các phân vị TTR đo được ($t_{90}, t_{99}$) chỉ mô tả thực nghiệm, **không tạo thành cận trên trường hợp xấu nhất (worst-case delivery bound)**.
- **3 thuộc tính đồng thuận:**
  1. **Common Prefix:** Sau khi bỏ đi đủ số block gần nhất, chuỗi của các nút trung thực trùng khớp nhau với xác suất cao.
  2. **Chain Growth:** Chuỗi trung thực mở rộng với tốc độ tối thiểu trong các khoảng thời gian đủ dài.
  3. **Chain Quality:** Cận dưới về tỷ trọng đóng góp của các nút trung thực trong các đoạn chuỗi đủ dài.
  - *Bao hàm giao dịch (Transaction inclusion)* còn phụ thuộc tính hợp lệ, chính sách relay, phí và giả định chống kiểm duyệt.

### 4.2. Đánh đổi tham số: Block Size, Interval $T$ và Confirmation Depth $k$
- **Độ trễ tạo cạnh tranh:** Nếu `d` lớn so với `T`, thợ đào khác vẫn đào trên tip cũ -> tăng competing blocks. Lan truyền không đều còn gây **thiên lệch (propagation bias)**: thợ đào kết nối tốt có lợi thế sống sót block cao hơn, làm suy giảm *chain quality*.
- **Tăng $T/d$:** Giảm cạnh tranh do lan truyền, nhưng tăng thời gian chờ trung bình giữa các block.
- **Tăng kích thước block:** Tăng giao dịch/block nhưng kéo dài thời gian truyền, tái tạo compact block và validate -> cần đánh giá theo stale rate và tài nguyên nút.
- **Độ sâu xác nhận (Confirmation depth $k$):** Theo quy ước của *Lecture 2*, một giao dịch có $k$ xác nhận khi có thêm **$k$ block tiếp theo** nối sau block chứa nó *(lưu ý khác quy ước $k-1$ ở Lecture 1)*. $k$ lớn hơn giúp giảm xác suất reorganization nhưng tăng độ trễ chốt sổ.
  - **Không thể chọn $k$ chỉ từ TTR và stale rate** — bắt buộc xét thêm tỷ trọng sức mạnh đối nghịch và chiến lược tấn công.

### 4.3. Quy trình chọn tham số (Parameter-Selection Workflow)
1. Đo $t_{50}, t_{90}$ và tail delay cho block kích thước thực tế.
2. Cố định giả định đe dọa: tỷ lệ sức mạnh đối nghịch, chế độ trễ mạng, rủi ro reorg chấp nhận được.
3. Tinh chỉnh relay và lựa chọn peer; đo lại dưới tải cao và sự cố.
4. Đánh giá chu kỳ $T$ và kích thước block theo stale rate và năng lực nút.
5. Chọn độ sâu xác nhận $k$ dựa trên **mô hình bảo mật**, sau đó tiếp tục giám sát mạng.

---

## Tóm tắt nhanh (Key Takeaways)
1. Độ trễ lan truyền $d$ so với chu kỳ block $T$ quyết định xác suất cạnh tranh ($\Pr = 1 - e^{-d/T}$ theo Poisson); luôn theo dõi **tail delay ($t_{90}, t_{99}$)** thay vì chỉ trung bình.
2. **Compact blocks + Notice–Request–Data** giảm băng thông trùng lặp, nhưng tốn RTT và phụ thuộc mức trùng khớp mempool (*fallback fetches*).
3. **Eclipse & Sybil** tấn công cơ chế chọn peer; **Flooding & Spam** tấn công tài nguyên hữu hạn -> phòng thủ bằng outbound độc lập/đa dạng ASN, tách hàng đợi, rate-limit cả control traffic, và mempool policy rõ ràng.
4. Ba thuộc tính Nakamoto: **Common Prefix**, **Chain Growth**, **Chain Quality**; trọng số đồng thuận không bao giờ dựa vào số lượng kết nối mạng.
5. Chọn **$T$, block size, và $k$** phải kết hợp số liệu đo đạc thực nghiệm **và** mô hình bảo mật đối nghịch (số đo phân vị không phải worst-case bound).
