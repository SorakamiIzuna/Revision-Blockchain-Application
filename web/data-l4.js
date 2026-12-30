/* global window */
(function () {
  "use strict";
  const L4 = [
    {
      id: "lecture-4-1",
      shortLabel: "1",
      navTitle: "Part 1: Execution & Gas",
      navSub: "Lecture4-Part1.md",
      title: "Lecture 4 (Part 1): Mô hình thực thi, tính hợp lệ, Gas và phí",
      summary: "Hình thức hóa máy trạng thái δ, kiểm tra tính hợp lệ của tx và block, cấm non-determinism, so sánh UTXO với Account/Balance, Verkle Tree và cơ chế phí EIP-1559.",
      source: "Lecture4-Part1.md (17 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Cô thu ngân quét hóa đơn theo sách quy định",
      analogyText: "Đồng thuận mới thống nhất danh sách hóa đơn xếp theo thứ tự nào. Tầng thực thi chính là cô thu ngân quét từng món hàng, kiểm tra khách có đủ tiền không, trừ tồn kho, in biên lai và chốt sổ cuối ngày. Quy tắc tính tiền phải tuyệt đối giống nhau ở mọi chi nhánh (tất định) và phải thu phí công sức tính toán (gas) để chặn kẻ xấu mang 1 triệu tờ giấy vụn ra làm tắc quầy.",
      sections: [
        {
          heading: "Mô hình máy trạng thái, cấu trúc Block và tính hợp lệ",
          html: `
            <div class="formula-strip">δ : (σ, tx) -> σ'   |   Block B = (H, txs, receipts)</div>
            <ul>
              <li><strong>Header H:</strong> Chứa parent pointer, <code>state-root</code>, <code>receipts-root</code> (cam kết Merkle hoặc Verkle) và metadata.</li>
              <li><strong>Receipts [r1..rn]:</strong> Lưu status, gas used, logs và output của từng giao dịch.</li>
              <li><strong>Transaction Envelope tối thiểu:</strong> <code>chain id</code>, <code>nonce</code>, <code>to/create</code>, <code>value</code>, <code>data</code>, <code>gasLimit</code>, <code>maxFeePerGas</code>, <code>maxPriorityFeePerGas</code>, <code>signature (v, r, s)</code>.</li>
            </ul>
            <h3>4 điều kiện hợp lệ của giao dịch (Transaction Validity)</h3>
            <ol>
              <li><strong>Authenticity:</strong> Chữ ký hợp lệ và được ủy quyền.</li>
              <li><strong>Freshness:</strong> <code>nonce</code> chính xác để chống replay.</li>
              <li><strong>Affordability:</strong> Tài khoản gửi (hoặc tập UTXO) đủ trả value và chi phí ứng trước (upfront cost).</li>
              <li><strong>Resource budget:</strong> <code>gasLimit &gt;= intrinsic cost</code> (<code>base cost + calldata size + access list cost</code>).</li>
            </ol>
            <p><em>Bắt đầu thực thi:</em> Qua kiểm tra hợp lệ -> tăng <code>nonce</code> người gửi -> tạm giữ (reserve) gas/tiền ứng trước -> chạy <code>δ</code> có đo lường (metering).</p>
            <h3>4 điều kiện hợp lệ của Block (Block Validity) và Pipeline tất định</h3>
            <ul>
              <li><code>Parent linkage</code>, <code>Resource limits</code> (tổng gas/weight và kích thước &lt;= trần block), <code>Commitment consistency</code> (tính lại <code>state-root</code> và <code>receipts-root</code> khớp header), và <code>Header sanity</code> (timestamp, version trong biên giao thức).</li>
              <li>Pipeline: Lấy <code>σ0</code> từ header cha -> chạy tuần tự <code>σi ← δ(σ_{i-1}, txi)</code> sinh receipt <code>ri</code> -> tính <code>Commit(σn)</code> và <code>Commit(r1..rn)</code> -> chấp nhận nếu tất cả đều khớp.</li>
            </ul>
          `
        },
        {
          heading: "Nguồn bất tất định (Non-Determinism) phải cấm và Edge Cases",
          html: `
            <div class="callout-warn"><strong>Phải loại trừ tuyệt đối khỏi δ:</strong> (1) <em>Unbounded wall-clock references</em> (đồng hồ cục bộ của máy). (2) <em>Uncommitted randomness</em> (bộ sinh số ngẫu nhiên cục bộ không cam kết trong block). (3) <em>Off-chain I/O</em> (gọi mạng, đọc file khác nhau giữa các nút).</div>
            <p><strong>Các edge cases phải đặc tả đồng nhất (nếu lệch sẽ gây fork giữa các implementation):</strong> tràn số (overflow/underflow), công thức chỉnh base-fee, biên lệch timestamp, block rỗng (0 tx), nonce trùng, re-entrancy và self-call.</p>
          `
        },
        {
          heading: "So sánh UTXO vs Account/Balance và State Commitments",
          html: `
            <div class="table-wrap">
              <table class="data-table">
                <caption>Đối chiếu 7 tiêu chí giữa UTXO và Account/Balance</caption>
                <thead>
                  <tr><th scope="col">Tiêu chí</th><th scope="col">UTXO</th><th scope="col">Account/Balance</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row">Cập nhật trạng thái</th><td>Tiêu thụ output cũ, tạo output mới (không sửa tại chỗ).</td><td>Sửa tại chỗ (in-place) số dư và storage.</td></tr>
                  <tr><th scope="row">Khả năng biểu đạt</th><td>Hạn chế cho logic tổng quát nếu không thêm lớp bổ sung.</td><td>Hỗ trợ smart contract và storage tổng quát.</td></tr>
                  <tr><th scope="row">Song song hóa</th><td>Tự nhiên cao nếu các output rời nhau.</td><td>Cần khai báo access-list hoặc theo dõi R/W.</td></tr>
                  <tr><th scope="row">Kích thước bằng chứng</th><td>Inclusion proof nhỏ cho từng output.</td><td>Trie/storage proof lớn hơn (cải thiện nhờ Verkle).</td></tr>
                  <tr><th scope="row">Dấu chân lưu trữ</th><td>Nhiều output nhỏ; nguy cơ phân mảnh.</td><td>Ít khóa hơn nhưng cấu trúc storage sâu hơn.</td></tr>
                  <tr><th scope="row">Bề mặt DoS</th><td>Xác minh chữ ký, tập input lớn.</td><td>Đọc/ghi storage nặng, calldata/logic phức tạp.</td></tr>
                  <tr><th scope="row">Chi phí xác minh</th><td>Thân thiện SPV.</td><td>Stateless/light client cần commitment tiên tiến.</td></tr>
                </tbody>
              </table>
            </div>
            <ul>
              <li><strong>Merkle-Patricia Trie:</strong> Cấu trúc key-value có xác thực phổ biến hiện nay, proof kích thước <code>O(log N)</code>.</li>
              <li><strong>Verkle Tree:</strong> Thay phân nhánh bằng <em>vector commitments</em> giúp witness nhỏ hơn nhiều, thuận lợi cho <strong>stateless clients</strong> và xác minh nhẹ.</li>
            </ul>
          `
        },
        {
          heading: "Gas/Weight, chống lạm dụng Refund và cơ chế phí EIP-1559",
          html: `
            <ul>
              <li><strong>3 trục chi phí thực thi:</strong> (1) <strong>Compute</strong> (số bước lệnh, phép mật mã), (2) <strong>Storage</strong> (đọc/ghi bền vững, có thể kèm rent), (3) <strong>Bandwidth</strong> (kích thước block, witness, calldata, proof).</li>
              <li><strong>Trường hợp bệnh lý:</strong> Giao dịch rẻ để gửi nhưng đắt để kiểm tra, phình lưu trữ (storage bloat), và <strong>lạm dụng refund</strong> (pattern <em>gas token</em> xóa storage để hoàn gas). Giảm thiểu: bỏ một số nguồn refund, áp trần refund theo tỷ lệ gas đã dùng, tính phí dọn state, hoặc áp dụng <strong>state rent</strong>.</li>
              <li><strong>Phí 2 thành phần (kiểu EIP-1559):</strong>
                <ol>
                  <li><strong>Base fee:</strong> Tự điều chỉnh bám tải mục tiêu, thường <strong>bị đốt (burned)</strong>; mức đổi giữa 2 block bị chặn (ví dụ tối đa <strong><code>±12.5%</code></strong>).</li>
                  <li><strong>Priority tip:</strong> Tiền thưởng khuyến khích proposer đưa giao dịch vào block.</li>
                </ol>
                Chi phí thực tế người gửi trả = <code>base fee + tip</code>, bị chặn trên bởi các mức max fee khai báo.
              </li>
            </ul>
            <p>Mục tiêu mempool/latency/throughput là tối đa hóa TPS dưới ràng buộc <em>tái thực thi tất định</em> và <em>chi phí full-node có cận trên</em>.</p>
          `
        }
      ],
      lab: {
        id: "lab-eip1559",
        title: "Thực hành: Mô phỏng điều chỉnh Base Fee (EIP-1559)",
        desc: "Chọn độ đầy của block (0% đến 100%) rồi tạo các block tiếp theo để xem Base Fee tự tăng/giảm trong biên ±12.5%, kèm số tiền bị đốt và tip."
      },
      quiz: [
        {
          q: "Yếu tố nào sau đây BẮT BUỘC bị cấm trong hàm chuyển trạng thái tất định δ?",
          options: [
            "Cộng trừ số nguyên có kiểm tra tràn số.",
            "Đồng hồ cục bộ của máy (unbounded wall-clock), RNG không cam kết, và off-chain I/O.",
            "Đọc số dư từ trạng thái tiền đề σ0.",
            "Tăng nonce người gửi sau khi kiểm tra hợp lệ."
          ],
          correct: 1,
          explain: "Ba nguồn này tạo ra kết quả khác nhau giữa các node, phá vỡ tính tất định và gây fork."
        },
        {
          q: "Đâu KHÔNG phải là 1 trong 4 điều kiện hợp lệ của transaction (tx validity)?",
          options: [
            "Authenticity (chữ ký hợp lệ).",
            "Freshness (nonce đúng).",
            "Affordability và Resource budget (gasLimit >= intrinsic cost).",
            "Giao dịch bắt buộc phải có priority tip tối thiểu 100 gwei."
          ],
          correct: 3,
          explain: "Bốn điều kiện tx validity là Authenticity, Freshness, Affordability và Resource budget; mức tip tùy thị trường."
        },
        {
          q: "So với Merkle-Patricia Trie, ưu điểm chính của Verkle Tree là gì?",
          options: [
            "Không cần bất kỳ phép toán mật mã nào.",
            "Thay phân nhánh bằng vector commitments giúp witness nhỏ hơn nhiều, thuận lợi cho stateless clients.",
            "Biến Account/Balance thành UTXO.",
            "Cho phép dùng wall-clock an toàn."
          ],
          correct: 1,
          explain: "Witness gọn hơn giúp light/stateless clients xác minh block mà không phải giữ toàn bộ state."
        },
        {
          q: "Vì sao các blockchain hiện đại phải giới hạn hoặc loại bỏ bớt cơ chế hoàn gas (refund)?",
          options: [
            "Vì refund làm giảm số lượng nonce.",
            "Để chống lạm dụng như pattern 'gas token' (nhồi rác lúc gas rẻ, xóa lúc gas đắt để trục lợi hoàn gas).",
            "Vì không tương thích với chữ ký số.",
            "Vì storage không bao giờ tốn dung lượng."
          ],
          correct: 1,
          explain: "Lạm dụng refund gây méo mó định giá tài nguyên và tăng gánh nặng storage bloat."
        },
        {
          q: "Trong cơ chế EIP-1559, base fee giữa hai block liên tiếp thay đổi tối đa bao nhiêu (mô hình điển hình)?",
          options: ["±1%.", "±12.5%.", "±50%.", "Không giới hạn."],
          correct: 1,
          explain: "Base fee bám mục tiêu tải block với biên thay đổi tối đa ±12.5% mỗi block và thường bị đốt bỏ."
        },
        {
          q: "Ba trục chi phí bắt buộc phải định giá trong gas/weight là gì?",
          options: [
            "CPU, RAM và card đồ họa.",
            "Compute (tính toán), Storage (lưu trữ) và Bandwidth (băng thông).",
            "Chỉ duy nhất số lượng chữ ký.",
            "Phí marketing, phí sàn và phí rút."
          ],
          correct: 1,
          explain: "Thiếu bất kỳ trục nào trong ba trục compute, storage, bandwidth đều mở ra lỗ hổng DoS."
        }
      ]
    },
    {
      id: "lecture-4-2",
      shortLabel: "2",
      navTitle: "Part 2: Song song hóa",
      navSub: "Lecture4-Part2.md",
      title: "Lecture 4 (Part 2): Thực thi song song và đồng thời tất định",
      summary: "Hiểu tập đọc/ghi (R_i, W_i), đồ thị phụ thuộc G, OCC vs Static Declarations, thuật toán Kahn, định luật Amdahl, Hotspot và mẫu thiết kế contract tránh nghẽn.",
      source: "Lecture4-Part2.md (25 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Mở nhiều làn thu ngân nhưng khớp từng xu cuối ngày",
      analogyText: "An chuyển tiền cho Bình và Chi chuyển tiền cho Dũng chẳng liên quan gì nhau: chạy cùng lúc trên 2 nhân CPU nhanh gấp đôi! Nhưng nếu An vừa chuyển cho Bình vừa chuyển cho Em, cả hai đều chạm vào ví của An nên bắt buộc chạy theo đúng thứ tự. Mục tiêu là tận dụng đa nhân CPU tối đa nhưng giữ nguyên 100% state-root như chạy 1 làn tuần tự.",
      sections: [
        {
          heading: "Tập đọc/ghi (R_i, W_i), giao hoán và đồ thị phụ thuộc G",
          html: `
            <p>Hai bất biến: consensus cố định thứ tự toàn phần trong block, và kết quả (<code>receipts, logs, state-root</code>) không được thay đổi.</p>
            <ul>
              <li><strong>R_i và W_i:</strong> Reads gồm cả đọc ngầm (<code>balance, nonce, code hash</code>); Writes gồm cả cập nhật metadata (<code>nonce++, storage chạm tới</code>).</li>
              <li><strong>Tiêu chí giao hoán:</strong> <code>(W_i ∩ R_j) = (W_j ∩ R_i) = (W_i ∩ W_j) = ∅</code> thì <code>tx_i</code> và <code>tx_j</code> giao hoán.</li>
              <li><strong>Edge case UTXO:</strong> Hai tx cùng tiêu thụ UTXO <code>#100</code> có <code>W1 ∩ W2 = ∅</code> nhưng xung đột! Phải mô hình hóa input bị tiêu thụ như <strong>write-locked (consume)</strong> để đảm bảo dùng một lần.</li>
              <li><strong>Đồ thị phụ thuộc G = (V, E):</strong> Cạnh <code>i -> j</code> khi <code>i &lt; j</code> và xung đột dữ liệu (RAW/WAW, và lưu ý đầy đủ theo tiêu chí giao hoán cần tính cả WAR <code>R_i ∩ W_j ≠ ∅</code>). <strong>Định lý Conflict Serialisability:</strong> thực thi đúng khi và chỉ khi <code>G</code> không chu trình và commit theo thứ tự tô-pô tinh chỉnh thứ tự chỉ mục.</li>
            </ul>
          `
        },
        {
          heading: "OCC vs Static Declarations, lập lịch Kahn và 5 pha thực thi",
          html: `
            <div class="table-wrap">
              <table class="data-table">
                <caption>Hai họ song song hóa (có thể kết hợp Hybrid)</caption>
                <thead>
                  <tr><th scope="col">Tiêu chí</th><th scope="col">Optimistic / Speculative (OCC)</th><th scope="col">Static Declarations</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row">Cơ chế</th><td>Chạy song song giả định độc lập -> ghi (R_i, W_i) -> validate -> abort/replay nếu xung đột.</td><td>Tx khai báo trước access set -> scheduler chia đợt rời nhau.</td></tr>
                  <tr><th scope="row">Abort / Replay</th><td>Có (tốn phí khi ρ cao).</td><td>Không có abort.</td></tr>
                  <tr><th scope="row">Tính tất định</th><td>Cần validator và commit theo index order.</td><td>Tất định ngay từ thiết kế.</td></tr>
                </tbody>
              </table>
            </div>
            <ul>
              <li><strong>Static greedy batching:</strong> Quét theo index; đặt <code>tx_i</code> vào batch <code>B_k</code> nếu <code>(R_i ∪ W_i)</code> rời với batch hiện tại, nếu không mở <code>B_{k+1}</code>.</li>
              <li><strong>Kahn's algorithm:</strong> Tập sẵn sàng <code>Q = {i | in-degree(i) = 0}</code> sắp theo index; pop giao worker, xong gỡ cạnh. <strong>Tie-break theo index</strong> đảm bảo cùng <code>G</code> cho cùng lịch chạy.</li>
              <li><strong>Bộ thực thi song song tối thiểu (5 pha):</strong> <code>1. Trace</code> (chạy song song, ghi R_i, W_i, output) -> <code>2. Build G</code> -> <code>3. Topo schedule</code> (Kahn) -> <code>4. Commit</code> (chỉ theo index order) -> <code>5. Retry</code> (đẩy tx fail sang làn tuần tự serial lane).</li>
              <li><strong>Cấu trúc dữ liệu &amp; Reorg-safety:</strong> MVCC/snapshot mỗi worker, tiền băm khóa + Bloom filter, giới hạn in-flight và số lần thử lại <code>L</code> (2 đến 3 lần). Gắn kết quả suy đoán với <code>parent block hash</code> để tránh rò rỉ dữ liệu suy đoán vượt <em>reorg horizon</em>.</li>
            </ul>
          `
        },
        {
          heading: "Mô hình hiệu năng: Amdahl, Hotspot và chi phí Abort",
          html: `
            <div class="formula-strip">Amdahl: S(k) = 1 / (ρ + (1 - ρ) / k)   |   Hotspot: Pr[đụng độ] = Σ π(x)^2   |   OCC: M = 1 + a · c_r</div>
            <ul>
              <li>Khi <code>ρ -> 0</code>: tăng tốc gần tuyến tính <code>k</code>; khi <code>ρ -> 1</code>: không tăng tốc.</li>
              <li>Phân bố đuôi nặng (heavy-tail: pool hot, đợt mint) đẩy <code>Σ π(x)^2</code> tăng vọt -> tách khóa nóng thành khóa con (sub-keys / per-user lanes).</li>
              <li>Ví dụ OCC: <code>a = 0.15, c_r = 1</code> thì <code>M = 1.15</code>, tốc độ hiệu dụng còn khoảng <code>S(k) / 1.15</code> (giảm ~13 đến 15%).</li>
            </ul>
          `
        },
        {
          heading: "Thiết kế Contract, 2 Case Studies và bảng xử lý lỗi",
          html: `
            <ul>
              <li><strong>Parallel-friendly:</strong> Per-user submaps (tránh biến đếm toàn cục trên đường nóng), append-only logs, khai báo trước access set, thao tác <em>idempotent</em>. <strong>Anti-patterns:</strong> <code>currentEpoch</code> sửa mọi tx, pool AMM nguyên khối, gọi đồng bộ dây chuyền nhiều contract.</li>
              <li><strong>Case study A (Payments block):</strong> <code>tx1 (A->B), tx2 (C->D), tx3 (A->E), tx4 (F->G)</code>. Chỉ <code>tx1</code> đụng <code>tx3</code> trên <code>A</code> -> đợt 1 chạy <code>(1, 2, 4)</code>, đợt 2 chạy <code>(3)</code> -> tăng tốc <code>≈ 3x</code> trên 3 nhân.</li>
              <li><strong>Case study B (AMM hotspot):</strong> Tách cặp <code>(x, y)</code> (<code>ρ ≈ 1</code>) sang các <strong>bucket giá</strong> <code>(x_b, y_b)</code> + aggregator định kỳ (đổi thanh khoản tức thời lấy <em>eventual consistency</em>).</li>
            </ul>
            <div class="table-wrap">
              <table class="data-table">
                <caption>4 chế độ lỗi và cách khắc phục</caption>
                <thead>
                  <tr><th scope="col">Lỗi</th><th scope="col">Cách khắc phục</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row">Nondeterminism</th><td>Tie-break theo index, chỉ dùng pure functions.</td></tr>
                  <tr><th scope="row">Rollback storms</th><td>Phát hiện hotspot, đẩy sang serial lane, dùng declaration hints.</td></tr>
                  <tr><th scope="row">Deadlock / Livelock</th><td>Lập lịch phi chu trình, giới hạn số lần retry, back-off.</td></tr>
                  <tr><th scope="row">Reorg leakage</th><td>Buffer theo finality depth, cache gắn theo block hash.</td></tr>
                </tbody>
              </table>
            </div>
          `
        }
      ],
      lab: {
        id: "lab-parallel-amdahl",
        title: "Thực hành: Định luật Amdahl và chi phí Abort OCC",
        desc: "Chỉnh tỷ lệ xung đột ρ, số nhân CPU k và tỷ lệ abort a để thấy giới hạn thực tế của thực thi song song trên 4 giao dịch mẫu."
      },
      quiz: [
        {
          q: "Vì sao hai giao dịch UTXO cùng tiêu thụ output #100 phải bị coi là xung đột?",
          options: [
            "Vì UTXO không có balance.",
            "Vì input bị tiêu thụ phải mô hình hóa như write-locked (consume) để chỉ tiêu thụ 1 lần.",
            "Vì Bloom filter không nhận số nguyên.",
            "Vì phải tăng nonce."
          ],
          correct: 1,
          explain: "Dù không ghi đè khóa mới giống nhau, hai giao dịch cùng tiêu 1 UTXO là xung đột double-spend."
        },
        {
          q: "Thứ tự commit của bộ thực thi song song tối thiểu 5 pha phải tuân theo quy tắc nào?",
          options: [
            "Ai chạy xong trước commit trước.",
            "Chỉ commit theo đúng thứ tự chỉ mục (index order) đã được consensus cố định.",
            "Commit ngẫu nhiên.",
            "Chỉ commit các giao dịch lớn."
          ],
          correct: 1,
          explain: "Commit theo index order giúp receipts, logs và state-root giống hệt thực thi tuần tự."
        },
        {
          q: "Với ρ = 0.5, k = 4, mức tăng tốc Amdahl S(4) tối đa là bao nhiêu?",
          options: ["4.0x", "2.5x", "1.6x", "1.0x"],
          correct: 2,
          explain: "S(4) = 1 / (0.5 + 0.5 / 4) = 1 / 0.625 = 1.6x."
        },
        {
          q: "Nếu tỷ lệ abort OCC là a = 0.15 và chi phí replay c_r = 1, hệ số phạt M bằng bao nhiêu?",
          options: ["0.85", "1.15 (giảm ~13 đến 15% tốc độ)", "2.15", "1.00"],
          correct: 1,
          explain: "M = 1 + a · c_r = 1 + 0.15 × 1 = 1.15."
        },
        {
          q: "Trong Case study B (AMM hotspot), cách refactor nào giảm xác suất đụng độ Σ π(x)^2?",
          options: [
            "Gộp tất cả các pool vào một biến toàn cục duy nhất.",
            "Tách trạng thái thành các price buckets (x_b, y_b) kèm aggregator định kỳ.",
            "Bắt mọi giao dịch cập nhật biến currentEpoch.",
            "Bỏ qua bước kiểm tra validate."
          ],
          correct: 1,
          explain: "Chia nhỏ khóa nóng giúp phân tán truy cập, đổi tính nhất quán tức thời lấy eventual consistency."
        },
        {
          q: "Biện pháp nào tránh Reorg leakage trong thực thi suy đoán?",
          options: [
            "Xuất kết quả speculative ngay lập tức lên RPC công khai.",
            "Gắn kết quả speculative với parent block hash và buffer theo finality depth/reorg horizon.",
            "Xóa đồ thị G trước khi commit.",
            "Không giới hạn số lần retry."
          ],
          correct: 1,
          explain: "Khi reorg xảy ra phải loại bỏ nhánh mồ côi và không để rò rỉ dữ liệu chưa chốt."
        }
      ]
    },
    {
      id: "lecture-4-3",
      shortLabel: "3",
      navTitle: "Part 3: Rollups & Bridging",
      navSub: "Lecture4-Part3.md",
      title: "Lecture 4 (Part 3): Rollups (Optimistic & ZK), DA và Bridging",
      summary: "Chuyển thực thi ra L2 nhưng neo toàn vẹn trên L1: so sánh OPRollup (bisection fraud proof) với zkRollup (SNARK/STARK), Calldata vs Blobs EIP-4844, Force-inclusion và timeline chốt sổ.",
      source: "Lecture4-Part3.md (21 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Đưa nhà bếp ra ngoài, chỉ nộp hóa đơn chốt về trụ sở",
      analogyText: "Layer 1 giống tòa án tối cao: rất an toàn nhưng đắt và chậm. Rollup xử lý hàng nghìn giao dịch ở Layer 2 cho rẻ và nhanh, rồi nén lại nộp bản tóm tắt về L1. Optimistic Rollup bảo: 'Mặc định tin đúng, ai thấy sai thì kiện trong thời hạn!' Còn ZK Rollup bảo: 'Nộp kèm bằng chứng toán học đúng 100% ngay từ đầu!'",
      sections: [
        {
          heading: "Thành phần và 3 bất biến cốt lõi của Rollup",
          html: `
            <ul>
              <li><strong>4 thành phần:</strong> <em>Sequencer</em> (xếp thứ tự, tạo batch L2), <em>DA layer</em> (công bố dữ liệu qua calldata/blobs), <em>Settlement/Bridge contracts trên L1</em> (xác minh assertion/proof và quản lý nạp/rút), và <em>Prover/Verifier</em>. (Tách DA ra ngoài L1 tức dùng <em>external DA</em> sẽ thêm giả định tin cậy ủy ban.)</li>
              <li><strong>3 bất biến:</strong> (1) <strong>Safety (Integrity):</strong> chỉ state root L2 hợp lệ mới mở khóa tài sản L1. (2) <strong>Liveness:</strong> người dùng vẫn thoát được khi sequencer kiểm duyệt qua <em>L1 escape / force-inclusion</em>. (3) <strong>Data availability:</strong> đủ dữ liệu công bố để mọi bên trung thực xác minh/tái tạo state.</li>
            </ul>
          `
        },
        {
          heading: "So sánh Optimistic Rollup vs ZK Rollup",
          html: `
            <div class="table-wrap">
              <table class="data-table">
                <caption>So sánh toàn diện OPRollup và zkRollup</caption>
                <thead>
                  <tr><th scope="col">Tiêu chí</th><th scope="col">Optimistic Rollup (OPRollup)</th><th scope="col">ZK Rollup (zkRollup)</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row">Cơ chế cốt lõi</th><td>Hoãn xác minh: đăng <code>(prevRoot, newRoot, data commitment)</code>, mặc định đúng trừ khi bị phản đối trong <code>W_ch</code>.</td><td>Xác minh trước: prover tạo validity proof <code>π</code> chứng minh áp batch <code>B</code> lên <code>R</code> ra <code>R'</code>.</td></tr>
                  <tr><th scope="row">Giả định đúng đắn</th><td>Ít nhất <strong>1 challenger trung thực</strong> trong <code>W_ch</code>; cơ chế fraud proof đúng.</td><td>Proof system <em>sound</em>, circuit/spec đúng, verifier L1 đúng.</td></tr>
                  <tr><th scope="row">Giả định DA &amp; Prover</th><td>Cần DA dựng tranh chấp; không cần prover.</td><td>Cần public inputs/DA để tái tạo state; cần năng lực prover &amp; liveness.</td></tr>
                  <tr><th scope="row">Thời gian rút L2 -&gt; L1</th><td>Chậm (đợi <code>W_ch</code>, thường nhiều ngày).</td><td>Nhanh (ngay sau verify proof + L1 finality).</td></tr>
                  <tr><th scope="row">Chi phí / Độ phức tạp</th><td>Không cần circuit, phí prove thấp.</td><td>Chi phí/độ trễ proving cao, thiết kế circuit khó.</td></tr>
                  <tr><th scope="row">Chống kiểm duyệt</th><td>Force-inclusion qua L1 delayed inbox.</td><td>Cơ chế thoát L1 tương tự (tùy thiết kế).</td></tr>
                </tbody>
              </table>
            </div>
            <ul>
              <li><strong>Fraud proof tương tác (Bisection):</strong> Proposer đăng <code>R'</code> -> Challenger phản đối -> hai bên chia đôi thu hẹp xuống <strong>1 bước chuyển duy nhất</strong> -> L1 thực thi đúng 1 bước nhỏ đó để phán quyết, phạt hoặc hoàn tác.</li>
              <li><strong>SNARK vs STARK:</strong> SNARK proof rất ngắn, verify nhanh nhưng nhiều lược đồ cần <em>trusted setup</em>. STARK <em>transparent setup</em>, prover nhanh quy mô lớn, proof lớn hơn nên verify on-chain đắt hơn (nhờ <em>recursion</em> để giảm). ZK-EVM dễ chuyển hợp đồng; Custom VM tối ưu prover nhưng cần transpile.</li>
            </ul>
          `
        },
        {
          heading: "Data Availability, Force-Inclusion, Kinh tế Sequencer và Timeline",
          html: `
            <ul>
              <li><strong>Calldata vs Blobs (EIP-4844):</strong> <em>Calldata</em> lưu vĩnh viễn trên execution layer nhưng đắt. <em>Blobs</em> lưu trên consensus layer rẻ hơn nhưng chỉ giữ trong cửa sổ giới hạn -> watcher phải tải/lấy mẫu kịp trước khi hết hạn.</li>
              <li><strong>Force-inclusion:</strong> Sequencer kiểm duyệt -> user gửi tx vào L1 delayed inbox/portal; hợp đồng L1 bắt buộc đưa vào sau timeout (phí và trễ cao hơn).</li>
              <li><strong>Sequencer MEV:</strong> 1 sequencer đơn lẻ giữ thứ tự batch -> MEV tập trung ở L2 (<em>shared sequencer / PBS</em> giảm tập trung nhưng phức tạp hơn). Phí gồm phí DA trên L1 + phí L2 (<code>base + tip</code>).</li>
            </ul>
            <div class="table-wrap">
              <table class="data-table">
                <caption>Công thức timeline chốt sổ End-to-End</caption>
                <thead>
                  <tr><th scope="col">Kịch bản</th><th scope="col">Công thức</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row">OPRollup L2 -&gt; L1</th><td><code>T_post + T_L1final + W_ch</code> (+ <code>T_dispute</code> nếu bị khiếu nại)</td></tr>
                  <tr><th scope="row">zkRollup L2 -&gt; L1</th><td><code>T_prove + T_post + T_L1final</code></td></tr>
                  <tr><th scope="row">L2(A) -&gt; L2(B) qua L1</th><td><code>T_{A->L1} + T_{L1->B}</code></td></tr>
                </tbody>
              </table>
            </div>
            <p><strong>Đánh đổi batch size:</strong> Batch lớn giảm phí/tx nhưng tăng <code>T_post</code> (cả hai) và <code>T_prove</code> (zkRollup). OPRollup cho <em>soft confirmation</em> nhanh trên L2 nhưng chỉ chốt kinh tế sau khi hết <code>W_ch</code>. <strong>Kỷ luật bridging:</strong> thông điệp luôn <em>bất đồng bộ và idempotent</em>, tránh cross-domain reentrancy, không coi L2-L1 là nguyên tử mặc định hay giấu lỗi sau "operator tin cậy".</p>
          `
        }
      ],
      lab: {
        id: "lab-rollup-timeline",
        title: "Thực hành: Timeline Rollup và thu hẹp Bisection (1024 -> 1)",
        desc: "So sánh thời gian rút L2 về L1 giữa OPRollup và zkRollup, hoặc bấm chia đôi liên tục để thấy fraud proof thu hẹp xuống đúng 1 bước trên L1."
      },
      quiz: [
        {
          q: "Trong Interactive Fraud Proof (Bisection) của Optimistic Rollup, L1 thực sự phải chạy lại bao nhiêu bước?",
          options: [
            "Toàn bộ hàng nghìn giao dịch trong batch.",
            "Đúng 1 bước chuyển duy nhất sau khi challenger và proposer đã chia đôi khoanh vùng.",
            "Không bước nào.",
            "Một nửa số giao dịch."
          ],
          correct: 1,
          explain: "Bisection thu hẹp điểm bất đồng đầu tiên xuống đúng 1 bước chuyển nhỏ để L1 phân xử rẻ và nhanh."
        },
        {
          q: "Ưu điểm chính của STARK so với nhiều lược đồ SNARK là gì?",
          options: [
            "Proof luôn nhỏ hơn SNARK 10 lần.",
            "Transparent setup (không cần trusted setup) và prover nhanh ở quy mô lớn.",
            "Không cần dữ liệu DA.",
            "Chạy trực tiếp trên Bitcoin mà không cần verifier."
          ],
          correct: 1,
          explain: "STARK không cần trusted setup và thân thiện với quy mô lớn, đổi lại proof to hơn (cải thiện nhờ recursion)."
        },
        {
          q: "Khi một Sequencer duy nhất trên L2 cố tình kiểm duyệt giao dịch của bạn, cơ chế nào bảo vệ Liveness?",
          options: [
            "Gửi lại giao dịch 100 lần cho cùng sequencer đó.",
            "Force-inclusion qua L1 delayed inbox/portal.",
            "Xóa nonce cũ.",
            "Tăng tip lên 0."
          ],
          correct: 1,
          explain: "L1 delayed inbox bắt buộc hợp đồng đưa giao dịch vào sau một khoảng timeout dù sequencer không hợp tác."
        },
        {
          q: "Hệ quả khi tăng kích thước batch của một zkRollup là gì?",
          options: [
            "Giảm chi phí đăng/tx nhưng tăng cả T_post lẫn T_prove.",
            "Giảm cả T_post và T_prove về 0.",
            "Không ảnh hưởng gì đến độ trễ.",
            "Biến zkRollup thành OPRollup."
          ],
          correct: 0,
          explain: "Batch càng lớn thì chia đều phí DA càng rẻ, nhưng thời gian gom batch và thời gian prover tạo bằng chứng càng lâu."
        },
        {
          q: "Khi dùng External DA nằm ngoài L1 cho một Rollup, rủi ro mới phát sinh là gì?",
          options: [
            "Mất khả năng dùng chữ ký số.",
            "Thêm giả định tin cậy vào ủy ban (committee assumptions) của lớp DA bên ngoài.",
            "Không thể tạo state root.",
            "Không thể gửi calldata."
          ],
          correct: 1,
          explain: "Tách rời DA khỏi L1 đòi hỏi lập luận khả dụng riêng thay vì thừa hưởng trực tiếp an ninh của L1."
        },
        {
          q: "Nguyên tắc nào đúng khi thiết kế cầu nối (bridging) giữa L2(A), L1 và L2(B)?",
          options: [
            "Coi thông điệp xuyên miền là nguyên tử mặc định.",
            "Thông điệp luôn bất đồng bộ, cần idempotent và tránh cross-domain reentrancy.",
            "Chỉ cần tin vào một operator duy nhất.",
            "Không cần chờ L1 finality."
          ],
          correct: 1,
          explain: "Các miền không chia sẻ chung 1 transaction nên giao tiếp luôn bất đồng bộ và phải xử lý được việc gửi lại/reorg."
        }
      ]
    },
    {
      id: "lecture-4-4",
      shortLabel: "4",
      navTitle: "Part 4: DA & Exec Sharding",
      navSub: "Lecture4-Part4.md",
      title: "Lecture 4 (Part 4): DA Sharding, Execution Sharding và mở rộng tích hợp",
      summary: "Hiểu nguyên lý Commit -> Encode -> Sample (2D Reed-Solomon, KZG/NMT, DAS), Ethereum roadmap vs Celestia, Execution Sharding (Polkadot, NEAR) và 3 mẫu nguyên tử xuyên shard.",
      source: "Lecture4-Part4.md (25 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Bốc thăm vài mảnh để biết cả kho sách có đầy đủ không",
      analogyText: "Để kiểm tra một block khổng lồ có bị kẻ xấu giấu bớt trang hay không, light client trên điện thoại không thể tải hết cả trăm MB. Nhờ mã hóa sửa lỗi 2D Reed-Solomon, chỉ cần giấu dù chỉ 25% dữ liệu là bạn bốc ngẫu nhiên vài chục mảnh nhỏ cũng bắt quả tang ngay với xác suất gần 100%!",
      sections: [
        {
          heading: "DA Sharding: Commit -> Encode -> Sample (DAS)",
          html: `
            <ul>
              <li><strong>2 bất biến:</strong> (1) Nếu dữ liệu không công bố, light client phát hiện với xác suất áp đảo. (2) Full node tái tạo được toàn bộ dữ liệu từ tập con đủ lớn.</li>
              <li><strong>2D Reed-Solomon (EDS):</strong> Mở rộng khối <code>k × k</code> thành ma trận <code>2k × 2k</code> (thêm dữ liệu chẵn lẻ parity). Chỉ cần <strong><code>&gt;= 50%</code> số share trên mỗi hàng/cột</strong> là đủ tái tạo 100%.</li>
              <li><strong>Cam kết ngắn gọn:</strong> Ghép sampling với <strong>KZG (polynomial)</strong> hoặc <strong>Namespaced Merkle Tree (NMT)</strong>. Chỉ 1 cặp share/proof sai là đánh dấu block không khả dụng.</li>
            </ul>
            <div class="formula-strip">Pr[miss] ≈ (1 - f)^s &lt;= 2^(-λ)   ⟺   s &gt;= ceil((λ · ln 2) / -ln(1 - f))</div>
            <ul>
              <li><strong>Ví dụ 1:</strong> <code>f = 0.25, λ = 40</code> thì <code>s &gt;= 27.73 / 0.288 ≈ 96.4</code> (làm tròn <code>≈ 100</code> mẫu).</li>
              <li><strong>Ví dụ 2:</strong> <code>f = 0.1, λ = 60</code> theo công thức chuẩn cho <code>s &gt;= ceil(41.59 / 0.1054) = 395</code> mẫu <em>(lưu ý: slide gốc ghi nhầm thành ~921, vẫn rất nhỏ so với tải cả triệu share)</em>.</li>
              <li><strong>Triển khai thực tế:</strong> <em>Ethereum</em> đi từ <strong>Proto-danksharding (EIP-4844: blob + KZG)</strong> đến <strong>Danksharding</strong> (lấy mẫu phân tán quy mô lớn, không dùng execution shard chain cổ điển). <em>Celestia</em> dùng <strong>2D Reed-Solomon EDS + NMT</strong> (chứng minh bao hàm theo namespace từng rollup) + fraud proof cho bad encoding.</li>
            </ul>
          `
        },
        {
          heading: "Execution Sharding và 3 mẫu nguyên tử xuyên shard",
          html: `
            <p>Chia không gian khóa thành nhiều <strong>shard</strong>, mỗi shard có committee và luồng block riêng; một <strong>root/beacon chain</strong> chốt header. Cuối mỗi epoch phải <strong>xáo trộn ngẫu nhiên validator (reconfiguration)</strong> để chống <em>adaptive corruption</em>. Lịch sử toàn cục là DAG các block shard; thứ tự xử lý thông điệp đích phải tinh chỉnh thứ tự trên root chain.</p>
            <div class="table-wrap">
              <table class="data-table">
                <caption>3 mẫu nguyên tử xuyên shard</caption>
                <thead>
                  <tr><th scope="col">Mẫu</th><th scope="col">Cơ chế &amp; Độ trễ</th><th scope="col">Ưu / Nhược điểm</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row">2PC (Two-Phase Commit)</th><td>Coordinator khóa A &amp; B (<code>&lt;= Δ</code>), rồi Commit/Abort (<code>≈ 2Δ</code>).</td><td>Nguyên tử thật nhưng <strong>blocking</strong> nếu coordinator lỗi; cần neo lên root chain tránh reorg.</td></tr>
                  <tr><th scope="row">Async Receipts</th><td>A ghi receipt lên root chain; sau finality, B chứng minh bao hàm và chạy (<code>≈ T_{A->L1} + T_{L1->B}</code>).</td><td><strong>Không bao giờ half-commit</strong>, chịu reorg tốt, đơn giản; không nguyên tử tức thời.</td></tr>
                  <tr><th scope="row">HTLC-style</th><td>Hash/time-lock xuyên shard.</td><td>Tránh coordinator trung tâm nhưng áp timeout và giam thanh khoản.</td></tr>
                </tbody>
              </table>
            </div>
            <ul>
              <li><strong>Polkadot Parachains:</strong> Kết nối qua <strong>relay chain</strong>, nhắn tin bằng <strong>XCM/XCMP</strong> (root chain dùng chung chỉ cần sắp thứ tự thông điệp).</li>
              <li><strong>NEAR Nightshade:</strong> 1 chuỗi logic duy nhất bao phủ mọi shard; validator chỉ giữ trạng thái shard được giao, truyền receipt sau finality.</li>
            </ul>
          `
        },
        {
          heading: "Kiến trúc mở rộng tích hợp và 4 nút thắt cổ chai",
          html: `
            <div class="formula-strip">Đảm bảo end-to-end: DA (publish) ∧ Settlement (verify) ∧ Messaging (order)</div>
            <p>Tổng thông lượng L2 tỷ lệ với <code>blobs per slot × blob size</code>. <strong>Quy hoạch dung lượng DA là nút thắt cổ chai số 1 của L2 scaling!</strong></p>
            <div class="table-wrap">
              <table class="data-table">
                <caption>Các điểm nghẽn chính và hướng giảm thiểu</caption>
                <thead>
                  <tr><th scope="col">Điểm nghẽn</th><th scope="col">Khi nào chi phối</th><th scope="col">Giảm thiểu</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row">DA bandwidth</th><td>Nhiều rollup hoạt động mạnh.</td><td>Tăng dung lượng blob; tối ưu sampling.</td></tr>
                  <tr><th scope="row">ZK proving time</th><td>Tải nặng chứng minh.</td><td>Recursion, batched circuits, tăng tốc phần cứng.</td></tr>
                  <tr><th scope="row">Cross-domain latency</th><td>Ứng dụng nặng bridge.</td><td>Thiết kế bất đồng bộ, batch, fast path có bảo hiểm.</td></tr>
                  <tr><th scope="row">Sequencer MEV / kiểm duyệt</th><td>Sắp thứ tự tập trung.</td><td>Shared sequencer / PBS, force-inclusion.</td></tr>
                </tbody>
              </table>
            </div>
            <p><em>Anti-patterns:</em> giả định nguyên tử tức thời xuyên miền; dùng DA ngoài L1 thiếu lập luận khả dụng/fraud-proof; tập trung sequencer thiếu force-inclusion/exit hatch.</p>
          `
        }
      ],
      lab: {
        id: "lab-das-sharding",
        title: "Thực hành: Bộ lấy mẫu dữ liệu 2D Reed-Solomon (DAS)",
        desc: "Chỉnh tỷ lệ mảnh bị giấu f và độ bảo mật λ để tính số mẫu tối thiểu s, rồi bốc ngẫu nhiên 8 mẫu trên lưới 64 mảnh."
      },
      quiz: [
        {
          q: "Trong mã hóa 2D Reed-Solomon (mở rộng k×k thành 2k×2k), full node cần tối thiểu bao nhiêu % share mỗi hàng/cột để tái tạo toàn bộ?",
          options: ["10%", "25%", "50%", "100%"],
          correct: 2,
          explain: "Mở rộng gấp đôi mỗi chiều cho phép tái tạo toàn bộ dữ liệu chỉ từ >= 50% share trên mỗi hàng/cột."
        },
        {
          q: "Với f = 0.25 và λ = 40 bit, số mẫu s tối thiểu theo công thức DAS gần giá trị nào nhất?",
          options: ["10 mẫu.", "97 mẫu (≈ 100).", "500 mẫu.", "4.000 mẫu."],
          correct: 1,
          explain: "s >= ceil((40 × ln 2) / -ln(0.75)) = ceil(27.73 / 0.288) = 97 mẫu."
        },
        {
          q: "Celestia dùng cấu trúc cam kết nào để chứng minh bao hàm theo từng namespace của ứng dụng/rollup?",
          options: ["Verkle Tree.", "Namespaced Merkle Tree (NMT).", "UTXO Set.", "BIP-32."],
          correct: 1,
          explain: "NMT sắp xếp lá theo namespace giúp mỗi rollup chỉ cần tải và kiểm đúng phần dữ liệu của mình."
        },
        {
          q: "Vì sao Execution Sharding phải xáo trộn ngẫu nhiên validator giữa các shard ở cuối mỗi epoch?",
          options: [
            "Để giảm phí gas.",
            "Để chống adaptive corruption (kẻ tấn công chiếm dụng dần một committee cố định).",
            "Để tăng kích thước block header.",
            "Để không cần root chain."
          ],
          correct: 1,
          explain: "Reconfiguration định kỳ ngăn kẻ xấu nhắm mục tiêu mua chuộc lâu dài một shard cụ thể."
        },
        {
          q: "So sánh 2PC và Async Receipts trong giao dịch xuyên shard, câu nào đúng?",
          options: [
            "2PC nhanh hơn (≈ 2Δ) nhưng blocking nếu coordinator lỗi; Async Receipts chậm hơn nhưng không half-commit và chịu reorg tốt.",
            "2PC không bao giờ bị treo.",
            "Async Receipts có độ trễ bằng 0.",
            "Cả hai không cần neo lên root chain."
          ],
          correct: 0,
          explain: "Độ trễ thấp hơn luôn đổi bằng giả định đồng bộ mạnh hơn hoặc rủi ro blocking cao hơn."
        },
        {
          q: "Nút thắt cổ chai số 1 của mở rộng L2 (Rollup scaling) khi nhiều rollup cùng hoạt động mạnh là gì?",
          options: [
            "Kích thước chữ ký EIP-55.",
            "Băng thông Data Availability (DA bandwidth).",
            "Số lượng peer trong P2P.",
            "Số ký tự mnemonic."
          ],
          correct: 1,
          explain: "Thông lượng tổng của hệ sinh thái rollup bị chặn bởi blobs per slot × blob size và thị trường phí blob."
        }
      ]
    }
  ];

  window.CODEX_DATA.lessons.push(...L4);
})();
