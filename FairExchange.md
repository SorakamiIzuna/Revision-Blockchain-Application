# Fair Exchange and Atomic Swaps (Trao đổi công bằng & Hoán đổi nguyên tử)

> **Nguồn:** `FairExchange.pdf` (39 slides) | **Môn học:** Blockchain and Applications (FIT - HCMUS)

## 1. Mục tiêu / Tổng quan
- Định nghĩa bài toán **Trao đổi công bằng (Fair Exchange)**, ba thuộc tính (**Correctness**, **Fairness**, **Timeliness**), và lý do không thể đạt strong fairness tổng quát trong mô hình 2 bên thuần túy (**Last-Message Problem**).
- Phân biệt vai trò của **Trusted Third Party (TTP)**, **blockchain escrow**, hoán đổi **cùng chuỗi (same-chain atomic exchange)** và **xuyên chuỗi (cross-chain atomic swaps)**.
- Thiết kế **HTLC (Hash Time-Locked Contract)** và quy tắc chọn thời hạn **`T_A > T_B`**, kèm các tấn công thực tế (bằng deadline, lộ bí mật khi tx chưa chốt, **free option**).
- Giải quyết bài toán bán dữ liệu số off-chain: **ZKCP** (*validity proof* trước khi khóa tiền) vs **FairSwap** (*compact fraud proof* sau khi giải mã).

---

## 2. Bài toán Fair Exchange & Rào cản căn bản

### 2.1. Ba thuộc tính bảo mật
Hai bên Alice (`x`) và Bob (`y`) muốn trao đổi sao cho chỉ có 2 kết cục an toàn: **Success** (Alice nhận `y`, Bob nhận `x`) hoặc **Safe abort** (không ai nhận đồ của bên kia).
- **Correctness:** Nếu cả hai tuân thủ giao thức với vật phẩm hợp lệ, trao đổi thành công.
- **Fairness:** Nếu bên gian lận lấy được vật phẩm của bên trung thực, bên trung thực **vẫn lấy được vật phẩm đã thỏa thuận** mà không cần bên gian lận hợp tác thêm.
- **Timeliness:** Bên trung thực đạt được kết cục an toàn trong thời gian hữu hạn mà không phải chờ mãi mãi (dưới các giả định hệ thống).

### 2.2. Last-Message Problem & Vai trò Blockchain
- **Last-Message Problem:** Xét thời điểm **đầu tiên** một bên nhận được vật phẩm của bên kia — nếu bên kia còn chờ thêm 1 thông điệp nữa, bên thứ nhất có thể dừng gửi ngay lúc đó. Mã hóa/xác thực không ép được một bên gửi tin.
- Hệ quả (**Pagnia–Gärtner**): Không có giao thức *strong fair exchange* tổng quát trong mô hình truyền tin 2 bên tiêu chuẩn nếu thiếu giả định bổ sung hoặc bên thứ ba tin cậy (**TTP**).
- *Phân biệt cốt lõi:* **Cam kết (Commitment)** và **ZKP** chỉ giúp biết vật phẩm **hợp lệ**, *không* tự đảm bảo hai bên đều nhận được đầu ra (**biết hợp lệ $\neq$ lấy được vật phẩm**).
- **Giải pháp bằng TTP / Blockchain:**
  - *TTP / Escrow:* Giữ cả hai vật phẩm rồi nhả đồng thời (trong *optimistic fair exchange*, chỉ gọi TTP khi có tranh chấp).
  - *Smart contract (blockchain):* Chuyển niềm tin từ một người vận hành sang mã contract và giả định bảo mật của sổ cái.
  - *Same-chain atomic swap:* Một giao dịch duy nhất thực hiện cả hai chuyển khoản hoặc revert toàn bộ *(chú ý: phí giao dịch vẫn có thể bị trừ)*.
  - *Cross-chain:* Hai chuỗi độc lập không chia sẻ state/tx và không thể trực tiếp revert nhau -> cần giao thức liên kết điều kiện (**HTLC**).

