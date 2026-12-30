/* global window */
(function () {
  "use strict";

  const L5_FE = [
    {
      id: "lecture-5-1",
      shortLabel: "I",
      navTitle: "Part I: Ví HD & Custody",
      navSub: "Lecture5-PartI.md",
      title: "Lecture 5 (Part I): Khóa, Ví HD và quyền lưu ký (Custody)",
      summary: "Phân biệt xác thực với ủy quyền chi tiêu, hiểu kiến trúc ví HD (BIP-39/BIP-32/BIP-44/BIP-84), lỗ hổng xpub + khóa con, gap limit, ví cứng, ERC-20 approve và miền lỗi độc lập.",
      source: "Lecture5-PartI.md (48 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Ví không hề đựng tiền!",
      analogyText: "Tiền của bạn luôn nằm trên cuốn sổ cái Blockchain. App ví chỉ là chùm chìa khóa và cây bút ký lệnh: gỡ app ví hay đổi điện thoại không làm đổi số dư trên chuỗi. Nhưng kẻ nào sao chép được chìa khóa (hoặc lừa bạn ký nhầm một giấy ủy quyền rút tiền) sẽ lấy sạch tài sản!",
      sections: [
        {
          heading: "Địa chỉ, Ethereum vs Bitcoin và chống Replay",
          html: `
            <p>Quy trình ủy quyền: <code>Wallet (soạn yêu cầu) -> Signer (ký) -> Verifier (kiểm chữ ký + state S) -> Ledger (cập nhật state)</code>.</p>
            <ul>
              <li><strong>Ethereum EOA:</strong> Từ khóa công khai không nén <code>Q = (x, y)</code> (64 byte, bỏ prefix), địa chỉ 20 byte là <code>A = last20(Keccak256(x || y))</code>. Chuẩn <strong>EIP-55</strong> dùng hoa/thường làm checksum phát hiện gõ sai (không đổi 20 byte nền và không xác thực chủ sở hữu).</li>
              <li><strong>Ví dụ EOA:</strong> Alice có <code>3 ETH, nonce = 7</code>, gửi <code>1 ETH</code> (phí <code>0.002 ETH</code>, kèm <code>chain ID</code> EIP-155) -> còn <code>1.998 ETH, nonce = 8</code>. Gửi lại tx cũ thất bại ở kiểm tra <code>nonce</code> dù chữ ký vẫn hợp lệ toán học. <em>Contract account</em> cũng 20 byte nhưng mã code quyết định quyền ủy quyền.</li>
              <li><strong>Bitcoin (UTXO):</strong> Chi tiêu output cũ và tạo output người nhận + <strong>change output</strong> (khi khôi phục phải quét cả nhánh nhận lẫn nhánh change). <strong>P2WPKH</strong> (hash public key) khác <strong>P2WSH</strong> (hash script, hỗ trợ đa chữ ký); tiền tố <code>bc1q</code> không tự phân biệt hai loại.</li>
            </ul>
            <div class="formula-strip">Accept(m, σ, S) = Verify(pk, m, σ) ∧ Policy(pk, m, S)</div>
            <p><strong>Lỗi Replay điển hình:</strong> Hợp đồng chấp nhận chữ ký <code>Pay(Bob, 50)</code> mà không ghi nhận đã dùng -> relayer gửi lại nhiều lần rút sạch tiền. Bảng 4 thành phần bảo vệ:</p>
            <div class="table-wrap">
              <table class="data-table">
                <caption>4 thành phần bắt buộc trong yêu cầu Pay(recipient, amount, nonce, deadline)</caption>
                <thead>
                  <tr><th scope="col">Thành phần</th><th scope="col">Mục đích bảo vệ</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row"><code>recipient, amount</code></th><td>Ràng buộc hiệu ứng thực thi (hợp đồng phải dùng đúng giá trị đã ký, không lấy từ caller).</td></tr>
                  <tr><th scope="row"><code>nonce</code></th><td>Ràng buộc 1 lần dùng; kiểm tra và tiêu thụ nguyên tử cùng lúc thanh toán.</td></tr>
                  <tr><th scope="row"><code>domain</code> (EIP-712)</th><td>Ràng buộc <code>chain ID</code> và <code>verifying contract</code> để chống cross-contract/cross-chain replay.</td></tr>
                  <tr><th scope="row"><code>deadline</code></th><td>Giới hạn thời gian nộp lệnh (riêng deadline vẫn cho phép replay nhiều lần trước hạn!).</td></tr>
                </tbody>
              </table>
            </div>
            <p><em>Bài học (Incomplete Payment Request):</em> Chỉ ký <code>Pay(amount, nonce)</code> mà lấy <code>recipient</code> từ caller và thiếu <code>domain</code> -> relayer vừa <strong>tráo người nhận (recipient substitution)</strong>, vừa <strong>cross-contract replay</strong>. Lưu ý EIP-712 chỉ giúp hiển thị typed data, không tự kiểm tra nonce hay policy.</p>
          `
        },
        {
          heading: "Ví HD (BIP-39 -> BIP-32), hardened và lỗ hổng xpub",
          html: `
            <div class="formula-strip">Entropy + Checksum -> BIP-39 Mnemonic (12/24 từ) --(+ Passphrase, PBKDF2)--> 64-byte Seed --(BIP-32)--> Khóa con</div>
            <ul>
              <li><strong>Phân biệt 3 khái niệm hay nhầm:</strong> <em>Mnemonic checksum</em> phát hiện gõ sai từ (không mã hóa backup). <em>BIP-39 passphrase</em> đi thẳng vào PBKDF2 (gõ sai sinh ví hợp lệ khác, không báo lỗi; passphrase yếu không cứu nếu mnemonic lộ). <em>Wallet password/PIN</em> chỉ bảo vệ thiết bị cục bộ.</li>
              <li><strong>Extended keys:</strong> Private <code>(k, c)</code>, Public <code>(K, c)</code> với <code>K = kG</code>, <code>c</code> là chain code (công khai trong <code>xpub</code> sau khi chia sẻ!).</li>
              <li><strong>Non-hardened (chỉ số i không có '):</strong> Tính <code>δ_i</code> từ <code>HMAC(c_p, K_p || i)</code>; <code>k_i = (k_p + δ_i) mod n</code>, <code>K_i = K_p + δ_i G</code>. Máy chủ online dùng <code>xpub</code> sinh địa chỉ nhận (<code>K_i</code>), ví offline giữ <code>k_i</code>.</li>
            </ul>
            <div class="callout-warn"><strong>Lỗ hổng lộ xpub + 1 khóa con k_i:</strong> Kẻ xấu có <code>(K_p, c_p)</code> từ <code>xpub</code> -> tính lại <code>δ_i</code> -> khôi phục khóa cha <strong><code>k_p = k_i - δ_i (mod n)</code></strong>. Vì biết cả <code>c_p</code>, kẻ tấn công chiếm trọn mọi khóa con cháu (cả nhánh change và địa chỉ tương lai)!</div>
            <ul>
              <li><strong>Hardened (ký hiệu '):</strong> Đưa <code>k_p</code> vào HMAC -> <code>xpub</code> cha không thể suy ra nhánh con.</li>
              <li><strong>Đọc BIP-84:</strong> <code>m / 84' / 0' / 0' / 0 / 17</code>: <code>84'</code> native SegWit | <code>0'</code> coin type Bitcoin (khác chain ID Ethereum) | <code>0'</code> Account 0 (biên hardened) | <code>0</code> nhánh nhận (<code>1</code> change) | <code>17</code> index.</li>
              <li><em>Bài học (Scope of Key Leak):</em> Lộ <code>xpub</code> của <code>m/84'/0'/0'</code> + private key <code>m/84'/0'/0'/0/17</code> -> mất trọn Account <code>0'</code>, nhưng bị chặn ở biên hardened nên an toàn Account <code>1'</code>. Xóa key đã lộ không thu hồi được quyền ký: bắt buộc chuyển tiền ngay!</li>
            </ul>
          `
        },
        {
          heading: "Khôi phục ví, Gap Limit và Lưu ký chia sẻ (Custody)",
          html: `
            <ul>
              <li><strong>4 bước bắt buộc khi khôi phục:</strong> (1) Đúng Seed (+ passphrase); (2) Đúng path: <strong>BIP-44</strong> (<code>m/44'/0'/a'</code>) là P2PKH legacy khác <strong>BIP-84</strong> (<code>m/84'/0'/a'</code>) là P2WPKH native SegWit; (3) Đúng script/descriptor (<code>xpub</code> tự nó không đặc tả script, cần <code>ypub/zpub</code> hoặc <strong>BIP-380</strong> <code>wpkh(X/0/*)</code>); (4) Quét đủ nhánh receiving và change.</li>
              <li><strong>Gap Limit:</strong> Quét dừng sau 20 địa chỉ liên tiếp chưa dùng -> nếu có giao dịch ở <code>index 5</code> và <code>index 27</code> (<code>6..26</code> trống), ví dừng ở <code>25</code> và bỏ sót <code>27</code>!</li>
              <li><strong>Hardware Wallet Trust Boundary:</strong> Ví cứng phải tự parse và hiển thị trường quyết định hiệu ứng trước khi ký. <em>Blind-signing</em> làm mất khả năng đối chiếu ý định.</li>
              <li><strong>ERC-20 Approval không cần trộm khóa:</strong> Ký <code>approve(Mallory, 1000)</code> -> Mallory gọi <code>transferFrom(Alice, Mallory, 800)</code>. Ngắt dApp hay khôi phục seed không xóa allowance -> phải gọi <code>revoke</code> on-chain.</li>
            </ul>
            <div class="table-wrap">
              <table class="data-table">
                <caption>So sánh 4 cơ chế thực thi chính sách chi tiêu</caption>
                <thead>
                  <tr><th scope="col">Cơ chế</th><th scope="col">Nơi thực thi</th><th scope="col">Hệ quả / Đặc điểm</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row">On-chain Multisig (2-of-3)</th><td>Script / account contract</td><td>Chuỗi trực tiếp từ chối dưới ngưỡng; chống trùng người ký.</td></tr>
                  <tr><th scope="row">Threshold Signing (MPC)</th><td>Các bên giữ share off-chain</td><td>Không tái tạo khóa đầy đủ khi ký; chuỗi chỉ thấy 1 chữ ký thường (Schnorr khác ECDSA).</td></tr>
                  <tr><th scope="row">Split Backup</th><td>Thiết bị khi tái tạo</td><td>Khi ghép lại, thiết bị đó có toàn quyền ký.</td></tr>
                  <tr><th scope="row">Wallet UI Limit</th><td>Ứng dụng ví</td><td>Yếu: đường ký khác có thể vượt mặt (bypass) UI.</td></tr>
                </tbody>
              </table>
            </div>
            <p><strong>Miền lỗi độc lập (Failure domains):</strong> Bài học <em>Treasury 2-of-3</em>: Alice &amp; Bob lưu backup dưới cùng 1 admin cloud công ty và có 1 emergency admin đổi signer set không cần quorum -> admin cloud gom 2 khóa, emergency admin vượt mặt 2-of-3. Phải tách backup độc lập và dùng quorum cho recovery.</p>
          `
        }
      ],
      lab: {
        id: "lab-bip84-leak",
        title: "Thực hành: Phạm vi lộ khóa BIP-84 và mô phỏng Gap Limit",
        desc: "Kiểm tra hậu quả khi lộ xpub + 1 khóa con non-hardened, hoặc chuyển sang tab Gap Limit để thấy vì sao tiền ở index 27 bị bỏ sót."
      },
      quiz: [
        {
          q: "Kẻ xấu có xpub của m/84'/0'/0' và khóa con m/84'/0'/0'/0/17. Vùng nào bị chiếm?",
          options: [
            "Chỉ địa chỉ 17.",
            "Toàn bộ Account 0' (kể cả nhánh change và tương lai), nhưng Account 1' vẫn an toàn nhờ biên hardened.",
            "Tất cả mọi account của seed.",
            "Không vùng nào nếu xóa file chứa khóa 17."
          ],
          correct: 1,
          explain: "Từ xpub (chứa c_p) và 1 khóa con non-hardened, kẻ tấn công suy ngược k_p = k_i - δ_i (mod n) lên tới account 0', dừng ở biên hardened."
        },
        {
          q: "Điều gì xảy ra nếu gõ sai BIP-39 passphrase khi khôi phục ví?",
          options: [
            "Checksum từ chối báo lỗi ngay.",
            "Hàm PBKDF2 sinh ra một ví hợp lệ khác hoàn toàn (thường thấy số dư 0).",
            "Khóa tài khoản vĩnh viễn.",
            "Tự động mở ví không passphrase."
          ],
          correct: 1,
          explain: "Passphrase đi thẳng vào PBKDF2; không có check báo sai passphrase, chỉ mở ra seed khác."
        },
        {
          q: "Trong yêu cầu thanh toán off-chain, nếu chỉ ký Pay(amount, nonce) mà lấy recipient từ caller và thiếu domain EIP-712, hai tấn công nào xảy ra?",
          options: [
            "Eclipse và Sybil.",
            "Recipient substitution (tráo người nhận) và cross-contract replay.",
            "Surround vote và Long-range fork.",
            "Wrong File Attack."
          ],
          correct: 1,
          explain: "Không ký recipient cho phép relayer tự điền địa chỉ của mình; thiếu domain cho phép replay sang hợp đồng khác."
        },
        {
          q: "Ví Bitcoin mặc định có gap limit = 20. Nếu có giao dịch ở index 5 và index 27 (6..26 trống), chuyện gì xảy ra?",
          options: [
            "Tìm thấy cả 2 giao dịch.",
            "Dừng quét ở index 25 và bỏ sót giao dịch ở index 27.",
            "Tự chuyển tiền sang BIP-44.",
            "Báo lỗi sai checksum."
          ],
          correct: 1,
          explain: "Gặp 20 địa chỉ trống liên tiếp (6..25) trình quét dừng lại nên không thấy index 27."
        },
        {
          q: "Vì sao ERC-20 approve(Mallory, 1000) có thể làm mất tiền mà không cần trộm private key?",
          options: [
            "Vì ví cứng tự gửi seed cho Mallory.",
            "Vì Mallory gọi transferFrom on-chain rút token theo allowance; ngắt dApp hay khôi phục seed không xóa allowance.",
            "Vì EIP-55 bị lỗi.",
            "Vì nonce tự đặt về 0."
          ],
          correct: 1,
          explain: "Allowance lưu trên hợp đồng token; bắt buộc gửi giao dịch revoke/giảm allowance on-chain."
        },
        {
          q: "Đâu là lỗ hổng trong ví dụ Treasury 2-of-3 có 2 backup trên cùng 1 admin cloud công ty và 1 emergency admin đổi signer đơn phương?",
          options: [
            "Dùng quá nhiều chữ ký.",
            "Vi phạm độc lập miền lỗi (admin cloud gom 2 khóa) và có cửa sau vượt mặt quorum 2-of-3.",
            "Không dùng ví UI limit.",
            "Thiếu hàm băm."
          ],
          correct: 1,
          explain: "Chính sách chỉ mạnh bằng con đường yếu nhất có thể ủy quyền (kể cả recovery và admin reset)."
        }
      ]
    },
    {
      id: "lecture-5-2",
      shortLabel: "II",
      navTitle: "Part II: ERC-4337 & dApp",
      navSub: "Lecture5-PartII.md",
      title: "Lecture 5 (Part II): Smart Accounts, ERC-4337 và xác thực dApp",
      summary: "Tách địa chỉ khỏi khóa ký, nắm luồng UserOp -> Bundler -> EntryPoint -> Paymaster, bẫy ngân sách V1/V2/E1/E2, SIWE, ERC-2612 Permit, Passkeys (WebAuthn) và kiểm kê sau recovery.",
      source: "Lecture5-PartII.md (43 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Tài khoản ngân hàng lập trình được",
      analogyText: "Tài khoản ví thường (EOA) như két sắt chìa đồng: mất chìa là hết cứu. Smart Account tách địa chỉ tài khoản khỏi chìa khóa ký: bạn có thể đặt hạn mức ngày, cho app tài trợ phí gas, đăng nhập bằng vân tay Passkey, và đổi chìa mới nếu mất điện thoại mà vẫn giữ nguyên địa chỉ A!",
      sections: [
        {
          heading: "Smart Accounts, EIP-7702, ERC-1271 và kiến trúc ERC-4337",
          html: `
            <ul>
              <li><strong>EIP-7702:</strong> Cho phép EOA ủy quyền thực thi cho mã code; lưu ý khóa EOA gốc vẫn giữ quyền lực và phải nằm trong mô hình đe dọa.</li>
              <li><strong>ERC-1271 (<code>isValidSignature(hash, signature)</code>):</strong> Giao diện read-only để dịch vụ off-chain xác minh chữ ký contract account (khác <code>validateUserOp</code> của ERC-4337).</li>
              <li><strong>Luồng ERC-4337:</strong> <code>Wallet --(UserOp)--> Bundler --(transaction)--> EntryPoint --(sponsor check)--> Paymaster &amp; Smart Account A --> Target Contract</code>.</li>
              <li><strong>Trường chính của UserOperation:</strong> <code>sender</code> (địa chỉ A, không phải khóa ký), <code>callData</code>, <code>nonce</code>, gas/fee limits, <code>signature</code> (ràng buộc cả call, nonce, fee limits, chain ID và EntryPoint).</li>
            </ul>
            <div class="callout-warn"><strong>Thứ tự bắt buộc trong EntryPoint (vd v0.8.0):</strong> Validation toàn bundle chạy trước Execution -> với 2 thao tác, thứ tự luôn là <strong><code>V1, V2, E1, E2</code></strong>. Transaction receipt báo <code>included</code> KHÔNG đồng nghĩa mọi UserOp đều thành công!</div>
            <div class="table-wrap">
              <table class="data-table">
                <caption>3 kết cục khác nhau của 1 UserOperation</caption>
                <thead>
                  <tr><th scope="col">Kết quả</th><th scope="col">Điều xảy ra</th><th scope="col">Hệ quả</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row">Validation fails</th><td>Sai chữ ký, nonce hoặc prefunding.</td><td>Bundler nên loại; lỗi validate on-chain có thể revert cả bundle.</td></tr>
                  <tr><th scope="row">Execution reverts</th><td>Qua validate nhưng call nội bộ lỗi.</td><td><strong>Vẫn trừ gas và vẫn tiêu thụ nonce!</strong></td></tr>
                  <tr><th scope="row">Execution succeeds</th><td>Call hợp lệ hoàn tất.</td><td>Thay đổi state (có thể cấp quyền tương lai).</td></tr>
                </tbody>
              </table>
            </div>
            <p><strong>Bundler &amp; Paymaster:</strong> Bundler trả native gas ngoài rồi EntryPoint hoàn từ deposit của account hoặc Paymaster (vd <code>80.000 gas × 20 gwei = 0.0016 ETH</code>, tài trợ chỉ <em>đổi người trả</em>). <em>Bài học (Unbounded Sponsor):</em> Paymaster chỉ giới hạn gas mỗi UserOp mà thiếu tổng ngân sách/eligibility sẽ bị tạo hàng loạt tài khoản rẻ rút cạn quỹ. Account bảo vệ user; Paymaster bảo vệ quỹ tài trợ.</p>
          `
        },
        {
          heading: "Session Keys, bẫy ngân sách tích lũy, Recovery và Upgrades",
          html: `
            <ul>
              <li><strong>Session key an toàn:</strong> Khóa chặt contract + method + đối số (recipient), ngân sách tích lũy theo chu kỳ, expiry, và cấm thao tác quản trị (thêm signer, nâng cấp, tự đổi quyền). Tránh allowlist quá rộng cho phép gọi <code>approve(Mallory, lớn)</code> thay vì <code>transfer</code> nhỏ (kiểm cả lệnh batch/nested).</li>
              <li><strong>Bẫy ngân sách tích lũy (V1, V2, E1, E2):</strong> Hạn mức ngày <code>100</code>, <code>spent = 0</code>, 2 UserOp cùng xin <code>80</code>. Nếu chỉ kiểm <code>spent + amount &lt;= 100</code> ở pha <strong>Validation</strong>: <code>V1</code> thấy 0 (Pass), <code>V2</code> thấy 0 (Pass), rồi <code>E1</code> chi 80, <code>E2</code> chi tiếp 80 -> <strong>vỡ trần 160!</strong> <em>Cách sửa:</em> kiểm tra lại và cập nhật <code>spent</code> ngay trong pha <strong>Execution trước khi gọi token ngoài</strong> (transfer lỗi thì revert hoàn <code>spent</code>).</li>
              <li><strong>Recovery (2-of-3 guardian + delay 48h):</strong> Phân biệt <em>Lost key</em> (cần khôi phục không cần khóa cũ) và <em>Stolen key</em> (kẻ gian có thể rút tiền trong lúc chờ hoặc hủy recovery nếu khóa cũ có quyền hủy). Delay không chặn guardian quorum độc hại.</li>
              <li><strong>Upgrade authority:</strong> Quyền nâng cấp code vượt mặt mọi hạn mức chi tiêu -> phải bảo vệ tương đương spending &amp; recovery (hoặc dùng implementation cố định).</li>
            </ul>
          `
        },
        {
          heading: "Xác thực dApp (Connect, SIWE, Permit), Passkeys và sau Recovery",
          html: `
            <div class="table-wrap">
              <table class="data-table">
                <caption>Phân biệt 3 hành động trong dApp (ngắt ví không hủy session hay allowance!)</caption>
                <thead>
                  <tr><th scope="col">Hành động</th><th scope="col">Xác lập điều gì</th><th scope="col">Ai thực thi</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row">Connect wallet</th><td>dApp đọc thông tin tài khoản và gửi yêu cầu.</td><td>Hệ thống quyền wallet/provider</td></tr>
                  <tr><th scope="row">Sign in (SIWE, ERC-4361)</th><td>Bằng chứng kiểm soát tài khoản &amp; mở session (<code>ERC-191</code>).</td><td>Backend dịch vụ</td></tr>
                  <tr><th scope="row">Approve / ERC-2612 Permit</th><td>Cấp allowance on-chain (Permit ký <code>EIP-712</code> gasless).</td><td>Token contract</td></tr>
                </tbody>
              </table>
            </div>
            <ul>
              <li><strong>EIP-1193 context change:</strong> Khi có <code>accountsChanged</code> hoặc <code>chainChanged</code>, dApp phải hủy state phụ thuộc cũ (báo giá, contract, request đang chờ).</li>
              <li><strong>SIWE (One Challenge, One Login):</strong> Server tạo nonce tươi -> ví ký (domain, URI, account, chain ID, nonce, issuedAt, expirationTime) -> server xác thực (EOA qua ERC-191, contract qua ERC-1271 đúng chain) và chuyển trạng thái nonce <code>pending -> consumed</code> <strong>nguyên tử</strong> để chống race condition.</li>
              <li><strong>ERC-2612 Permit:</strong> <code>deadline</code> chỉ giới hạn thời điểm nộp permit lên chuỗi, <strong>KHÔNG làm allowance tự hết hạn</strong> sau khi nộp thành công!</li>
              <li><strong>Passkeys (WebAuthn):</strong> <code>Enrollment -> Request (UserOp hash = challenge) -> Authentication -> Account verification</code>. Phải ràng buộc <code>challenge = UserOp hash</code>, <code>RP ID hash &amp; origin</code>, cờ UP/UV và chữ ký <strong>P-256 ECDSA (ES256)</strong> (khác <code>secp256k1</code>). Passkey đồng bộ cloud trên 2 máy vẫn phụ thuộc chung 1 tài khoản cloud.</li>
            </ul>
            <div class="table-wrap">
              <table class="data-table">
                <caption>Kiểm kê quyền còn sống sau khi Recovery đổi owner (Phone Compromise)</caption>
                <thead>
                  <tr><th scope="col">Quyền cũ</th><th scope="col">Tự vô hiệu khi đổi owner?</th><th scope="col">Việc cần làm thêm</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row">Owner credential cũ</th><td><strong>Có</strong></td><td>Không.</td></tr>
                  <tr><th scope="row">Session key</th><td><strong>Không</strong></td><td>Revoke tường minh hoặc tăng policy version.</td></tr>
                  <tr><th scope="row">Token allowance (contract T)</th><td><strong>Không</strong></td><td>Account A gọi revoke/giảm allowance on-chain.</td></tr>
                  <tr><th scope="row">Web session (dApp backend)</th><td><strong>Không</strong></td><td>Backend invalidate hoặc revalidate định kỳ.</td></tr>
                </tbody>
              </table>
            </div>
          `
        }
      ],
      lab: {
        id: "lab-erc4337-bug",
        title: "Thực hành: Bẫy ERC-4337 (V1, V2, E1, E2) & Kiểm kê Recovery",
        desc: "Chạy từng bước 2 UserOp cùng xin 80/100 để thấy lỗi kiểm tra ở Validation, hoặc chuyển tab kiểm kê quyền nào còn sống sau đổi owner."
      },
      quiz: [
        {
          q: "Thứ tự thực thi của EntryPoint cho 2 UserOp trong cùng 1 bundle (ERC-4337) là gì?",
          options: ["V1, E1, V2, E2.", "V1, V2, E1, E2.", "E1, E2, V1, V2.", "Chạy song song ngẫu nhiên."],
          correct: 1,
          explain: "Toàn bộ pha Validation chạy trước toàn bộ pha Execution: V1, V2, E1, E2."
        },
        {
          q: "Nếu một UserOp qua được Validation nhưng bị Execution reverts trong bundle hoàn tất, điều gì xảy ra?",
          options: [
            "Miễn phí gas và hoàn lại nonce.",
            "Vẫn bị trừ gas và vẫn tiêu thụ nonce.",
            "Tài khoản bị xóa khỏi blockchain.",
            "Bundler phải tự đền tiền."
          ],
          correct: 1,
          explain: "Transaction receipt báo included không đồng nghĩa execution succeeded: gas đã chạy vẫn bị trừ và nonce vẫn tăng."
        },
        {
          q: "Vì sao Paymaster chỉ đặt giới hạn gas tối đa cho từng UserOp lại dễ bị rút cạn quỹ?",
          options: [
            "Vì gasLimit không áp dụng cho Paymaster.",
            "Vì kẻ xấu tạo hàng loạt tài khoản mới giá rẻ (Unbounded Sponsor) để xin tài trợ liên tục.",
            "Vì ERC-1271 vô hiệu hóa Paymaster.",
            "Vì bundler luôn tăng gas gấp 10."
          ],
          correct: 1,
          explain: "Giới hạn per-op hoặc per-address vô hiệu nếu tạo danh tính miễn phí; Paymaster cần tổng ngân sách và điều kiện eligibility."
        },
        {
          q: "Để chống race condition trong đăng nhập SIWE (One Challenge, One Login), server phải làm gì?",
          options: [
            "Cho phép dùng lại nonce trong 24 giờ.",
            "Chuyển trạng thái nonce từ pending -> consumed một cách nguyên tử (atomic); chỉ request thực hiện chuyển đổi này mới cấp session.",
            "Chỉ kiểm tra độ dài chuỗi nonce.",
            "Bỏ kiểm tra chain ID."
          ],
          correct: 1,
          explain: "Tính ngẫu nhiên chống đoán; tiêu thụ nguyên tử 1 lần chống tái sử dụng đồng thời."
        },
        {
          q: "Trường deadline trong ERC-2612 Permit có tác dụng gì?",
          options: [
            "Tự động hủy allowance khi hết deadline.",
            "Chỉ giới hạn thời điểm được nộp permit lên chuỗi; sau khi nộp thành công allowance không tự hết hạn.",
            "Biến token thành BTC.",
            "Giới hạn số lần kết nối dApp."
          ],
          correct: 1,
          explain: "Ký nhầm permit dù hạn ngắn và không tốn gas vẫn cấp allowance tồn tại lâu dài nếu không revoke."
        },
        {
          q: "Sau khi Recovery đổi owner của Smart Account, quyền nào TỰ ĐỘNG mất hiệu lực?",
          options: [
            "Chỉ owner credential cũ (session key, token allowance và web session vẫn sống nếu không thu hồi riêng).",
            "Tất cả session key và allowance.",
            "Chỉ web session.",
            "Không quyền nào."
          ],
          correct: 0,
          explain: "Bắt buộc revoke riêng session key, allowance on-chain và invalidate web session sau khi khôi phục."
        }
      ]
    },
    {
      id: "fair-exchange",
      shortLabel: "FE",
      navTitle: "Fair Exchange & HTLC",
      navSub: "FairExchange.md",
      title: "Fair Exchange và hoán đổi nguyên tử (HTLC, ZKCP, FairSwap)",
      summary: "Giải bài toán trao đổi công bằng qua Last-Message Problem, thiết kế HTLC với T_A > T_B, hiểu bẫy Publication ≠ Settlement, Free Option và bán file số bằng ZKCP vs FairSwap.",
      source: "FairExchange.md (39 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Hai người lạ trao đổi qua khe cửa",
      analogyText: "Alice có 1 BTC, Bob có 10 ETH. Không ai chịu gửi trước vì sợ đối phương cầm đồ biến mất. Trong trao đổi 2 bên thuần túy, luôn có người nhận trước rồi dừng gửi tin cuối. Blockchain và HTLC đóng vai trò két khóa tự động để chỉ có 2 kết cục an toàn: cùng thành công hoặc cùng rút về an toàn.",
      sections: [
        {
          heading: "Ba thuộc tính bảo mật và Last-Message Problem",
          html: `
            <ul>
              <li><strong>Correctness:</strong> Hai bên tuân thủ với vật phẩm hợp lệ thì trao đổi thành công.</li>
              <li><strong>Fairness:</strong> Nếu bên gian lấy được vật phẩm của bên trung thực, bên trung thực vẫn lấy được vật phẩm đã thỏa thuận mà không cần bên gian hợp tác thêm.</li>
              <li><strong>Timeliness:</strong> Bên trung thực đạt kết cục an toàn trong thời gian hữu hạn.</li>
              <li><strong>Last-Message Problem (Pagnia-Gärtner):</strong> Tại thời điểm đầu tiên 1 bên nhận được vật phẩm, nếu bên kia còn chờ thêm 1 thông điệp, bên thứ nhất có thể dừng gửi ngay. Không có giao thức <em>strong fair exchange</em> tổng quát 2 bên thuần túy nếu thiếu giả định bổ sung hoặc TTP. <strong>Cam kết và ZKP chỉ chứng minh hợp lệ, không đảm bảo lấy được vật phẩm!</strong></li>
              <li><strong>TTP / Escrow / Blockchain:</strong> TTP giữ cả hai nhả đồng thời (<em>optimistic fair exchange</em> chỉ gọi TTP khi tranh chấp). <em>Same-chain atomic swap:</em> 1 tx làm cả hai hoặc revert toàn bộ (phí tx vẫn có thể bị trừ). <em>Cross-chain:</em> hai chuỗi độc lập không revert nhau -> cần HTLC.</li>
            </ul>
          `
        },
        {
          heading: "HTLC, quy tắc T_A > T_B và các giới hạn thực tế",
          html: `
            <ul>
              <li><strong>Hashlock:</strong> Chọn bí mật entropy cao <code>s</code>, <code>h = H(s)</code>. <strong>Timelock:</strong> Sau hạn <code>T</code> người gửi gọi <code>refund()</code> (giao dịch phải tự gửi và xác nhận, không tự động; trên Bitcoin refund mở thêm đường chi tiêu cạnh tranh chứ không vô hiệu đường claim).</li>
              <li><strong>Logic HTLC(A, B, v, h, T):</strong> <code>claim(s)</code> yêu cầu <code>Locked, caller == B, time &lt; T, H(s) == h</code> -> chuyển <code>v</code> cho <code>B</code>. <code>refund()</code> yêu cầu <code>Locked, caller == A, time &gt;= T</code> -> trả <code>v</code> cho <code>A</code>.</li>
            </ul>
            <div class="formula-strip">1. Alice khóa 1 BTC (h, T_A)  ->  2. Bob khóa 10 ETH (h, T_B)  ->  3. Alice claim ETH (lộ s)  ->  4. Bob claim BTC trước T_A</div>
            <ul>
              <li><strong>Tại sao T_A &gt; T_B?</strong> Alice có thể đợi sát <code>T_B</code> mới claim ETH; Bob cần <code>T_A - T_B</code> đủ dài để quan sát <code>s</code> và chốt claim BTC. Nếu <code>T_A = T_B = T</code>, Alice claim ETH sát <code>T</code> -> Bob trễ -> Alice refund BTC -> ăn cả hai! Nếu Bob cần tối đa <code>3h</code> thì <code>T_A = 12h, T_B = 10h</code> không đủ -> cần <code>T_A &gt; 13h</code> + biên an toàn.</li>
              <li><strong>Xử lý bỏ cuộc:</strong> Bob không khóa ETH -> Alice không lộ <code>s</code>, refund BTC sau <code>T_A</code>. Alice không lộ <code>s</code> -> Bob refund sau <code>T_B</code>, Alice refund sau <code>T_A</code>. Alice claim ETH -> Bob thấy <code>s</code> và claim BTC trước <code>T_A</code>.</li>
            </ul>
            <div class="callout-warn"><strong>Publication ≠ Settlement:</strong> Khi Alice broadcast <code>claim(s)</code> lên mempool, <code>s</code> đã lộ công khai dù tx ETH có thể thất bại, bị kiểm duyệt hoặc reorg! Khi đó Bob lấy BTC còn Alice mất ETH. Ngoài ra, Alice nắm <strong>Free Option</strong> (quyền chọn miễn phí theo biến động tỷ giá): không mất vốn gốc khác không chịu thiệt hại kinh tế/giam vốn/phí.</div>
          `
        },
        {
          heading: "Bán dữ liệu số off-chain: ZKCP vs FairSwap",
          html: `
            <p><strong>Wrong File Attack (tại sao HTLC thuần lỗi):</strong> Alice gửi bản mã rác <code>c = Enc_k(m')</code> với <code>V(m') = 0</code> rồi lộ đúng khóa <code>k</code> khớp <code>H(k) = h</code> để lấy tiền. Hợp đồng chỉ kiểm <code>H(k) = h</code>, không đọc nội dung bản mã!</p>
            <div class="table-wrap">
              <table class="data-table">
                <caption>So sánh ZKCP vs FairSwap</caption>
                <thead>
                  <tr><th scope="col">Tiêu chí</th><th scope="col">ZKCP</th><th scope="col">FairSwap</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row">Thời điểm kiểm tra</th><td><strong>Trước khi</strong> khóa tiền.</td><td><strong>Sau khi</strong> người bán tiết lộ khóa <code>k</code>.</td></tr>
                  <tr><th scope="row">Bằng chứng chính</th><td>Validity proof (ZKP) <code>π</code>: <code>∃(m,k): c=Enc_k(m) ∧ H(k)=h ∧ V(m)=1</code>.</td><td>Compact fraud proof: Merkle proof mở <strong>1 cổng logic sai</strong> trong mạch <code>V</code>.</td></tr>
                  <tr><th scope="row">Vai trò on-chain</th><td>Thanh toán điều kiện (HTLC theo <code>h</code>).</td><td>Escrow &amp; phân xử trong cửa sổ khiếu nại.</td></tr>
                  <tr><th scope="row">Chi phí / Đánh đổi</th><td>Chi phí sinh proof ZKP cao.</td><td>Độ trễ challenge window &amp; phải giám sát khiếu nại kịp.</td></tr>
                </tbody>
              </table>
            </div>
            <p><strong>Local Fraud Proof (FairSwap):</strong> Mạch <code>V</code> có 1 cổng <code>AND</code> với <code>a = 1, b = 0, z = 1</code>. Bob chỉ mở 3 giá trị mã hóa kèm Merkle proof đối chiếu root: contract giải mã, tính lại đúng 1 cổng <code>AND</code> và hoàn tiền. <em>Giới hạn chung:</em> cần <code>V(m)</code> tính toán được, khóa công khai có thể bị bên thứ ba giữ <code>c</code> giải mã ké, không giải quyết giao hàng vật lý.</p>
          `
        }
      ],
      lab: {
        id: "lab-htlc-time",
        title: "Thực hành: Dòng thời gian HTLC và Local Fraud Proof cổng AND",
        desc: "Mô phỏng khoảng đệm T_A - T_B cho giao dịch đổi BTC/ETH, hoặc chuyển tab kiểm tra hợp đồng FairSwap bắt lỗi 1 cổng AND sai."
      },
      quiz: [
        {
          q: "Last-Message Problem (Pagnia-Gärtner) chứng minh điều gì?",
          options: [
            "Chữ ký số không bảo mật.",
            "Không có giao thức strong fair exchange tổng quát 2 bên thuần túy nếu thiếu giả định bổ sung hoặc TTP.",
            "Bitcoin không hỗ trợ hàm băm.",
            "Luôn cần 4 chuỗi để swap."
          ],
          correct: 1,
          explain: "Bên nhận được đồ trước luôn có thể dừng gửi thông điệp cuối cùng."
        },
        {
          q: "Bob cần tối đa 3h để quan sát s và chốt claim BTC. Với T_B = 10h, T_A nào dưới đây KHÔNG an toàn?",
          options: ["12h.", "16h.", "18h.", "20h."],
          correct: 0,
          explain: "Chênh 12 - 10 = 2h < 3h nên Bob không kịp chốt BTC; cần T_A > 13h kèm biên an toàn."
        },
        {
          q: "Vì sao Publication ≠ Settlement là rủi ro lớn trong HTLC thực tế?",
          options: [
            "Vì mempool tự hoàn phí.",
            "Vì broadcast claim(s) làm lộ s ngay trong mempool dù tx ETH có thể fail/bị kiểm duyệt/reorg.",
            "Vì hashlock không chạy trên ETH.",
            "Vì refund tự chạy trước hạn T."
          ],
          correct: 1,
          explain: "Bob có thể thấy s trong mempool để claim BTC dù Alice chưa chắc chốt được ETH."
        },
        {
          q: "Free option trong HTLC mô tả tình huống nào?",
          options: [
            "Miễn phí gas.",
            "Người giữ s có thể chốt khi tỷ giá có lợi hoặc bỏ mặc chờ refund khi bất lợi, trong khi vốn đối phương bị giam.",
            "Bob hủy BTC bất kỳ lúc nào.",
            "Tải file miễn phí."
          ],
          correct: 1,
          explain: "Không mất vốn gốc vẫn có thể chịu thiệt hại kinh tế vì giam vốn và phí."
        },
        {
          q: "Vì sao HTLC thuần thất bại khi bán file số off-chain?",
          options: [
            "Không tạo được timelock.",
            "Alice có thể mã hóa file rác rồi lộ đúng khóa k khớp H(k) = h (Wrong File Attack).",
            "File số không mã hóa được.",
            "Không có địa chỉ Bob."
          ],
          correct: 1,
          explain: "Hợp đồng chỉ kiểm tra H(k) = h chứ không kiểm tra nội dung bản mã."
        },
        {
          q: "Điểm khác biệt chính giữa ZKCP và FairSwap là gì?",
          options: [
            "ZKCP kiểm tra trước bằng validity proof ZKP; FairSwap kiểm tra sau bằng Merkle fraud proof mở đúng 1 cổng logic sai.",
            "ZKCP không mã hóa file.",
            "FairSwap không có challenge window.",
            "Cả hai giải quyết được giao hàng vật lý."
          ],
          correct: 0,
          explain: "ZKCP nặng chi phí proving; FairSwap nặng độ trễ challenge window và giám sát."
        }
      ]
    }
  ];

  window.CODEX_DATA.lessons.push(...L5_FE);

  window.CODEX_DATA.formulas = [
    { topic: "Đua block (Poisson)", formula: "Pr = 1 - e^(-d / T)", note: "Xác suất minh họa có block khác trong độ trễ lan truyền d." },
    { topic: "BFT cổ điển", formula: "n >= 3f + 1,  q = 2f + 1", note: "Chịu tối đa f lỗi Byzantine; giao hai quorum >= f + 1 nút." },
    { topic: "PoS trọng số cố định", formula: "2α - 1 > β", note: "Ngưỡng α = 2/3 an toàn khi đối nghịch β < 1/3." },
    { topic: "PoS hai ngưỡng khác nhau", formula: "α1 + α2 > 1 + β", note: "Kiểm tra cho mọi cặp chứng nhận có thể xung đột." },
    { topic: "Casper FFG Accountability", formula: "W_slashable >= W / 3", note: "Trọng số vi phạm tối thiểu (khác số tiền thực bị đốt)." },
    { topic: "EIP-1559 Base fee", formula: "max delta = ±12.5% / block", note: "Base fee tự chỉnh và thường bị đốt; tip trả proposer." },
    { topic: "Định luật Amdahl", formula: "S(k) = 1 / (ρ + (1 - ρ) / k)", note: "Giới hạn tăng tốc song song theo tỷ lệ xung đột ρ." },
    { topic: "Hotspot contention", formula: "Pr[collision] = Σ π(x)^2", note: "Độ lệch khóa nóng làm tăng vọt xác suất đụng độ." },
    { topic: "Chi phí abort OCC", formula: "M = 1 + a · c_r", note: "Tốc độ hiệu dụng xấp xỉ S(k) / M." },
    { topic: "Timeline OPRollup", formula: "T_post + T_L1final + W_ch", note: "Rút L2 -> L1 chậm vì cửa sổ tranh chấp W_ch." },
    { topic: "Timeline zkRollup", formula: "T_prove + T_post + T_L1final", note: "Rút nhanh sau khi verify proof và chốt L1." },
    { topic: "Số mẫu DAS", formula: "s >= ceil((λ · ln 2) / -ln(1 - f))", note: "Xác suất bỏ sót vùng dữ liệu bị giấu <= 2^(-λ)." },
    { topic: "Lỗ hổng BIP-32 xpub", formula: "k_p = k_i - δ_i (mod n)", note: "Lộ xpub + 1 khóa con non-hardened = lộ khóa cha." },
    { topic: "HTLC Atomic Swap", formula: "T_A > T_B + Δ_Bob + margin", note: "Bob cần đủ thời gian quan sát s và chốt BTC." }
  ];

  window.CODEX_DATA.flashcards = [
    { lesson: "L1", term: "State Machine Replication", def: "Sổ cái là log giao dịch có thứ tự: cùng trạng thái đầu + cùng thứ tự + thực thi tất định = cùng trạng thái cuối." },
    { lesson: "L1", term: "Safety", def: "Các nút trung thực không bao giờ chốt (finalize) hai lịch sử xung đột nhau." },
    { lesson: "L1", term: "Liveness", def: "Sổ cái tiếp tục tiến triển, tạo block mới và xử lý giao dịch dưới giả định mạng đã nêu." },
    { lesson: "L1", term: "Salted Hash Commitment", def: "Commit c = H(encode(r, m)) cần salt r entropy cao để giữ Hiding và kháng va chạm để giữ Binding." },
    { lesson: "L1", term: "Merkle Inclusion Proof", def: "Bằng chứng O(log N) chứng minh 1 phần tử có mặt trong Merkle root đã xác thực (không tự chứng minh hợp lệ hay finality)." },
    { lesson: "L1", term: "EUF-CMA", def: "Chuẩn bảo mật chữ ký số: không thể giả mạo chữ ký cho thông điệp mới dù xem nhiều chữ ký mẫu." },
    { lesson: "L2", term: "Compact Blocks", def: "Tái tạo block từ giao dịch sẵn có trong mempool; chỉ fallback fetch giao dịch còn thiếu." },
    { lesson: "L2", term: "Eclipse Attack", def: "Chiếm đa số kết nối của một nút để cô lập, làm trễ hoặc giấu block." },
    { lesson: "L2", term: "Sybil Attack", def: "Tạo hàng loạt khóa giả làm nhiều peer. Trọng số đồng thuận không bao giờ tính theo số kết nối." },
    { lesson: "L2", term: "Common Prefix", def: "Bỏ đủ số block gần ngọn, chuỗi của các nút trung thực trùng khớp với xác suất cao." },
    { lesson: "L3", term: "Partial Synchrony & GST", def: "Trước GST trễ tùy ý; sau GST mọi tin giữa nút trung thực đến nơi trong giới hạn Δ." },
    { lesson: "L3", term: "Quorum Certificate (QC)", def: "Tập chữ ký của >= q validator phân biệt bầu cho cùng block trong cùng (round, phase)." },
    { lesson: "L3", term: "PoLC (Tendermint)", def: "Proof of Lock Change: 2f + 1 phiếu prevote dùng để khóa hoặc mở khóa đề xuất." },
    { lesson: "L3", term: "3-Chain Commit", def: "Trong Chained HotStuff, ba block liên tiếp có QC kích hoạt khi xử lý B3 kèm QC(B2) sẽ chốt B0." },
    { lesson: "L3", term: "Double / Surround Vote", def: "Hai điều kiện slashing Casper FFG: cùng target epoch (double) hoặc khoảng phiếu này bao trọn khoảng kia (surround)." },
    { lesson: "L3", term: "Gasper", def: "Kiến trúc Ethereum ghép LMD-GHOST (chọn head theo attestation mới nhất) và Casper FFG (chốt checkpoint)." },
    { lesson: "L3", term: "Weak Subjectivity", def: "Nhu cầu có trusted checkpoint đủ gần khi client mới đồng bộ PoS để chống Long-Range Fork." },
    { lesson: "L4", term: "UTXO vs Account", def: "UTXO tiêu output cũ tạo mới (dễ song song); Account sửa số dư tại chỗ (tiện smart contract)." },
    { lesson: "L4", term: "Verkle Tree", def: "Cấu trúc cam kết dùng vector commitments giúp witness nhỏ hơn Merkle-Patricia Trie cho stateless clients." },
    { lesson: "L4", term: "EIP-1559", def: "Phí gồm base fee (tự chỉnh ±12.5%, thường bị đốt) cộng priority tip trả cho proposer." },
    { lesson: "L4", term: "OCC", def: "Optimistic Concurrency Control: chạy song song suy đoán trước, xung đột thì abort và replay." },
    { lesson: "L4", term: "Blob (EIP-4844)", def: "Dữ liệu tạm thời giá rẻ trên consensus layer cho Rollup (lưu trong cửa sổ giới hạn)." },
    { lesson: "L4", term: "DAS (2D Reed-Solomon)", def: "Mở rộng ma trận k×k thành 2k×2k; light client bốc ngẫu nhiên vài mẫu để phát hiện dữ liệu bị giấu." },
    { lesson: "L4", term: "Async Receipts", def: "Mẫu xuyên shard không bao giờ half-commit, chịu reorg tốt, không bị blocking như 2PC." },
    { lesson: "L5", term: "BIP-32 Hardened (')", def: "Dẫn xuất đưa khóa bí mật cha vào HMAC để xpub cha không suy ra nhánh con." },
    { lesson: "L5", term: "Gap Limit", def: "Số địa chỉ trống liên tiếp tối đa (mặc định thường là 20) ví quét trước khi dừng khi khôi phục." },
    { lesson: "L5", term: "ERC-4337 Paymaster", def: "Hợp đồng tài trợ gas thay user; phải tự giới hạn tổng ngân sách và eligibility." },
    { lesson: "L5", term: "SIWE (ERC-4361)", def: "Đăng nhập bằng chữ ký ERC-191; phải chuyển nonce pending -> consumed nguyên tử." },
    { lesson: "FE", term: "HTLC", def: "Hợp đồng khóa tiền bằng hashlock và timelock, bắt buộc T_A > T_B kèm biên an toàn." },
    { lesson: "FE", term: "ZKCP vs FairSwap", def: "ZKCP kiểm trước bằng ZKP (nặng proving); FairSwap kiểm sau bằng Merkle fraud proof mở đúng 1 cổng sai." }
  ];

  window.CODEX_DATA.myths = [
    { myth: "Tiền nằm trong ứng dụng ví hoặc ví cứng của tôi.", truth: "Sai. Tiền luôn nằm trên sổ cái Blockchain; ví chỉ giữ chìa khóa và tạo yêu cầu ký." },
    { myth: "Merkle proof chứng minh giao dịch hợp lệ và đã chốt vĩnh viễn.", truth: "Sai. Nó chỉ chứng minh giao dịch có mặt trong một Merkle root đã xác thực." },
    { myth: "Chữ ký số hợp lệ nghĩa là giao dịch được phép thực thi.", truth: "Sai. Xác thực khóa (authentication) khác ủy quyền (authorization): còn cần qua kiểm tra role, nonce, domain, số dư và policy." },
    { myth: "Gỡ app ví, ngắt dApp hoặc khôi phục seed sẽ hủy quyền rút token độc hại.", truth: "Sai. Token allowance nằm on-chain trong hợp đồng token; bắt buộc gửi giao dịch revoke on-chain." },
    { myth: "ERC-2612 Permit có deadline 5 phút thì 5 phút sau allowance tự hết hạn.", truth: "Sai. Deadline chỉ chặn nộp tờ permit trễ; đã nộp thành công thì allowance tồn tại cho đến khi dùng hết hoặc revoke." },
    { myth: "Recovery đổi owner xong là mọi quyền cũ đều tự mất hết.", truth: "Sai. Chỉ owner credential cũ mất hiệu lực; session key, token allowance và web session vẫn còn sống nếu không thu hồi riêng." },
    { myth: "Pipelining giúp từng block riêng lẻ được chốt nhanh hơn.", truth: "Sai. Pipelining tăng thông lượng (throughput), nhưng mỗi block vẫn phải đi đủ các chặng chứng nhận trước khi chốt." },
    { myth: "W/3 trọng số slashable trong Casper FFG nghĩa là W/3 tiền chắc chắn bị đốt sạch.", truth: "Sai. Đó là trọng số bị phát hiện vi phạm; tiền thực bị đốt tùy quy tắc phạt, cửa sổ rút tiền và bằng chứng có lên chuỗi không." },
    { myth: "Chuyển tiền L2 về L1 hay giữa hai chuỗi là nguyên tử mặc định.", truth: "Sai. Giao tiếp xuyên miền luôn bất đồng bộ, cần chờ finality, proof hoặc dùng HTLC kèm xử lý lỗi." },
    { myth: "Dùng ví cứng là không bao giờ mất tiền.", truth: "Sai. Nếu blind-sign (ký mù) hoặc ký nhầm approve/permit độc hại, ví cứng vẫn ngoan ngoãn ký hộ kẻ lừa." },
    { myth: "Vừa bấm broadcast claim(s) trong Atomic Swap là cầm chắc ETH.", truth: "Sai. Publication khác Settlement: s lộ ngay trong mempool dù giao dịch có thể fail hoặc bị reorg." },
    { myth: "Phạt tiền thật nặng là đủ thay thế chứng minh an toàn.", truth: "Sai. Động lực kinh tế chỉ hỗ trợ và tăng chi phí tấn công, không thay thế chứng minh Safety mật mã và đồng thuận." }
  ];
})();
