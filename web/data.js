/* global window */
window.CODEX_DATA = {
  navGroups: [
    { type: "single", lessonId: "lecture-1" },
    { type: "single", lessonId: "lecture-2" },
    {
      type: "group",
      id: "group-l3",
      icon: "L3",
      title: "Lecture 3: BFT & PoS",
      lessonIds: ["lecture-3-1", "lecture-3-2", "lecture-3-3", "lecture-3-4"]
    },
    {
      type: "group",
      id: "group-l4",
      icon: "L4",
      title: "Lecture 4: Thực thi & Mở rộng",
      lessonIds: ["lecture-4-1", "lecture-4-2", "lecture-4-3", "lecture-4-4"]
    },
    {
      type: "group",
      id: "group-l5",
      icon: "L5",
      title: "Lecture 5: Ví & Smart Account",
      lessonIds: ["lecture-5-1", "lecture-5-2"]
    },
    { type: "single", lessonId: "fair-exchange" }
  ],
  lessons: [
    {
      id: "lecture-1",
      shortLabel: "L1",
      navTitle: "Nền móng & Mật mã",
      navSub: "Lecture 1",
      title: "Nền móng Blockchain và bộ công cụ mật mã",
      summary: "Hiểu cách hàng nghìn máy tính xa lạ giữ chung một cuốn sổ giao dịch giống hệt nhau bằng hàm băm, cam kết có muối, cây Merkle và chữ ký số.",
      source: "Lecture1.md (31 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Cuốn sổ chung của lớp học (Shared Notebook)",
      analogyText: "Hãy tưởng tượng cả lớp cùng ghi quỹ vào một cuốn sổ chung. Nếu chỉ giao cho một biên tập viên duy nhất, mọi người phải tin tuyệt đối người đó không gian lận, không sửa số. Nếu nhiều biên tập viên tự ghi độc lập, các phiên bản dễ bị phân nhánh. Giao thức Blockchain đặt ra ba luật rõ ràng: ai được đề xuất trang mới, làm sao chọn lịch sử hợp lệ duy nhất khi có đề xuất cạnh tranh, và khi nào một dòng ghi trở nên ổn định.",
      sections: [
        {
          heading: "Nhật ký nhân bản và máy trạng thái tất định",
          html: `
            <p>Blockchain mô hình hóa sổ cái như một <strong>nhật ký giao dịch có thứ tự (Replicated Log)</strong> theo nguyên lý <em>State Machine Replication</em>:</p>
            <div class="formula-strip">Cùng trạng thái ban đầu + Cùng thứ tự giao dịch hợp lệ + Quy tắc thực thi tất định = Cùng trạng thái cuối</div>
            <ul>
              <li><strong>Thực thi tất định (Deterministic execution):</strong> Không có yếu tố ngẫu nhiên cục bộ hay may rủi. Máy tính ở Việt Nam hay ở Mỹ chạy cùng danh sách giao dịch đều tính ra đúng một trạng thái cuối.</li>
              <li><strong>Tạm thời bất đồng ở ngọn:</strong> Các bản sao (replica) có thể tạm thời chưa thống nhất ở những mục mới nhất; giao thức <em>đồng thuận (consensus)</em> quyết định mục nào trở nên ổn định.</li>
              <li><strong>Điều kiện mạng khắc nghiệt:</strong> Thông điệp có thể bị trễ, đến sai thứ tự, phân vùng mạng (network partition), hoặc nút bị ngắt kết nối, khởi động lại, tụt lại phía sau.</li>
              <li><strong>Mô hình lỗi (Fault model):</strong>
                <ul>
                  <li><em>Correct replica:</em> Tuân thủ đúng giao thức và kiểm tra hợp lệ mọi thông điệp nhận được.</li>
                  <li><em>Crash-faulty replica:</em> Dừng tham gia đột ngột (có thể phục hồi sau), nhưng không lừa đảo.</li>
                  <li><em>Byzantine replica:</em> Hành xử tùy ý: nói hai lời (equivocate), giấu thông điệp (withhold), hoặc gửi dữ liệu không hợp lệ.</li>
                </ul>
              </li>
            </ul>
          `
        },
        {
          heading: "An toàn (Safety), Tính sống (Liveness) và kiến trúc 4 tầng",
          html: `
            <ul>
              <li><strong>Safety (An toàn):</strong> Các replica trung thực không bao giờ chốt (finalize) hai lịch sử xung đột nhau. Với giao thức chốt xác suất (probabilistic settlement) như Bitcoin, Safety được phát biểu bằng cận trên của xác suất xảy ra tái tổ chức sâu (deep reorganization).</li>
              <li><strong>Liveness (Tính sống):</strong> Sổ cái tiếp tục tiến triển (tạo block mới, xử lý giao dịch) dưới các giả định mạng và lỗi đã nêu. Lưu ý: việc <em>đưa một giao dịch cụ thể vào block</em> còn đòi hỏi thêm giả định về công bằng (fairness) hoặc chống kiểm duyệt (censorship resistance).</li>
              <li><strong>Phân biệt Validation và Consensus:</strong> <em>Validity checks</em> xác định đề xuất (proposal) nào chấp nhận được (cấu trúc, tính hợp lệ giao dịch, bằng chứng quyền đề xuất). <em>Consensus</em> chọn lịch sử nào khi có nhiều đề xuất hợp lệ cạnh tranh cùng trỏ về một block cha (dùng voting rules hoặc fork-choice rule) và xác định thời điểm ổn định qua finality rules.</li>
            </ul>
            <div class="table-wrap">
              <table class="data-table">
                <caption>Kiến trúc 4 tầng (Layered View) của Blockchain</caption>
                <thead>
                  <tr><th scope="col">Tầng</th><th scope="col">Nhiệm vụ chính</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row">4. Applications</th><td>Sử dụng trạng thái và giao diện giao dịch (ví, DeFi, dApp).</td></tr>
                  <tr><th scope="row">3. Execution</th><td>Kiểm tra hợp lệ và áp dụng giao dịch vào trạng thái nhân bản.</td></tr>
                  <tr><th scope="row">2. Consensus</th><td>Chọn lịch sử có thứ tự và xác định đảm bảo chốt sổ.</td></tr>
                  <tr><th scope="row">1. Network</th><td>Lan truyền giao dịch, block và phiếu bầu.</td></tr>
                </tbody>
              </table>
            </div>
          `
        },
        {
          heading: "Bốn công cụ mật mã nền tảng",
          html: `
            <h3>1. Hàm băm mật mã (Hash Function) và chuỗi liên kết băm</h3>
            <p>Ánh xạ đầu vào độ dài tùy ý sang đầu ra độ dài cố định (giống máy xay vân tay số). Hai tính chất cốt lõi: <strong>kháng va chạm (collision resistance)</strong> (không khả thi khi tìm hai đầu vào phân biệt cùng hash) và <strong>kháng tiền ảnh (preimage resistance)</strong> (cho trước hash, không khả thi tìm đầu vào gốc).</p>
            <p>Mỗi block header chứa hash của block header liền trước (<em>hash-linked history</em>), nên sửa một block cũ làm sai lệch liên kết ở mọi block con cháu.</p>
            <div class="callout-warn"><strong>Giới hạn quan trọng:</strong> Liên kết băm chỉ phát hiện thay đổi khi đối chiếu với <em>chain head</em> đã được xác thực hoặc tin cậy. Bản thân nó không ngăn kẻ tấn công thay thế toàn bộ lịch sử và cả chain head giả mới.</div>
            <h3>2. Cam kết bằng băm có muối (Salted Hash Commitment)</h3>
            <p>Giống bỏ lá phiếu vào phong bì niêm phong: <strong>Commit</strong> chọn salt ngẫu nhiên <code>r</code> entropy cao, công bố <code>c = H(encode(r, m))</code>. <strong>Open</strong> tiết lộ <code>(r, m)</code> để bên kiểm tra tính lại <code>c</code>.</p>
            <ul>
              <li><strong>Binding (ràng buộc):</strong> Dựa trên tính kháng va chạm (khó mở cùng <code>c</code> ra hai thông điệp khác nhau).</li>
              <li><strong>Hiding (che giấu):</strong> Cần <code>r</code> có entropy đủ cao, giả định phù hợp về <code>H</code>, và mã hóa <code>encode(r, m)</code> không mơ hồ (unambiguous).</li>
            </ul>
            <h3>3. Cây Merkle (Merkle Tree) và bằng chứng bao hàm</h3>
            <p>Băm từng phần tử thành lá (leaf), rồi băm từng cặp nút con lên tới gốc (root). Thực tế cần <strong>mã hóa phân biệt (domain separation)</strong> giữa lá và nút trong để tránh nhập nhằng cấu trúc.</p>
            <p><strong>Merkle Inclusion Proof:</strong> Gồm phần tử, vị trí của nó và các sibling hashes dọc đường lên root. Với cây nhị phân cân bằng có <code>N</code> lá, kích thước proof là <code>O(log N)</code>. Trong Bitcoin, block header chứa cả <code>previous header hash</code> (liên kết giữa các block) và <code>Merkle root</code> (cam kết các giao dịch trong block).</p>
            <div class="callout-warn"><strong>Lưu ý sống còn:</strong> Merkle proof chỉ chứng minh tính bao hàm (inclusion) so với một root đã xác thực; nó không chứng minh giao dịch hợp lệ hay block đã chốt (finalized).</div>
            <h3>4. Chữ ký số (Digital Signatures)</h3>
            <p>Cặp khóa <code>(pk, sk)</code>; ký <code>σ ← Sign(sk, m)</code>; kiểm tra <code>Verify(pk, m, σ)</code>. Mục tiêu bảo mật chuẩn là <strong>EUF-CMA</strong> (Existential Unforgeability under Chosen-Message Attack). Ứng dụng cho giao dịch, đồng thuận (proposal/vote), chứng thực và quản trị.</p>
            <ul>
              <li>Định nghĩa rõ định dạng thông điệp ký: protocol domain, round, các định danh liên quan (tách biệt miền domain separation khi tái sử dụng khóa).</li>
              <li>Cẩn trọng khi sinh nonce (với lược đồ cần nonce) và bảo vệ khóa bí mật tuyệt đối.</li>
              <li><strong>Authentication ≠ Authorization:</strong> Chữ ký hợp lệ chỉ xác thực một khóa; quyền thực thi phụ thuộc vào việc khóa đó có được đăng ký đúng vai trò (role) theo quy tắc giao thức hay không.</li>
            </ul>
          `
        },
        {
          heading: "Hai hướng tiếp cận đồng thuận và cơ chế khuyến khích",
          html: `
            <div class="table-wrap">
              <table class="data-table">
                <caption>So sánh Voting-based BFT và Nakamoto-style PoW</caption>
                <thead>
                  <tr>
                    <th scope="col">Tiêu chí</th>
                    <th scope="col">Voting-based BFT (vd: PBFT)</th>
                    <th scope="col">Nakamoto-style PoW (vd: Bitcoin)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><th scope="row">Cơ chế chọn lịch sử</th><td>Trao đổi phiếu bầu có chữ ký theo round/view và quy tắc quorum.</td><td>Thợ đào giải PoW; chọn nhánh hợp lệ có tổng công việc tích lũy lớn nhất.</td></tr>
                  <tr><th scope="row">Ngưỡng tiêu biểu</th><td><code>n = 3f + 1</code> replica, quorum <code>2f + 1</code> phiếu (chịu tối đa <code>f</code> lỗi Byzantine).</td><td>Xác suất tìm block xấp xỉ tỷ lệ thị phần hash rate.</td></tr>
                  <tr><th scope="row">Tính chốt (Finality)</th><td>Tất định (Deterministic) trong mô hình lỗi đã định.</td><td>Xác suất (Probabilistic) theo độ sâu xác nhận <code>k</code> (Lecture 1: <code>k - 1</code> block theo sau).</td></tr>
                  <tr><th scope="row">Khi phân vùng mạng</th><td>Giữ Safety, nhưng dừng tiến triển (Liveness tạm ngưng).</td><td>Dễ xuất hiện nhánh tạm và reorganization; common-prefix và chain-growth đúng với xác suất cao.</td></tr>
                  <tr><th scope="row">Chi phí / Lưu ý</th><td>Chi phí truyền thông phụ thuộc giao thức và topology.</td><td>Dễ bị ảnh hưởng bởi độ trễ mạng và hash rate đối nghịch.</td></tr>
                </tbody>
              </table>
            </div>
            <p>Ngoài hai hướng này còn có giao thức lai (hybrid) và Proof-of-Stake (PoS). Cả hai đều không tự đảm bảo mọi giao dịch hợp lệ sẽ được đưa vào block nếu thiếu điều kiện chống kiểm duyệt. <strong>Độ sâu xác nhận k</strong> giảm rủi ro đảo ngược nhưng không bao giờ bằng 0 trong PoW.</p>
            <p><strong>Cơ chế khuyến khích kinh tế:</strong> Phần thưởng block, phí giao dịch và slashing trong PoS hỗ trợ vận hành và tăng chi phí tấn công, nhưng <strong>kinh tế chỉ bổ trợ, không thay thế lập luận an toàn mật mã và đồng thuận</strong>. Ứng dụng xuyên chuỗi (cross-chain) đòi hỏi giả định rõ về thông điệp và finality trên từng chuỗi tham gia.</p>
          `
        }
      ],
      lab: {
        id: "lab-hash-chain",
        title: "Thực hành: Xưởng chuỗi khối và giới hạn của Hash Link",
        desc: "Thử sửa nội dung ở Khối #1 để thấy liên kết băm gãy dây chuyền. Sau đó bấm nút viết lại cả chuỗi để thấy vì sao cần một chain head đáng tin cậy."
      },
      quiz: [
        {
          q: "Phát biểu nào phân biệt đúng nhất giữa Validation và Consensus?",
          options: [
            "Validation kiểm tra đề xuất có hợp lệ không; Consensus chọn một lịch sử duy nhất khi có nhiều đề xuất hợp lệ cạnh tranh.",
            "Validation chỉ chạy ở tầng mạng; Consensus chỉ kiểm tra chữ ký giao dịch.",
            "Validation luôn dùng cây Merkle; Consensus luôn dùng Proof-of-Work.",
            "Hai khái niệm hoàn toàn đồng nghĩa."
          ],
          correct: 0,
          explain: "Validation xác định đề xuất nào chấp nhận được (cấu trúc, chữ ký, đủ tiền), còn Consensus giải quyết xung đột khi có nhiều đề xuất hợp lệ cùng trỏ về một block cha."
        },
        {
          q: "Merkle Inclusion Proof chứng minh được điều gì?",
          options: [
            "Giao dịch đó chắc chắn hợp lệ và người gửi đủ số dư.",
            "Block chứa giao dịch đó đã chốt vĩnh viễn (finalized).",
            "Phần tử đó thực sự có mặt (bao hàm) trong một Merkle root đã được xác thực.",
            "Toàn bộ lịch sử blockchain trước đó chưa từng bị thay thế."
          ],
          correct: 2,
          explain: "Merkle proof chỉ chứng minh tính bao hàm (inclusion) so với một root đã xác thực. Nó không tự chứng minh tính hợp lệ hay finality."
        },
        {
          q: "Vì sao liên kết băm một mình không ngăn được việc kẻ xấu thay thế toàn bộ lịch sử?",
          options: [
            "Vì hàm băm không có tính kháng va chạm.",
            "Vì kẻ tấn công có thể sửa một block cũ rồi tính lại hash các block sau và thay cả chain head nếu bên kiểm tra không có chain head tin cậy.",
            "Vì block header Bitcoin không lưu mã băm block trước.",
            "Vì cây Merkle chỉ hoạt động với số lượng lá chẵn."
          ],
          correct: 1,
          explain: "Hash link chỉ phát hiện thay đổi khi đối chiếu với một chain head đã được xác thực hoặc tin cậy."
        },
        {
          q: "Trong cam kết băm có muối c = H(encode(r, m)), tính che giấu (Hiding) yêu cầu điều kiện nào?",
          options: [
            "Chỉ cần giữ bí mật thuật toán băm H.",
            "Không cần salt r nếu thông điệp m ngắn.",
            "Salt r phải có entropy đủ cao và cách mã hóa encode(r, m) không mơ hồ.",
            "Chỉ cần công bố thêm chữ ký số kèm theo."
          ],
          correct: 2,
          explain: "Nếu r thiếu ngẫu nhiên, kẻ xấu có thể đoán thử. Mã hóa không mơ hồ giúp tránh nhập nhằng khi mở cam kết."
        },
        {
          q: "Nguyên tắc Authentication khác Authorization trong chữ ký số nghĩa là gì?",
          options: [
            "Chữ ký hợp lệ chỉ xác thực một khóa đã ký; quyền thực thi còn tùy khóa đó có đúng vai trò theo quy tắc giao thức hay không.",
            "Chữ ký số chỉ dùng để mã hóa nội dung.",
            "Khóa công khai luôn có quyền ký giao dịch thay khóa bí mật.",
            "Authorization chỉ cần khi không dùng hàm băm."
          ],
          correct: 0,
          explain: "Một khóa hợp lệ của người lạ vẫn tạo chữ ký EUF-CMA hợp lệ, nhưng giao thức phải kiểm tra vai trò và quyền hạn."
        },
        {
          q: "Khi xảy ra phân vùng mạng (network partition), Voting-based BFT thường phản ứng thế nào?",
          options: [
            "Tự động giảm quorum xuống f phiếu.",
            "Chốt cả hai nhánh xung đột rồi gộp sau.",
            "Giữ Safety nhưng tạm dừng Liveness.",
            "Chuyển sang chốt xác suất không cần bỏ phiếu."
          ],
          correct: 2,
          explain: "BFT ưu tiên Safety khi mạng chia cắt: nhánh không gom đủ 2f + 1 phiếu sẽ dừng tiến triển."
        }
      ]
    },
    {
      id: "lecture-2",
      shortLabel: "L2",
      navTitle: "Mạng P2P & PoW",
      navSub: "Lecture 2",
      title: "Mạng P2P, lan truyền tin và đồng thuận kiểu Bitcoin",
      summary: "Hiểu cơ chế notice, request, data, compact blocks, cách phòng thủ Eclipse, Sybil, Flooding, Mempool Spam và 3 thuộc tính đồng thuận Nakamoto.",
      source: "Lecture2.md (30 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Trò chơi truyền tin qua tai",
      analogyText: "Nếu 10.000 người cùng đọc nguyên tờ báo 50 trang cho hàng xóm mỗi khi có tin mới, đường dây nghẽn cứng vì quá nhiều bản trùng. Thay vào đó, người ta chỉ nhắn nhanh mã tin ngắn (notice). Ai chưa có mới xin bản đầy đủ (request). Nhưng nếu tin đi quá chậm so với tốc độ ra tin mới, hai đầu thế giới sẽ cùng viết hai trang tiếp theo khác nhau và sinh ra cuộc đua block.",
      sections: [
        {
          heading: "Lan truyền block trong mạng P2P Overlay",
          html: `
            <ul>
              <li><strong>Peer / Overlay:</strong> Kết nối trực tiếp và đồ thị các kết nối peer đang hoạt động.</li>
              <li><strong>Announcement:</strong> Định danh ngắn hoặc header block gửi trước khi truyền dữ liệu đầy đủ.</li>
              <li><strong>Fan-out:</strong> Số lượng peer được chọn để gửi announcement.</li>
              <li><strong>Time-to-reach (TTR):</strong> Thời gian từ lúc block phát sinh đến khi bên nhận tải và kiểm tra hợp lệ xong; <code>t90</code> là phân vị thứ 90.</li>
              <li><strong>Stale rate:</strong> Tỷ lệ các block hợp lệ đã tạo nhưng không nằm trên chuỗi được chấp nhận trong khoảng thời gian đo.</li>
            </ul>
            <p><strong>Ví dụ độ trễ cộng dồn:</strong> <code>S -> A (80 ms) -> B (90 ms) -> D (70 ms) = 240 ms</code> một chiều, chưa tính RTT của request, thời gian truyền dữ liệu và thời gian validation!</p>
            <div class="formula-strip">Notice (short ID) -> Request (pull if missing) -> Data (full block) -> Validate -> Notice tiếp tới B</div>
            <p><strong>5 cơ chế điều khiển relay (Relay Controls):</strong></p>
            <ul>
              <li><strong>Deduplication:</strong> Lưu block ID đã thấy gần đây để chặn notice/request lặp.</li>
              <li><strong>Fan-out:</strong> Tăng hàng xóm giảm số hop nhưng tăng lưu lượng notice.</li>
              <li><strong>Compact blocks:</strong> Tái tạo block từ giao dịch đã có sẵn trong mempool cục bộ; chỉ request giao dịch còn thiếu khi tái tạo thất bại (fallback fetch).</li>
              <li><strong>Budgets &amp; queues:</strong> Giới hạn tài nguyên mỗi peer, nhưng dành riêng năng lực cho dữ liệu block.</li>
              <li><strong>Validation:</strong> Kiểm tra header và payload trước khi chấp nhận block hợp lệ.</li>
            </ul>
            <p><strong>Xác suất đua block minh họa (Poisson):</strong> <code>Pr[có block khác trong khoảng d] = 1 - e^(-d/T)</code>. (Lưu ý: đây chỉ là xác suất cuộc đua minh họa, không phải công thức tính trực tiếp stale rate toàn mạng.) Thực tế cần đo: median, <code>t90</code>, tail; tỷ lệ thành công compact block và fallback fetch; queue occupancy, drops, băng thông; stale rate trong cửa sổ tải tương đương.</p>
          `
        },
        {
          heading: "Mô hình đe dọa và 4 dạng tấn công tầng mạng",
          html: `
            <p>Kẻ tấn công có thể vận hành nhiều peer, quảng bá nhiều địa chỉ mạng, kiểm soát thời điểm gửi tin, làm cạn băng thông/bộ nhớ/CPU validation, và chi phối việc chọn peer của nạn nhân.</p>
            <div class="table-wrap">
              <table class="data-table">
                <caption>Tấn công tầng mạng và biện pháp giảm thiểu</caption>
                <thead>
                  <tr>
                    <th scope="col">Tấn công</th>
                    <th scope="col">Cơ chế &amp; Dấu hiệu</th>
                    <th scope="col">Phòng thủ chính</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Eclipse Attack</th>
                    <td>Các peer của kẻ tấn công chiếm phần lớn kết nối nạn nhân, gây nhận block trễ/chọn lọc và đào trên tip cũ. (Dấu hiệu: tập trung peer và độ trễ kéo dài, nhưng 1 dấu hiệu lẻ chưa đủ kết luận.)</td>
                    <td>Giới hạn tập trung theo mạng/ASN/dải IP; duy trì <strong>outbound</strong> độc lập với <strong>inbound</strong>; nhiều nguồn khám phá địa chỉ; xoay vòng và kiểm thử peer; đối chiếu notice giữa các peer độc lập.</td>
                  </tr>
                  <tr>
                    <th scope="row">Sybil Peers</th>
                    <td>Tạo hàng loạt khóa công khai giá rẻ giả làm nhiều peer để chiếm slot hàng xóm.</td>
                    <td>Đa dạng IP/ASN, giới hạn kết nối, chọn outbound ngẫu nhiên, phạt theo hành vi. <strong>Trọng số đồng thuận đến từ consensus, không phải số kết nối mạng.</strong></td>
                  </tr>
                  <tr>
                    <th scope="row">Flooding &amp; Queue Exhaustion</th>
                    <td>Gửi ồ ạt notice/payload để làm nghẽn băng thông hoặc hàng đợi validation.</td>
                    <td>Giới hạn kích thước, request, chi phí validation và tốc độ mỗi peer; deduplicate sớm; <strong>tách hàng đợi</strong> giữa block data và tx gossip; <strong>rate-limit cả control message</strong>.</td>
                  </tr>
                  <tr>
                    <th scope="row">Mempool Spam</th>
                    <td>Nhồi giao dịch rác/phụ thuộc chiếm bộ nhớ và CPU kiểm tra.</td>
                    <td>Pipeline: <code>received tx -> parse &amp; size -> verify signature -> policy checks -> insert</code>. Giới hạn mempool, chuỗi orphan; fee-based admission &amp; eviction; account-based kiểm thêm <strong>nonce</strong> và quy tắc thay thế.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p><strong>Ví dụ phân bổ băng thông (Busy Uplink):</strong> Uplink = <code>1.5 MB/s</code>. Token bucket mỗi peer tối đa 15% = <code>0.225 MB/s</code>, trần tổng <code>1.5 MB/s</code>. Ưu tiên notice block đã xác thực (có rate-limit riêng); khi nghẽn, bỏ bớt transaction gossip dư thừa trước khi làm đói dữ liệu block được yêu cầu.</p>
            <p><strong>Giám sát vận hành:</strong> Phân biệt peer chậm do topology trước khi phạt; khi nghi ngờ phân vùng/eclipse, tạm dừng chốt giao dịch giá trị cao hoặc tăng số xác nhận yêu cầu.</p>
          `
        },
        {
          heading: "Ba thuộc tính Nakamoto, đánh đổi tham số và quy trình chọn",
          html: `
            <p>Trong giao thức Nakamoto longest-chain (giả định sức mạnh đối nghịch bị chặn và độ trễ nằm trong vùng an toàn): <em>lưu ý các phân vị đo được (<code>t90, t99</code>) chỉ mô tả thực nghiệm, không tạo thành cận trên trường hợp xấu nhất (worst-case delivery bound).</em></p>
            <ul>
              <li><strong>Common Prefix:</strong> Bỏ đủ số block gần nhất thì chuỗi của các nút trung thực trùng khớp với xác suất cao.</li>
              <li><strong>Chain Growth:</strong> Chuỗi trung thực mở rộng với tốc độ tối thiểu trong khoảng thời gian đủ dài.</li>
              <li><strong>Chain Quality:</strong> Cận dưới tỷ trọng đóng góp của các nút trung thực trong các đoạn chuỗi đủ dài. (Lan truyền không đều gây <em>propagation bias</em>: thợ đào kết nối tốt sống sót block cao hơn, làm giảm chain quality.)</li>
            </ul>
            <p><strong>Đánh đổi tham số:</strong> Tăng <code>T/d</code> giảm cạnh tranh nhưng chờ block lâu hơn. Tăng kích thước block tăng tx/block nhưng kéo dài truyền, lắp compact block và validate. <strong>Độ sâu xác nhận k</strong> (quy ước Lecture 2: có thêm <code>k</code> block tiếp theo nối sau, khác quy ước <code>k - 1</code> ở Lecture 1) không thể chọn chỉ từ TTR và stale rate: bắt buộc xét thêm tỷ trọng sức mạnh đối nghịch và chiến lược tấn công.</p>
            <ol>
              <li>Đo <code>t50, t90</code> và tail delay cho block kích thước thực tế.</li>
              <li>Cố định giả định đe dọa: tỷ lệ sức mạnh đối nghịch, chế độ trễ mạng, rủi ro reorg chấp nhận được.</li>
              <li>Tinh chỉnh relay và chọn peer; đo lại dưới tải cao và sự cố.</li>
              <li>Đánh giá chu kỳ <code>T</code> và kích thước block theo stale rate và năng lực nút.</li>
              <li>Chọn độ sâu xác nhận <code>k</code> dựa trên mô hình bảo mật rồi tiếp tục giám sát mạng.</li>
            </ol>
          `
        }
      ],
      lab: {
        id: "lab-race-sim",
        title: "Thực hành: Bộ mô phỏng đua block (Poisson)",
        desc: "Kéo độ trễ lan truyền d và chu kỳ block T để xem xác suất đua 1 - e^(-d/T) và mức thiên lệch mạng."
      },
      quiz: [
        {
          q: "Lợi ích và chi phí chính của cơ chế Notice -> Request -> Data?",
          options: [
            "Giảm trùng lặp dữ liệu nặng, nhưng tốn thêm một vòng RTT cho bước request.",
            "Loại bỏ hoàn toàn độ trễ lan truyền.",
            "Ngăn tuyệt đối tấn công Eclipse mà không cần đa dạng IP.",
            "Tự chốt block mà không cần đồng thuận."
          ],
          correct: 0,
          explain: "Notice ID ngắn tránh truyền lặp block nặng; đổi lại nút chưa có tốn thêm một vòng RTT gửi request."
        },
        {
          q: "Compact blocks hoạt động dựa trên giả định nào?",
          options: [
            "Block được mã hóa đối xứng.",
            "Phần lớn giao dịch trong block mới đã nằm sẵn trong mempool cục bộ của bên nhận.",
            "Bên nhận bỏ qua kiểm tra chữ ký.",
            "Mạng không bao giờ rớt gói."
          ],
          correct: 1,
          explain: "Bên nhận tự lắp block từ mempool có sẵn; chỉ giao dịch thiếu mới dùng fallback fetch."
        },
        {
          q: "Phòng thủ Flooding trên đường truyền bận (ví dụ uplink 1.5 MB/s) cần lưu ý gì?",
          options: [
            "Tắt kiểm tra chữ ký để giảm CPU.",
            "Để control message không bị giới hạn tốc độ.",
            "Tách hàng đợi block data với tx gossip, đồng thời rate-limit cả control message.",
            "Chấp nhận càng nhiều inbound từ 1 dải IP càng tốt."
          ],
          correct: 2,
          explain: "Tách hàng đợi tránh tx rác chèn ép block data, và vẫn phải rate-limit control message tránh bị flood lớp ưu tiên cao."
        },
        {
          q: "Vì sao trọng số đồng thuận không bao giờ được dựa vào số kết nối mạng?",
          options: [
            "Vì mạng TCP chậm.",
            "Vì kẻ tấn công Sybil tạo hàng loạt khóa ảo giá rẻ để chiếm nhiều slot peer.",
            "Vì mỗi máy chỉ mở được 2 kết nối.",
            "Vì Eclipse chỉ ảnh hưởng máy nhỏ."
          ],
          correct: 1,
          explain: "Tạo danh tính peer gần như miễn phí; trọng số phải dựa trên cơ chế đồng thuận (PoW/PoS)."
        },
        {
          q: "Với d = 3 giây, T = 10 giây, xác suất có block khác trong khoảng d theo Poisson xấp xỉ?",
          options: ["3%", "25.9% (1 - e^-0.3)", "74.1%", "100%"],
          correct: 1,
          explain: "1 - e^(-3/10) = 1 - e^(-0.3) ≈ 0.259 (25.9%)."
        },
        {
          q: "Có thể chọn độ sâu xác nhận k chỉ từ TTR và stale rate không?",
          options: [
            "Có, vì t99 là cận trên worst-case.",
            "Có, chỉ cần nhân đôi stale rate.",
            "Không, bắt buộc xét thêm tỷ trọng sức mạnh đối nghịch và chiến lược tấn công.",
            "Không cần k vì PoW chốt tất định."
          ],
          correct: 2,
          explain: "Phân vị thực nghiệm không phải worst-case delivery bound; k phải chọn từ mô hình bảo mật đối nghịch."
        }
      ]
    },
    {
      id: "lecture-3-1",
      shortLabel: "I",
      navTitle: "Part I: Quorums & Locking",
      navSub: "Lecture3-PartI.md",
      title: "Lecture 3 (Part I): Quorums, Certificates và Locking",
      summary: "Suy ra ngưỡng vàng n >= 3f + 1 và q = 2f + 1, chứng minh hai bổ đề giao quorum, hiểu phản ví dụ n = 3f và quy tắc bỏ phiếu có khóa kiểu HotStuff.",
      source: "Lecture3-PartI.md (25 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Hội đồng biểu quyết có kẻ phản bội",
      analogyText: "Thay vì chạy đua giải toán như Bitcoin, hệ thống BFT giống một hội đồng chính thức gồm n thành viên, trong đó tối đa f người có thể phản bội (nói hai lời). Để ra quyết định không bao giờ tự mâu thuẫn dù có kẻ phản bội, hai nhóm đủ phiếu (quorum) bắt buộc phải có ít nhất một người trung thực đứng chung ở phần giao!",
      sections: [
        {
          heading: "Mô hình hệ thống và Partial Synchrony",
          html: `
            <ul>
              <li><strong>Tập validator:</strong> <code>N = {1, 2, ..., n}</code>, tối đa <code>f</code> nút Byzantine; phiếu bầu có xác thực (authenticated votes); nút trung thực tuân thủ đúng giao thức.</li>
              <li><strong>Tiến trình:</strong> Thực thi theo từng vòng (round/view), mỗi vòng có một proposer; ngưỡng phiếu tạo Quorum Certificate (QC) là <code>q</code>.</li>
              <li><strong>Partial Synchrony (Đồng bộ từng phần):</strong>
                <ul>
                  <li>Trước <strong>GST</strong> (Global Stabilization Time): độ trễ thông điệp giữa các nút trung thực có thể tùy ý.</li>
                  <li>Sau <strong>GST</strong>: mọi thông điệp giữa các nút trung thực đến nơi trong giới hạn <code>Δ</code>.</li>
                  <li><em>Growing timeouts</em> (thời gian chờ tăng dần) cuối cùng sẽ vượt qua <code>Δ</code> sau GST.</li>
                </ul>
              </li>
              <li><strong>Safety &amp; Liveness:</strong> Safety đúng <strong>ngay cả trước GST</strong>. Liveness chỉ đảm bảo <strong>sau GST</strong> (giả định timeout phù hợp và lịch chọn proposer công bằng về sau).</li>
            </ul>
          `
        },
        {
          heading: "Suy ra ngưỡng n >= 3f + 1 và q = 2f + 1",
          html: `
            <p><strong>Quorum:</strong> Tập <code>Q ⊆ N</code> thỏa <code>|Q| &gt;= q</code>. <strong>Quorum Certificate QC(b, r):</strong> tập phiếu từ ít nhất <code>q</code> validator phân biệt bầu cho block <code>b</code> trong cùng vòng <code>r</code> và cùng pha. Quy tắc cơ bản: mỗi validator trung thực ký tối đa <strong>1 block trong mỗi (round, phase)</strong>.</p>
            <ol>
              <li><strong>Điều kiện giao quorum (Safety):</strong> Với hai quorum bất kỳ <code>Q1, Q2</code>:
                <div class="formula-strip">|Q1 ∩ Q2| = |Q1| + |Q2| - |Q1 ∪ Q2| &gt;= 2q - n</div>
                Để chắc chắn có ít nhất 1 người trung thực ở phần giao: <code>2q - n &gt;= f + 1 ⟺ q &gt;= ceil((n + f + 1) / 2)</code>.
              </li>
              <li><strong>Điều kiện sẵn sàng (Availability / Liveness):</strong> Quorum vẫn phải hình thành ngay cả khi cả <code>f</code> nút Byzantine từ chối bỏ phiếu: <code>q &lt;= n - f</code>.</li>
              <li><strong>Kết hợp hai cận:</strong> <code>ceil((n + f + 1) / 2) &lt;= q &lt;= n - f</code>. Khoảng này khác rỗng khi và chỉ khi <strong><code>n &gt;= 3f + 1</code></strong>. Tại biên tối thiểu <code>n = 3f + 1</code>, hai cận trùng nhau tại <strong><code>q = 2f + 1</code></strong>.</li>
            </ol>
          `
        },
        {
          heading: "Hai bổ đề nền tảng và phản ví dụ tính chặt (n = 3f)",
          html: `
            <ul>
              <li><strong>Lemma 1 (Quorum Intersection):</strong> Với <code>n = 3f + 1, q = 2f + 1</code>, mọi cặp quorum giao nhau tại ít nhất <code>2(2f + 1) - (3f + 1) = f + 1</code> nút. Vì tối đa <code>f</code> nút Byzantine, ít nhất <strong>1 nút trong phần giao là trung thực</strong>.</li>
              <li><strong>Lemma 2 (Same-Round QC Uniqueness):</strong> Hai block xung đột <code>X, Y</code> không thể cùng có QC trong cùng vòng <code>r</code> và cùng pha. <em>Chứng minh phản chứng:</em> Giả sử có cả <code>QC(X, r)</code> và <code>QC(Y, r)</code>. Theo Lemma 1, tập ký giao nhau <code>&gt;= f + 1</code> nút nên tồn tại 1 nút trung thực ký cả <code>X</code> và <code>Y</code> ở vòng <code>r</code>, mâu thuẫn quy tắc bỏ phiếu!</li>
            </ul>
            <div class="callout-warn"><strong>Phản ví dụ tính chặt (n = 3f, q = 2f):</strong> Chia <code>n = 3f</code> thành 3 tập rời nhau cỡ <code>f</code>: <code>H1, H2</code> (trung thực) và <code>B</code> (Byzantine). Đặt <code>Q_X = H1 ∪ B</code> và <code>Q_Y = H2 ∪ B</code> (đều cỡ <code>2f</code>). Phần giao là <code>B</code> (toàn bộ Byzantine!). Trong cùng vòng: <code>H1</code> ký <code>X</code>, <code>H2</code> ký <code>Y</code>, <code>B</code> ký cả hai -> cả hai QC xung đột đều hợp lệ mà không có nút trung thực nào double-vote!</div>
          `
        },
        {
          heading: "Xuyên suốt nhiều vòng và quy tắc bỏ phiếu có khóa (Locking)",
          html: `
            <p>Lemma 2 chỉ cố định một <code>(round, phase)</code>. Giữa hai vòng <code>r1 &lt; r2</code>, một nút trung thực vẫn có thể ký <code>X</code> ở <code>r1</code> rồi ký nhánh xung đột <code>Y</code> ở <code>r2</code> nếu giao thức thiếu ràng buộc khóa.</p>
            <p><strong>Trạng thái mỗi validator theo dõi:</strong> <code>locked value</code> (block đang khóa phiếu sau), <code>locked round</code> (vòng tương ứng), <code>high QC</code> (QC có vòng cao nhất từng thấy).</p>
            <div class="formula-strip">Safe-Vote kiểu HotStuff: Bầu b kèm justifying QC nếu (b extends locked value) HOẶC (justifyingQC.round &gt; locked round)</div>
            <h3>Ví dụ minh họa (n = 4: A, B, C trung thực; D Byzantine; f = 1, q = 3)</h3>
            <p>Ở vòng <code>r1</code>, A đề xuất <code>X</code>; A, B, C bầu tạo thành <code>QC(X, r1)</code>.</p>
            <ul>
              <li><strong>Tình huống 1 (Cả 3 khóa trên X):</strong> A, B, C đều khóa tại <code>(X, r1)</code>. Sang <code>r2</code>, D đề xuất <code>Y</code> kèm QC vòng <code>&lt;= r1</code>. Cả A, B, C từ chối -> D có tối đa 1 phiếu, không tạo được <code>QC(Y, r2)</code>.</li>
              <li><strong>Tình huống 2 (Chỉ A kịp khóa trên X):</strong> B và C chưa nhận tin nên vẫn khóa ở tổ tiên chung của <code>X</code> và <code>Y</code>. Sang <code>r2</code>, B và C được phép bầu <code>Y</code>. Cộng thêm phiếu của D -> vẫn tạo được <strong><code>QC(Y, r2)</code></strong> xung đột ở hai vòng khác nhau!</li>
            </ul>
            <p><strong>3 điều kiện bắt buộc để chứng minh Finality đầy đủ:</strong> (1) Khi nào validator thiết lập hoặc cập nhật <code>lock</code>; (2) QC nào được phép justify một phiếu ngoài nhánh đang khóa; (3) Chuỗi QC hoặc pha bỏ phiếu nào kích hoạt lệnh <code>commit</code>.</p>
          `
        }
      ],
      lab: {
        id: "lab-bft-quorum",
        title: "Thực hành: Bộ kiểm tra Quorum BFT (n >= 3f + 1)",
        desc: "Thay đổi tổng số validator n và số kẻ phản bội f để kiểm tra cận Safety và Liveness, hoặc thử phản ví dụ n = 3f."
      },
      quiz: [
        {
          q: "Tại sao ngưỡng sẵn sàng (Liveness) của BFT yêu cầu q <= n - f?",
          options: [
            "Để giảm băng thông truyền thông.",
            "Để quorum vẫn hình thành ngay cả khi cả f nút Byzantine im lặng không bỏ phiếu.",
            "Để nút Byzantine được phép ký hai lần.",
            "Để chạy được trước GST."
          ],
          correct: 1,
          explain: "Khi f nút lỗi từ chối bỏ phiếu, chỉ còn n - f nút trung thực tham gia nên ngưỡng q không được vượt quá n - f."
        },
        {
          q: "Với n = 3f + 1 và q = 2f + 1, hai quorum bất kỳ giao nhau tối thiểu bao nhiêu nút?",
          options: ["f nút.", "f + 1 nút (chứa >= 1 nút trung thực).", "2f nút.", "1 nút bất kỳ."],
          correct: 1,
          explain: "|Q1 ∩ Q2| >= 2(2f + 1) - (3f + 1) = f + 1 nút. Vì tối đa f Byzantine nên chắc chắn có >= 1 nút trung thực."
        },
        {
          q: "Trong phản ví dụ n = 3f, q = 2f, vì sao cả QC(X, r) và QC(Y, r) đều hình thành mà không nút trung thực nào double-vote?",
          options: [
            "Vì nút trung thực không kiểm tra chữ ký.",
            "Vì phần giao Q_X ∩ Q_Y = B gồm toàn f nút Byzantine, chỉ chúng ký cả hai.",
            "Vì q = 2f lớn hơn n.",
            "Vì timeout bằng 0."
          ],
          correct: 1,
          explain: "H1 chỉ ký X, H2 chỉ ký Y; chỉ nhóm B (nằm trọn ở phần giao) ký cả hai nên hai QC xung đột cùng tồn tại."
        },
        {
          q: "Theo Safe-Vote Predicate kiểu HotStuff, validator chấp nhận đề xuất hợp lệ b kèm QC_j khi nào?",
          options: [
            "Chỉ khi b được proposer cũ đề xuất.",
            "Khi b mở rộng locked value HOẶC round(QC_j) > locked round.",
            "Mọi lúc miễn là chưa quá timeout.",
            "Chỉ khi round(QC_j) < locked round."
          ],
          correct: 1,
          explain: "Safe-vote cho phép tiếp nối nhánh đang khóa, hoặc chuyển nhánh nếu có justifying QC ở vòng cao hơn khóa hiện tại."
        },
        {
          q: "Trong mô hình Partial Synchrony, thuộc tính nào được giữ vững ngay cả trước GST?",
          options: ["Cả Safety và Liveness.", "Chỉ Safety.", "Chỉ Liveness.", "Không thuộc tính nào."],
          correct: 1,
          explain: "Safety dựa vào giao quorum và locking nên luôn đúng cả khi mạng lag trước GST; Liveness mới cần sau GST."
        },
        {
          q: "Lemma 2 (Same-Round QC Uniqueness) đã đủ để chứng minh Finality xuyên suốt nhiều vòng chưa?",
          options: [
            "Đủ hoàn toàn.",
            "Chưa đủ: cần thêm quy tắc khóa (lock update) và điều kiện commit để loại trừ hai QC xung đột ở hai vòng khác nhau.",
            "Đủ nếu dùng n = 3f.",
            "Chỉ cần thay đổi hàm băm."
          ],
          correct: 1,
          explain: "Tình huống 2 ở n = 4 chứng minh hai QC xung đột vẫn có thể xuất hiện ở r1 và r2 khác nhau nếu chỉ một phần nút kịp khóa."
        }
      ]
    },
    {
      id: "lecture-3-2",
      shortLabel: "II",
      navTitle: "Part II: PBFT, Tendermint, HotStuff",
      navSub: "Lecture3-PartII.md",
      title: "Lecture 3 (Part II): PBFT, Tendermint và Chained HotStuff",
      summary: "Nắm bằng chứng commit, cơ chế đổi leader, phác thảo chứng minh Safety xuyên vòng, Pacemaker và Optimistic Responsiveness của ba họ giao thức BFT kinh điển.",
      source: "Lecture3-PartII.md (17 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Ba cách điều hành cuộc họp nhanh gọn",
      analogyText: "PBFT giống cuộc họp mọi người đều hô to cho tất cả cùng nghe qua 2 lượt biểu quyết. Tendermint có thêm chốt khóa PoLC để không ai lật kèo sang vòng sau. Chained HotStuff giống dây chuyền lắp ráp ô tô: mỗi vòng chỉ cần gửi 1 phiếu cho leader gom lại thành QC nén, giảm lưu lượng phiếu từ bậc hai O(n^2) xuống tuyến tính O(n)!",
      sections: [
        {
          heading: "So sánh tổng quan 3 giao thức BFT",
          html: `
            <p>Giả định chung từ Part I: <code>n = 3f + 1</code>, tối đa <code>f</code> Byzantine, <code>q = 2f + 1</code>, thông điệp xác thực, partial synchrony (trễ <code>&lt;= Δ</code> sau GST).</p>
            <div class="table-wrap">
              <table class="data-table">
                <caption>Đối chiếu PBFT, Tendermint và Chained HotStuff</caption>
                <thead>
                  <tr>
                    <th scope="col">Tiêu chí</th>
                    <th scope="col">PBFT</th>
                    <th scope="col">Tendermint</th>
                    <th scope="col">Chained HotStuff</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><th scope="row">Số pha phiếu / vòng</th><td><code>prepare</code> + <code>commit</code></td><td><code>prevote</code> + <code>precommit</code></td><td><code>1 vote / view</code> (pipeline)</td></tr>
                  <tr><th scope="row">Bằng chứng commit</th><td>Commit quorum (<code>2f + 1</code>)</td><td>Precommit quorum (<code>2f + 1</code>)</td><td><strong>3-chain của các QC</strong> liên tiếp</td></tr>
                  <tr><th scope="row">Cơ chế khóa</th><td><code>prepared-local</code> + <code>View-Change</code></td><td>Khóa tại <code>PoLC</code> (<code>2f + 1</code> prevotes)</td><td><code>lockedQC</code> cập nhật theo <strong>2-chain</strong></td></tr>
                  <tr><th scope="row">Phục hồi leader</th><td>Thu <code>2f + 1</code> View-Change -> <code>New-View</code></td><td>Đổi round, trích dẫn <code>PoLC</code> cũ</td><td>Leader chọn <code>highQC</code> cao nhất từ <code>New-View</code></td></tr>
                  <tr><th scope="row">Lưu lượng vote*</th><td><code>O(n^2)</code></td><td><code>O(n^2)</code></td><td><strong><code>O(n)</code></strong></td></tr>
                </tbody>
              </table>
            </div>
            <p><em>*Lưu lượng phiếu all-to-all chuẩn của PBFT/Tendermint so với phiếu do leader gom kèm QC nén của HotStuff (không tính truyền tải block).</em></p>
          `
        },
        {
          heading: "Chi tiết và phác thảo chứng minh Safety của từng giao thức",
          html: `
            <h3>1. PBFT (Pre-Prepare -> Prepare -> Commit)</h3>
            <ul>
              <li><strong>Pre-prepare:</strong> Primary gán digest yêu cầu <code>d</code> vào số thứ tự <code>s</code> trong view <code>v</code>.</li>
              <li><strong>Prepare:</strong> Backup multicast <code>Prepare</code>. Đạt <code>prepared-local</code> khi có 1 <code>Pre-Prepare</code> khớp và <code>2f</code> <code>Prepare</code> từ các backup khác nhau (tổng <code>2f + 1</code> replica).</li>
              <li><strong>Commit:</strong> Sau khi <code>prepared-local</code>, đạt <code>committed-local</code> khi nhận <code>2f + 1</code> thông điệp <code>Commit</code> khớp.</li>
              <li><strong>View-Change Safety:</strong> Một <code>committed-local</code> có <code>2f + 1</code> người gửi Commit nên ít nhất <code>f + 1</code> nút trung thực đã <code>prepared</code>. Mọi tập <code>2f + 1</code> báo cáo <code>View-Change</code> đều giao với nhóm đó, nên bằng chứng không mất. Primary mới bắt buộc chọn <em>prepared certificate có view cao nhất</em> được báo cáo.</li>
            </ul>
            <h3>2. Tendermint (Prevote -> Precommit)</h3>
            <ul>
              <li><strong>Proposal &amp; Prevote:</strong> Đề xuất block <code>b</code> tại <code>(height h, round r)</code>. Validator prevote cho <code>b</code> (hợp lệ và khớp lock) hoặc <code>nil</code>.</li>
              <li><strong>PoLC &amp; Precommit:</strong> <code>2f + 1</code> prevotes cho <code>b</code> tạo thành <strong>PoLC (Proof of Lock Change)</strong>, khiến validator khóa/cập nhật khóa lên <code>b</code> và gửi <code>precommit(b)</code>; ngược lại <code>precommit(nil)</code>.</li>
              <li><strong>Commit &amp; Mở khóa:</strong> <code>2f + 1</code> precommits cho <code>b</code> tại <code>(h, r)</code> thì commit. Chỉ mở khóa khi có <strong>PoLC ở round sau</strong> hoặc <strong>PoLC cho <code>nil</code></strong>.</li>
              <li><strong>Safety xuyên vòng:</strong> Precommit quorum để lại <code>&gt;= f + 1</code> nút trung thực khóa trên <code>b</code>. Giả sử có <code>r' &gt; r</code> sớm nhất xuất hiện PoLC cho <code>x ≠ b</code>: vì chưa có PoLC xung đột trước <code>r'</code>, <code>f + 1</code> nút đó không thể prevote <code>x</code> tại <code>r'</code> -> tối đa còn <code>2f</code> phiếu, mâu thuẫn ngưỡng <code>2f + 1</code>!</li>
            </ul>
            <h3>3. Chained HotStuff (3-Chain Commit)</h3>
            <ul>
              <li><strong>Cấu trúc chuỗi:</strong> <code>B0 (QC) -> B1 (QC) -> B2 (QC) -> B3</code> (các block <code>B0, B1, B2</code> chứng nhận ở các view liên tiếp và nối cha-con trực tiếp). Khi xử lý <code>B3</code> kèm <code>QC(B2)</code>, replica commit <strong><code>B0</code></strong> và tổ tiên chưa commit.</li>
              <li><strong>Quy tắc:</strong> Bầu tối đa 1 lần/view theo Safe-Vote Rule. <strong>2-chain</strong> cập nhật <code>lockedQC</code>; <strong>3-chain</strong> commit <code>B0</code>. Leader thu <code>New-View</code> và nối vào <code>highQC</code> cao nhất.</li>
              <li><strong>3-Chain Safety:</strong> 3-chain để lại <code>&gt;= f + 1</code> cử tri trung thực của <code>B2</code> đang khóa trên nhánh <code>B0</code>. Xét QC đầu tiên ở view sau <code>B2</code> xung đột với <code>B0</code>: quorum của nó giao với nhóm <code>f + 1</code> bị khóa đó, đòi hỏi justifying QC xung đột có view cao hơn <code>lockedQC</code>, điều không thể tồn tại vì các view xen giữa đã thuộc 3-chain.</li>
            </ul>
          `
        },
        {
          heading: "Pacemaker, Optimistic Responsiveness và các kịch bản sự cố",
          html: `
            <ul>
              <li><strong>Pacemaker &amp; Timeouts:</strong> Trước GST tin trễ nên liên tục đổi view. Sau GST, tiến triển đòi hỏi các replica <em>chồng lấp đủ lâu (overlap)</em> trong một view có leader trung thực. Ngân sách timeout phải gồm: đồng bộ view + đề xuất + bỏ phiếu.</li>
              <li><strong>Optimistic Responsiveness:</strong> Trong mạng kịp thời và leader trung thực, tốc độ tiến triển bám theo <strong>độ trễ thực tế của thông điệp</strong> thay vì chờ hết cận trên <code>Δ</code>.
                <ul>
                  <li><em>HotStuff:</em> Sau đồng bộ view, leader tiến ngay khi nhận đủ proposal và vote.</li>
                  <li><em>PBFT:</em> Đổi view đòi hỏi thu thập và xác minh các prepared certificates.</li>
                  <li><em>Tendermint:</em> Proposer có thể phải chờ thêm để học được PoLC mới nhất trước khi validator tiến triển.</li>
                </ul>
              </li>
              <li><strong>3 kịch bản sự cố:</strong> (1) <em>Faulty leader:</em> nói hai lời hoặc giấu proposal làm treo round -> timeout đổi leader. (2) <em>Conflicting QCs:</em> HotStuff có thể tạo QC cho các fork ở <em>các view khác nhau</em>; block chỉ commit chắc khi đạt đủ 3-chain. (3) <em>Delayed messages:</em> ngay cả leader trung thực vẫn có thể bị timeout trước GST.</li>
            </ul>
          `
        }
      ],
      lab: {
        id: "lab-bft-protocols",
        title: "Thực hành: So sánh lưu lượng vote O(n^2) vs O(n)",
        desc: "Kéo số validator n để thấy chi phí phiếu bầu của PBFT/Tendermint bùng nổ bậc hai so với Chained HotStuff tuyến tính."
      },
      quiz: [
        {
          q: "Trong PBFT, một backup đạt trạng thái prepared-local khi nào?",
          options: [
            "Chỉ cần nhận 1 thông điệp Pre-Prepare.",
            "Có 1 Pre-Prepare khớp và 2f thông điệp Prepare từ các backup khác nhau (tổng 2f + 1).",
            "Có 2f + 1 thông điệp View-Change.",
            "Có đủ 3-chain QC."
          ],
          correct: 1,
          explain: "prepared-local đòi hỏi 1 Pre-Prepare khớp cộng 2f Prepare từ các backup phân biệt."
        },
        {
          q: "Trong Tendermint, điều gì cho phép validator mở khóa (unlock) khỏi block b đang khóa?",
          options: [
            "Chờ hết 10 giây tự động mở khóa.",
            "Một PoLC ở round sau hoặc một PoLC cho nil.",
            "Đề xuất mới từ bất kỳ proposer nào.",
            "Một phiếu precommit đơn lẻ."
          ],
          correct: 1,
          explain: "Trong Tendermint, khóa chỉ cập nhật/giải phóng khi xuất hiện PoLC (2f + 1 prevotes) ở round cao hơn hoặc PoLC cho nil."
        },
        {
          q: "Trong Chained HotStuff, 2-chain và 3-chain có vai trò khác nhau như thế nào?",
          options: [
            "2-chain cập nhật lockedQC; 3-chain liên tiếp (kích hoạt bởi B3 kèm QC(B2)) commit block cũ nhất B0.",
            "2-chain commit ngay; 3-chain chỉ để đổi leader.",
            "Cả hai chỉ cập nhật highQC.",
            "3-chain xóa toàn bộ các khóa cũ."
          ],
          correct: 0,
          explain: "Pipeline HotStuff dùng 2-chain để đặt lock và 3-chain liên tiếp để chốt block B0."
        },
        {
          q: "Ưu thế về lưu lượng phiếu bầu chuẩn của Chained HotStuff so với PBFT và Tendermint là gì?",
          options: [
            "O(1) không phụ thuộc n.",
            "O(n) tuyến tính nhờ leader gom vote thành QC nén, so với O(n^2) all-to-all.",
            "O(n^3) an toàn hơn.",
            "Giống hệt nhau."
          ],
          correct: 1,
          explain: "Thay vì mọi nút gửi phiếu cho mọi nút khác (O(n^2)), HotStuff gửi vote về leader gom lại (O(n))."
        },
        {
          q: "Optimistic Responsiveness có nghĩa là gì?",
          options: [
            "Luôn chờ đủ hết thời gian Δ mới tiến sang vòng mới.",
            "Trong điều kiện mạng tốt và leader trung thực, tốc độ tiến triển bám theo độ trễ thông điệp thực tế thay vì cận trên Δ.",
            "Chấp nhận cả block sai chữ ký để chạy nhanh hơn.",
            "Chạy được không cần mạng Internet."
          ],
          correct: 1,
          explain: "Khi mạng êm và leader tốt, giao thức tiến ngay khi gom đủ phiếu theo độ trễ mạng thực."
        },
        {
          q: "Phát biểu nào đúng về các QC trong Chained HotStuff?",
          options: [
            "Hai nhánh xung đột không bao giờ có QC kể cả ở các view khác nhau.",
            "HotStuff có thể tạo QC cho các fork ở các view khác nhau; chỉ block đạt đủ 3-chain mới commit chắc chắn.",
            "Mỗi view được bầu tối đa 2 block xung đột.",
            "Chữ ký leader thay thế hoàn toàn QC."
          ],
          correct: 1,
          explain: "Same-Round QC Uniqueness chỉ cấm 2 QC cùng view; khác view vẫn có thể tạo QC xung đột cho tới khi bị điều kiện 3-chain khóa chặt."
        }
      ]
    },
    {
      id: "lecture-3-3",
      shortLabel: "III",
      navTitle: "Part III: Stake & Casper FFG",
      navSub: "Lecture3-PartIII.md",
      title: "Lecture 3 (Part III): Stake-Weighted Quorums và Casper FFG",
      summary: "Chuyển từ đếm đầu người sang trọng số cổ phần, hiểu cơ chế Justified và Finalized của Casper FFG, hai luật Slashing, Accountable Safety và Weak Subjectivity.",
      source: "Lecture3-PartIII.md (18 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Đại hội cổ đông có đặt tiền bảo chứng",
      analogyText: "Trên mạng công khai ai cũng tạo được nghìn nick ảo, nên không thể chia mỗi máy 1 phiếu. Proof-of-Stake (PoS) chia quyền biểu quyết theo số tiền đặt cọc (stake): ai góp 10% tiền cọc có 10% trọng số phiếu. Và nếu bắt được bằng chứng một cổ đông ký gian hai đầu, hệ thống thẳng tay cắt tiền cọc (slashing) của người đó!",
      sections: [
        {
          heading: "Quorum có trọng số (Stake-Weighted Quorums)",
          html: `
            <p>Xét tập validator <code>V = {v1, ..., vn}</code> có trọng số <code>w_i &gt; 0</code> cố định trong phân tích; tổng trọng số <code>W = w(V)</code>; tập Byzantine <code>B</code> có <code>W_B = w(B)</code> và tỷ trọng <code>β = W_B / W</code>. Quorum ngưỡng <code>α ∈ (1/2, 1]</code> thỏa <code>w(Q) &gt;= αW</code> (mỗi định danh validator tính 1 phiếu nhân trọng số <code>w_i</code>).</p>
            <div class="formula-strip">w(Q1 ∩ Q2) &gt;= (2α - 1)W   |   w((Q1 ∩ Q2) \\ B) &gt;= (2α - 1 - β)W   =>   an toàn khi 2α - 1 &gt; β</div>
            <ul>
              <li>Ngưỡng chuẩn <strong><code>α = 2/3</code></strong> đủ an toàn khi <strong><code>β &lt; 1/3</code></strong>.</li>
              <li><strong>Ví dụ số:</strong> <code>W = 100</code>, <code>W_B = 30</code>, <code>α = 2/3</code> (<code>q = 66.67</code>). Nếu <code>w(Q1) = w(Q2) = 67</code> thì <code>w(Q1 ∩ Q2) &gt;= 67 + 67 - 100 = 34</code>, suy ra ít nhất <code>34 - 30 = 4</code> trọng số trung thực ở phần giao!</li>
              <li><strong>Epochs &amp; Committees:</strong> Tại biên epoch, thành viên và trọng số thay đổi nên chứng minh finality xuyên epoch cần thêm <em>reconfiguration rule</em>. Lấy mẫu <em>committees</em> nhỏ có thể làm tỷ trọng Byzantine cục bộ lệch khỏi toàn tập validator -> cần thêm cận xác suất riêng.</li>
            </ul>
          `
        },
        {
          heading: "Casper FFG: Justified, Finalized và hai điều kiện Slashing",
          html: `
            <p>Mỗi checkpoint <code>c</code> có epoch <code>e(c)</code> và block root. Phiếu bầu <code>(s, t)</code> nối nguồn <code>s</code> tới đích muộn hơn <code>t</code> (<code>e(s) &lt; e(t)</code>). Một <strong>supermajority link</strong> <code>s -> t</code> được ít nhất <code>2W/3</code> trọng số ủng hộ (ví dụ: <code>Genesis C0 --(0.68W)--> C1 --(0.70W)--> C2 --(0.69W)--> C3</code>).</p>
            <ul>
              <li><strong>Justified:</strong> <code>Genesis</code> mặc định là justified. Checkpoint <code>t</code> là justified khi có supermajority link <code>s -> t</code> từ một <code>s</code> đã justified <em>(không nhất thiết hai epoch kề nhau)</em>.</li>
              <li><strong>Finalized:</strong> Checkpoint justified <code>s</code> trở thành finalized khi có supermajority link <code>s -> t</code> tới <strong>con trực tiếp</strong> trong cây checkpoint: <strong><code>e(t) = e(s) + 1</code></strong>.</li>
            </ul>
            <div class="callout-warn"><strong>Hai điều kiện Slashing (với 2 phiếu phân biệt (s1, t1) và (s2, t2) cùng 1 validator ký):</strong>
              <ul>
                <li><strong>Double vote:</strong> <code>e(t1) = e(t2)</code> (bầu hai đích khác nhau ở cùng epoch).</li>
                <li><strong>Surround vote:</strong> <code>e(s1) &lt; e(s2) &lt; e(t2) &lt; e(t1)</code> (khoảng phiếu này bao trọn nghiêm ngặt khoảng phiếu kia).</li>
              </ul>
            </div>
          `
        },
        {
          heading: "Accountable Safety, giới hạn Slashing và Weak Subjectivity",
          html: `
            <ul>
              <li><strong>Accountable Safety (trọng số cố định):</strong> Hai checkpoint xung đột không thể cùng được finalized, trừ khi ít nhất <strong><code>W/3</code></strong> trọng số ký phiếu vi phạm điều kiện slashing.
                <ul>
                  <li>Hai supermajority link bất kỳ giao nhau ít nhất <code>W/3</code> trọng số.</li>
                  <li>Hai checkpoint justified xung đột cùng độ cao -> bắt buộc phạm <strong>double votes</strong>.</li>
                  <li>Hai checkpoint finalized xung đột khác độ cao -> một justification link nhánh này vắt ngang link chốt con trực tiếp nhánh kia -> phạm <strong>surround votes</strong> (nếu không đã rơi vào double votes).</li>
                </ul>
              </li>
              <li><strong>Giới hạn của Slashing:</strong> Hình phạt phụ thuộc quy tắc phạt và việc bằng chứng có được đưa lên chuỗi được chấp nhận hay không. Slashing làm tấn công <em>truy cứu trách nhiệm (attributable) và tốn kém</em>, nhưng không loại trừ tuyệt đối kẻ nắm đủ stake.</li>
              <li><strong>Weak Subjectivity &amp; Long-Range Fork:</strong> Validator có thể rút stake và rời tập hoạt động. Kẻ tấn công giữ khóa ký cũ tạo nhánh giả từ quá khứ: với client mới đồng bộ từ Genesis, các chữ ký cũ trông vẫn hợp lệ! Giải pháp: client mới hoặc offline lâu cần một <strong>trusted checkpoint đủ gần</strong> theo <em>weak-subjectivity period</em>, rồi mới tự xác minh tiếp.</li>
            </ul>
          `
        }
      ],
      lab: {
        id: "lab-casper-slashing",
        title: "Thực hành: Máy quét Slashing Casper FFG",
        desc: "Chọn hai phiếu bầu (s1 -> t1) và (s2 -> t2) để trực quan hóa vòm epoch và tự động phát hiện Double Vote, Surround Vote hay An toàn."
      },
      quiz: [
        {
          q: "Với W = 100, W_B = 30, α = 2/3, hai quorum đều có trọng số 67. Trọng số trung thực tối thiểu ở phần giao là bao nhiêu?",
          options: ["0.", "4.", "30.", "34."],
          correct: 1,
          explain: "Phần giao ít nhất 67 + 67 - 100 = 34; trừ đi tối đa 30 Byzantine còn ít nhất 4 trọng số trung thực."
        },
        {
          q: "Trong Casper FFG, một checkpoint s (đã justified) trở thành Finalized khi nào?",
          options: [
            "Khi có supermajority link tới bất kỳ hậu duệ nào sau đó.",
            "Khi có supermajority link s -> t tới con trực tiếp thỏa e(t) = e(s) + 1.",
            "Khi nhận đủ 50% trọng số.",
            "Khi không có giao dịch nào trong epoch đó."
          ],
          correct: 1,
          explain: "Justification không đòi hỏi epoch kề nhau, nhưng Finalization đòi hỏi link tới con trực tiếp e(t) = e(s) + 1."
        },
        {
          q: "Một validator ký phiếu (1 -> 6) và (2 -> 4). Đây là vi phạm gì?",
          options: ["An toàn.", "Double vote.", "Surround vote.", "Long-range fork."],
          correct: 2,
          explain: "Vì 1 < 2 < 4 < 6, phiếu đầu bao trọn nghiêm ngặt phiếu sau nên là Surround vote."
        },
        {
          q: "Một validator ký phiếu (1 -> 5) và (3 -> 5). Đây là vi phạm gì?",
          options: ["An toàn.", "Double vote.", "Surround vote.", "Không hợp lệ do s > t."],
          correct: 1,
          explain: "Hai phiếu phân biệt có cùng target epoch e(t1) = e(t2) = 5 nên là Double vote."
        },
        {
          q: "Accountable Safety trong Casper FFG phát biểu điều gì (khi trọng số cố định)?",
          options: [
            "Hai checkpoint xung đột không thể cùng finalize trừ khi >= W/3 trọng số ký phiếu slashable.",
            "W/3 số tiền chắc chắn bị đốt cháy ngay lập tức trong mọi trường hợp.",
            "Không kẻ nào nắm > 1/3 stake có thể tấn công.",
            "Chỉ cần 1 validator trung thực là đủ."
          ],
          correct: 0,
          explain: "Hai link >= 2W/3 giao nhau >= W/3, nên 2 checkpoint xung đột cùng finalize để lộ >= W/3 trọng số vi phạm slashing."
        },
        {
          q: "Giải pháp Weak Subjectivity chống tấn công Long-Range Fork hoạt động thế nào?",
          options: [
            "Bắt mọi validator giữ stake vĩnh viễn.",
            "Client mới hoặc offline quá lâu dùng một trusted checkpoint đủ gần thay vì tự đồng bộ mù từ Genesis.",
            "Xóa lịch sử giao dịch cũ sau mỗi epoch.",
            "Chuyển sang Proof-of-Work mỗi 100 epoch."
          ],
          correct: 1,
          explain: "Khóa cũ của validator đã rút stake trông vẫn hợp lệ từ Genesis; neo vào recent trusted checkpoint sẽ loại bỏ nhánh giả."
        }
      ]
    },
    {
      id: "lecture-3-4",
      shortLabel: "IV",
      navTitle: "Part IV: Gasper & Async BFT",
      navSub: "Lecture3-PartIV.md",
      title: "Lecture 3 (Part IV): Hiệu năng, Gasper, Economic Finality và Async BFT",
      summary: "Hiểu các thước đo hiệu năng đồng thuận, kiến trúc Gasper của Ethereum, định giá Accountability Bound W/3, đổi ngưỡng quorum (α1, α2) và giao thức Async BFT/DAG.",
      source: "Lecture3-PartIV.md (17 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Lái xe nhanh mà vẫn có phanh khẩn cấp",
      analogyText: "Gasper của Ethereum ghép hai bộ máy: LMD-GHOST giống tay lái linh hoạt chọn nhánh dẫn đầu theo tin mới nhất để mạng chạy mượt, còn Casper FFG giống phanh khóa bánh ở từng chặng checkpoint để đã chốt là không lật ngược được nữa.",
      sections: [
        {
          heading: "Các thước đo hiệu năng và kỹ thuật tối ưu",
          html: `
            <ul>
              <li><strong>Finality latency:</strong> Thời gian từ lúc đề xuất block đến khi block được chốt (finalized).</li>
              <li><strong>Throughput:</strong> Số giao dịch (hoặc byte) được chốt mỗi giây.</li>
              <li><strong>Communication:</strong> Lưu lượng vote, kích thước certificate và truyền tải block (<em>lưu ý: gom chữ ký vote aggregation không rút ngắn thời gian truyền block lớn!</em>).</li>
              <li><strong>Optimistic responsiveness:</strong> Sau GST, tốc độ bám độ trễ mạng thực thay vì cận trên <code>Δ</code>.</li>
              <li><strong>Pipelining:</strong> Tăng thông lượng ổn định nhưng <strong>không tự giảm finality latency</strong> của từng block riêng lẻ.</li>
            </ul>
            <div class="table-wrap">
              <table class="data-table">
                <caption>Lợi ích và đánh đổi của 4 cơ chế tăng tốc đồng thuận</caption>
                <thead>
                  <tr><th scope="col">Cơ chế</th><th scope="col">Lợi ích điển hình</th><th scope="col">Chi phí / Điều kiện</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row">Signature aggregation</th><td>Giảm kích thước payload của QC.</td><td>Chi phí thu thập và xác minh các shares.</td></tr>
                  <tr><th scope="row">Pipelined certification</th><td>Tăng throughput ở trạng thái ổn định.</td><td>Block vẫn chờ qua nhiều block sau trước khi commit.</td></tr>
                  <tr><th scope="row">Sampled committees</th><td>Ít cử tri bỏ phiếu hơn mỗi quyết định.</td><td>Sai số lấy mẫu và rủi ro ủy ban bị chiếm đa số Byzantine.</td></tr>
                  <tr><th scope="row">Faster leader rotation</th><td>Giảm thời gian kẹt với proposer lỗi.</td><td>Chi phí đồng bộ view và lưu lượng timeout.</td></tr>
                </tbody>
              </table>
            </div>
          `
        },
        {
          heading: "Kiến trúc Gasper của Ethereum và so sánh 4 họ giao thức",
          html: `
            <p><strong>Gasper = LMD-GHOST + Casper FFG:</strong></p>
            <ul>
              <li><strong>LMD-GHOST</strong> chọn chain head dựa trên các attestation mới nhất của validator; proposer mở rộng trên head hợp lệ đó.</li>
              <li><strong>Casper FFG</strong> dùng supermajority checkpoint votes để justify và finalize checkpoint.</li>
              <li><strong>LMD-GHOST bắt buộc loại trừ</strong> mọi nhánh xung đột với checkpoint đã finalized.</li>
              <li>Vòng đời giả định cho client: <code>Fork Choice -> Checkpoint Finality -> Slashing Evidence -> Weak Subjectivity</code>.</li>
            </ul>
            <div class="table-wrap">
              <table class="data-table">
                <caption>So sánh bằng chứng commit và phục hồi leader của 4 giao thức</caption>
                <thead>
                  <tr><th scope="col">Giao thức</th><th scope="col">Bằng chứng Commit</th><th scope="col">Phục hồi / Đề xuất tiếp</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row">PBFT</th><td>Prepare và Commit quorums</td><td>Prepared certificates trong <code>View-Change</code></td></tr>
                  <tr><th scope="row">Tendermint</th><td>Precommit quorum tại 1 <code>(height, round)</code></td><td>Round mới; lock và <code>PoLC</code></td></tr>
                  <tr><th scope="row">Chained HotStuff</th><td>3-chain liên tiếp có QC</td><td><code>highQC</code> cao nhất + kiểm lock cục bộ (linear view change)</td></tr>
                  <tr><th scope="row">Gasper (Ethereum)</th><td>Liên kết checkpoint của Casper FFG</td><td>Fork-choice LMD-GHOST và attestations</td></tr>
                </tbody>
              </table>
            </div>
          `
        },
        {
          heading: "Economic Finality, Validator Churn và thay đổi ngưỡng quorum",
          html: `
            <p>Trong Casper FFG (trọng số cố định), chốt 2 checkpoint xung đột kéo theo <code>W_slashable &gt;= W/3</code>. <strong>Ví dụ định giá:</strong> nếu <code>W = 10^6 ETH</code> và giá <code>2.000 USD/ETH</code>, trọng số tối thiểu bị slashable là <code>333.333,3 ETH</code>, tương đương giá trị danh nghĩa xấp xỉ <strong>667 triệu USD</strong>.</p>
            <div class="callout-warn"><strong>Phân biệt quan trọng:</strong> <code>W/3</code> trọng số <em>slashable</em> khác <code>W/3</code> stake <em>thực tế bị đốt (burned)</em>. Tổn thất thực còn tùy quy tắc phạt, phần stake còn nằm trong cửa sổ rút/slashing và bằng chứng có lên chuỗi hay không.</div>
            <p><strong>Validator churn:</strong> Khi validator ra/vào hoặc đổi số dư, cần quy tắc chuyển tiếp trọng số mà vẫn bảo toàn lịch sử đã chốt; client mới hoặc offline lâu dùng weak-subjectivity checkpoint.</p>
            <div class="formula-strip">Hai ngưỡng α1, α2 (cùng snapshot): w(Q1 ∩ Q2) &gt;= (α1 + α2 - 1)W   =>   an toàn khi α1 + α2 &gt; 1 + β</div>
            <p>Phải kiểm tra điều kiện <code>α1 + α2 &gt; 1 + β</code> cho mọi cặp certificate có thể xung đột.</p>
          `
        },
        {
          heading: "Asynchronous BFT và đồ thị DAG",
          html: `
            <p>Trong mô hình <strong>bất đồng bộ (Asynchronous BFT)</strong>, thông điệp cuối cùng sẽ đến nhưng <strong>không có cận trên thời gian trễ Δ</strong>. Giao thức ngẫu nhiên hóa (randomized) giúp đạt kết thúc (termination) bất chấp định lý bất khả thi <strong>FLP</strong>.</p>
            <ul>
              <li><strong>HoneyBadgerBFT:</strong> Đồng thuận bất đồng bộ + <em>threshold encryption</em> để ẩn batch giao dịch cho đến khi chốt thứ tự.</li>
              <li><strong>Narwhal / Tusk / Bullshark:</strong> <em>Narwhal</em> tách rời lan truyền dữ liệu khỏi đồng thuận; <em>Tusk</em> và <em>Bullshark</em> sắp thứ tự bất đồng bộ trên đồ thị <strong>DAG</strong> (Bullshark tận dụng fast path khi mạng ổn định).</li>
              <li><strong>Jolteon:</strong> Giao thức đồng bộ từng phần (partially synchronous) giảm độ trễ.</li>
            </ul>
          `
        }
      ],
      lab: {
        id: "lab-gasper-thresholds",
        title: "Thực hành: Định giá Accountability Bound và đổi ngưỡng (α1, α2)",
        desc: "Tính giá trị danh nghĩa W/3 slashable theo quy mô stake và kiểm tra hai ngưỡng quorum α1, α2 có giao trung thực không."
      },
      quiz: [
        {
          q: "Pipelining trong đồng thuận giúp cải thiện thước đo nào?",
          options: [
            "Giảm finality latency của từng block về 0.",
            "Tăng thông lượng (throughput) ở trạng thái ổn định, nhưng mỗi block vẫn phải chờ đủ các bước commit riêng.",
            "Giảm số validator xuống 1.",
            "Loại bỏ nhu cầu truyền tải block."
          ],
          correct: 1,
          explain: "Pipelining chồng lấp các pha chứng nhận trên nhiều block giúp tăng throughput nhưng không tự rút ngắn độ trễ chốt của từng block lẻ."
        },
        {
          q: "Kỹ thuật gom chữ ký (signature aggregation / vote aggregation) KHÔNG giúp ích trực tiếp cho điều gì?",
          options: [
            "Giảm kích thước payload của QC.",
            "Rút ngắn thời gian truyền dữ liệu của một block lớn.",
            "Giảm băng thông chứng nhận phiếu.",
            "Làm gọn bằng chứng quorum."
          ],
          correct: 1,
          explain: "Vote aggregation chỉ nén các phiếu bầu/QC, không làm nhỏ kích thước giao dịch hay block."
        },
        {
          q: "Trong Gasper của Ethereum, LMD-GHOST phải tuân thủ ràng buộc gì từ Casper FFG?",
          options: [
            "Bỏ qua mọi checkpoint đã finalize.",
            "Loại trừ mọi nhánh xung đột với checkpoint đã finalized.",
            "Chỉ chọn nhánh ngắn nhất.",
            "Chỉ chạy khi có PoW."
          ],
          correct: 1,
          explain: "LMD-GHOST chọn head theo attestation mới nhất nhưng tuyệt đối không được chọn nhánh ngược với checkpoint đã finalized bởi Casper FFG."
        },
        {
          q: "Với W = 10^6 ETH, giá 2.000 USD/ETH, giá trị danh nghĩa tối thiểu của trọng số slashable khi chốt 2 checkpoint xung đột là bao nhiêu?",
          options: ["Khoảng 200 triệu USD.", "Khoảng 667 triệu USD.", "2 tỷ USD.", "0 USD."],
          correct: 1,
          explain: "(10^6 / 3) × 2.000 ≈ 666.67 triệu USD (lưu ý đây là trọng số slashable, khác tiền thực tế bị đốt)."
        },
        {
          q: "Nếu β = 0.25 và α1 = 0.70, ngưỡng α2 tối thiểu cần chọn (để α1 + α2 > 1 + β) là?",
          options: ["Lớn hơn 0.30.", "Lớn hơn 0.55.", "Lớn hơn 0.80.", "Lớn hơn 0.95."],
          correct: 1,
          explain: "Cần α2 > 1 + β - α1 = 1 + 0.25 - 0.70 = 0.55."
        },
        {
          q: "Nhóm giao thức Narwhal / Tusk / Bullshark giải quyết bài toán gì?",
          options: [
            "Thay thế hoàn toàn hàm băm.",
            "Tách rời lan truyền dữ liệu (Narwhal) khỏi sắp thứ tự đồng thuận bất đồng bộ trên đồ thị DAG (Tusk/Bullshark).",
            "Chống lộ xpub trong ví HD.",
            "Chuyển tiền cross-chain bằng HTLC."
          ],
          correct: 1,
          explain: "Narwhal đảm bảo lan truyền dữ liệu cao thông lượng; Tusk và Bullshark sắp thứ tự trên DAG để vượt FLP."
        }
      ]
    }
  ],
  formulas: [],
  flashcards: [],
  myths: []
};
