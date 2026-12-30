# Cẩm Nang Toàn Diện Về Blockchain Cho Người Mới (Từ Con Số 0)

> **Tài liệu này dành cho ai?** Dành cho bất kỳ ai **chưa từng biết gì về Blockchain**, nhưng muốn hiểu *thực sự sâu sắc* cách Blockchain hoạt động — từ nền tảng toán học/mật mã, cách hàng nghìn máy tính xa lạ đạt được sự thống nhất, cách tăng tốc và mở rộng quy mô, đến cách ví tiền mã hóa bảo vệ tài sản của bạn và cách hai người lạ trao đổi an toàn không cần trung gian.
>
> **Cách đọc:** Mỗi phần đều mở đầu bằng một **ví dụ/ẩn dụ đời thường** để bạn nắm trực giác ngay lập tức, sau đó mới đi vào kiến thức chính xác, sơ đồ minh họa, bảng so sánh, công thức và những **bẫy thường gặp** trong thực tế.
>
> **Nguồn tổng hợp:** Toàn bộ 13 tài liệu bài giảng môn *Blockchain and Applications* (FIT - HCMUS): `Lecture 1` đến `Lecture 5` và `FairExchange`.

---

## Blockchain là gì trong 30 giây?

Hãy tưởng tượng một nhóm 100 người cùng mở một **cuốn sổ ghi nợ chung** để ghi lại *"Ai chuyển cho ai bao nhiêu tiền"*.
- Nếu giao cuốn sổ đó cho **1 thủ quỹ duy nhất**, bạn phải tin tuyệt đối rằng người đó không gian lận, không sửa số, không làm mất sổ và không tự ý "nghỉ phép".
- Nếu phát cho **mỗi người một bản sao riêng**, rắc rối mới nảy sinh: *"An nói Bình nợ 100 nghìn, nhưng Bình lại bảo chỉ nợ 50 nghìn — bản của ai mới đúng?"*

**Blockchain** chính là bộ quy tắc toán học, mật mã và mạng máy tính giúp cả 100 (hoặc hàng chục nghìn) máy tính xa lạ cùng giữ **một cuốn sổ chung giống hệt nhau**, tự phát hiện gian lận, tự thống nhất lịch sử giao dịch theo đúng thứ tự, và **không cần một "ông chủ" duy nhất đứng ra làm trọng tài**.

### Bản đồ lộ trình 9 phần

```mermaid
flowchart LR
    P1["P1: Móng nhà\n(Mật mã & Mô hình)"] --> P2["P2: Mạng P2P\n(Tin đồn & PoW)"]
    P2 --> P3["P3: Hội đồng BFT\n(PBFT, Tendermint, HotStuff)"]
    P3 --> P4["P4: Cổ phần PoS\n(Casper, Gasper, Async)"]
    P4 --> P5["P5: Thực thi\n(Gas, UTXO, Song song)"]
    P5 --> P6["P6: Mở rộng\n(Rollups & Sharding)"]
    P6 --> P7["P7: Ví & Khóa\n(HD Wallet & Lưu ký)"]
    P7 --> P8["P8: Ví thông minh\n(ERC-4337 & dApp)"]
    P8 --> P9["P9: Trao đổi công bằng\n(HTLC, ZKCP, FairSwap)"]
```

---

## Mục lục

