# Lecture 1: Introduction (Giới thiệu về Blockchain)

> **Nguồn:** `Lecture1.pdf` (31 slides) | **Môn học:** Blockchain and Applications (FIT - HCMUS)

## 1. Mục tiêu / Tổng quan
- Trình bày bài toán cốt lõi của hệ thống sổ cái phân tán (distributed ledger): nhiều máy duy trì chung một lịch sử giao dịch có thứ tự mà không phụ thuộc vào một bên vận hành tin cậy duy nhất.
- Giới thiệu mô hình mạng, mô hình lỗi (fault model), hai thuộc tính nền tảng **An toàn (Safety)** và **Tính sống (Liveness)**, cùng kiến trúc phân tầng của blockchain.
- Hệ thống hóa các công cụ mật mã cơ bản: hàm băm (hash function), cam kết (commitment), cây Merkle (Merkle tree) và chữ ký số (digital signature).
- So sánh hai hướng tiếp cận đồng thuận kinh điển: **Voting-based BFT** và **Nakamoto-style PoW**, cùng vai trò của cơ chế khuyến khích kinh tế.

---

## 2. Bài toán cốt lõi, Mô hình lỗi & Thuộc tính hệ thống

### 2.1. Replicated Log và State Machine
- **Bài toán (Core Problem):** Ví dụ "cuốn sổ chung của lớp" (*Shared Notebook*) — nếu chỉ có 1 biên tập viên thì phải tin tưởng tuyệt đối; nếu nhiều biên tập viên độc lập thì các phiên bản dễ phân nhánh. Giao thức phải quy định: *ai được đề xuất*, *cách chọn lịch sử hợp lệ*, và *khi nào lựa chọn đó ổn định*.
- **State Machine Replication:** Mô hình hóa sổ cái như một **log giao dịch có thứ tự**. Với cùng trạng thái ban đầu, cùng thứ tự giao dịch hợp lệ, và quy tắc thực thi tất định (*deterministic execution*), mọi bản sao (*replica*) sẽ tính ra cùng một trạng thái cuối.
- Các replica có thể tạm thời bất đồng ở những mục mới nhất; giao thức đồng thuận (*consensus*) quyết định mục nào trở nên ổn định.

### 2.2. Điều kiện mạng & Hành vi nút tham gia
- **Điều kiện mạng (Network Conditions):** Thông điệp có thể bị trễ, đến sai thứ tự, phân vùng mạng (*network partition*), hoặc nút bị ngắt kết nối/khởi động lại/tụt lại phía sau.
- **Mô hình hành vi (Fault Model):**
  - **Correct replica:** Tuân thủ đúng giao thức và kiểm tra hợp lệ thông điệp nhận được.
  - **Crash-faulty replica:** Dừng tham gia đột ngột (có thể phục hồi sau).
  - **Byzantine replica:** Có thể hành xử tùy ý — nói hai lời (*equivocate*), giấu thông điệp (*withhold*), hoặc gửi dữ liệu không hợp lệ.

### 2.3. Safety, Liveness & Kiến trúc phân tầng
- **An toàn (Safety):** Các replica trung thực không chốt (*finalize*) hai lịch sử xung đột nhau. Với giao thức chốt xác suất (*probabilistic settlement*), Safety được phát biểu bằng cận trên của xác suất xảy ra tái tổ chức sâu (*deep reorganization*).
- **Tính sống (Liveness):** Sổ cái tiếp tục tiến triển (tạo block mới / xử lý giao dịch) dưới các giả định mạng và lỗi đã nêu. Lưu ý: việc *đưa một giao dịch cụ thể vào block* còn đòi hỏi thêm giả định về công bằng (*fairness*) hoặc chống kiểm duyệt (*censorship resistance*).
- **Phân biệt Validation và Consensus:**
  - *Validity checks* xác định đề xuất (*proposal*) nào là **chấp nhận được** (cấu trúc, tính hợp lệ giao dịch, bằng chứng quyền đề xuất).
  - *Consensus* xác định lịch sử chấp nhận được nào được **chọn** khi có nhiều đề xuất cạnh tranh (cùng trỏ về một block cha) — dùng *voting rules* / *fork-choice rule*, và xác định thời điểm ổn định qua *finality rules*.