---

## 3. HTLC & Hoán đổi nguyên tử xuyên chuỗi (Cross-Chain Atomic Swaps)

### 3.1. Hashlock & Timelock
- **Hashlock:** Chọn bí mật entropy cao $s$, tính $h = H(s)$; chỉ ai đưa được tiền ảnh $s'$ thỏa $H(s') = h$ mới nhận tài sản.
- **Timelock:** Cho phép người gửi gọi **refund** sau thời hạn $T$ (tránh khóa chết tài sản nếu $s$ không bao giờ lộ). *Lưu ý:* refund là một giao dịch phải được gửi & xác nhận, không tự động.
- **Logic hợp đồng HTLC `(A, B, v, h, T)`:**
  - `claim(s)`: yêu cầu `state == Locked`, `caller == B`, `time < T`, `H(s) == h` -> `state = Claimed`, chuyển `v` cho `B`.
  - `refund()`: yêu cầu `state == Locked`, `caller == A`, `time >= T` -> `state = Refunded`, trả `v` cho `A`.
  - *(Lưu ý trên Bitcoin: timelock refund mở thêm đường chi tiêu cạnh tranh chứ không vô hiệu hóa đường claim.)*

### 3.2. Quy trình Cross-Chain Swap (`1 BTC` của Alice $\leftrightarrow$ `10 ETH` của Bob)
```
Alice chọn s, gửi h = H(s) cho Bob  (cùng h, nhưng T_A > T_B)
1. Alice khóa 1 BTC trên Bitcoin   (h, T_A)
2. Bob kiểm tra BTC lock & finality -> khóa 10 ETH trên Ethereum (h, T_B)
3. Alice kiểm tra ETH lock & finality -> claim 10 ETH bằng s  (làm lộ s!)
4. Bob quan sát s trên Ethereum -> claim 1 BTC bằng s trước T_A
```

### 3.3. Ràng buộc deadline, Tấn công & Giới hạn thực tế
- **Tại sao bắt buộc $T_A > T_B$?** Alice có thể đợi sát `T_B` mới claim ETH; Bob cần khoảng phản ứng **$T_A - T_B$** đủ dài để quan sát $s$ và chốt giao dịch claim BTC (kèm biên an toàn).
  - *Tấn công deadline bằng nhau ($T_A = T_B = T$):* Alice claim ETH sát `T` -> claim BTC của Bob chốt không kịp -> Alice gọi `refund` lấy lại BTC -> Alice ăn cả ETH lẫn BTC.
  - *Bài tập chọn deadline:* $T_A = 12\text{h}, T_B = 10\text{h}$ (chênh `2h`) **không đủ** nếu Bob cần tối đa `3h` quan sát & chốt BTC -> cần **$T_A > 13\text{h}$** kèm biên an toàn (và Alice cũng cần đủ biên an toàn trước `T_B`).
- **Xử lý khi 1 bên bỏ cuộc:**
  - Bob không khóa ETH -> Alice không lộ $s$, refund BTC sau $T_A$.
  - Alice không lộ $s$ -> Bob refund ETH sau $T_B$, Alice refund BTC sau $T_A$.
  - Alice claim ETH -> Bob học $s$ và claim BTC trước $T_A$.
- **Khoảng trống giữa lý thuyết & chuỗi thực tế — *Publication $\neq$ Settlement*:**
  - Khi Alice broadcast `claim(s)` lên mempool, **$s$ đã bị lộ công khai** dù giao dịch ETH có thể thất bại, bị kiểm duyệt hoặc bị reorg! Nếu vậy, **Bob lấy được BTC bằng $s$ bị lộ trong khi Alice không nhận được ETH**.
- **Economic Fairness & Free Option:** Sau khi cả hai đã khóa tiền, Alice nắm **quyền chọn miễn phí (*free option*)** — tỷ giá có lợi thì lộ $s$ chốt giao dịch, bất lợi thì bỏ mặc chờ refund, trong khi vốn Bob bị giam và cả hai tốn phí giao dịch. *Không mất vốn gốc $\neq$ không chịu thiệt hại kinh tế.*