- [Phần 1: Nền móng Blockchain & Bộ công cụ Mật mã](#phần-1-nền-móng-blockchain--bộ-công-cụ-mật-mã)
- [Phần 2: Mạng P2P, Tin đồn & Đồng thuận kiểu Bitcoin](#phần-2-mạng-p2p-tin-đồn--đồng-thuận-kiểu-bitcoin)
- [Phần 3: Đồng thuận Bỏ phiếu BFT — Hội đồng có Kẻ phản bội](#phần-3-đồng-thuận-bỏ-phiếu-bft--hội-đồng-có-kẻ-phản-bội)
- [Phần 4: Proof-of-Stake (PoS), Casper FFG, Ethereum Gasper & Async BFT](#phần-4-proof-of-stake-pos-casper-ffg-ethereum-gasper--async-bft)
- [Phần 5: Cách Blockchain Thực thi Giao dịch — Máy trạng thái, Gas & Song song hóa](#phần-5-cách-blockchain-thực-thi-giao-dịch--máy-trạng-thái-gas--song-song-hóa)
- [Phần 6: Mở rộng quy mô — Rollups (Layer 2) & Sharding](#phần-6-mở-rộng-quy-mô--rollups-layer-2--sharding)
- [Phần 7: Khóa, Ví Tiền mã hóa & Quyền Lưu ký (Custody)](#phần-7-khóa-ví-tiền-mã-hóa--quyền-lưu-ký-custody)
- [Phần 8: Tài khoản Thông minh (Smart Accounts), ERC-4337 & Xác thực dApp](#phần-8-tài-khoản-thông-minh-smart-accounts-erc-4337--xác-thực-dapp)
- [Phần 9: Trao đổi Công bằng (Fair Exchange) & Hoán đổi Nguyên tử (Atomic Swaps)](#phần-9-trao-đổi-công-bằng-fair-exchange--hoán-đổi-nguyên-tử-atomic-swaps)
- [Phụ lục A: Tờ công thức & Con số Vàng (Cheat Sheet)](#phụ-lục-a-tờ-công-thức--con-số-vàng-cheat-sheet)
- [Phụ lục B: Từ điển Thuật ngữ "Bình dân học vụ" (Glossary)](#phụ-lục-b-từ-điển-thuật-ngữ-bình-dân-học-vụ-glossary)
- [Phụ lục C: 12 Hiểu lầm Kinh điển Người mới hay Mắc phải](#phụ-lục-c-12-hiểu-lầm-kinh-điển-người-mới-hay-mắc-phải)

---

## Phần 1: Nền móng Blockchain & Bộ công cụ Mật mã

> **Nguồn:** [Lecture1.md](Lecture%201/Lecture1.md)

### Ẩn dụ mở đầu: "Cuốn sổ chung của lớp học" (*Shared Notebook*)

Hãy nghĩ về cuốn sổ quỹ của một lớp học. Nếu chỉ một lớp trưởng cầm sổ, mọi người phải tin lớp trưởng tuyệt đối. Nếu ai cũng có một bản riêng và tự ghi theo ý mình, các bản sổ sẽ sớm bị **phân nhánh** (mỗi người ghi một kiểu, chẳng biết tin ai).

Một **giao thức Blockchain** phải trả lời dứt khoát 3 câu hỏi:
1. **Ai được đề xuất** trang ghi mới?
2. **Làm sao chọn** một lịch sử hợp lệ duy nhất khi có nhiều đề xuất cạnh tranh?
3. **Khi nào** một dòng ghi được xem là ổn định, không bị xóa hay viết lại?

### 1.1. Nhật ký nhân bản & Máy trạng thái tất định

- **State Machine Replication (Nhân bản máy trạng thái):** Trong khoa học máy tính, sổ cái được mô hình hóa như một **nhật ký giao dịch có thứ tự (*Replicated Log*)**. Quy luật cực kỳ đơn giản:
  $$\text{Cùng trạng thái đầu} + \text{Cùng thứ tự giao dịch hợp lệ} + \text{Quy tắc thực thi tất định} \implies \text{Cùng trạng thái cuối}$$
  *Thực thi tất định (Deterministic Execution)* nghĩa là không có yếu tố hên xui: máy tính ở Việt Nam hay máy tính ở Mỹ khi chạy cùng danh sách giao dịch đều ra đúng một kết quả số dư giống hệt nhau.
- Các bản sao (*replica* — tức các máy tính/nút tham gia mạng) có thể tạm thời bất đồng ở vài dòng mới nhất; giao thức **đồng thuận (*consensus*)** là thứ quyết định dòng nào trở nên ổn định.

### 1.2. Thế giới thực khắc nghiệt: Điều kiện mạng & Các kiểu nút tham gia

Internet không hoàn hảo. Thông điệp gửi đi có thể:
- Bị **trễ** (đến chậm) hoặc đến **sai thứ tự** (giao dịch B đến trước giao dịch A).
- Bị **phân vùng mạng (*network partition*)**: mạng đứt làm hai nửa tạm thời không nói chuyện được với nhau.
- Nút bị **ngắt kết nối, khởi động lại, hoặc tụt lại phía sau**.

Tệ hơn nữa, không phải máy tính nào cũng tốt bụng. **Mô hình lỗi (*Fault Model*)** chia người tham gia thành 3 kiểu:
- **Correct replica (Nút trung thực):** Tuân thủ đúng luật chơi và kiểm tra cẩn thận mọi thông điệp nhận được.
- **Crash-faulty replica (Nút hỏng đột ngột):** Đang chạy bỗng "đơ" hoặc tắt nguồn (có thể bật lại sau), nhưng không lừa đảo.
- **Byzantine replica (Nút phản bội / gian lận):** Kiểu khó chịu nhất! Nó có thể hành xử tùy ý — **nói hai lời (*equivocate*)** (báo người A một kiểu, báo người B một kiểu), **giấu thông điệp (*withhold*)**, hoặc cố tình gửi dữ liệu rác/sai luật.

### 1.3. Hai thuộc tính sống còn: Safety và Liveness

Để một hệ thống đáng tin, nó phải cân bằng 2 lời hứa:
- **Safety (An toàn — "Không bao giờ nói sai"):** Các nút trung thực sẽ **không bao giờ chốt (*finalize*) hai lịch sử xung đột nhau**. (Ví dụ: không thể vừa xác nhận An đã chuyển 1 đồng cho Bình, vừa xác nhận An đã chuyển chính 1 đồng đó cho Chi). Với giao thức chốt xác suất (như Bitcoin), *Safety* được phát biểu bằng cận trên của xác suất xảy ra đảo ngược sâu (*deep reorganization*).
- **Liveness (Tính sống — "Cuối cùng vẫn tiến về phía trước"):** Sổ cái không bị đóng băng mãi mãi; nó tiếp tục tạo block mới và xử lý giao dịch dưới các giả định mạng và lỗi đã nêu.
  > **Lưu ý:** *Liveness* nói rằng hệ thống vẫn chạy và tạo block mới, nhưng để **một giao dịch cụ thể của bạn** chắc chắn được đưa vào block thì còn cần thêm giả định về **công bằng (*fairness*)** hoặc **chống kiểm duyệt (*censorship resistance*)**.

### 1.4. Phân biệt Validation vs Consensus & Kiến trúc 4 tầng

Người mới rất hay nhầm hai khái niệm này:
- **Validation (Kiểm tra hợp lệ):** Trả lời *"Đề xuất này có đúng luật không?"* (đúng định dạng, chữ ký thật, đủ tiền, có bằng chứng quyền đề xuất).
- **Consensus (Đồng thuận):** Trả lời *"Khi có nhiều đề xuất đều đúng luật cạnh tranh cùng một chỗ (cùng trỏ về một block cha), ta chọn cái nào?"* — dựa vào quy tắc bỏ phiếu (*voting rules*) hoặc chọn nhánh (*fork-choice rule*), và xác định khi nào lịch sử đã ổn định qua quy tắc chốt (*finality rules*).

Một blockchain hiện đại được chia gọn thành **4 tầng**:

```mermaid
flowchart TB
    L4["Tầng 4: Applications (Ứng dụng — Ví, DeFi, dApp)"]
    L3["Tầng 3: Execution (Thực thi — Kiểm tra & áp dụng giao dịch vào trạng thái)"]
    L2["Tầng 2: Consensus (Đồng thuận — Chọn lịch sử có thứ tự & chốt sổ)"]
    L1["Tầng 1: Network (Mạng — Lan truyền giao dịch, block & phiếu bầu)"]
    L4 --> L3 --> L2 --> L1
```

### 1.5. Bốn công cụ Mật mã nền tảng (Đồ nghề của Blockchain)

#### (1) Hàm băm mật mã (*Hash Function*) & Chuỗi liên kết băm (*Hash-Linked History*)
- **Ẩn dụ:** Chiếc **máy xay vân tay số**. Bạn bỏ một chữ, một bức ảnh, hay cả cuốn tiểu thuyết 1.000 trang vào, nó nhả ra một dãy ký tự dài cố định (ví dụ 256 bit). Chỉ cần sửa đúng một dấu phẩy ở đầu vào, "vân tay" đầu ra thay đổi hoàn toàn.
- **2 tính chất bảo mật:**
  - **Kháng va chạm (*Collision resistance*):** Không khả thi về mặt tính toán khi cố tìm hai đầu vào khác nhau nhưng cho ra cùng một giá trị băm.
  - **Kháng tiền ảnh (*Preimage resistance*):** Cho trước giá trị băm, không khả thi để "đoán ngược" ra đầu vào gốc.
- **Hash-Linked History (Tại sao gọi là "Chuỗi khối"?):** Mỗi *block header* (tiêu đề khối) đều chứa **giá trị băm của block header liền trước**. Nếu kẻ gian sửa một giao dịch ở khối số 5, vân tay của khối số 5 đổi $\to$ liên kết ở khối số 6 bị lệch $\to$ khối số 7, 8, 9... gãy dây chuyền.
  > **Cảnh báo quan trọng:** Liên kết băm **chỉ phát hiện sửa đổi khi bạn đối chiếu với một *chain head* (đầu chuỗi) đã được xác thực/tin cậy**. Bản thân liên kết băm **không ngăn được** kẻ tấn công viết lại toàn bộ lịch sử từ đầu đến cuối kèm một chain head giả hoàn toàn mới!

#### (2) Cam kết bằng băm có muối (*Salted Hash Commitment*)
- **Ẩn dụ:** **Bỏ lá phiếu vào phong bì niêm phong**. Bạn muốn cam kết lựa chọn của mình trước khi người khác mở bài (để bạn không đổi ý), nhưng chưa muốn lộ ra ngay.
  - **Commit (Khóa cam kết):** Chọn một chuỗi ngẫu nhiên khó đoán gọi là *salt* ($r$, entropy cao), rồi công bố $c = H(\text{encode}(r, m))$.
  - **Open (Mở bài):** Sau này tiết lộ $(r, m)$; ai cũng có thể tính lại để đối chiếu với $c$.
- **2 tính chất:**
  - **Binding (Ràng buộc):** Không thể mở cùng một $c$ ra hai thông điệp khác nhau (nhờ *collision resistance*).
  - **Hiding (Che giấu):** Không ai đoán được $m$ từ $c$ — nhưng **bắt buộc** $r$ phải đủ ngẫu nhiên (nếu không kẻ gian thử băm vài lựa chọn như "Chẵn/Lẻ" là đoán ra!) và cách mã hóa `encode(r, m)` phải không mơ hồ (*unambiguous*).

#### (3) Cây Merkle (*Merkle Tree*) & Bằng chứng bao hàm
- **Ẩn dụ:** **Cây phả hệ vân tay**. Thay vì phải đọc cả 4.000 giao dịch trong một block chỉ để xem giao dịch của bạn có mặt không, người ta băm từng giao dịch thành "lá" (*leaf*), rồi ghép từng cặp băm dần lên cho đến khi còn duy nhất 1 vân tay trên đỉnh gọi là **Merkle root**.
- Trong thực tế, cần **tách biệt miền (*domain separation*)** giữa nút lá và nút trong khi băm để tránh nhập nhằng cấu trúc (kẻ gian giả mạo một nút trong thành nút lá).
- **Merkle Inclusion Proof (Bằng chứng bao hàm):** Để chứng minh giao dịch của bạn nằm trong block có $N$ giao dịch, bạn chỉ cần cung cấp giao dịch đó, vị trí của nó, và vài mã băm "anh em" (*sibling hashes*) dọc đường lên gốc. Kích thước bằng chứng cực nhỏ: chỉ **$O(\log N)$**!
- Trong **Bitcoin**, mỗi block header chứa cả hai thứ: `previous header hash` (liên kết giữa các block với nhau) và `Merkle root` (cam kết toàn bộ giao dịch bên trong block đó).
  > **Lưu ý sống còn:** Merkle proof **chỉ chứng minh tính bao hàm (*inclusion*)** — tức giao dịch đó *có mặt* trong một root đã xác thực. Nó **không** chứng minh giao dịch đó hợp lệ (có đủ tiền hay không) và cũng **không** chứng minh block đó đã chốt (*finalized*).

#### (4) Chữ ký số (*Digital Signatures*)
- **Ẩn dụ:** **Ổ khóa và chìa khóa riêng**. Mỗi người có một cặp khóa: **khóa công khai ($pk$)** (như địa chỉ hộp thư, chia sẻ thoải mái để ai cũng kiểm tra được) và **khóa bí mật ($sk$)** (giấu kín tuyệt đối, dùng để ký).
  - Ký: $\sigma \leftarrow \text{Sign}(sk, m)$.
  - Kiểm tra: $\text{Verify}(pk, m, \sigma)$.
- **Mục tiêu bảo mật chuẩn:** **EUF-CMA** (*Existential Unforgeability under Chosen-Message Attack*) — dù kẻ tấn công được xem vô số chữ ký hợp lệ của bạn trên các thông điệp khác, nó vẫn không thể giả mạo chữ ký cho một thông điệp mới.
- **Ứng dụng:** Ký giao dịch (ủy quyền theo quy tắc tài khoản/script), đồng thuận (xác thực đề xuất/phiếu bầu), chứng thực và quản trị (*attestations & governance*).
- **Lưu ý triển khai an toàn:**
  - Định nghĩa rõ định dạng thông điệp ký: *protocol domain*, *round*, và các định danh liên quan (tách biệt miền *domain separation* nếu tái sử dụng khóa).
  - Cẩn trọng khi sinh số ngẫu nhiên dùng 1 lần (*nonce*) với các lược đồ yêu cầu nonce (trùng nonce có thể làm lộ khóa bí mật!).
  - Bảo vệ khóa bí mật tuyệt đối: mất khóa = kẻ gian ký hoàn toàn hợp lệ dưới tên bạn.
  - **Authentication $\neq$ Authorization (Xác thực $\neq$ Ủy quyền):** Chữ ký hợp lệ chỉ chứng minh *"chủ nhân của chiếc khóa đó đã ký"*; còn người đó *có quyền thực hiện hành động đó hay không* phụ thuộc vào việc khóa đó có được đăng ký đúng vai trò (*role*) theo quy tắc giao thức hay không.

### 1.6. Hai trường phái Đồng thuận ban đầu & Động lực kinh tế

| Tiêu chí | Voting-based BFT (VD: PBFT) | Nakamoto-style PoW (VD: Bitcoin) |
|---|---|---|
| **Cơ chế chọn lịch sử** | Trao đổi phiếu bầu có chữ ký theo vòng (*round/view*) và quy tắc quorum | Thợ đào giải bài toán Proof-of-Work; chọn nhánh hợp lệ có **tổng công việc tích lũy (*accumulated work*)** lớn nhất |
| **Ngưỡng tiêu biểu** | $n = 3f + 1$ replica, quorum $2f + 1$ phiếu (chịu tối đa $f$ kẻ phản bội) | Xác suất tìm được block xấp xỉ tỷ lệ với thị phần sức mạnh tính toán (*hash rate*) |
| **Tính chốt (*Finality*)** | **Tất định (*Deterministic*)** — đã chốt là không đảo ngược (trong mô hình lỗi đã định) | **Xác suất (*Probabilistic*)** — càng nhiều block nối sau càng khó bị đảo ngược (theo độ sâu $k$: có thêm $k-1$ block theo sau*) |
| **Khi mạng bị phân vùng** | Có thể **giữ Safety**, nhưng tạm dừng tiến triển (*Liveness* ngưng) | Dễ xuất hiện nhánh tạm (*temporary fork*) và *reorganization*; *common-prefix* và *chain-growth* đúng với xác suất cao |
| **Chi phí / Lưu ý** | Chi phí truyền thông phụ thuộc giao thức & cấu trúc mạng | Nhạy cảm với độ trễ mạng & tỷ lệ hash rate đối nghịch |

*\*Ghi chú về quy ước độ sâu xác nhận $k$: Ở Lecture 1, $k$ xác nhận được tính gồm chính block chứa giao dịch + $k-1$ block nối sau. Sang Lecture 2, tài liệu dùng quy ước $k$ block theo sau. Chúng ta sẽ nhắc rõ điều này ở Phần 2 để bạn không bị nhầm khi làm bài!*

- Ngoài hai trường phái trên còn có **giao thức lai (*hybrid*)** và **Proof-of-Stake (PoS)** kết hợp chọn leader với bỏ phiếu (xem Phần 4). Cả hai hướng đều **không tự đảm bảo** mọi giao dịch hợp lệ sẽ được đưa vào block nếu thiếu thêm điều kiện chống kiểm duyệt.
- **Độ sâu xác nhận (*Confirmation depth*):** Càng chờ sâu ($k$ lớn), rủi ro bị đảo ngược (*rollback*) càng nhỏ — nhưng trong PoW rủi ro này **không bao giờ bằng đúng 0**.
- **Cơ chế khuyến khích kinh tế (*Economic Incentives*):** Phần thưởng block (*block reward*), phí giao dịch (*transaction fee*), và phạt cắt tiền cọc (*slashing*) trong PoS đối với vi phạm có thể chứng minh.
  > **Nguyên tắc vàng:** Động lực kinh tế phụ thuộc vào phần thưởng, tiền phạt, giá thị trường và mục tiêu kẻ tấn công — **kinh tế chỉ hỗ trợ vận hành, không bao giờ thay thế được chứng minh an toàn mật mã và đồng thuận**.
- **Lưu ý xuyên chuỗi (*Cross-chain*):** Các ứng dụng làm việc giữa nhiều blockchain bắt buộc phải nói rõ giả định về truyền thông điệp và *finality* trên từng chuỗi tham gia.

---

## Phần 2: Mạng P2P, Tin đồn & Đồng thuận kiểu Bitcoin

> **Nguồn:** [Lecture2.md](Lecture%202/Lecture2.md)

### Ẩn dụ mở đầu: "Trò chơi truyền tin qua tai"

Hãy tưởng tượng 10.000 người đứng khắp thế giới truyền nhau một tin nóng qua điện thoại. Nếu mỗi người đều gọi ngay và đọc nguyên cả bài báo 50 trang cho 8 người bạn khác, đường dây sẽ nghẽn cứng vì quá nhiều bản trùng. Thay vào đó, người ta chỉ nhắn nhanh: *"Này, tôi có tin mã #123!"*. Ai chưa có mới bảo: *"Gửi cho tôi đi!"*. Nhưng nếu tin đi quá chậm so với tốc độ người ta tạo tin mới, hai người ở hai đầu thế giới sẽ cùng viết hai bản "tin tiếp theo" khác nhau — tạo ra cuộc đua (*race*)!

### 2.1. Mạng P2P Overlay & Các khái niệm cốt lõi

- **Peer / Overlay:** *Peer* là hàng xóm kết nối trực tiếp; *Overlay* là đồ thị toàn bộ các kết nối đang hoạt động giữa các máy tính.
- **Announcement (Thông báo ngắn):** Chỉ là mã định danh ngắn hoặc header của block gửi trước, chưa kèm toàn bộ dữ liệu block.
- **Fan-out:** Số lượng peer được chọn để gửi announcement tiếp.
- **Time-to-reach (TTR):** Thời gian từ lúc block ra đời đến khi bên nhận tải xong và **kiểm tra hợp lệ xong**; $t_{90}$ là phân vị thứ 90 (90% nút nhận được trước mốc này).
- **Stale rate (Tỷ lệ block lỗi thời / mồ côi):** Tỷ lệ các block hợp lệ đã tạo ra nhưng cuối cùng không nằm trên chuỗi chính được chấp nhận trong khoảng thời gian đo.
- **Ví dụ độ trễ cộng dồn:** Tin đi từ `S -> A (80 ms) -> B (90 ms) -> D (70 ms)` đã mất `240 ms` một chiều — đó là **chưa tính** thời gian đi-về (RTT) của bước xin dữ liệu, thời gian truyền file block và thời gian kiểm tra hợp lệ!

### 2.2. Quy trình `Notice – Request – Data` & 5 cơ chế tối ưu

```mermaid
sequenceDiagram
    participant S as Nút S (Có block mới)
    participant A as Nút A
    participant B as Nút B
    S->>A: 1. Notice (chỉ gửi ID ngắn)
    A->>S: 2. Request (nếu chưa có thì xin)
    S->>A: 3. Data (gửi dữ liệu block đầy đủ)
    Note over A: Kiểm tra hợp lệ (Validate) xong!
    A->>B: 4. Notice tiếp sang hàng xóm B
```

- Bước `Request` giúp **tránh gửi trùng dữ liệu nặng**, nhưng tốn thêm 1 vòng đi-về (RTT). Các relay băng thông cao có thể gửi dữ liệu nén (*compact data*) ngay.
- **5 cơ chế điều khiển relay (*Relay Controls*):**
  1. **Deduplication (Chống lặp):** Ghi nhớ các block ID đã thấy gần đây để bỏ qua notice/request trùng.
  2. **Fan-out:** Tăng số hàng xóm giúp giảm số chặng (*hop*), nhưng tăng lưu lượng notice.
  3. **Compact blocks (Khối nén):** Hầu hết giao dịch trong block mới vốn đã nằm sẵn trong bộ nhớ chờ (*mempool*) của bên nhận! Thay vì gửi lại tất cả, bên gửi chỉ gửi ID ngắn của từng giao dịch để bên nhận tự lắp ghép lại block; thiếu giao dịch nào mới xin bổ sung (*fallback fetch*).
  4. **Budgets & queues (Ngân sách & hàng đợi):** Giới hạn tài nguyên mỗi peer, nhưng phải **dành riêng năng lực cho dữ liệu block** (không để tin rác giao dịch chèn ép).
  5. **Validation:** Kiểm tra kỹ header và payload trước khi công nhận block hợp lệ và phát tiếp.

### 2.3. Độ trễ gây đua block & Các chỉ số phải đo

Khi độ trễ lan truyền $d$ lớn so với chu kỳ tạo block trung bình $T$, một thợ đào ở xa chưa kịp biết block mới đã ra đời nên vẫn cắm cúi đào trên đỉnh cũ (*old tip*), sinh ra các **block cạnh tranh (*competing blocks*)**.

Theo mô hình sinh block ngẫu nhiên **Poisson**:
$$\Pr[\text{có block khác sinh ra trong khoảng } d] = 1 - e^{-d/T}$$
> **Lưu ý:** Công thức này chỉ minh họa xác suất xảy ra cuộc đua trong khoảng trễ $d$, **không phải** công thức tính trực tiếp *stale rate* toàn mạng.

**Những gì cần đo đạc thực tế:** Độ trễ nhận & validate theo **median ($t_{50}$), $t_{90}$ và tail ($t_{99}$)** (chỉ nhìn số trung bình sẽ bỏ sót các nút chậm bất thường!); tỷ lệ thành công của compact block & số lần *fallback fetch*; độ đầy hàng đợi (*queue occupancy*), số gói rớt (*drops*), băng thông; và *stale rate* trong cùng điều kiện tải.

### 2.4. Bốn kiểu tấn công tầng mạng & Cách phòng thủ

| Tấn công | Cơ chế (Ẩn dụ & Kỹ thuật) | Phòng thủ chính |
|---|---|---|
| **Eclipse Attack (Nhật thực)** | *Che mắt nạn nhân:* Các peer của kẻ tấn công chiếm gần hết kết nối của nạn nhân $\to$ nạn nhân nhận block trễ/chọn lọc và đào trên tip cũ. *(Dấu hiệu: tập trung peer & độ trễ bất thường kéo dài — nhưng 1 dấu hiệu lẻ chưa đủ kết luận.)* | Giới hạn tập trung peer theo mạng/ASN/dải IP; duy trì kết nối **outbound** (chủ động gọi ra) độc lập với **inbound** (người khác gọi vào); dùng nhiều nguồn tìm địa chỉ; xoay vòng & kiểm thử peer; đối chiếu notice giữa các peer độc lập. |
| **Sybil Peers (Phân thân)** | *Tạo nghìn nick ảo:* Một kẻ xấu tạo hàng loạt khóa công khai rẻ tiền giả làm nhiều máy khác nhau để chiếm nhiều slot hàng xóm. | Đa dạng IP/ASN, giới hạn kết nối, chọn outbound ngẫu nhiên, phạt theo hành vi. **Nguyên tắc sắt: Trọng số đồng thuận phải đến từ cơ chế consensus (PoW/PoS), tuyệt đối không đến từ số lượng kết nối mạng.** |
| **Flooding & Queue Exhaustion (Dội bom nghẽn mạng)** | Gửi ồ ạt notice/payload để làm cạn băng thông, bộ nhớ hoặc hàng đợi kiểm tra. | Giới hạn kích thước thông điệp, request, chi phí validation & tốc độ mỗi peer; deduplicate sớm; **tách hàng đợi** giữa block data và tx gossip; **rate-limit cả thông điệp điều khiển (*control message*)** để tránh bị flood ở lớp ưu tiên cao. |
| **Mempool Spam (Xả rác bộ nhớ chờ)** | Nhồi nhét giao dịch rác hoặc chuỗi phụ thuộc để tốn CPU/RAM kiểm tra. | Dùng pipeline chặt: `received tx -> parse & size -> verify signature -> policy checks -> insert into mempool`. Giới hạn kích thước mempool và chuỗi *orphan/dependency*; nhận/loại theo **phí (fee-based admission & eviction)**; với account-based kiểm tra thêm **nonce** và quy tắc thay thế (chính sách khác UTXO). |

- **Ví dụ phân bổ băng thông thực tế (*Busy Uplink*):** Giả sử đường truyền lên có tốc độ `1.5 MB/s`. Áp dụng *token bucket*: mỗi peer chỉ được tối đa `15%` (`0.225 MB/s`), đồng thời đặt trần tổng `1.5 MB/s`. Ưu tiên notice block đã xác thực (có rate-limit riêng); khi nghẽn mạng, **thà bỏ bớt giao dịch gossip dư thừa còn hơn làm đói dữ liệu block đang được yêu cầu**.
- **Giám sát vận hành:** Đừng vội phạt một peer chậm do vị trí địa lý (*topology*); khi nghi ngờ bị *eclipse* hoặc phân vùng mạng, tạm dừng chốt các giao dịch giá trị cao hoặc tăng số xác nhận yêu cầu. Không có một mẹo đa dạng hóa đơn lẻ nào chặn đứng được kẻ tấn công kiểm soát diện quá rộng của mạng.

### 2.5. Liên hệ giữa Mạng và Đồng thuận Nakamoto

Xét giao thức **Nakamoto longest-chain** (với giả định sức mạnh đối nghịch bị chặn và độ trễ mạng nằm trong vùng an toàn):
> **Lưu ý quan trọng:** Các số đo thực nghiệm như $t_{90}, t_{99}$ chỉ mô tả quá khứ, **không tạo thành cận trên trường hợp xấu nhất (*worst-case delivery bound*)** trong chứng minh toán học.

Ba thuộc tính vàng của đồng thuận Nakamoto:
1. **Common Prefix (Tiền tố chung):** Sau khi bỏ đi đủ số block mới nhất ở ngọn, phần thân chuỗi của tất cả các nút trung thực **trùng khớp nhau** với xác suất cao.
2. **Chain Growth (Tăng trưởng chuỗi):** Chuỗi trung thực luôn dài thêm với tốc độ tối thiểu trong các khoảng thời gian đủ dài.
3. **Chain Quality (Chất lượng chuỗi):** Luôn có cận dưới về tỷ trọng block do các nút trung thực tạo ra trong các đoạn chuỗi đủ dài.
   *(Lưu ý: Một giao dịch cụ thể có được đưa vào block hay không còn phụ thuộc tính hợp lệ, chính sách relay, phí và giả định chống kiểm duyệt.)*

### 2.6. Đánh đổi tham số: Block Size, Chu kỳ $T$ và Độ sâu xác nhận $k$

- **Propagation bias (Thiên lệch lan truyền):** Nếu $d$ lớn so với $T$, thợ đào có kết nối mạng tốt/gần trung tâm có lợi thế sống sót block cao hơn thợ đào nhỏ lẻ $\to$ làm suy giảm *chain quality* (dễ tập trung hóa).
- **Tăng $T/d$** (giãn cách giữa các block xa hơn): Giảm cạnh tranh do lan truyền, nhưng người dùng phải chờ lâu hơn.
- **Tăng kích thước block:** Chứa nhiều giao dịch/block hơn nhưng kéo dài thời gian truyền, lắp ráp compact block và kiểm tra $\to$ dễ đẩy *stale rate* tăng và đòi hỏi máy trạm mạnh hơn.
- **Độ sâu xác nhận $k$:** Theo quy ước của *Lecture 2*, giao dịch có $k$ xác nhận khi có thêm **$k$ block tiếp theo** nối sau block chứa nó *(nhắc lại: Lecture 1 dùng quy ước $k-1$ block nối sau)*. $k$ càng lớn $\to$ càng khó đảo ngược, nhưng chờ càng lâu.
  > **Cảnh báo:** **Không bao giờ được chọn $k$ chỉ dựa vào TTR và stale rate** — bắt buộc phải xét thêm tỷ trọng sức mạnh tính toán của kẻ tấn công và chiến lược tấn công!

**Quy trình 5 bước chọn tham số:**
1. Đo $t_{50}, t_{90}$ và *tail delay* cho block kích thước thực tế.
2. Cố định giả định đe dọa: tỷ lệ sức mạnh đối nghịch, chế độ trễ mạng, mức rủi ro reorg chấp nhận được.
3. Tinh chỉnh relay và cơ chế chọn peer; đo lại dưới tải cao và khi có sự cố.
4. Đánh giá chu kỳ $T$ và kích thước block dựa trên *stale rate* và năng lực nút.
5. Chọn độ sâu xác nhận $k$ dựa trên **mô hình bảo mật**, rồi tiếp tục giám sát mạng liên tục.

---

## Phần 3: Đồng thuận Bỏ phiếu BFT — Hội đồng có Kẻ phản bội

> **Nguồn:** [Lecture3-PartI.md](Lecture%203/Lecture3-PartI.md), [Lecture3-PartII.md](Lecture%203/Lecture3-PartII.md)

### Ẩn dụ mở đầu: "Hội đồng tướng lĩnh Byzantine"

Khác với Bitcoin (chạy đua giải toán rồi chờ xác suất), **BFT (*Byzantine Fault Tolerance*)** giống như một **hội đồng bỏ phiếu chính thức**: chỉ cần đủ số phiếu hợp lệ (**Quorum**) là quyết định được chốt ngay lập tức (*deterministic finality*), không phải ngồi cầu nguyện xem có bị lật kèo không. Khó khăn là: trong hội đồng luôn có thể có vài kẻ phản bội (*Byzantine*) sẵn sàng gửi phiếu khác nhau cho hai phe để gây chia rẽ!

### 3.1. Mô hình thời gian: Đồng bộ từng phần (*Partial Synchrony*)

Trong thực tế, mạng Internet lúc ổn lúc lag. **Partial Synchrony** mô hình hóa điều đó rất thực tế:
- Trước một thời điểm chưa biết gọi là **GST (*Global Stabilization Time*)**: Mạng có thể lag **tùy ý** (gói tin đi 1 giây hay 10 ngày không biết trước).
- Sau **GST**: Mạng ổn định trở lại; mọi thông điệp giữa các nút trung thực đều đến nơi trong giới hạn thời gian **$\Delta$**.
- Cơ chế **thời gian chờ tăng dần (*growing timeouts*)** đảm bảo rằng sau GST, timeout cuối cùng sẽ lớn hơn $\Delta$.

**Hệ quả tuyệt đẹp:**
- **Safety** được giữ vững **mọi lúc** (ngay cả **trước GST** khi mạng loạn lạc!).
- **Liveness** được đảm bảo **sau GST** (với giả định timeout phù hợp và lịch chọn người đề xuất — *proposer* — công bằng về sau).

### 3.2. Toán học của Quorum: Tại sao cứ phải là `3f + 1` và `2f + 1`?

Giả sử hội đồng có **$n$** validator, tối đa **$f$** kẻ phản bội (Byzantine). Mỗi validator trung thực chỉ được ký **tối đa 1 block trong mỗi cặp `(round, phase)`**.
- Một **Quorum** là tập $Q$ có ít nhất **$q$** thành viên ($|Q| \ge q$).
- Một **Quorum Certificate $QC(b, r)$** là "tờ biên lai" gom chữ ký của ít nhất $q$ validator phân biệt bầu cho block $b$ ở vòng $r$ (cùng pha).

Để hệ thống vừa **không tự mâu thuẫn** vừa **không bị tê liệt**, ngưỡng $q$ phải kẹp giữa 2 ràng buộc:
1. **Điều kiện Giao quorum (để giữ Safety):** Hai quorum bất kỳ $Q_1, Q_2$ phải giao nhau tại:
   $$|Q_1 \cap Q_2| = |Q_1| + |Q_2| - |Q_1 \cup Q_2| \ge 2q - n$$
   Để chắc chắn có **ít nhất 1 người trung thực** nằm trong phần giao (người này sẽ không bao giờ ký 2 bên!), phần giao phải lớn hơn số kẻ phản bội $f$:
   $$2q - n \ge f + 1 \iff q \ge \left\lceil \frac{n + f + 1}{2} \right\rceil$$
2. **Điều kiện Sẵn sàng (để giữ Liveness):** Nếu cả $f$ kẻ phản bội cố tình "ngồi im không bỏ phiếu", $n - f$ người trung thực còn lại vẫn phải đủ sức gom một quorum:
   $$q \le n - f$$

Kết hợp hai bất đẳng thức:
$$\left\lceil \frac{n + f + 1}{2} \right\rceil \le q \le n - f$$
Khoảng giá trị này có nghiệm khi và chỉ khi:
$$\frac{n + f + 1}{2} \le n - f \iff \mathbf{n \ge 3f + 1}$$
Tại trường hợp tối thiểu **$n = 3f + 1$** (ví dụ $f=1$ thì cần tối thiểu $n=4$ người), hai cận kẹp chặt lại ở đúng **$\mathbf{q = 2f + 1}$** (ví dụ $3$ phiếu).

#### Hai bổ đề nền tảng
- **Lemma 1 (Quorum Intersection):** Với $n = 3f+1, q = 2f+1$, hai quorum bất kỳ giao nhau ít nhất:
  $$|Q_1 \cap Q_2| \ge 2(2f+1) - (3f+1) = f + 1 \text{ nút}$$
  Vì chỉ có tối đa $f$ kẻ phản bội $\implies$ chắc chắn có **$\ge 1$ nút trung thực** ở phần giao!
- **Lemma 2 (Same-Round QC Uniqueness):** Hai block xung đột $X$ và $Y$ **không thể** cùng có QC trong cùng vòng $r$ và cùng pha.
  - *Chứng minh siêu ngắn (phản chứng):* Giả sử cả $QC(X, r)$ và $QC(Y, r)$ đều tồn tại. Theo Lemma 1, hai nhóm ký giao nhau ít nhất $f+1$ nút $\implies$ có ít nhất 1 người trung thực đã ký cho cả $X$ và $Y$ trong cùng `(r, phase)` $\to$ **mâu thuẫn quy tắc bỏ phiếu!**

#### Phản ví dụ chứng minh tại sao `n = 3f, q = 2f` là THẢM HỌA
Giả sử chỉ có $n = 3$ người (tổng quát $3f$) gồm $H_1$ (trung thực), $H_2$ (trung thực) và $B$ (phản bội), mỗi tập cỡ $f$, lấy quorum $q = 2f$:
- Chọn $Q_X = H_1 \cup B$ (đủ $2f$) và $Q_Y = H_2 \cup B$ (đủ $2f$).
- Phần giao $Q_X \cap Q_Y = B$ (**100% là kẻ phản bội!**).
- Trong cùng một vòng: $H_1$ ký $X$, $H_2$ ký $Y$, còn $B$ "lật lọng" ký **cả hai** $\implies$ cả $QC(X, r)$ lẫn $QC(Y, r)$ đều hợp lệ mà **không có nút trung thực nào vi phạm luật**! Hệ thống bị xẻ đôi hoàn toàn.

### 3.3. Từ 1 vòng sang nhiều vòng: Cơ chế Khóa (*Locking*)

Lemma 2 chỉ chặn xung đột trong **cùng một vòng**. Qua vòng sau ($r_2 > r_1$), một nút trung thực vẫn có thể vô tình bầu $X$ ở vòng $r_1$ rồi bầu nhánh xung đột $Y$ ở vòng $r_2$ nếu không có cơ chế ràng buộc!

Mỗi validator phải theo dõi 3 biến trạng thái:
- `locked value`: block đang "khóa" phiếu bầu tương lai của nó.
- `locked round`: số vòng của khóa đó.
- `high QC`: tờ QC có số vòng cao nhất mà nó từng thấy.

**Quy tắc bỏ phiếu an toàn kiểu HotStuff (*Safe-Vote Predicate*):** Khi proposer gửi block hợp lệ $b$ kèm một tờ *justifying QC* ($QC_j$), validator chỉ bầu cho $b$ nếu thỏa ít nhất 1 trong 2 điều kiện:
1. $b$ **mở rộng (*extends*)** nhánh của `locked value`, **hoặc**
2. `justifying QC` có số vòng **cao hơn** `locked round` ($\text{round}(QC_j) > \text{locked round}$).

#### Ví dụ trực quan ($n = 4$: A, B, C trung thực; D phản bội; $f=1, q=3$)
Ở vòng $r_1$, A đề xuất $X$; A, B, C bầu $\to$ tạo thành $QC(X, r_1)$.
- **Tình huống 1 (Cả 3 người A, B, C đều đã khóa ở $(X, r_1)$):** Sang vòng $r_2$, D đề xuất block xung đột $Y$ kèm QC cũ (vòng $\le r_1$). Cả A, B, C đều từ chối $\to$ D chỉ có 1 phiếu của chính mình $\to$ **không thể tạo $QC(Y, r_2)$**.
- **Tình huống 2 (Chỉ mình A kịp khóa ở $X$, còn B và C chưa nhận tin nên vẫn khóa ở tổ tiên chung của $X$ và $Y$):** Sang vòng $r_2$, B và C *được phép* bầu $Y$ (vì $Y$ mở rộng khóa cũ của họ). Cộng thêm phiếu của D = 3 phiếu $\to$ **vẫn tạo được $QC(Y, r_2)$ xung đột ở vòng khác!**

Vì vậy, muốn chứng minh **Finality đầy đủ**, một giao thức BFT bắt buộc phải chỉ rõ 3 thứ:
1. **Khi nào** validator thiết lập hoặc cập nhật `lock`.
2. **QC nào** được phép làm bằng chứng biện minh (*justify*) cho việc bỏ phiếu ngoài nhánh đang khóa.
3. **Chuỗi QC hoặc các pha bỏ phiếu nào** chính thức kích hoạt lệnh `commit` (chốt sổ).

### 3.4. Ba họ giao thức BFT kinh điển: PBFT, Tendermint và Chained HotStuff

*Giả định chung:* $n = 3f+1$, tối đa $f$ Byzantine, $q = 2f+1$, thông điệp có chữ ký xác thực, mạng *partial synchrony*.

| Tiêu chí | PBFT | Tendermint | Chained HotStuff |
|---|---|---|---|
| **Số pha phiếu / vòng** | 2 pha bỏ phiếu (`prepare` + `commit`) | 2 pha bỏ phiếu (`prevote` + `precommit`) | **1 phiếu / view** (xếp tầng *pipeline*) |
| **Bằng chứng commit** | `Commit` quorum ($2f+1$) | `Precommit` quorum ($2f+1$) | **3-chain của các QC** liên tiếp |
| **Cơ chế khóa / ràng buộc** | `prepared-local` + `View-Change` | Khóa tại **PoLC** ($2f+1$ prevotes) | `lockedQC` cập nhật theo **2-chain** |
| **Phục hồi khi đổi leader** | Gom $2f+1$ `View-Change` $\to$ `New-View` | Sang round mới, proposer trích dẫn `PoLC` cũ | Leader gom `New-View`, chọn **`highQC`** cao nhất |
| **Lưu lượng phiếu bầu\*** | $O(n^2)$ | $O(n^2)$ | **$O(n)$ (tuyến tính!)** |

*\*So sánh lưu lượng phiếu bầu all-to-all chuẩn của PBFT/Tendermint với cơ chế leader gom phiếu nén thành QC của HotStuff (không tính băng thông gửi block).*

#### (1) PBFT (`Pre-Prepare -> Prepare -> Commit`)
- **Pre-prepare:** Leader (*Primary*) gán mã băm yêu cầu $d$ vào số thứ tự $s$ trong view $v$.
- **Prepare:** Các nút khác gửi `Prepare` cho nhau. Đạt **`prepared-local`** khi có 1 `Pre-Prepare` khớp và $2f$ `Prepare` từ các nút khác (tổng $2f+1$ người xác nhận).
- **Commit:** Sau khi đã `prepared-local`, nút gửi `Commit`; đạt **`committed-local`** khi gom đủ $2f+1$ `Commit` khớp.
- **Tại sao an toàn qua `View-Change`?** Một `committed-local` có $2f+1$ người gửi `Commit` $\implies$ ít nhất $f+1$ người trung thực đã `prepared`. Mọi tập $2f+1$ báo cáo `View-Change` đều giao với nhóm đó $\implies$ bằng chứng về request đã `prepared` không bao giờ mất. Primary mới bắt buộc phải chọn **prepared certificate có view cao nhất** được báo cáo trong `New-View`.

#### (2) Tendermint (`Proposal -> Prevote -> Precommit`)
- **Proposal:** Đề xuất block $b$ tại `(height h, round r)` (có thể trích dẫn một *valid round* cũ).
- **Prevote:** Validator bầu cho $b$ (nếu hợp lệ & hợp với khóa) hoặc bầu `nil` (bỏ phiếu trắng).
- **PoLC & Precommit:** Gom được $2f+1$ prevotes cho $b$ tại round $r$ tạo thành **PoLC (*Proof of Lock Change*)** $\to$ validator khóa (hoặc cập nhật khóa) vào $b$ và gửi `precommit(b)`; nếu không, gửi `precommit(nil)`.
- **Commit:** Đủ $2f+1$ precommits cho cùng block $b$ tại `(h, r)`.
- **Mở khóa (*Unlock*):** Chỉ được mở khóa nếu thấy **PoLC ở round cao hơn**, hoặc một **PoLC cho `nil`**.
- **Tại sao an toàn xuyên vòng?** Nếu $b$ đã commit ở round $r$, có ít nhất $f+1$ nút trung thực bị khóa trên $b$. Giả sử sau đó ở round $r' > r$ (sớm nhất) xuất hiện PoLC cho $x \ne b$ (hoặc `nil`): vì trước $r'$ chưa có PoLC xung đột nào, nhóm $f+1$ nút đó **không thể** prevote cho $x$ $\implies$ tối đa chỉ còn $2f$ phiếu, không bao giờ đạt ngưỡng $2f+1$!

#### (3) Chained HotStuff (`3-Chain Commit`)
- **Ẩn dụ:** Dây chuyền lắp ráp ô tô — thay vì làm xong 1 chiếc xe từ A đến Z rồi mới làm chiếc tiếp theo, mỗi view chỉ cần **1 lượt bỏ phiếu** và đóng luôn vai trò xác nhận cho các block đứng trước!
- **Cấu trúc chuỗi:** `B0 (QC) -> B1 (QC) -> B2 (QC) -> B3`. Khi một validator xử lý block `B3` mang theo `QC(B2)` (trong đó $B_0, B_1, B_2$ được chứng nhận trong các **view liên tiếp** và nối cha–con trực tiếp):
  - **2-chain** có QC dùng để cập nhật `lockedQC`.
  - **3-chain** chính thức **commit block cũ nhất (`B0`)** cùng mọi tổ tiên chưa commit của nó!
- **Tại sao an toàn?** Một 3-chain `B0, B1, B2` để lại ít nhất $f+1$ nút trung thực bầu cho $B_2$ đã khóa trên nhánh $B_0$. Bất kỳ QC xung đột đầu tiên nào sau $B_2$ đều phải đi qua ít nhất 1 nút trong nhóm $f+1$ đó — nhưng nút đó đòi hỏi một justifying QC xung đột có view cao hơn `lockedQC`, điều **không thể tồn tại** vì các view xen giữa đã thuộc về 3-chain.

### 3.5. Pacemaker, Timeout & Optimistic Responsiveness

- **Pacemaker (Máy tạo nhịp):** Trước GST, tin đến muộn nên các nút liên tục đổi view (*repeated view changes*). Sau GST, để chốt được block, các nút trung thực cần **ở cùng một view đủ lâu (*overlap*)** khi gặp một leader trung thực. Pacemaker tăng dần số view và nới rộng thời gian timeout (ngân sách timeout phải chứa đủ: *đồng bộ view + đề xuất + bỏ phiếu*).
- **Optimistic Responsiveness (Phản hồi lạc quan):** Khi mạng êm ả và leader trung thực, giao thức chạy **nhanh bằng đúng độ trễ thực tế của mạng**, không phải ngồi đếm ngược cho hết cận trên lý thuyết $\Delta$!
  - **HotStuff:** Đạt tối ưu — sau khi đồng bộ view, leader tiến ngay khi gom đủ phiếu.
  - **PBFT:** Khi đổi view cần gom và kiểm tra lại các *prepared certificates*.
  - **Tendermint:** Proposer có thể phải chờ thêm để biết chắc `PoLC` mới nhất trước khi validator chịu tiến.
- **3 kịch bản sự cố thường gặp:**
  1. *Faulty leader:* Leader nói hai lời hoặc im lặng giấu proposal $\to$ hết giờ timeout, kích hoạt đổi leader.
  2. *Conflicting QCs:* Trong HotStuff, vẫn có thể tồn tại 2 QC cho 2 nhánh khác nhau ở **các view khác nhau** — chỉ block đạt đủ **3-chain** mới thực sự được chốt!
  3. *Delayed messages:* Ngay cả leader tốt bụng vẫn có thể bị truất quyền vì timeout nếu mạng lag trước GST.

---

## Phần 4: Proof-of-Stake (PoS), Casper FFG, Ethereum Gasper & Async BFT

> **Nguồn:** [Lecture3-PartIII.md](Lecture%203/Lecture3-PartIII.md), [Lecture3-PartIV.md](Lecture%203/Lecture3-PartIV.md)

### Ẩn dụ mở đầu: "Hội đồng cổ đông đặt tiền cọc"

Ở Phần 3, mỗi máy tính có 1 phiếu bầu giống hệt nhau. Nhưng trên mạng công khai (ai cũng tham gia được), kẻ xấu có thể tạo 1 triệu máy ảo để cướp đa số phiếu (**Sybil Attack**)! **Proof-of-Stake (PoS)** giải quyết bằng cách giống **đại hội cổ đông**: quyền bỏ phiếu tỷ lệ với **số tiền bạn khóa đặt cọc (*stake*)**. Muốn gian lận, bạn phải đặt cược cả núi tiền — và nếu bị bắt quả tang ký gian, hệ thống sẽ **cắt phăng tiền cọc (*slashing*)**!

### 4.1. Quorum có trọng số (*Stake-Weighted Quorums*)

Giả sử tập validator $V = \{v_1, \dots, v_n\}$, mỗi validator $v_i$ có trọng số $w_i > 0$ (cố định trong phạm vi phân tích). Tổng trọng số của tập con $S$ là $w(S) = \sum_{v_i \in S} w_i$; tổng trọng số toàn mạng là $W = w(V)$. Tập phản bội $B$ nắm $W_B = w(B)$, chiếm tỷ trọng $\beta = W_B / W$.

- Một tập $Q$ là **quorum có trọng số** với ngưỡng $\alpha \in (1/2, 1]$ nếu $w(Q) \ge \alpha W$ (mỗi định danh validator tính 1 phiếu, nhân với trọng số $w_i$).
- **Bổ đề giao quorum có trọng số (*Weighted Quorum Intersection*):** Với hai quorum $Q_1, Q_2$ đều đạt ngưỡng $\alpha W$:
  $$w(Q_1 \cap Q_2) = w(Q_1) + w(Q_2) - w(Q_1 \cup Q_2) \ge (2\alpha - 1)W$$
  $$w\big((Q_1 \cap Q_2) \setminus B\big) \ge (2\alpha - 1 - \beta)W$$
  - Đảm bảo có phần giao trung thực khi **$2\alpha - 1 > \beta$**. Đặc biệt, ngưỡng kinh điển **$\alpha = 2/3$** an toàn khi kẻ xấu giữ **$\beta < 1/3$** tổng số stake!
- **Ví dụ số:** Giả sử $W = 100$, kẻ xấu nắm $W_B = 30$, chọn $\alpha = 2/3 \implies q = 66.\overline{6}$. Nếu $w(Q_1) = w(Q_2) = 67$:
  $$w(Q_1 \cap Q_2) \ge 67 + 67 - 100 = 34 \implies w\big((Q_1 \cap Q_2) \setminus B\big) \ge 34 - 30 = 4$$
  (Chắc chắn còn ít nhất `4` trọng số trung thực ở phần giao!)
- **Mở rộng khi hai chứng nhận dùng hai ngưỡng khác nhau ($\alpha_1, \alpha_2$):** Trên cùng snapshot validator cố định:
  $$w(Q_1 \cap Q_2) \ge (\alpha_1 + \alpha_2 - 1)W$$
  Đảm bảo có ít nhất 1 validator trung thực ở phần giao khi **$\alpha_1 + \alpha_2 > 1 + \beta$** (phải kiểm tra điều kiện này cho *mọi cặp* certificate có thể xung đột).

### 4.2. Epochs và Committees

- **Epochs (Kỷ nguyên):** Ngoài đời thực, validator luôn ra/vào và thay đổi tiền cọc. Giao thức cập nhật thành viên và trọng số tại **biên mỗi epoch**. Lưu ý: bổ đề giao quorum cố định chỉ áp dụng *bên trong cùng một snapshot*; để đảm bảo an toàn xuyên epoch cần thêm **quy tắc tái cấu hình (*reconfiguration rule*)**.
- **Committees (Ủy ban lấy mẫu):** Khi mạng có hàng trăm nghìn validator, cho tất cả cùng bỏ phiếu mỗi vài giây sẽ quá tải. Giao thức bốc thăm giả ngẫu nhiên từng **ủy ban nhỏ** để chứng thực (*attestation*). *Cảnh báo:* tỷ trọng kẻ xấu bên trong một ủy ban nhỏ có thể lệch khỏi toàn mạng $\implies$ muốn dùng quorum cục bộ của ủy ban phải có cận xác suất riêng về thành phần ủy ban.

### 4.3. Casper FFG: Chốt sổ theo cột mốc (*Checkpoint Finality*)

Thay vì chốt từng block riêng lẻ ngay lập tức, **Casper FFG** đặt ra các "cột mốc" (**checkpoint**) ở đầu mỗi epoch (ví dụ `C0 -> C1 -> C2 -> C3`):
- Một phiếu bầu $(s, t)$ là mũi tên nối từ checkpoint tổ tiên nguồn (*source*) $s$ sang checkpoint đích muộn hơn (*target*) $t$ với $e(s) < e(t)$.
- Một **supermajority link** $s \to t$ là liên kết được ít nhất **$2W/3$** tổng trọng số ủng hộ (ví dụ: `Genesis C0 --(0.68W)--> C1 --(0.70W)--> C2 --(0.69W)--> C3`).
- **2 cấp độ chốt:**
  - **Justified (Được biện minh):** `Genesis` mặc định là *justified*. Một checkpoint $t$ trở thành *justified* khi có *supermajority link* $s \to t$ từ một checkpoint $s$ đã *justified* *(lưu ý: $s$ và $t$ không nhất thiết ở hai epoch kề nhau)*.
  - **Finalized (Đã chốt vĩnh viễn):** Checkpoint đã *justified* $s$ trở thành *finalized* khi có *supermajority link* $s \to t$ nối tới **con trực tiếp** trong cây checkpoint: **$e(t) = e(s) + 1$**.

#### Hai tội "chém đầu" (*Slashing Conditions*) của Casper FFG
Một validator sẽ bị ghép tội **gian lận có thể chứng minh (*slashable evidence*)** nếu ký hai phiếu khác nhau $(s_1, t_1)$ và $(s_2, t_2)$ vi phạm một trong hai luật:
1. **Double vote (Bầu hai lần ở cùng một epoch đích):** $e(t_1) = e(t_2)$ — tức bầu cho hai checkpoint khác nhau ở cùng độ cao.
2. **Surround vote (Bầu bao trùm / vắt ngang):** Khoảng của phiếu này bao trọn nghiêm ngặt khoảng của phiếu kia:
   $$e(s_1) < e(s_2) < e(t_2) < e(t_1)$$

#### Accountable Safety & Economic Finality (Trách nhiệm kinh tế)
- **Accountable Safety (với trọng số cố định):** Hai checkpoint xung đột **không thể** cùng được *finalized*, **trừ khi** có ít nhất **$W/3$ tổng trọng số** đã ký phiếu vi phạm luật slashing!
  - *Phác thảo chứng minh:* Hai supermajority link bất kỳ giao nhau $\ge W/3$ trọng số. Nếu 2 checkpoint *justified* xung đột cùng độ cao $\to$ phạm **double vote**. Nếu 2 checkpoint *finalized* xung đột khác độ cao $\to$ một link justification ở nhánh này phải vắt ngang qua link chốt con trực tiếp ở nhánh kia $\to$ phạm **surround vote** (nếu không đã rơi vào trường hợp double vote).
- **Ví dụ định giá:** Giả sử toàn mạng có $W = 10^6$ ETH và giá 1 ETH = `\$2,000`. Lượng stake tối thiểu bị *slashable* khi xảy ra 2 checkpoint xung đột là $W/3 \approx 333{,}333.3$ ETH, tức giá trị danh nghĩa (*gross notional value*):
  $$\frac{10^6}{3} \times \$2{,}000 \approx \$667\text{ triệu}$$
- **Phân biệt sống còn:** **$W/3$ trọng số bị gắn cờ *slashable* $\neq$ $W/3$ số tiền thực sự bị đốt cháy (*burned*)!** Số tiền phạt thực tế còn tùy vào quy tắc phạt, phần stake còn nằm trong cửa sổ rút/slashing (*withdrawal & slashing windows*), và việc bằng chứng vi phạm có được đưa vào chuỗi chính hay không. Slashing làm tấn công *truy cứu được trách nhiệm* và *đắt đỏ*, nhưng **không loại trừ tuyệt đối** kẻ tấn công giàu đến mức chấp nhận mất tiền!

### 4.4. Tính chủ quan yếu (*Weak Subjectivity*) & Tấn công Long-Range Fork

Hãy tưởng tượng một validator từng giàu có năm 2022, sau đó đã **rút toàn bộ tiền cọc về năm 2023**. Ngày nay (2026), nó không còn đồng nào để bị phạt nữa (*nothing at stake*), nhưng nó vẫn giữ **khóa ký cũ** và dùng khóa đó để bịa ra một lịch sử giả từ năm 2022 kéo dài đến nay (**Long-Range Fork**).
- Với một máy tính **mới tinh** lần đầu đồng bộ từ khối Genesis năm 2020, chữ ký cũ của validator đó trông... **hoàn toàn hợp lệ**!
- **Giải pháp (*Weak Subjectivity*):** Một máy tính mới (hoặc máy tắt quá lâu ngoài khoảng *weak-subjectivity period*) cần hỏi bên ngoài một **checkpoint gần đây đáng tin cậy (*recent trusted checkpoint*)**, rồi từ đó mới tự mình xác minh tiếp mọi chuyển trạng thái đồng thuận.

### 4.5. Kiến trúc Gasper của Ethereum & So sánh 4 giao thức

Ethereum kết hợp **hai cơ chế** thành **Gasper**:
- **LMD-GHOST** (*Latest Message Driven GHOST*): Chọn nhánh dẫn đầu (*chain head*) dựa trên các phiếu *attestation* mới nhất của validator — giúp chuỗi luôn chạy mượt ngay cả khi mạng tạm trục trặc.
- **Casper FFG**: Chạy ở lớp trên để chốt (*finalize*) các checkpoint. **LMD-GHOST bắt buộc phải loại bỏ mọi nhánh xung đột với checkpoint đã *finalized*.**

```mermaid
flowchart TB
    P["Block Proposer (Đề xuất block)"] -->|"blocks"| LMD["LMD-GHOST (Chọn chain head theo attestation mới nhất)"]
    LMD -->|"head hợp lệ"| P
    LMD -->|"checkpoint votes"| FFG["Casper FFG (Justify & Finalize checkpoint)"]
    FFG -->|"finalized root (loại bỏ nhánh xung đột)"| LMD
```

*Vòng đời giả định cho một client:* `Fork Choice -> Checkpoint Finality -> Slashing Evidence -> Weak Subjectivity`.

| Giao thức | Bằng chứng Commit | Cơ chế phục hồi / Đề xuất tiếp |
|---|---|---|
| **PBFT** | `Prepare` và `Commit` quorums | *Prepared certificates* trong `View-Change` |
| **Tendermint** | `Precommit` quorum tại 1 `(height, round)` | Sang round mới; quy tắc lock và `PoLC` |
| **Chained HotStuff** | 3 block liên tiếp có QC (**3-chain**) | `highQC` cao nhất + kiểm tra lock cục bộ (linear view change) |
| **Gasper (Ethereum)** | Các liên kết checkpoint của **Casper FFG** | Fork-choice **LMD-GHOST** và *attestations* |

### 4.6. Hiệu năng Đồng thuận & Đánh đổi tối ưu hóa

- **4 thước đo hiệu năng:**
  1. **Finality latency:** Thời gian từ lúc đề xuất block đến khi block được chốt vĩnh viễn.
  2. **Throughput:** Số giao dịch (hoặc byte) được chốt mỗi giây.
  3. **Communication:** Lưu lượng vote, kích thước certificate và truyền tải block (*lưu ý: gom chữ ký — **vote aggregation** — chỉ làm gọn tờ biên lai vote, **không** rút ngắn thời gian gửi block nặng!*).
  4. **Optimistic responsiveness:** Chạy nhanh theo độ trễ mạng thực tế khi mạng ổn và leader trung thực.
- **Pipelining (Xếp tầng):** Tăng **throughput** ở trạng thái ổn định, nhưng **không tự động giảm finality latency** của từng block riêng lẻ (mỗi block vẫn phải chờ đi đủ các bước/QC commit).

| Kỹ thuật tối ưu | Lợi ích điển hình | Chi phí / Rủi ro đi kèm |
|---|---|---|
| **Signature aggregation** (Gom chữ ký) | Giảm kích thước payload của QC | Tốn công thu thập & xác minh từng phần chữ ký (*shares*) |
| **Pipelined certification** (Xếp tầng) | Tăng throughput ổn định | Block vẫn phải chờ qua nhiều block sau trước khi commit |
| **Sampled committees** (Ủy ban lấy mẫu) | Ít cử tri bỏ phiếu hơn mỗi quyết định | Sai số lấy mẫu & rủi ro ủy ban bị chiếm đa số Byzantine |
| **Faster leader rotation** (Đổi leader nhanh) | Giảm thời gian kẹt khi gặp proposer lỗi | Tốn chi phí đồng bộ view & lưu lượng timeout |

### 4.7. Asynchronous BFT & Đồ thị DAG (Vượt rào cản FLP)

Trong mô hình **bất đồng bộ (*Asynchronous BFT*)**, tin nhắn cuối cùng sẽ đến nhưng **không có bất kỳ cận trên thời gian trễ $\Delta$ nào**. Một định lý kinh điển (**FLP**) chứng minh rằng giao thức tất định không thể đảm bảo luôn kết thúc trong mô hình này.
- **Lời giải:** Dùng **ngẫu nhiên hóa (*randomized*)** để đạt kết thúc (*termination*).
- **Các giao thức tiêu biểu:**
  - **HoneyBadgerBFT:** Đồng thuận bất đồng bộ kết hợp **mã hóa ngưỡng (*threshold encryption*)** để ẩn nội dung batch giao dịch cho đến khi thứ tự đã được chốt (chống ăn cắp thứ tự/kiểm duyệt).
  - **Narwhal / Tusk / Bullshark:** *Narwhal* tách rời khâu **lan truyền dữ liệu** khỏi khâu đồng thuận; *Tusk* và *Bullshark* sắp thứ tự bất đồng bộ trên đồ thị có hướng không chu trình (**DAG**). (*Bullshark* còn có đường nhanh *fast path* tận dụng lúc mạng ổn định để giảm độ trễ.)
  - **Jolteon:** Giao thức đồng bộ từng phần (*partially synchronous*) kết hợp tối ưu độ trễ.

---

## Phần 5: Cách Blockchain Thực thi Giao dịch — Máy trạng thái, Gas & Song song hóa

> **Nguồn:** [Lecture4-Part1.md](Lecture%204/Lecture4-Part1.md), [Lecture4-Part2.md](Lecture%204/Lecture4-Part2.md)

### Ẩn dụ mở đầu: "Quầy thu ngân siêu thị và nhiều làn thanh toán"

Đồng thuận (Phần 2–4) mới giúp mọi người thống nhất *"danh sách hóa đơn nào được xếp theo thứ tự nào"*. Còn **tầng Thực thi (*Execution*)** chính là cô thu ngân quét từng món hàng, kiểm tra xem khách có đủ tiền không, trừ tồn kho, in biên lai và chốt sổ cuối ngày. Và muốn siêu thị không bị xếp hàng dài nghẹt thở, ta phải mở **nhiều làn thu ngân song song** — nhưng tuyệt đối **kết quả cuối ngày vẫn phải giống hệt** như chạy 1 làn!

### 5.1. Máy trạng thái, Giao dịch & Tính hợp lệ

- **Mô hình:** Trạng thái toàn cục là $\sigma$; hàm chuyển trạng thái tất định:
  $$\delta : (\sigma, tx) \longrightarrow \sigma'$$
- **Cấu trúc block:** $B = (H, \text{txs}, \text{receipts})$, trong đó:
  - $H$ (*header*): con trỏ block cha, `state-root` (cam kết toàn bộ số dư/dữ liệu sau block), `receipts-root` (cam kết biên lai), và metadata.
  - `receipts` $= [r_1, \dots, r_n]$: lưu trạng thái thành công/thất bại, gas đã dùng, nhật ký (*logs*) và output của từng giao dịch.

#### Transaction Envelope (Phong bì giao dịch) & 4 điều kiện hợp lệ
Một giao dịch tiêu chuẩn gồm: `chain id`, `nonce`, `to/create`, `value`, `data`, `gasLimit`, `maxFeePerGas`, `maxPriorityFeePerGas`, `signature (v, r, s)`.

- **4 điều kiện hợp lệ của giao dịch (`tx`):**
  1. **Authenticity:** Chữ ký hợp lệ và đúng quyền ủy quyền.
  2. **Freshness:** Số thứ tự `nonce` chính xác (chống gửi lặp *replay*).
  3. **Affordability:** Đủ tiền trả cả giá trị chuyển lẫn phí ứng trước (*upfront cost*).
  4. **Resource budget:** `gasLimit` khai báo $\ge$ **intrinsic cost** (`base cost + calldata size + access list cost`).
  *(Sau khi qua kiểm tra: tăng `nonce` người gửi $\to$ tạm giữ gas/tiền $\to$ chạy $\delta$ có đo đếm.)*

- **4 điều kiện hợp lệ của Block ($B$):**
  1. **Parent linkage:** Trỏ đúng block cha.
  2. **Resource limits:** Tổng gas/weight và kích thước $\le$ trần block.
  3. **Commitment consistency:** Chạy lại tất cả `tx` phải ra đúng `state-root` và `receipts-root` ghi trong header.
  4. **Header sanity:** Timestamp, version nằm trong biên cho phép của giao thức.

- **Pipeline thực thi tất định:** Lấy trạng thái trước $\sigma_0$ từ block cha $\to$ lần lượt kiểm tra & chạy $\sigma_i \leftarrow \delta(\sigma_{i-1}, tx_i)$, sinh biên lai $r_i$ $\to$ tính `state-root = Commit(σ_n)` và `receipts-root = Commit(r_1, ..., r_n)` $\to$ chấp nhận block nếu mọi giới hạn và cam kết đều khớp.

#### Những thứ CẤM TUYỆT ĐỐI trong hàm thực thi $\delta$ (*Non-Determinism*)
Vì mọi máy tính trên thế giới phải ra **đúng cùng 1 `state-root`**, $\delta$ cấm:
- **Đồng hồ thực của máy (*Unbounded wall-clock*):** Máy A đang 12:00:01, máy B đang 12:00:02 $\to$ lệch kết quả ngay!
- **Số ngẫu nhiên không cam kết (*Uncommitted randomness*):** Mỗi máy tự tung xúc xắc ra một số khác nhau.
- **Tương tác ngoài chuỗi (*Off-chain I/O*):** Đọc file cục bộ hay gọi API Internet (trừ khi dữ liệu đó đã được cam kết on-chain).
- **Edge cases phải đặc tả đồng nhất 100%** (nếu hai phần mềm node viết lệch nhau một chút sẽ sinh *fork*!): tràn số (*overflow/underflow*), công thức chỉnh *base fee*, độ lệch timestamp, block rỗng (0 tx), nonce trùng, gọi lặp đệ quy (*re-entrancy*), tự gọi mình (*self-call*).

### 5.2. Hai mô hình sổ sách: UTXO vs Account/Balance & Cấu trúc State Commitment

- **Ẩn dụ:**
  - **UTXO (Bitcoin):** Giống **ví tiền mặt có các tờ tiền mệnh giá lẻ**. Muốn trả 70 nghìn từ tờ 100 nghìn, bạn đưa nguyên tờ 100 nghìn (tiêu hủy input cũ), tạo ra tờ 70 nghìn cho người bán và tờ 30 nghìn tiền thừa (*change*) trả lại cho bạn.
  - **Account/Balance (Ethereum):** Giống **tài khoản ngân hàng**. Sổ chỉ ghi *"Alice: 100 nghìn"*; chuyển 70 nghìn thì sửa thẳng thành *"Alice: 30 nghìn, Bob: 70 nghìn"*.

| Tiêu chí | UTXO | Account/Balance |
|---|---|---|
| **Cập nhật trạng thái** | Tiêu thụ output cũ, tạo output mới (không sửa tại chỗ) | Sửa tại chỗ (*in-place*) số dư và storage |
| **Khả năng biểu đạt** | Hạn chế cho logic tổng quát nếu không thêm lớp bổ sung | Rất mạnh cho *smart contract* & storage phức tạp |
| **Song song hóa** | Tự nhiên cao nếu các output rời nhau | Cần khai báo *access-list* hoặc theo dõi tập Đọc/Ghi |
| **Kích thước bằng chứng** | Inclusion proof nhỏ cho từng output | Trie/storage proof lớn hơn (được cải thiện bởi Verkle) |
| **Dấu chân lưu trữ** | Nhiều output nhỏ; dễ bị phân mảnh | Ít khóa hơn nhưng cây storage sâu hơn |
| **Bề mặt DoS** | Xác minh chữ ký, giao dịch nhiều input | Đọc/ghi storage nặng, calldata/logic phức tạp |
| **Chi phí xác minh** | Thân thiện với client nhẹ (SPV) | Stateless/light client cần commitment hiện đại hơn |

- **State Commitments (Cách băm gọn cả "cuốn sổ" thành 1 `state-root`):**
  - **Merkle-Patricia Trie:** Cấu trúc key–value có xác thực phổ biến hiện nay; kích thước bằng chứng $O(\log N)$.
  - **Verkle Tree:** Thay nhánh cây bằng *vector commitments* $\to$ kích thước bằng chứng (*witness*) nhỏ hơn rất nhiều, mở đường cho **stateless clients** (node không cần lưu toàn bộ dữ liệu vẫn kiểm tra được block!).

### 5.3. Gas/Weight, Cơ chế phí EIP-1559 & Bẫy hoàn phí (Refund)

**Gas** là đơn vị đo "công sức" máy tính phải bỏ ra khi chạy giao dịch, tránh kẻ xấu gửi vòng lặp vô hạn làm treo toàn mạng. Phải định giá đúng trên **3 trục chi phí**:
1. **Compute:** Số bước lệnh, phép toán mật mã.
2. **Storage:** Đọc/ghi dữ liệu bền vững trên đĩa (có thể kèm *rent* hoặc phí một lần).
3. **Bandwidth:** Kích thước block, witness, calldata, proof.

- **Các trường hợp bệnh lý (*edge cases*):** Giao dịch *"rẻ để gửi nhưng đắt để kiểm tra"*, phình to lưu trữ (*storage bloat*), và **lạm dụng hoàn gas (*refund abuse*)** — điển hình là trò *"gas token"*: lưu rác lúc gas rẻ, xóa rác lúc gas đắt để trục lợi hoàn phí.
  - *Cách khắc phục:* Bỏ bớt nguồn refund, áp trần refund theo tỷ lệ gas đã dùng, tính phí dọn state, hoặc áp dụng tiền thuê lưu trữ (**state rent**).
- **Cơ chế phí 2 thành phần (kiểu EIP-1559):**
  1. **Base fee (Phí cơ bản):** Giao thức tự điều chỉnh tăng/giảm theo độ đông của block trước để bám mục tiêu tải (mức đổi giữa 2 block bị chặn, ví dụ tối đa **$\pm 12.5\%$**). Tiền *base fee* thường **bị đốt bỏ (*burned*)**.
  2. **Priority tip (Tiền boa):** Người gửi trả thêm để khuyến khích proposer ưu tiên đưa giao dịch vào block sớm.
  - Tổng người gửi trả thực tế = `base fee + tip`, luôn bị chặn trên bởi `maxFeePerGas` bạn đã khai báo.

### 5.4. Thực thi Song song Tất định (*Parallel Execution*)

Chạy song song chỉ để **tăng tốc CPU**, và phải giữ cứng **2 bất biến**:
1. Consensus đã cố định **thứ tự toàn phần** trong block (`tx_1, tx_2, ..., tx_n`).
2. Kết quả thực thi (`receipts`, `logs`, `state-root`) phải **giống hệt 100%** khi chạy tuần tự!

#### Tập Đọc/Ghi $(R_i, W_i)$ & Điều kiện giao hoán
Mỗi giao dịch $tx_i$ có tập khóa đọc $R_i$ (gồm cả đọc ngầm như `balance`, `nonce`, `code hash`) và tập khóa ghi $W_i$ (gồm cả ghi ngầm như `nonce++`).
- Hai giao dịch $tx_i, tx_j$ **giao hoán được** (chạy song song thoải mái không ảnh hưởng nhau) khi:
  $$(W_i \cap R_j) = (W_j \cap R_i) = (W_i \cap W_j) = \emptyset$$
- **Bẫy Edge Case ở UTXO:** Hai giao dịch cùng tiêu thụ một tờ tiền UTXO `#100` trông như không ghi chung chỗ ($W_1 \cap W_2 = \emptyset$), nhưng thực tế là xung đột! Phải mô hình hóa input bị tiêu thụ như **write-locked (consume)** để đảm bảo mỗi tờ tiền chỉ xài được 1 lần.
- **Đồ thị phụ thuộc (*Precedence Graph*) $G = (V, E)$:** Mỗi giao dịch là 1 đỉnh; có mũi tên $i \to j$ nếu $i < j$ và hai giao dịch xung đột dữ liệu (cần xét đủ RAW $W_i \cap R_j$, WAW $W_i \cap W_j$ — *và lưu ý theo tiêu chí giao hoán còn cần xét cả WAR $R_i \cap W_j$*).
- **Định lý Khả tuần tự hóa xung đột (*Conflict Serialisability*):** Thực thi song song cho kết quả đúng khi và chỉ khi **$G$ không có chu trình (*acyclic*)** và các thay đổi được commit theo một thứ tự tô-pô (*topological order*) tinh chỉnh theo thứ tự chỉ mục.

#### Hai trường phái song song hóa & Bộ thực thi 5 pha

| Tiêu chí | Optimistic / Speculative (OCC) | Static Declarations |
|---|---|---|
| **Cách làm** | "Cứ chạy đại song song" $\to$ ghi log $(R_i, W_i)$ $\to$ kiểm tra lại $\to$ xung đột thì hủy và chạy lại (*abort/replay*) | Giao dịch khai báo trước *access set* $\to$ bộ lập lịch chia các đợt không đụng độ |
| **Chi phí abort/replay** | Có (tốn kém khi tỷ lệ xung đột $\rho$ cao) | **Không bao giờ abort** |
| **Tính tất định** | Cần bước validator & commit theo thứ tự chỉ mục | Tất định ngay từ đầu |

*(Thực tế thường kết hợp **Hybrid**: chạy suy đoán OCC kèm gợi ý khai báo để giảm abort.)*

- **2 thuật toán lập lịch tất định:**
  - *Static greedy batching:* Quét theo chỉ mục; nhét $tx_i$ vào đợt $B_k$ nếu $(R_i \cup W_i)$ không đụng gì với các tx đã có trong $B_k$; ngược lại mở đợt mới $B_{k+1}$.
  - *Kahn's algorithm (Graph-driven):* Dựng $G$; đưa các nút có `in-degree = 0` vào hàng đợi $Q$ sắp xếp theo chỉ mục; xong nút nào gỡ cạnh nút đó; **tie-break luôn theo index** $\implies$ cùng $G$ luôn ra cùng lịch chạy.
- **5 pha của bộ thực thi song song tối thiểu:** `1. Trace` (chạy song song, ghi $R_i, W_i$, output) $\to$ `2. Build G` $\to$ `3. Topo schedule` (Kahn, tie-break theo index) $\to$ `4. Commit` (áp output **chỉ theo thứ tự chỉ mục**) $\to$ `5. Retry` (đẩy tx fail sang làn tuần tự *serial lane*).
- **Kỹ thuật phụ trợ:** Phiên bản hóa dữ liệu (MVCC/snapshot), tiền băm khóa + Bloom filter, giới hạn số tx đang chạy (*in-flight*) và số lần thử lại $L$ (vd 2–3 lần, quá thì chạy tuần tự).
- **An toàn khi Reorg:** Gắn kết quả suy đoán với `parent block hash`; không bao giờ để rò rỉ dữ liệu suy đoán qua RPC vượt ra ngoài ngưỡng chốt (*reorg horizon*).

#### Mô hình hiệu năng: Amdahl, Hotspot & Chi phí Abort

- **Định luật Amdahl theo tỷ lệ xung đột $\rho$** (với $k$ luồng CPU, phần song song $p = 1 - \rho$):
  $$S(k) = \frac{1}{\rho + \frac{1 - \rho}{k}}$$
  Nếu $\rho \to 0$: tăng tốc gần $k$ lần. Nếu $\rho \to 1$: dù mua 1.000 nhân CPU vẫn chạy như 1 nhân!
- **Mô hình điểm nóng (*Hotspot*):** Với phân bố độ phổ biến khóa $\pi(x)$, xác suất hai giao dịch ngẫu nhiên đụng nhau là:
  $$\Pr[\text{hai tx đụng độ}] = \sum_x \pi(x)^2$$
  *(Một pool AMM siêu hot hay một đợt mint NFT khiến mọi người đều lao vào đúng 1 biến $\to$ nghẽn cứng!)*
- **Chi phí Abort trong OCC:** Với tỷ lệ abort $a$ và chi phí trung bình mỗi lần chạy lại $c_r$:
  $$M = 1 + a \cdot c_r \implies \text{Tốc độ hiệu dụng} \approx \frac{S(k)}{M}$$
  *(Ví dụ: $a = 0.15, c_r = 1 \implies M = 1.15$, tức mất ~13–15% mức tăng tốc.)*

#### Thiết kế Smart Contract thân thiện song song & Xử lý lỗi
- **Nên làm:** Chia nhỏ trạng thái (*per-user submaps*), ghi log nối thêm (*append-only logs*), khai báo trước *access set*, thao tác *idempotent* (chạy lại vẫn an toàn).
- **Anti-patterns (Tránh xa):** Biến đếm toàn cục (`currentEpoch` giao dịch nào cũng sửa), pool AMM nguyên khối 1 biến duy nhất, gọi đồng bộ dây chuyền nhiều contract.
- **Case study A (Block chuyển tiền):** `tx1 (A->B)`, `tx2 (C->D)`, `tx3 (A->E)`, `tx4 (F->G)`. Chỉ `tx1` và `tx3` đụng độ trên `A` $\to$ Đợt 1 chạy song song `(1, 2, 4)`, Đợt 2 chạy `(3)` $\to$ tăng tốc ~`3x` trên 3 nhân.
- **Case study B (AMM hotspot):** Tách cặp thanh khoản nguyên khối `(x, y)` ($\rho \approx 1$) thành nhiều **bucket giá** `(x_b, y_b)` kèm bộ gom định kỳ $\to$ giảm mạnh đụng độ (đổi thanh khoản tức thời lấy *eventual consistency*).

| Chế độ lỗi | Cách khắc phục |
|---|---|
| **Nondeterminism** | Tie-break theo `index`, chỉ dùng hàm thuần túy (*pure functions*) |
| **Rollback storms** (Bão hủy) | Phát hiện điểm nóng, đẩy sang *serial lane*, dùng gợi ý khai báo |
| **Deadlock / Livelock** | Lập lịch phi chu trình, giới hạn số lần retry, *back-off* |
| **Reorg leakage** | Đệm (*buffer*) theo độ sâu finality, gắn cache với `block hash` |

---

## Phần 6: Mở rộng quy mô — Rollups (Layer 2) & Sharding

> **Nguồn:** [Lecture4-Part3.md](Lecture%204/Lecture4-Part3.md), [Lecture4-Part4.md](Lecture%204/Lecture4-Part4.md)

### Ẩn dụ mở đầu: "Đưa nhà bếp ra ngoài, chỉ nộp hóa đơn chốt sổ về trụ sở"

Một blockchain gốc (**Layer 1 — L1**) giống như một tòa án tối cao: cực kỳ an toàn nhưng chậm chạp và đắt đỏ vì mọi thẩm phán đều phải đọc lại từng hồ sơ. Muốn phục vụ hàng triệu người dùng, có hai cách lớn:
1. **Rollups (Layer 2 — L2):** Xử lý hàng nghìn giao dịch bên ngoài cho nhanh và rẻ, rồi nén lại nộp **một bản tóm tắt + bằng chứng** về L1 kiểm tra và chốt sổ.
2. **Sharding (Phân mảnh):** Chia "trụ sở" thành nhiều **chi nhánh (shard)** làm việc song song, hoặc chia nhỏ **việc lưu trữ dữ liệu (DA Sharding)** sao cho mỗi người chỉ cần kiểm tra vài mẫu nhỏ mà vẫn yên tâm dữ liệu không bị giấu!

### 6.1. Kiến trúc Rollup & 3 bất biến cốt lõi

- **4 thành phần của một Rollup:**
  - **Sequencer:** Gom và sắp thứ tự giao dịch trên L2 thành batch.
  - **DA Layer (*Data Availability*):** Nơi công bố dữ liệu L2 (`calldata` hoặc `blobs`) để ai cũng tự tái tạo lại trạng thái L2 được.
  - **Settlement / Bridge contracts trên L1:** Kiểm tra assertion/bằng chứng và giữ tiền nạp/rút.
  - **Prover / Verifier:** Tạo & kiểm tra *validity proof* (zkRollup) hoặc phân xử *fraud proof* khi có khiếu nại (OPRollup).
  *(Lưu ý: Nếu dùng **external DA** nằm ngoài L1, bạn phải gánh thêm **giả định tin cậy vào ủy ban bên ngoài** đó!)*
- **3 bất biến sống còn:**
  1. **Safety (Integrity):** L1 đảm bảo chỉ `state root` L2 hợp lệ mới rút được tiền từ L1.
  2. **Liveness:** Dù Sequencer hỏng hoặc cố tình chặn giao dịch bạn, bạn vẫn tự thoát được nhờ **cửa thoát trên L1 (*L1 escape / force-inclusion*)**.
  3. **Data Availability (Khả dụng dữ liệu):** Đủ dữ liệu L2 phải được công bố công khai để bất kỳ ai cũng kiểm chứng/tái tạo được.

### 6.2. So sánh Optimistic Rollup vs ZK Rollup

| Tiêu chí | Optimistic Rollup (OPRollup) | ZK Rollup (zkRollup) |
|---|---|---|
| **Ẩn dụ** | *"Mặc định tin là đúng, ai thấy sai thì kiện trong thời hạn!"* | *"Trình bằng chứng toán học đúng 100% ngay lúc nộp!"* |
| **Cơ chế** | Hoãn xác minh: đăng `(prevRoot, newRoot, data commitment)`, chờ hết cửa sổ tranh chấp $W_{\text{ch}}$ | Xác minh trước: prover nộp **validity proof $\pi$** chứng minh chuyển từ $R$ sang $R'$ theo batch $B$ là đúng |
| **Giả định đúng đắn** | Ít nhất **1 người thách thức (*challenger*) trung thực** trong $W_{\text{ch}}$; cơ chế fraud proof đúng | Proof system *sound*, mạch (*circuit*)/đặc tả đúng, verifier L1 đúng |
| **Giả định DA & Prover** | Cần DA để dựng lại tranh chấp; **không cần prover** | Cần dữ liệu để tái tạo state; **cần prover hoạt động (liveness)** |
| **Rút tiền `L2 -> L1`** | **Chậm** (đợi hết $W_{\text{ch}}$, thường nhiều ngày) | **Nhanh** (xong ngay sau khi verify proof + L1 finality) |
| **Chi phí / Phức tạp** | Không cần circuit, chi phí tạo bằng chứng thấp | Chi phí & độ trễ chứng minh cao, thiết kế circuit khó |
| **Chống kiểm duyệt** | *Force-inclusion* qua L1 delayed inbox | Cơ chế thoát L1 tương tự (tùy thiết kế) |

- **Interactive Fraud Proof (Bisection) của OPRollup:** Proposer đăng `R'` $\to$ Challenger hét lên *"Sai rồi!"* $\to$ Hai bên "chẻ đôi" lịch sử liên tục cho đến khi khoanh vùng đúng **1 bước chuyển duy nhất** $\to$ L1 chạy đúng 1 bước nhỏ xíu đó để phân xử, phạt kẻ nói dối và hoàn tác!
- **Hệ thống chứng minh trong zkRollup:**
  - **SNARK:** Proof siêu ngắn, kiểm tra trên L1 rất rẻ; nhiều loại cần **trusted setup** (nghi thức thiết lập khóa ban đầu).
  - **STARK:** **Transparent setup** (không cần trusted setup), prover nhanh ở quy mô lớn; nhưng proof lớn hơn nên tốn chi phí verify on-chain (khả thi hơn nhờ ghép đệ quy — *recursion*).
  - **ZK-EVM vs Custom VM:** Tương đương EVM dễ bê nguyên app Ethereum sang; Custom VM tối ưu tốc độ prover nhưng phải biên dịch lại.

### 6.3. Data Availability, Force-Inclusion & Kinh tế Sequencer

- **Nơi lưu dữ liệu L2:**
  - **Calldata (vĩnh viễn):** Ghi thẳng lên execution layer của L1 — luôn lấy lại được nhưng **rất đắt**.
  - **Blobs (EIP-4844, tạm thời):** Ghi vào consensus layer của L1 — **rẻ hơn nhiều**, nhưng chỉ lưu trong một cửa sổ thời gian giới hạn $\to$ các bên giám sát (*watchers*) phải tải/lấy mẫu kịp trước khi hết hạn!
  - **External DA:** Rẻ hơn nữa nhưng thêm rủi ro ủy ban bên ngoài.
- **Force-Inclusion (Chống kiểm duyệt):** Sequencer từ chối giao dịch của bạn? Gửi thẳng vào **L1 delayed inbox/portal** — hợp đồng L1 bắt buộc phải đưa vào chuỗi sau một khoảng timeout (chấp nhận phí cao & chậm hơn).
- **Rủi ro MEV tập trung:** Một Sequencer duy nhất giữ quyền xếp thứ tự trong batch $\implies$ có thể trục lợi MEV (sắp xếp giao dịch có lợi cho mình). Các giải pháp như *shared sequencer* hay *PBS* giúp phân tán nhưng phức tạp hơn.

### 6.4. Timeline Finality & Kỷ luật làm Cầu nối (Bridging)

| Kịch bản | Công thức độ trễ chốt sổ (End-to-End) |
|---|---|
| **OPRollup `L2 -> L1` (rút tiền)** | $T_{\text{final}}^{\text{OPRollup}} \approx T_{\text{post}} + T_{\text{L1final}} + W_{\text{ch}}$ *(cộng $T_{\text{dispute}}$ nếu bị kiện)* |
| **zkRollup `L2 -> L1` (rút tiền)** | $T_{\text{final}}^{\text{zkRollup}} \approx T_{\text{prove}} + T_{\text{post}} + T_{\text{L1final}}$ |
| **Xuyên Rollup `L2(A) -> L2(B)` qua L1** | $T_{A \to B} = T_{A \to \text{L1}} + T_{\text{L1} \to B}$ |

- **Đánh đổi kích thước batch:** Gom batch càng to thì phí chia đầu người càng rẻ, nhưng kéo dài thời gian gom/đăng **$T_{\text{post}}$** (cả 2 loại) và thời gian chứng minh **$T_{\text{prove}}$** (zkRollup).
- **Soft confirmation $\neq$ Economic finality:** OPRollup báo *"xác nhận rồi"* cực nhanh trên L2 (xác nhận mềm), nhưng phải đợi hết cửa sổ $W_{\text{ch}}$ trên L1 mới thực sự chốt kinh tế.
- **Kỷ luật bridging:** Thông điệp giữa `L2 <-> L1 <-> L2` **luôn bất đồng bộ (*asynchronous*) và cần thiết kế *idempotent***; tránh *cross-domain reentrancy*; **tuyệt đối không** coi cầu nối liên chuỗi là nguyên tử mặc định hay giấu rủi ro sau "operator tin cậy".

### 6.5. Data Availability Sharding (`Commit -> Encode -> Sample`)

Làm sao một điện thoại yếu (*light client*) kiểm tra chắc chắn rằng 1 block khổng lồ chứa hàng MB dữ liệu thực sự đã được đăng đầy đủ, mà **không cần tải cả block đó về**?

1. **Encode (Mã hóa sửa lỗi — 2D Reed–Solomon):** Xếp dữ liệu thành ma trận $k \times k$, rồi mở rộng thêm dữ liệu chẵn lẻ (*parity*) thành ma trận **$2k \times 2k$ (Extended Data Square — EDS)**. Phép màu toán học: chỉ cần thu thập được **$\ge 50\%$ số mảnh (*share*) trên mỗi hàng/cột** là full node tái tạo lại được 100% dữ liệu gốc!
2. **Commit (Cam kết ngắn gọn):** Bắt buộc gắn mã hóa với cam kết **KZG (polynomial)** hoặc **Namespaced Merkle Tree (NMT)**. Mỗi mảnh mẫu đi kèm proof đối chiếu với root — chỉ cần 1 mảnh bị làm giả/lỗi là đánh dấu block *không khả dụng* ngay.
3. **Sample (Lấy mẫu ngẫu nhiên — DAS):** Light client chỉ việc bốc ngẫu nhiên **$s$** mảnh. Nếu kẻ xấu giấu đi tỷ lệ **$f$** tổng số mảnh, xác suất cả $s$ lần bốc đều "trượt" vùng bị giấu là:
   $$\Pr[\text{miss}] \approx (1 - f)^s \le 2^{-\lambda} \iff s \ge \left\lceil \frac{\lambda \ln 2}{-\ln(1 - f)} \right\rceil$$
   - **Ví dụ 1:** Kẻ xấu giấu $f = 25\%$ dữ liệu, muốn độ an toàn $\lambda = 40$ bit (tỷ lệ trượt $< 1 / 10^{12}$):
     $$s \ge \frac{40 \ln 2}{-\ln(0.75)} = \frac{27.73}{0.288} \approx 96.4 \quad (\text{làm tròn } \approx 100 \text{ mảnh})$$
   - **Ví dụ 2:** Kẻ xấu giấu $f = 10\%$ dữ liệu, muốn $\lambda = 60$ bit: theo công thức chuẩn cần $s \ge \lceil 41.59 / 0.1054 \rceil = \mathbf{395}$ mảnh *(lưu ý: slide gốc ghi nhầm thành ~921 — con số nào cũng bé tí so với tải hàng triệu mảnh!)*.

- **Triển khai thực tế:**
  - **Ethereum Roadmap:** *Proto-danksharding (EIP-4844)* thêm giao dịch **blob** tạm thời + cam kết **KZG** $\to$ tiến tới *Danksharding* lấy mẫu phân tán quy mô lớn (L1 làm lớp settlement/DA cho các rollup, không dùng *execution shard chain* cổ điển).
  - **Celestia:** Lớp DA chuyên biệt dùng **2D Reed–Solomon EDS** + **NMT** (giúp từng rollup chỉ tải đúng mảnh thuộc *namespace* của mình) + fraud proof chống mã hóa sai (*bad encoding*).

### 6.6. Execution Sharding & Giao dịch xuyên Shard

Chia toàn bộ tài khoản/khóa thành nhiều **shard**, mỗi shard có ủy ban validator và chuỗi block riêng; một **root/beacon chain** ở giữa chốt header và điều phối.
- **Reconfiguration (Xáo trộn định kỳ):** Cuối mỗi epoch phải tráo ngẫu nhiên validator giữa các shard để chống kẻ tấn công mua chuộc nhắm mục tiêu (**adaptive corruption**).
- **Khả tuần tự hóa toàn cục:** Thứ tự xử lý thông điệp ở shard đích phải **tinh chỉnh (*refine*)** thứ tự đã được cam kết trên root chain.

| Mẫu giao dịch xuyên shard | Cơ chế & Độ trễ | Đánh đổi / Rủi ro |
|---|---|---|
| **2PC (Two-Phase Commit)** | Coordinator gửi `Prepare` khóa ở A & B ($\le \Delta$), rồi `Commit` hoặc `Abort` (**$\approx 2\Delta$**) | Nguyên tử thực sự nhưng dễ bị **treo (*blocking*)** nếu coordinator lỗi; cần neo lên root chain tránh reorg |
| **Async Receipts** | A ghi biên lai cam kết trên root chain; sau finality, B chứng minh bao hàm & thực thi (**$\approx T_{A \to \text{L1}} + T_{\text{L1} \to B}$**) | **Không bao giờ commit nửa vời** (A revert thì receipt biến mất), chịu reorg tốt; không nguyên tử tức thời |
| **HTLC-style** | Khóa bằng mã băm & thời gian hết hạn xuyên shard | Không cần coordinator nhưng phải chịu **timeout & giam thanh khoản** |

*(Không có bữa trưa miễn phí: độ trễ càng thấp $\iff$ giả định mạng đồng bộ càng mạnh hoặc rủi ro treo càng cao!)*

- **2 kiến trúc nổi bật:**
  - **Polkadot Parachains:** Kết nối quanh một **Relay Chain** trung tâm, giao tiếp bằng **XCM/XCMP**. *(Bài học: root chain chỉ cần lo sắp thứ tự thông điệp.)*
  - **NEAR Nightshade:** Trừu tượng hóa thành **1 chuỗi logic duy nhất** phủ mọi shard, nhưng phân tán dữ liệu/thực thi cho từng validator bên dưới và truyền *receipt* sau finality.

### 6.7. Kiến trúc mở rộng tích hợp & Những nút thắt cổ chai

Toàn bộ bức tranh mở rộng hiện đại ghép nối 3 mảnh: **`DA (công bố) ∧ Settlement (kiểm chứng) ∧ Messaging (sắp thứ tự)`**.

| Điểm nghẽn (*Bottleneck*) | Khi nào chi phối | Cách giảm thiểu |
|---|---|---|
| **DA bandwidth** | Nhiều rollup cùng hoạt động mạnh *(nút thắt số 1!)* | Tăng số blob/slot; tối ưu hiệu quả lấy mẫu DAS |
| **ZK proving time** | Khối lượng giao dịch cần chứng minh lớn | Recursion, gộp mạch (*batched circuits*), tăng tốc phần cứng |
| **Cross-domain latency** | Ứng dụng gọi qua lại nhiều cầu nối | Thiết kế bất đồng bộ, batch thông điệp, fast path lạc quan có bảo hiểm |
| **Sequencer MEV / Kiểm duyệt** | Thứ tự do 1 bên tập trung nắm giữ | Shared sequencer / PBS, cơ chế `force-inclusion` |

---

## Phần 7: Khóa, Ví Tiền mã hóa & Quyền Lưu ký (*Custody*)

> **Nguồn:** [Lecture5-PartI.md](Lecture%205/Lecture5-PartI.md)

### Ẩn dụ mở đầu: "Ví không hề đựng tiền!"

Sai lầm lớn nhất của người mới là tưởng *ví tiền mã hóa (MetaMask, Ledger...)* giống chiếc ví da chứa tiền mặt bên trong. Thực ra, **tiền của bạn luôn nằm trên cuốn sổ cái Blockchain**! Chiếc "ví" thực chất là **chùm chìa khóa** (và cây bút ký lệnh). Nếu bạn làm rơi điện thoại hay gỡ app ví, tiền chẳng mất đi đâu — miễn là bạn còn giữ **bản sao lưu chìa khóa gốc**; ngược lại, kẻ nào copy được chìa khóa là rút sạch tiền trong chớp mắt!

### 7.1. Luồng ủy quyền & Địa chỉ trên Ethereum vs Bitcoin

- **Quy trình:** `Wallet (soạn yêu cầu) -> Signer (ký) -> Verifier (kiểm chữ ký + trạng thái S) -> Ledger (cập nhật sổ cái)`.
- **Trên Ethereum:**
  - **EOA (*Externally Owned Account*):** Từ khóa công khai không nén $Q = (x, y)$ (64 byte, bỏ prefix), địa chỉ 20 byte được tính bằng:
    $$A = \text{last20}\big(\text{Keccak256}(x \parallel y)\big)$$
  - **EIP-55:** Quy ước viết Hoa/thường xen kẽ trong địa chỉ để **phát hiện gõ sai ký tự (*checksum*)** — nó không đổi 20 byte gốc và không xác thực ai sở hữu địa chỉ.
  - **Ví dụ EOA:** Alice có `3 ETH`, `nonce = 7`, gửi `1 ETH` (phí `0.002 ETH`, kèm `chain ID` theo EIP-155) $\to$ còn `1.998 ETH`, `nonce = 8`. Kẻ xấu gửi lại giao dịch cũ sẽ **bị từ chối vì sai `nonce`** (dù chữ ký vẫn hợp lệ về mặt toán học!).
  - **Contract Account:** Cũng có địa chỉ 20 byte, nhưng **mã code** quyết định ai được quyền điều khiển nó (xem Phần 8).
- **Trên Bitcoin (UTXO):**
  - Chi tiêu các tờ output cũ và thường tạo *output cho người nhận + output tiền thừa (**change output**)*. Vì thế khi khôi phục ví Bitcoin, **bắt buộc phải quét cả nhánh nhận (*receiving*) lẫn nhánh tiền thừa (*change*)**!
  - **P2WPKH** (khóa theo hash public key) vs **P2WSH** (khóa theo hash script, hỗ trợ nhiều người ký). Tiền tố `bc1q` tự nó không phân biệt hai loại này.

### 7.2. Verification $\neq$ Authorization & Nghệ thuật chống Replay

$$\text{Accept}(m, \sigma, S) = \text{Verify}(pk, m, \sigma) \land \text{Policy}(pk, m, S)$$

- Chữ ký hợp lệ chỉ chứng minh khóa đó đã ký chuỗi byte đó — **không chứng minh người dùng hiểu ý nghĩa** (bạn vẫn có thể tự tay ký một lệnh độc hại!).
- **Lỗi Replay kinh điển:** Nếu hợp đồng chấp nhận tờ giấy ký `Pay(Bob, 50)` mà không ghi sổ *"đã xài"*, một người trung gian (*relayer*) có thể nộp tờ giấy đó **10 lần liên tiếp** để rút sạch tiền của bạn mà chẳng cần giả mạo chữ ký!

| Thành phần phải ký | Tác dụng bảo vệ |
|---|---|
| `recipient`, `amount` | Ràng buộc hiệu ứng thực thi (**hợp đồng phải dùng đúng giá trị đã ký**, cấm lấy từ người gọi) |
| `nonce` | Ràng buộc **dùng 1 lần duy nhất**; phải kiểm tra & tiêu thụ *nguyên tử (atomically)* cùng lúc thanh toán |
| `domain` (**EIP-712**) | Gắn chặt ứng dụng & mạng (`chain ID`, `verifying contract`) để chống **cross-contract / cross-chain replay** |
| `deadline` | Giới hạn thời gian nộp lệnh *(riêng `deadline` vẫn cho phép replay vô số lần trước khi hết hạn!)* |

- *Lưu ý về EIP-712:* Chuẩn này giúp ví hiển thị dữ liệu có cấu trúc dễ đọc hơn, nhưng **không tự động** kiểm tra `nonce` hay quy tắc ứng dụng — lập trình viên vẫn phải tự viết!
- *Bài học từ bài tập (**Incomplete Payment Request**):* Nếu bạn chỉ ký `Pay(amount, nonce)` mà để `recipient` do người nộp truyền vào và quên `domain` $\implies$ relayer vừa **tráo người nhận (*recipient substitution*)** sang ví của hắn, vừa đem chữ ký đó đi **xài lại ở hợp đồng khác (*cross-contract replay*)**!

### 7.3. Ví HD (*Hierarchical Deterministic Wallet*): BIP-39 $\to$ BIP-32

Thay vì phải ghi chép hàng trăm chìa khóa riêng lẻ, ví hiện đại dùng **1 cụm 12/24 từ tiếng Anh** để sinh ra **cả một gia phả chìa khóa** có cấu trúc cây!

```text
Entropy + Checksum -> BIP-39 Mnemonic (12/24 từ)
                   --(+ Optional Passphrase, qua PBKDF2)--> 64-byte Seed
                   --(BIP-32)--> Master Key & toàn bộ khóa con cháu
```

- **Ưu & nhược điểm:** Một bản sao lưu gốc khôi phục được mọi địa chỉ tương lai; **nhưng lộ bí mật gốc = mất sạch toàn bộ cây ví!**
- **Phân biệt 3 thứ người mới hay lẫn lộn:**
  1. **Mnemonic checksum:** Chỉ phát hiện bạn gõ sai vài từ; **không mã hóa** cụm từ của bạn.
  2. **BIP-39 passphrase (từ thứ 25):** Đi thẳng vào hàm PBKDF2 — gõ sai không báo lỗi mà sẽ **mở ra một cái ví trắng hợp lệ khác**! (Và passphrase yếu không cứu được bạn nếu kẻ gian đã cầm 12/24 từ.)
  3. **Wallet password / PIN:** Chỉ khóa màn hình/tập tin cục bộ trên thiết bị đó.

#### Dẫn xuất Non-hardened vs Hardened & Lỗ hổng `xpub` chết người!
Mỗi khóa mở rộng (*extended key*) mang theo **chain code `c`**: private `(k, c)` và public `(K, c)` với $K = kG$. **Lưu ý: `c` được công khai bên trong `xpub`!**

- **Non-hardened (chỉ số $i$ không có dấu `'`):** Tính độ lệch $\delta_i$ từ `HMAC(key=c_p, data=K_p || i)`:
  $$k_i = (k_p + \delta_i) \bmod n, \qquad K_i = K_p + \delta_i G$$
  *Tiện lợi:* Máy chủ bán hàng online chỉ cần giữ `xpub` để đẻ ra vô số địa chỉ nhận tiền ($K_i$), trong khi khóa ký ($k_i$) nằm an toàn offline.
- **Thảm họa lộ `xpub` + 1 khóa con $k_i$:** Vì `xpub` đã chứa $(K_p, c_p)$, kẻ xấu tự tính lại được $\delta_i$, rồi làm đúng 1 phép trừ để **tìm ngược khóa bí mật cha**:
  $$k_p = k_i - \delta_i \pmod n$$
  Có cả $k_p$ lẫn $c_p$ $\implies$ **lộ sạch toàn bộ mọi địa chỉ anh em, tiền thừa (*change*) và địa chỉ tương lai của nhánh đó!**
- **Hardened (ký hiệu `'`):** Đưa thẳng **khóa bí mật cha $k_p$** vào HMAC $\implies$ `xpub` cha **bất lực**, không tính được offset hay public key con. *(Đánh đổi: máy chủ chỉ có `xpub` cha không tự đẻ nhánh hardened được.)*

#### Cách đọc đường dẫn **BIP-84**: `m / 84' / 0' / 0' / 0 / 17`
- `84'`: chuẩn native SegWit (BIP-84) | `0'`: coin type Bitcoin *(khác `chain ID` Ethereum)* | `0'`: Account 0 (**biên hardened!**) | `0`: nhánh nhận (`1` là nhánh change) | `17`: địa chỉ số 17.
- *Bài học (**Scope of Key Leak**):* Nếu lộ `xpub` của `m/84'/0'/0'` **và** 1 khóa con `m/84'/0'/0'/0/17` $\implies$ kẻ xấu leo ngược lên chiếm toàn bộ **Account `0'`**, nhưng **bị chặn lại ở biên hardened `0'`** nên **không** sang được Account `1'`. *Xóa khóa đã lộ không bao giờ thu hồi được quyền ký — bắt buộc chuyển tiền đi nơi khác ngay!*

### 7.4. Khôi phục ví & Khám phá địa chỉ (*Gap Limit*)

Muốn khôi phục ví chính xác, **cả 4 yếu tố phải khớp**:
1. Đúng **Seed** (mnemonic + đúng passphrase nếu có).
2. Đúng **Đường dẫn (`path`)**: **BIP-44** (`m/44'/0'/a'`) sinh địa chỉ legacy **P2PKH** $\neq$ **BIP-84** (`m/84'/0'/a'`) sinh địa chỉ **P2WPKH**!
3. Đúng **kiểu script & mạng** (`xpub` tự nó không mô tả script — cần gợi ý `ypub`/`zpub` hoặc **output descriptor BIP-380** như `wpkh(X/0/*)`).
4. **Quét đủ sâu cả nhánh receiving lẫn change.**

- **Bẫy Address Gap Limit:** Để khỏi quét vô tận, ví thường dừng lại nếu gặp **20 địa chỉ liên tiếp chưa có giao dịch**. Nếu bạn từng nhận tiền ở `index 5` và `index 27` (bỏ trống `6..26`), ví sẽ dừng ở `25` và **hiển thị thiếu mất tiền ở `index 27`**! Giải pháp: tăng giới hạn quét.
- **Kinh nghiệm sao lưu:** Lưu cả **secret backup** (mnemonic + passphrase) lẫn **discovery metadata** (paths, scripts, địa chỉ đã biết). Đừng quăng nhiều bản backup lên cùng 1 tài khoản cloud (tạo điểm lỗi đơn).

### 7.5. Lưu ký (*Custody*) & Kiểm soát chia sẻ (*Shared Control*)

- **Ranh giới tin cậy của ví cứng (*Hardware Wallet Trust Boundary*):** Máy tính nhiễm virus có thể hiển thị *"Gửi 1 USD cho bạn bè"* trên màn hình PC, trong khi thực chất gửi lệnh rút sạch ví. Vì vậy **ví cứng phải tự giải mã và hiển thị đúng các trường quyết định hiệu ứng giao dịch**. Ký mù (**blind-signing**) khiến bạn mất khả năng kiểm chứng!
- **Mất tiền mà không cần trộm khóa (*ERC-20 Approval Attack*):** Alice ký `approve(Mallory, 1000)` cho hợp đồng xấu $\to$ Mallory gọi `transferFrom(Alice, Mallory, 800)`. **Ngắt kết nối dApp hay khôi phục seed phrase đều KHÔNG xóa được quyền này** — bắt buộc phải gửi giao dịch `revoke` (hoặc giảm allowance về 0) trực tiếp trên chuỗi!

| Cơ chế kiểm soát chung | Nơi thực thi | Đặc điểm & Hệ quả |
|---|---|---|
| **On-chain Multisig** (VD: 2-of-3) | Script / Smart contract trên chuỗi | Chuỗi trực tiếp chặn giao dịch dưới ngưỡng; chống 1 người ký 2 lần |
| **Threshold Signing (MPC)** | Các bên giữ mảnh khóa (*share*) ngoài chuỗi | Không bao giờ ghép lại khóa đầy đủ khi ký; chuỗi chỉ thấy **1 chữ ký bình thường** *(lưu ý: threshold Schnorr $\neq$ ECDSA)* |
| **Split Backup** | Ghép mảnh trên 1 thiết bị khi ký | Khi ghép xong, thiết bị đó có **toàn quyền ký** như khóa đơn |
| **Wallet UI Limit** | Ứng dụng ví | **Yếu!** Giao dịch đi qua đường ký khác dễ dàng vượt mặt (*bypass*) |

- **Độc lập miền lỗi (*Failure domains*):** Một chính sách 2-of-3 chỉ mạnh bằng **con đường ủy quyền yếu nhất** (kể cả *recovery, admin reset, upgrade*).
  - *Bài học (**Treasury 2-of-3**):* Alice & Bob lưu backup trên cùng 1 cloud công ty, lại có thêm 1 tài khoản *emergency admin* đổi được danh sách người ký mà chẳng cần quorum $\implies$ vừa dính điểm lỗi đơn ở admin cloud, vừa bị cửa sau vượt mặt!

---

## Phần 8: Tài khoản Thông minh (*Smart Accounts*), ERC-4337 & Xác thực dApp

> **Nguồn:** [Lecture5-PartII.md](Lecture%205/Lecture5-PartII.md)

### Ẩn dụ mở đầu: "Từ két sắt chìa đồng sang tài khoản ngân hàng có quy tắc"

Tài khoản thường (**EOA**) giống một cái két sắt dùng chìa đồng cổ điển: mất chìa là mất sạch, không ai cứu được; không đặt được hạn mức chi tiêu theo ngày; không nhờ ai trả hộ phí gas được. **Smart Account (*Account Abstraction*)** nâng cấp nó thành tài khoản lập trình được: **địa chỉ tài khoản `A` tách rời khỏi chìa khóa ký** — bạn có thể đổi khóa, dùng FaceID/Passkey, đặt hạn mức 100 USD/ngày, hay nhờ app trả hộ phí gas mà vẫn giữ nguyên địa chỉ `A`!

### 8.1. Các chuẩn nền tảng: ERC-1271, EIP-7702 & ERC-4337

- **EIP-7702:** Cho phép một tài khoản EOA tạm/chủ động ủy quyền thực thi cho mã smart contract. *Cảnh báo:* khóa EOA gốc vẫn còn nguyên quyền lực và phải đưa vào mô hình đe dọa!
- **ERC-1271 (`isValidSignature(hash, signature)`):** Hàm *read-only* để dịch vụ off-chain hỏi một contract account xem chữ ký có hợp lệ không (kết quả tùy vào danh sách owner/ngưỡng hiện tại). *Lưu ý:* khác với hàm `validateUserOp` của ERC-4337.

#### Kiến trúc & Luồng thực thi ERC-4337

```mermaid
flowchart LR
    W["Wallet"] -->|"UserOperation"| B["Bundler"]
    B -->|"transaction"| EP["EntryPoint"]
    EP -->|"sponsor check"| PM["Paymaster (tài trợ gas)"]
    EP -->|"1. validate -> 2. execute"| SA["Smart Account A"]
    SA -->|"call"| T["Target Contract"]
```

- **Các trường chính của `UserOperation`:** `sender` (địa chỉ smart account `A`, không phải khóa ký), `callData` (vd: `execute(Token, 0, transfer(Bob, 50))`), `nonce`, giới hạn gas/phí, `signature` *(phải ký ràng buộc cả call, nonce, fee limits, chain ID và địa chỉ EntryPoint)*.
- **Quy luật sắt trong `EntryPoint` (vd EntryPoint v0.8.0):** Mọi bước **Validation (xác minh)** của cả gói (*bundle*) chạy **TRƯỚC** mọi bước **Execution (thực thi)**! Với 2 thao tác, thứ tự luôn là: **`V1, V2, E1, E2`**.

| Kết quả của 1 `UserOp` | Chuyện gì xảy ra | Hệ quả |
|---|---|---|
| **Validation fails** | Sai chữ ký, nonce hoặc không đủ tiền ứng gas | Bundler nên loại trước; lỗi validate on-chain có thể làm revert cả bundle |
| **Execution reverts** | Qua validation nhưng lời gọi đích bị lỗi | Nếu bundle hoàn tất: **vẫn bị trừ gas** và **vẫn tiêu thụ nonce!** |
| **Execution succeeds** | Thực thi hoàn tất | Trạng thái thay đổi (có thể cấp quyền tương lai) |

*(Ghi nhớ: Biên lai giao dịch báo `included` **không có nghĩa** mọi `UserOp` bên trong đều thành công!)*

- **Bundler & Paymaster (Ai trả gas?):** Bundler ứng tiền native trả cho giao dịch ngoài chuỗi; sau đó `EntryPoint` trừ tiền từ khoản đặt cọc của tài khoản hoặc của **Paymaster** để hoàn cho Bundler. *(VD: `80,000 gas × 20 gwei = 0.0016 ETH` — tài trợ chỉ **đổi người trả**, không làm gas biến mất!)*
  - *Bài học (**Unbounded Sponsor**):* Paymaster chỉ giới hạn gas *mỗi `UserOp`* mà không có tổng ngân sách / điều kiện xét duyệt sẽ bị kẻ xấu đẻ nghìn tài khoản rác rút cạn quỹ. **Account bảo vệ user; Paymaster phải tự bảo vệ quỹ tài trợ của chính nó!**

### 8.2. Session Keys, Bẫy ngân sách tích lũy, Recovery & Upgrade

- **Session Key (Khóa tạm thời cho game/app):** Muốn an toàn phải khóa chặt đủ 4 yếu tố: **(1) đúng contract + đúng hàm + đúng đối số (người nhận)**, **(2) ngân sách tích lũy theo chu kỳ**, **(3) thời hạn hết hạn (*expiry*)**, và **(4) cấm mọi lệnh quản trị** (thêm signer, nâng cấp contract, tự đổi quyền).
  - *Lỗi allowlist quá rộng:* Cho phép gọi *mọi hàm* trên token `T` $\implies$ khóa session gọi `approve(Mallory, 1 tỷ)` thay vì `transfer` nhỏ! (Phải chặn cả lệnh gộp batch/nested.)
- **Bẫy ngân sách tích lũy qua thứ tự `V1, V2, E1, E2`:**
  - Giả sử hạn mức ngày = `100`, đã tiêu `spent = 0`. Kẻ xấu gửi liền 2 `UserOp`, mỗi lệnh xin chuyển `80`.
  - Nếu code chỉ kiểm tra `spent + amount <= 100` ở pha **Validation**: `V1` thấy `spent = 0` (Cho qua!), `V2` cũng thấy `spent = 0` (Cho qua!) $\to$ rồi `E1` chuyển `80`, `E2` chuyển tiếp `80` $\implies$ **tổng chi `160`, vượt trần!**
  - **Cách sửa chuẩn:** Kiểm tra lại policy và **cộng `spent` ngay trong pha Execution TRƯỚC khi gọi hợp đồng token bên ngoài** (nếu transfer lỗi thì revert luôn để hoàn lại `spent`).
- **Recovery (vd: 2-of-3 guardian + delay 48h):**
  - *Mất khóa (Lost key):* Cần khôi phục mà không cần khóa cũ.
  - *Bị trộm khóa (Stolen key):* Trong lúc chờ 48h, kẻ gian vẫn có thể rút tiền hoặc hủy recovery nếu khóa cũ có quyền hủy! Delay chỉ hữu ích nếu có người phát hiện & phản ứng — **nó không chặn được nhóm guardian cấu kết độc hại**.
- **Upgrade Authority (Quyền nâng cấp code):** Ai nâng cấp được mã hợp đồng tài khoản thì **vượt mặt được mọi hạn mức chi tiêu** $\implies$ phải bảo vệ chặt ngang quyền chi tiêu & recovery (hoặc dùng code bất biến không nâng cấp).

### 8.3. Phân biệt 3 hành động trên dApp: Connect, SIWE & Permit

| Hành động | Thực chất làm gì | Ai thực thi |
|---|---|---|
| **Connect wallet** | Cho phép dApp đọc địa chỉ tài khoản & gửi yêu cầu ký | Ví / Browser provider |
| **Sign in (SIWE)** | Chứng minh bạn kiểm soát tài khoản để mở phiên đăng nhập (*session*) | Máy chủ backend của dApp |
| **Approve / Permit** | Cấp quyền rút token (*allowance*) on-chain cho một spender | Hợp đồng token |

*(Ngắt kết nối ví **KHÔNG** tự động đăng xuất khỏi server và **KHÔNG** hủy token allowance!)*

- **EIP-1193 (Đổi ví/đổi mạng giữa chừng):** Khi phát sinh sự kiện `accountsChanged` hoặc `chainChanged`, dApp bắt buộc phải **xóa sạch trạng thái phụ thuộc cũ** (báo giá, địa chỉ contract, request đang chờ) và tải lại theo ngữ cảnh mới.
- **Sign-In with Ethereum (SIWE — ERC-4361, định dạng `ERC-191`):**
  1. Server tạo `nonce` (challenge) tươi mới $\to$ ví hiện thông điệp gồm `domain, URI, account, chain ID, nonce, issuedAt, expirationTime` $\to$ người dùng ký $\to$ server kiểm tra khớp từng trường, xác thực chữ ký (EOA qua **ERC-191**, contract account qua **ERC-1271** đúng chain), **tiêu thụ nonce 1 lần duy nhất**, rồi cấp session.
  2. **Chống race condition (*One Challenge, One Login*):** Phải chuyển trạng thái nonce `pending -> consumed` một cách **nguyên tử (atomic)**; chỉ request nào thắng được bước chuyển đổi này mới được tạo session. *(Ngẫu nhiên chống đoán; dùng 1 lần chống gửi lại — 2 việc khác nhau!)*
- **ERC-2612 Permit (định dạng `EIP-712`):** Cho phép ký **không tốn gas (*gasless*)** để cấp quyền rút token (`spender, value, nonce, deadline`) rồi người khác nộp lên chuỗi.
  > **Cảnh báo đỏ:** Trường **`deadline` của Permit CHỈ giới hạn thời điểm nộp tờ permit lên chuỗi — nó KHÔNG làm allowance tự hết hạn sau khi đã nộp thành công!** Ký nhầm permit dù "0 đồng gas và hạn 5 phút" vẫn mất sạch token đã cấp!

### 8.4. Passkeys (WebAuthn) & Kiểm kê quyền còn sống sau Recovery

- **Quy trình tích hợp Passkey vào Smart Account:** `Enrollment` (lưu public key vào account) $\to$ `Request` (đưa **UserOp hash** làm WebAuthn `challenge`) $\to$ `Authentication` (thiết bị ký assertion) $\to$ `Account verification` (kiểm tra bằng public key đã đăng ký).
- **4 thứ chữ ký WebAuthn bắt buộc phải ràng buộc:** (1) `challenge` khớp `UserOp hash`, (2) `RP ID hash` và `origin` (chống phishing khác tên miền — *nhưng trang chính chủ bị hack vẫn lừa được!*), (3) cờ tương tác `user-presence` (UP) và `user-verification` (UV), (4) thuật toán **P-256 ECDSA** (khác `secp256k1` của EOA Ethereum!). *(Lưu ý: passkey đồng bộ trên 2 thiết bị qua cloud vẫn chung 1 điểm lỗi là tài khoản cloud đó!)*

#### Kiểm kê sinh tử sau khi Recovery đổi `owner` (*Bài học: Phone Compromise*)

| Quyền cũ | Có TỰ ĐỘNG mất khi đổi `owner` không? | Việc bắt buộc phải làm thêm |
|---|---|---|
| **Owner credential cũ** | **Có** (đã bị thay thế) | — |
| **Session key** | **KHÔNG!** | Phải *revoke* tường minh hoặc tăng `policy version` |
| **Token allowance** (trên contract `T`) | **KHÔNG!** | Account `A` phải gọi lệnh *revoke*/giảm allowance on-chain |
| **Web session** (trên server dApp) | **KHÔNG!** | Backend phải đăng xuất cưỡng bức hoặc kiểm tra lại định kỳ |

---

## Phần 9: Trao đổi Công bằng (*Fair Exchange*) & Hoán đổi Nguyên tử (*Atomic Swaps*)

> **Nguồn:** [FairExchange.md](FairExchange.md)

### Ẩn dụ mở đầu: "Hai người lạ trao đổi qua khe cửa"

An có 1 chiếc xe máy (hoặc 1 BTC, hoặc 1 file dữ liệu bí mật), Bình có 50 triệu đồng (hoặc 10 ETH). Không ai chịu đưa đồ trước vì sợ đối phương cầm xong liền chạy mất! **Trao đổi công bằng (*Fair Exchange*)** giải quyết bài toán: làm sao chỉ có **2 kết cục an toàn** — **(1) Cả hai cùng nhận được đồ**, hoặc **(2) Không ai mất gì (*Safe abort*)**!

### 9.1. Ba thuộc tính & Định lý bất khả thi (*Last-Message Problem*)

- **3 thuộc tính bảo mật:**
  1. **Correctness:** Nếu cả hai trung thực với vật phẩm hợp lệ, trao đổi thành công.
  2. **Fairness:** Nếu kẻ gian lấy được vật phẩm của người trung thực, người trung thực **vẫn lấy được vật phẩm đã thỏa thuận** mà không cần kẻ gian hợp tác thêm.
  3. **Timeliness:** Người trung thực đạt kết cục an toàn trong **thời gian hữu hạn**, không bị treo vô thời hạn.
- **Last-Message Problem (Định lý Pagnia–Gärtner):** Xét khoảnh khắc *đầu tiên* một bên nhận được đồ của bên kia — nếu bên kia vẫn còn chờ thêm 1 tin nhắn cuối cùng nữa, bên thứ nhất có thể... rút phích cắm biến mất ngay! Mã hóa hay chữ ký số không ép được ai phải bấm nút gửi. Do đó, **không tồn tại giao thức *strong fair exchange* tổng quát chỉ giữa 2 bên** nếu thiếu giả định bổ sung hoặc bên thứ ba tin cậy (**TTP**).
- **Nhắc lại quan trọng:** **Cam kết (Commitment) và ZKP** chỉ giúp bạn biết *"đồ kia đúng chuẩn"*, **KHÔNG** đảm bảo bạn sẽ lấy được nó (**biết hợp lệ $\neq$ lấy được vật phẩm**).
- **Giải pháp nhờ TTP / Blockchain:**
  - *TTP / Escrow:* Trọng tài giữ cả hai rồi nhả cùng lúc (bản *optimistic fair exchange* chỉ gọi TTP khi xảy ra tranh chấp).
  - *Same-chain atomic swap (Cùng 1 blockchain):* Gói cả 2 chuyển khoản vào **1 giao dịch duy nhất** — hoặc thành công cả hai, hoặc hoàn tác (*revert*) toàn bộ! *(Chú ý: phí giao dịch vẫn có thể bị trừ.)*
  - *Cross-chain (Khác blockchain):* Bitcoin và Ethereum không biết gì về nhau và không revert hộ nhau được $\implies$ phải dùng **HTLC**!

### 9.2. HTLC (*Hash Time-Locked Contract*) & Hoán đổi Xuyên chuỗi

**HTLC** kết hợp 2 ổ khóa:
- **Hashlock (Khóa băm):** Chọn bí mật ngẫu nhiên entropy cao $s$, tính $h = H(s)$. Ai nộp đúng $s'$ sao cho $H(s') = h$ thì mở được két lấy tiền.
- **Timelock (Khóa thời gian):** Sau hạn chót $T$, người gửi được phép gọi `refund()` để lấy lại tiền (tránh bị giam chết nếu $s$ không bao giờ lộ). *Lưu ý:* `refund` là một **giao dịch phải tự gửi và chờ xác nhận**, không tự động chảy về ví! *(Trên Bitcoin, refund mở thêm một đường chi tiêu cạnh tranh chứ không xóa đường claim.)*

```text
HTLC(A, B, v, h, T):
  claim(s): yêu cầu state == Locked, caller == B, time < T, H(s) == h
            -> state = Claimed, chuyển v cho B
  refund(): yêu cầu state == Locked, caller == A, time >= T
            -> state = Refunded, trả v cho A
```

#### Quy trình đổi `1 BTC` của Alice $\leftrightarrow$ `10 ETH` của Bob

```mermaid
sequenceDiagram
    participant A as Alice (Có 1 BTC, giữ bí mật s)
    participant BTC as Mạng Bitcoin
    participant ETH as Mạng Ethereum
    participant B as Bob (Có 10 ETH)
    Note over A,B: Alice gửi trước h = H(s) cho Bob (chưa lộ s!)
    A->>BTC: 1. Khóa 1 BTC với (h, T_A)
    Note over B: Kiểm tra BTC lock & finality
    B->>ETH: 2. Khóa 10 ETH với (h, T_B) với T_A > T_B
    Note over A: Kiểm tra ETH lock & finality
    A->>ETH: 3. Gọi claim(s) lấy 10 ETH (LỘ s công khai!)
    Note over B: Đọc được s trên Ethereum
    B->>BTC: 4. Gọi claim(s) lấy 1 BTC trước T_A
```

### 9.3. Quy tắc sống còn `T_A > T_B` & 3 cái bẫy thực tế

- **Tại sao bắt buộc $T_A > T_B$?** Alice có thể lầy lội đợi sát nút `T_B` mới bấm lấy ETH. Bob cần khoảng chênh **$T_A - T_B$** đủ dài để kịp nhìn thấy $s$, gửi giao dịch claim BTC và chờ chốt sổ (kèm biên an toàn)!
  - *Tấn công deadline bằng nhau ($T_A = T_B = T$):* Alice lấy ETH sát hạn `T` $\to$ giao dịch lấy BTC của Bob chốt không kịp $\to$ Alice gọi `refund` lấy lại BTC $\implies$ **Alice nuốt trọn cả ETH lẫn BTC!**
  - *Bài tập chọn deadline:* Nếu Bob cần tối đa `3h` để quan sát & chốt BTC, chọn $T_A = 12\text{h}, T_B = 10\text{h}$ (chênh `2h`) là **KHÔNG ĐỦ** — cần **$T_A > 13\text{h}$** kèm biên an toàn (và Alice cũng cần đủ biên an toàn trước `T_B`).
- **Khi 1 bên bỏ cuộc:**
  - Bob không khóa ETH $\to$ Alice không bao giờ lộ $s$, chờ hết $T_A$ lấy lại BTC.
  - Alice không lộ $s$ $\to$ Bob lấy lại ETH sau $T_B$, Alice lấy lại BTC sau $T_A$.
  - Alice đã lấy ETH $\to$ Bob thấy $s$ và lấy BTC trước $T_A$.
- **Bẫy 1 — `Publication ≠ Settlement` (Lộ bí mật trước khi chắc ăn!):** Khi Alice phát sóng (*broadcast*) giao dịch `claim(s)` vào mempool của Ethereum, **bí mật $s$ đã lộ ngay trước mắt cả thiên hạ** dù giao dịch ETH đó vẫn có thể thất bại, bị kiểm duyệt hoặc bị reorg! Nếu thế, **Bob lấy được BTC nhờ $s$ bị lộ, còn Alice trắng tay trên Ethereum!**
- **Bẫy 2 — Quyền chọn miễn phí (*Free Option*):** Sau khi cả hai đã khóa tiền, Alice đang nắm chiếc "vé miễn phí": tỷ giá biến động có lợi thì lộ $s$ chốt kèo, bất lợi thì bỏ mặc chờ refund — trong khi vốn của Bob bị giam cứng và cả hai tốn phí giao dịch. **Không mất vốn gốc $\neq$ không chịu thiệt hại kinh tế!**

### 9.4. Mua bán dữ liệu số Off-Chain: ZKCP vs FairSwap

- **Tại sao HTLC thuần THẤT BẠI khi bán file (*Wrong File Attack*)?** Alice muốn bán file `m` thỏa điều kiện $V(m)=1$ (vd $H(m)=d$). Nếu Alice gửi bản mã $c = \text{Enc}_k(m)$ kèm $h = H(k)$, rồi Bob khóa tiền theo `h`: Alice hoàn toàn có thể **mã hóa một file rác $m'$ ($V(m')=0$)** rồi lộ đúng khóa $k$! Hợp đồng trên chuỗi chỉ kiểm tra $H(k)=h$, không hề biết ruột bản mã là rác!

| Tiêu chí | ZKCP (*Zero-Knowledge Contingent Payment*) | FairSwap |
|---|---|---|
| **Thời điểm kiểm tra** | **Trước khi** người mua khóa tiền | **Sau khi** người bán tiết lộ khóa $k$ |
| **Loại bằng chứng** | **Validity proof (ZKP)** $\pi$ chứng minh: $\exists (m,k): c = \text{Enc}_k(m) \land H(k)=h \land V(m)=1$ | **Compact fraud proof** (Merkle proof chỉ mở **đúng 1 cổng logic bị tính sai** trong mạch đánh giá $V$) |
| **Vai trò on-chain** | Thanh toán có điều kiện (HTLC theo $h$) | Giữ tiền (escrow) & phân xử trong cửa sổ khiếu nại |
| **Đánh đổi lớn nhất** | **Chi phí sinh bằng chứng ZKP rất nặng** | **Phải chờ cửa sổ khiếu nại (*challenge window*)** & tự canh nộp khiếu nại kịp |

- **Ví dụ minh họa *Local Fraud Proof* của FairSwap:** Giả sử mạch kiểm tra $V$ có 1 cổng `AND` với dây cam kết `a = 1, b = 0, z = 1`. Khi giải mã ra thấy sai ($1 \land 0 \neq 1$), Bob **không cần đưa cả file gigabyte lên chuỗi** — chỉ cần gửi 3 giá trị mã hóa của `(a, b, z)` kèm **Merkle proof** đối chiếu với root đã cam kết! Hợp đồng giải mã đúng 3 giá trị, tính lại **đúng 1 cổng `AND`**, thấy sai thật là **hoàn tiền ngay cho Bob**!
- *Giới hạn chung:* Cả ZKCP lẫn FairSwap đều yêu cầu điều kiện $V(m)$ phải tính toán được (*computable*), đối mặt việc khóa $k$ công khai có thể giúp người thứ ba giữ bản mã `c` giải mã ké, và **không** giải quyết được giao hàng vật lý nếu thiếu bằng chứng số hóa đưa vào giao thức.

---

## Phụ lục A: Tờ công thức & Con số Vàng (*Cheat Sheet*)

| Chủ đề | Công thức / Ngưỡng cốt lõi | Ý nghĩa nhanh |
|---|---|---|
| **Đua block (Poisson)** | $\Pr = 1 - e^{-d/T}$ | Xác suất có block khác sinh ra trong độ trễ $d$ (minh họa) |
| **BFT cổ điển** | $n \ge 3f + 1,\; q = 2f + 1$ | Chịu tối đa $f$ lỗi Byzantine; giao quorum $\ge f + 1$ |
| **PoS trọng số cố định** | $2\alpha - 1 > \beta$ *(vd $\alpha = \frac{2}{3}, \beta < \frac{1}{3}$)* | Giao quorum chắc chắn có validator trung thực |
| **PoS 2 ngưỡng ($\alpha_1, \alpha_2$)** | $\alpha_1 + \alpha_2 > 1 + \beta$ | Điều kiện an toàn khi đổi ngưỡng quorum |
| **Casper FFG Accountability** | $W_{\text{slashable}} \ge W / 3$ | Trọng số tối thiểu vi phạm khi chốt 2 checkpoint xung đột |
| **Định luật Amdahl** | $S(k) = \frac{1}{\rho + (1-\rho)/k}$ | Giới hạn tăng tốc song song theo tỷ lệ xung đột $\rho$ |
| **Điểm nóng (Hotspot)** | $\Pr[\text{đụng độ}] = \sum_x \pi(x)^2$ | Xác suất 2 giao dịch ngẫu nhiên tranh chung 1 khóa |
| **Chi phí Abort (OCC)** | $M = 1 + a \cdot c_r$ | Tốc độ hiệu dụng giảm còn $\approx S(k)/M$ |
| **Timeline OPRollup** | $T_{\text{post}} + T_{\text{L1final}} + W_{\text{ch}}$ | Rút chậm vì chờ cửa sổ tranh chấp $W_{\text{ch}}$ |
| **Timeline zkRollup** | $T_{\text{prove}} + T_{\text{post}} + T_{\text{L1final}}$ | Rút nhanh ngay sau khi verify proof & chốt L1 |
| **Lấy mẫu DA (DAS)** | $s \ge \left\lceil \frac{\lambda \ln 2}{-\ln(1 - f)} \right\rceil$ | Số mẫu cần bốc để xác suất bỏ sót $< 2^{-\lambda}$ |
| **Lỗ hổng `xpub` (BIP-32)** | $k_p = k_i - \delta_i \pmod n$ | Biết `xpub` + 1 khóa con non-hardened = lộ khóa cha |
| **Atomic Swap (HTLC)** | $T_A > T_B$ *(kèm biên an toàn)* | Bob cần đủ thời gian thấy $s$ và chốt claim BTC |

---

## Phụ lục B: Từ điển Thuật ngữ "Bình dân học vụ" (*Glossary*)

- **Account Abstraction (ERC-4337):** Biến ví thành hợp đồng thông minh để tùy biến quy tắc ký, đổi khóa giữ nguyên địa chỉ và nhờ bên khác trả gas hộ.
- **Blob (EIP-4844):** "Gói dữ liệu tạm thời" giá rẻ trên lớp đồng thuận của Ethereum để các Rollup đăng dữ liệu L2.
- **Byzantine Fault:** Lỗi gian lận tùy ý (nói hai lời, giấu tin, gửi dữ liệu sai luật).
- **Compact Block:** Cách gửi block siêu gọn bằng mã ID giao dịch để bên nhận tự lắp từ mempool của mình.
- **Consensus (Đồng thuận):** Cách các máy tính xa lạ thống nhất chọn một lịch sử giao dịch duy nhất khi có đề xuất cạnh tranh.
- **Data Availability (DA):** Đảm bảo rằng dữ liệu đầy đủ của block/batch thực sự đã được công bố cho mọi người kiểm tra.
- **DAS (Data Availability Sampling):** Kỹ thuật chỉ bốc ngẫu nhiên vài mảnh nhỏ để kiểm chứng cả block lớn không bị giấu dữ liệu.
- **EOA (*Externally Owned Account*):** Tài khoản ví thường trên Ethereum, kiểm soát bằng đúng 1 cặp khóa bí mật/công khai.
- **Finality (Tính chốt):** Thời điểm một giao dịch được xem là vĩnh viễn, không còn bị lật lại (tất định trong BFT, xác suất trong PoW).
- **Fork (Phân nhánh):** Khi sổ cái tạm thời tách làm hai nhánh lịch sử khác nhau cùng hợp lệ.
- **Fraud Proof:** Bằng chứng "bắt quả tang" một kết quả đã nộp là sai (dùng trong OPRollup và FairSwap).
- **Gap Limit:** Số lượng địa chỉ trống liên tiếp tối đa mà ví chịu quét khi khôi phục trước khi dừng lại.
- **Gas:** Đơn vị đo chi phí tính toán, lưu trữ và băng thông để chặn lạm dụng/DoS.
- **Hash (Hàm băm):** "Máy xay vân tay số" biến mọi dữ liệu thành mã độ dài cố định, không thể đoán ngược.
- **HD Wallet (BIP-32/39):** Ví cây sinh ra vô số chìa khóa con cháu từ duy nhất 1 cụm 12/24 từ sao lưu.
- **HTLC:** Hợp đồng khóa tiền bằng 2 ổ khóa: mã băm bí mật (*hashlock*) và thời gian hết hạn (*timelock*).
- **Liveness:** Lời hứa rằng sổ cái luôn tiếp tục tạo block mới và xử lý được giao dịch.
- **Mempool:** "Phòng chờ" chứa các giao dịch hợp lệ vừa gửi nhưng chưa được đưa vào block.
- **Merkle Tree:** Cây băm giúp chứng minh 1 giao dịch nằm trong block chỉ với rất ít dữ liệu ($O(\log N)$).
- **MPC / Threshold Signing:** Nhiều bên cùng giữ mảnh khóa và ký chung mà không bao giờ ghép khóa hoàn chỉnh ở 1 nơi.
- **Multisig:** Chính sách bắt buộc đủ số người ký (vd 2 trên 3) thì giao dịch mới được chuỗi chấp thuận.
- **Nonce:** Số thứ tự dùng 1 lần để chống kẻ xấu gửi lặp lại (*replay*) cùng một giao dịch cũ.
- **OCC (Optimistic Concurrency Control):** Chiến lược cứ chạy song song trước, nếu phát hiện đụng độ dữ liệu thì hủy và chạy lại.
- **Paymaster:** "Nhà tài trợ" trả hộ phí gas trong kiến trúc ERC-4337.
- **Permit (ERC-2612):** Chữ ký off-chain không tốn gas để cấp quyền rút token (*allowance*) cho một địa chỉ khác.
- **PoLC (*Proof of Lock Change*):** Bằng chứng $2f+1$ phiếu `prevote` trong Tendermint dùng để khóa hoặc đổi khóa.
- **Quorum / QC:** Nhóm đủ số phiếu tối thiểu ($q$); *Quorum Certificate* là tờ biên lai gom các chữ ký đó.
- **Rollup (L2):** Giải pháp mở rộng đưa việc chạy giao dịch ra ngoài, rồi nộp tóm tắt và bằng chứng về L1 chốt sổ.
- **Safety:** Lời hứa rằng các nút trung thực không bao giờ chốt 2 lịch sử xung đột nhau.
- **Seed Phrase (Mnemonic):** Cụm 12 hoặc 24 từ khóa gốc dùng để khôi phục toàn bộ ví HD.
- **Sequencer:** Thành phần gom và xếp thứ tự giao dịch trên Layer 2.
- **Session Key:** Khóa phụ tạm thời bị giới hạn chặt quyền, hạn mức và thời hạn dùng.
- **Sharding:** Chia nhỏ dữ liệu (DA Sharding) hoặc chia nhỏ việc xử lý giao dịch (Execution Sharding) ra nhiều phần song song.
- **SIWE (ERC-4361):** Chuẩn "Đăng nhập bằng Ethereum" bằng cách ký một thách thức (`nonce`) từ server.
- **Slashing:** Hình phạt cắt mất tiền cọc (*stake*) khi bắt được bằng chứng validator gian lận.
- **UTXO:** Mô hình "tiền mặt tờ lẻ" của Bitcoin — mỗi giao dịch tiêu thụ tờ cũ và tạo tờ mới (kèm tiền thừa).
- **Validity Proof / ZKP:** Bằng chứng toán học chứng minh kết quả đã tính đúng 100% mà không cần làm lại hay lộ bí mật (dùng trong zkRollup và ZKCP).
- **Weak Subjectivity:** Nhu cầu có 1 checkpoint gần đây đáng tin khi máy mới đồng bộ mạng PoS để tránh bị lừa bởi *long-range fork*.
- **xpub:** Khóa công khai mở rộng — dùng sinh địa chỉ nhận tiền online mà không lộ quyền ký (nhưng **tuyệt đối không để lộ kèm 1 khóa con!**).

---

## Phụ lục C: 12 Hiểu lầm Kinh điển Người mới hay Mắc phải

1. **"Tiền nằm trong app ví / ví cứng của tôi."** $\to$ **Sai!** Tiền nằm trên sổ cái Blockchain; ví chỉ giữ chìa khóa điều khiển.
2. **"Merkle proof chứng minh giao dịch đó hợp lệ và đã chốt vĩnh viễn."** $\to$ **Sai!** Nó chỉ chứng minh giao dịch *có mặt* trong một Merkle root đã xác thực.
3. **"Chữ ký hợp lệ nghĩa là giao dịch được phép chạy."** $\to$ **Sai!** Xác thực (*authentication*) $\neq$ Ủy quyền (*authorization*) — còn phải qua kiểm tra vai trò, nonce, domain, số dư và chính sách!
4. **"Gỡ app ví, ngắt kết nối dApp hoặc khôi phục seed sẽ hủy quyền rút token độc hại."** $\to$ **Sai!** Allowance nằm trên hợp đồng token on-chain; bắt buộc phải gửi giao dịch `revoke` on-chain.
5. **"Tờ Permit có `deadline` 5 phút nghĩa là 5 phút sau quyền rút token tự hết hạn."** $\to$ **Sai!** `deadline` chỉ giới hạn thời gian *nộp* permit; một khi đã nộp thành công, allowance tồn tại cho đến khi bị dùng hết hoặc bị thu hồi!
6. **"Bị mất điện thoại, tôi recovery đổi `owner` xong là an toàn 100%."** $\to$ **Sai!** `Session key`, `token allowance`, và `web session` trên backend vẫn còn sống nếu không thu hồi riêng.
7. **"Pipelining (xếp tầng) làm mỗi block được chốt nhanh hơn."** $\to$ **Sai!** Nó tăng thông lượng (*throughput*), nhưng mỗi block riêng lẻ vẫn phải đi qua đủ các chặng chứng nhận trước khi chốt.
8. **"Có $W/3$ trọng số *slashable* trong Casper FFG nghĩa là $W/3$ tiền chắc chắn bị đốt sạch."** $\to$ **Sai!** Đó là lượng trọng số *bị phát hiện vi phạm*; tiền thực bị đốt phụ thuộc luật phạt, cửa sổ rút tiền và bằng chứng có lên chuỗi hay không.
9. **"Chuyển tiền `L2 -> L1` hay giữa hai blockchain là nguyên tử mặc định."** $\to$ **Sai!** Giao tiếp xuyên miền luôn **bất đồng bộ** — phải chờ finality, chứng minh hoặc dùng HTLC kèm cơ chế xử lý lỗi.
10. **"Chỉ cần mua ví cứng là không bao giờ mất tiền."** $\to$ **Sai!** Nếu bạn *blind-sign* (ký mù) hoặc ký nhầm `approve` / `permit` độc hại, ví cứng vẫn ngoan ngoãn ký hộ kẻ lừa đảo!
11. **"Tôi vừa bấm gửi `claim(s)` trong Atomic Swap nghĩa là tôi đã cầm chắc ETH rồi."** $\to$ **Sai!** *Publication $\neq$ Settlement* — phát giao dịch là đã lộ bí mật $s$ ngay trong mempool dù giao dịch có thể fail hoặc bị reorg!
12. **"Cứ phạt tiền nặng là hệ thống an toàn tuyệt đối."** $\to$ **Sai!** Động lực kinh tế chỉ tăng chi phí và răn đe, **không bao giờ thay thế** được chứng minh an toàn mật mã và đồng thuận (*Safety*).