- **Kiến trúc 4 tầng (Layered View):**
  1. **Network:** Lan truyền giao dịch, block và phiếu bầu.
  2. **Consensus:** Chọn lịch sử có thứ tự và xác định đảm bảo chốt sổ.
  3. **Execution:** Kiểm tra hợp lệ và áp dụng giao dịch vào trạng thái nhân bản.
  4. **Applications:** Sử dụng trạng thái và giao diện giao dịch.

---

## 3. Nền tảng mật mã (Cryptographic Primitives)

### 3.1. Hàm băm & Chuỗi liên kết băm (Hash-Linked History)
- **Hàm băm mật mã (Hash Function):** Ánh xạ đầu vào độ dài tùy ý sang đầu ra độ dài cố định.
  - **Kháng va chạm (Collision resistance):** Không khả thi về mặt tính toán khi tìm hai đầu vào phân biệt có cùng giá trị băm.
  - **Kháng tiền ảnh (Preimage resistance):** Cho trước giá trị băm, không khả thi để tìm đầu vào băm ra giá trị đó.
- **Hash-Linked History:** Mỗi block header chứa hash của header liền trước -> sửa một block cũ làm sai lệch liên kết ở mọi block con cháu.
  - *Giới hạn quan trọng:* Chỉ phát hiện thay đổi khi đối chiếu với **chain head đã được xác thực/tin cậy**. Bản thân liên kết băm **không ngăn được** kẻ tấn công thay thế toàn bộ lịch sử và cả chain head.

### 3.2. Cam kết bằng băm có muối (Salted Hash Commitment)
- **Commit:** Chọn salt ngẫu nhiên entropy cao $r$, công bố $c = H(\text{encode}(r, m))$.
- **Open:** Tiết lộ $(r, m)$; bên kiểm tra tính lại $c$.
- **Binding (ràng buộc):** Dựa trên tính kháng va chạm (khó mở cùng $c$ ra hai thông điệp khác nhau).
- **Hiding (che giấu):** Cần $r$ có entropy đủ cao, giả định phù hợp về $H$, và cách mã hóa $\text{encode}(r, m)$ không mơ hồ (*unambiguous*).

### 3.3. Cây Merkle (Merkle Trees) & Bằng chứng bao hàm
- Băm từng phần tử thành lá (*leaf*), rồi băm từng cặp nút con lên tới gốc (*root*). Thực tế cần **mã hóa phân biệt (domain separation)** giữa lá và nút trong để tránh nhập nhằng cấu trúc.
- **Merkle Inclusion Proof:** Gồm phần tử, vị trí của nó, và các hash anh em (*sibling hashes*) dọc đường lên root. Với cây nhị phân cân bằng có $N$ lá, kích thước proof là $O(\log N)$.
- **Trong Bitcoin:** Block header chứa cả `previous header hash` (liên kết giữa các block) và `Merkle root` (cam kết các giao dịch trong block).
- *Lưu ý quan trọng:* Merkle proof **chỉ chứng minh tính bao hàm (inclusion)** so với một root đã xác thực; nó **không** chứng minh giao dịch hợp lệ hay block đã chốt (*finalized*).

### 3.4. Chữ ký số (Digital Signatures)
- Gồm cặp khóa $(pk, sk)$; ký $\sigma \leftarrow \text{Sign}(sk, m)$; kiểm tra $\text{Verify}(pk, m, \sigma)$.
- **Mục tiêu bảo mật chuẩn:** **EUF-CMA** (*Existential Unforgeability under Chosen-Message Attack*).
- **Ứng dụng:** Giao dịch (ủy quyền theo quy tắc tài khoản/script), đồng thuận (xác thực proposal/vote), chứng thực và quản trị (*attestations & governance*).
- **Lưu ý triển khai an toàn:**
  - Định nghĩa rõ định dạng thông điệp ký: *protocol domain*, *round*, và các định danh liên quan (tách biệt miền *domain separation* khi tái sử dụng khóa).
  - Cẩn trọng khi sinh nonce (với các lược đồ yêu cầu nonce) và bảo vệ khóa bí mật tuyệt đối (mất khóa = kẻ gian ký hợp lệ).
  - **Authentication $\neq$ Authorization:** Chữ ký hợp lệ chỉ xác thực một khóa; quyền thực thi phụ thuộc vào việc khóa đó có được đăng ký đúng vai trò (*role*) theo quy tắc giao thức hay không.