---

## 4. Mua bán dữ liệu số Off-Chain: ZKCP vs FairSwap

### 4.1. Tại sao HTLC thuần bị lỗi? (*Attack: The Wrong File*)
- Alice muốn bán file `m` thỏa điều kiện $V(m) = 1$ (VD: $H(m) = d$). Nếu Alice chỉ gửi bản mã $c = \text{Enc}_k(m)$ và $h = H(k)$, Bob khóa tiền theo `h`:
- Alice có thể mã hóa **file rác $m'$ ($V(m') = 0$)** thành $c = \text{Enc}_k(m')$, rồi lộ đúng khóa $k$ để lấy tiền. **Hợp đồng chỉ kiểm tra $H(k) = h$, không kiểm tra nội dung bản mã!**

### 4.2. So sánh ZKCP vs FairSwap

| Tiêu chí | ZKCP (Zero-Knowledge Contingent Payment) | FairSwap |
|---|---|---|
| **Thời điểm kiểm tra** | **Trước khi** khóa tiền | **Sau khi** người bán tiết lộ khóa $k$ |
| **Bằng chứng chính** | **Validity proof (ZKP)** $\pi$ chứng minh: $\exists (m,k): c = \text{Enc}_k(m) \land H(k) = h \land V(m) = 1$ | **Compact fraud proof** (Merkle proof chỉ mở **1 cổng logic sai** trong mạch đánh giá $V$) |
| **Vai trò on-chain** | Thanh toán có điều kiện (HTLC theo $h$) | Escrow & giải quyết tranh chấp trong cửa sổ khiếu nại |
| **Chi phí / Đánh đổi** | **Chi phí sinh proof (ZKP) cao** | **Độ trễ challenge window** & phải giám sát nộp khiếu nại kịp thời |

- **Ví dụ Local Fraud Proof trong FairSwap:** Mạch $V$ có 1 cổng `AND` với dây cam kết `a = 1, b = 0, z = 1`. Sau giải mã, Bob phát hiện $z \neq (a \land b)$ -> chỉ mở 3 giá trị mã hóa này kèm **Merkle proof** đối chiếu với root đã cam kết; contract giải mã, tính lại **đúng 1 cổng AND** và hoàn tiền cho Bob mà không phải chạy lại cả file/mạch.
- *Lưu ý chung:* Cả hai đều cần vị từ $V(m)$ tính toán được (*computable*) và giả định công bố khóa công khai có thể cho phép bên thứ ba có `c` cũng giải mã được. Không giải quyết được giao hàng vật lý nếu thiếu bằng chứng số đưa vào giao thức.

---

## Tóm tắt nhanh (Key Takeaways)
1. **Fair Exchange** gồm 3 thuộc tính: **Correctness**, **Fairness**, **Timeliness**; **Last-Message Problem** chứng tỏ giao thức 2 bên thuần túy không đạt strong fairness tổng quát.
2. **Same-chain swap** dùng tính nguyên tử của 1 transaction; **Cross-chain swap** dùng **HTLC** (cùng $h$, nhưng bắt buộc **$T_A > T_B$** với biên an toàn đủ lớn cho quan sát & finality).
3. Trên chuỗi thực, **công bố bí mật $s \neq$ giao dịch claim đã chốt (settled)** — Alice không được lộ $s$ sát hạn `T_B`; và HTLC luôn mang rủi ro **free option / phí / khóa vốn**.
4. HTLC thuần **không bán file số an toàn** (chỉ chứng minh $H(k)=h$, dễ bị lừa file rác $m'$).
5. **ZKCP** kiểm tra *trước* bằng **ZKP validity proof** (tốn phí prove); **FairSwap** kiểm tra *sau* bằng **Merkle fraud proof** trên đúng 1 cổng sai (tốn challenge window & giám sát).