---

## 4. Hai hướng tiếp cận đồng thuận & Cơ chế khuyến khích

| Tiêu chí | Voting-based BFT (VD: PBFT) | Nakamoto-style PoW (VD: Bitcoin) |
|---|---|---|
| **Cơ chế chọn lịch sử** | Trao đổi phiếu bầu có chữ ký theo vòng (*round/view*) và quy tắc quorum | Thợ đào giải PoW; chọn nhánh hợp lệ có **tổng công việc tích lũy (accumulated work)** lớn nhất |
| **Ngưỡng tiêu biểu** | $n = 3f + 1$ replica, quorum $2f + 1$ phiếu (chịu tối đa $f$ lỗi Byzantine) | Xác suất tìm block xấp xỉ tỷ lệ với thị phần hash rate |
| **Tính chốt (Finality)** | **Tất định (Deterministic)** trong mô hình lỗi đã định | **Xác suất (Probabilistic)** theo độ sâu xác nhận $k$ ($k-1$ block theo sau) |
| **Khi bị phân vùng mạng** | Có thể **giữ Safety**, nhưng dừng tiến triển (*Liveness* tạm ngưng) | Dễ xuất hiện nhánh tạm (*temporary fork*) và *reorganization*; *common-prefix* và *chain-growth* đúng với xác suất cao |
| **Chi phí / Lưu ý** | Chi phí truyền thông phụ thuộc giao thức & topology | Dễ bị ảnh hưởng bởi độ trễ mạng & hash rate đối nghịch |

- *Ghi chú:* Ngoài hai hướng này còn có giao thức lai (*hybrid*) và Proof-of-Stake (PoS) kết hợp bầu chọn leader và bỏ phiếu. Cả hai hướng đều **không tự đảm bảo** mọi giao dịch hợp lệ sẽ được đưa vào block nếu thiếu điều kiện bổ sung.
- **Độ sâu xác nhận (Confirmation depth):** Giao dịch đạt $k$ xác nhận khi block chứa nó có thêm $k-1$ block nối sau trên nhánh được chọn — giảm rủi ro đảo ngược (*rollback*), nhưng không bao giờ bằng $0$ trong PoW.
- **Cơ chế khuyến khích kinh tế (Economic Incentives):** Phần thưởng block (*block reward*), phí giao dịch (*transaction fee*), và phạt cắt cọc (*slashing*) trong PoS đối với vi phạm có thể chứng minh. Tính sinh lợi của tấn công phụ thuộc phần thưởng, tiền phạt, thị trường và mục tiêu kẻ tấn công — **kinh tế chỉ bổ trợ, không thay thế lập luận an toàn mật mã và đồng thuận**.
- **Từ đồng thuận đến ứng dụng:** Các ứng dụng xuyên chuỗi (*cross-chain*) đòi hỏi giả định rõ ràng về thông điệp và finality trên từng chuỗi tham gia.

---

## Tóm tắt nhanh (Key Takeaways)
1. Blockchain = **Replicated Log** + thực thi tất định; tách bạch **Validation** (hợp lệ) khỏi **Consensus** (chọn lịch sử).
2. **Safety** (không chốt lịch sử xung đột) và **Liveness** (tiếp tục tiến triển) luôn đi kèm giả định tường minh về mạng và mô hình lỗi.
3. Hash link chỉ chống sửa đổi khi so với **chain head tin cậy**; Merkle proof chỉ chứng minh **inclusion**, không chứng minh tính hợp lệ hay finality.
4. Chữ ký số (EUF-CMA) chỉ **xác thực khóa**, còn **ủy quyền** phụ thuộc vào quy tắc giao thức và domain separation.
5. **BFT** cho finality tất định (ưu tiên Safety khi partition, cần $n = 3f+1, q = 2f+1$), **PoW** cho finality xác suất (theo độ sâu $k$ và tổng work).
6. **Cơ chế khuyến khích kinh tế** hỗ trợ vận hành và tăng chi phí tấn công, nhưng không thay thế được chứng minh Safety của giao thức đồng thuận.
