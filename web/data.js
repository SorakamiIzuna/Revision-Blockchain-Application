/* global window */
window.CODEX_DATA = {
  lessons: [
    {
      id: "lecture-1",
      shortLabel: "L1",
      navTitle: "Nền móng & Mật mã",
      navSub: "Lecture 1",
      title: "Nền móng Blockchain và bộ công cụ mật mã",
      summary: "Hiểu cách hàng nghìn máy tính xa lạ giữ chung một cuốn sổ giao dịch giống hệt nhau bằng hàm băm, cây Merkle và chữ ký số.",
      source: "Lecture1.md (31 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Cuốn sổ chung của lớp học",
      analogyText: "Hãy tưởng tượng cả lớp cùng ghi quỹ vào một cuốn sổ. Nếu chỉ một thủ quỹ cầm sổ, cả lớp phải tin tuyệt đối người đó không sửa số. Nếu ai cũng tự giữ một bản và tự ghi, sổ nhanh chóng bị phân nhánh. Giao thức Blockchain đặt ra ba luật rõ ràng: ai được đề xuất trang mới, làm sao chọn lịch sử duy nhất khi có đề xuất cạnh tranh, và khi nào một dòng ghi được xem là ổn định.",
      sections: [
        {
          heading: "Nhật ký nhân bản và máy trạng thái tất định",
          html: `
            <p>Blockchain mô hình hóa sổ cái như một nhật ký giao dịch có thứ tự (Replicated Log). Mọi máy tính (replica) đều tuân thủ cùng một quy luật đơn giản:</p>
            <div class="formula-strip">Trạng thái đầu giống nhau + Thứ tự giao dịch hợp lệ giống nhau + Thực thi tất định = Trạng thái cuối giống nhau</div>
            <ul>
              <li><strong>Thực thi tất định (Deterministic execution):</strong> Không có yếu tố may rủi. Máy tính ở Việt Nam hay ở Mỹ khi chạy lại cùng danh sách giao dịch đều tính ra đúng một số dư.</li>
              <li><strong>Điều kiện mạng khắc nghiệt:</strong> Thông điệp có thể bị trễ, đến sai thứ tự, hoặc mạng bị phân vùng (network partition) làm đứt liên lạc tạm thời.</li>
              <li><strong>Ba kiểu nút tham gia (Fault model):</strong> Correct (trung thực, làm đúng luật), Crash-faulty (tắt đột ngột hoặc đơ nhưng không lừa đảo), và Byzantine (nguy hiểm nhất: nói hai lời equivocate, giấu thông điệp withhold, hoặc gửi dữ liệu rác).</li>
            </ul>
          `
        },
        {
          heading: "An toàn (Safety), Tính sống (Liveness) và kiến trúc 4 tầng",
          html: `
            <ul>
              <li><strong>Safety (An toàn):</strong> Các nút trung thực không bao giờ chốt (finalize) hai lịch sử xung đột nhau. Với hệ thống chốt xác suất như Bitcoin, Safety được phát biểu bằng cận trên của xác suất xảy ra đảo ngược sâu (deep reorganization).</li>
              <li><strong>Liveness (Tính sống):</strong> Sổ cái tiếp tục tiến lên, tạo block mới và xử lý giao dịch. Lưu ý: để một giao dịch cụ thể của bạn chắc chắn được đưa vào block còn đòi hỏi giả định công bằng (fairness) và chống kiểm duyệt (censorship resistance).</li>
              <li><strong>Phân biệt Validation và Consensus:</strong> Validation kiểm tra đề xuất có hợp lệ không (định dạng, chữ ký, đủ tiền). Consensus chọn một lịch sử duy nhất khi có nhiều đề xuất hợp lệ cạnh tranh cùng trỏ về một block cha.</li>
            </ul>
            <div class="table-wrap">
              <table class="data-table">
                <caption>Kiến trúc 4 tầng của một hệ thống Blockchain</caption>
                <thead>
                  <tr>
                    <th scope="col">Tầng</th>
                    <th scope="col">Nhiệm vụ chính</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><th scope="row">4. Applications</th><td>Ứng dụng người dùng cuối (ví, sàn giao dịch, hợp đồng thông minh).</td></tr>
                  <tr><th scope="row">3. Execution</th><td>Kiểm tra hợp lệ và áp dụng giao dịch vào trạng thái nhân bản.</td></tr>
                  <tr><th scope="row">2. Consensus</th><td>Chọn lịch sử có thứ tự và đảm bảo quy tắc chốt sổ.</td></tr>
                  <tr><th scope="row">1. Network</th><td>Lan truyền giao dịch, block và phiếu bầu giữa các nút.</td></tr>
                </tbody>
              </table>
            </div>
          `
        },
        {
          heading: "Bốn công cụ mật mã nền tảng",
          html: `
            <h3>1. Hàm băm (Hash function) và chuỗi liên kết băm</h3>
            <p>Hàm băm giống chiếc máy xay vân tay số: đầu vào dài bao nhiêu cũng cho ra một chuỗi cố định. Nó cần <strong>kháng va chạm</strong> (khó tìm hai đầu vào khác nhau cùng mã băm) và <strong>kháng tiền ảnh</strong> (khó đoán ngược đầu vào từ mã băm). Mỗi block header chứa hash của block liền trước nên sửa một block cũ sẽ làm gãy toàn bộ liên kết phía sau.</p>
            <div class="callout-warn"><strong>Giới hạn quan trọng:</strong> Liên kết băm chỉ phát hiện sửa đổi khi đối chiếu với một <em>chain head</em> (đầu chuỗi) đã được tin cậy. Bản thân nó không ngăn kẻ tấn công viết lại cả lịch sử lẫn chain head giả mới.</div>
            <h3>2. Cam kết băm có muối (Salted hash commitment)</h3>
            <p>Giống bỏ lá phiếu vào phong bì niêm phong: chọn muối ngẫu nhiên <code>r</code> (entropy cao), công bố <code>c = H(encode(r, m))</code>. Lúc mở bài, tiết lộ <code>(r, m)</code> để mọi người kiểm tra. Nó có hai tính chất: <strong>Binding</strong> (không mở được hai thông điệp khác nhau) và <strong>Hiding</strong> (che giấu nội dung nhờ <code>r</code> đủ ngẫu nhiên và mã hóa không mơ hồ).</p>
            <h3>3. Cây Merkle (Merkle tree) và bằng chứng bao hàm</h3>
            <p>Băm từng giao dịch thành lá rồi ghép từng cặp băm dần lên gốc (<code>Merkle root</code>), có tách biệt miền (domain separation) giữa lá và nút trong. Để chứng minh một giao dịch nằm trong block có <code>N</code> giao dịch, bạn chỉ cần cung cấp vài mã băm anh em dọc đường lên gốc: kích thước chỉ <code>O(log N)</code>. Trong Bitcoin, block header chứa cả <code>previous header hash</code> lẫn <code>Merkle root</code>.</p>
            <div class="callout-warn"><strong>Lưu ý sống còn:</strong> Merkle proof chỉ chứng minh tính bao hàm (inclusion) so với một root đã xác thực. Nó không chứng minh giao dịch đó hợp lệ hay block đó đã chốt (finalized).</div>
            <h3>4. Chữ ký số (Digital signature)</h3>
            <p>Mỗi người có khóa công khai <code>pk</code> (để kiểm tra) và khóa bí mật <code>sk</code> (để ký). Chuẩn bảo mật là <strong>EUF-CMA</strong> (không thể giả mạo chữ ký cho thông điệp mới dù xem nhiều chữ ký mẫu). Khi triển khai phải định rõ domain/round, sinh nonce cẩn trọng và nhớ: <strong>Authentication (xác thực khóa) khác Authorization (có quyền theo quy tắc giao thức)</strong>.</p>
          `
        },
        {
          heading: "So sánh hai trường phái đồng thuận và động lực kinh tế",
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
                  <tr><th scope="row">Chọn lịch sử</th><td>Bỏ phiếu có chữ ký theo vòng và quorum.</td><td>Chọn nhánh hợp lệ có tổng công việc tích lũy lớn nhất.</td></tr>
                  <tr><th scope="row">Ngưỡng tiêu biểu</th><td><code>n = 3f + 1</code> nút, quorum <code>2f + 1</code> phiếu.</td><td>Xác suất tìm block tỷ lệ thị phần hash rate.</td></tr>
                  <tr><th scope="row">Tính chốt (Finality)</th><td>Tất định (deterministic) trong mô hình lỗi.</td><td>Xác suất (probabilistic) theo độ sâu <code>k</code> (Lecture 1: <code>k - 1</code> block nối sau).</td></tr>
                  <tr><th scope="row">Khi phân vùng mạng</th><td>Giữ Safety, tạm dừng Liveness.</td><td>Có nhánh tạm và reorg; common-prefix đúng với xác suất cao.</td></tr>
                </tbody>
              </table>
            </div>
            <p><strong>Động lực kinh tế:</strong> Phần thưởng block, phí giao dịch và phạt cắt cọc (slashing) trong PoS giúp vận hành mạng và tăng chi phí tấn công. Nhưng kinh tế chỉ mang tính bổ trợ, không bao giờ thay thế được chứng minh an toàn mật mã và đồng thuận. Các ứng dụng xuyên chuỗi (cross-chain) cần nêu rõ giả định finality trên từng chuỗi.</p>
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
            "Hai khái niệm này hoàn toàn đồng nghĩa trong hệ thống sổ cái phân tán."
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
          explain: "Merkle proof chỉ chứng minh tính bao hàm (inclusion) so với một root đã xác thực. Nó không tự chứng minh tính hợp lệ của giao dịch hay tính chốt của block."
        },
        {
          q: "Vì sao liên kết băm (hash-linked history) một mình không ngăn được việc kẻ xấu thay thế toàn bộ lịch sử?",
          options: [
            "Vì hàm băm không có tính kháng va chạm.",
            "Vì kẻ tấn công có thể sửa một block cũ rồi tính lại toàn bộ hash các block sau và thay luôn cả chain head nếu bên kiểm tra không có chain head tin cậy.",
            "Vì block header của Bitcoin không lưu mã băm block trước.",
            "Vì cây Merkle chỉ hoạt động với số lượng lá chẵn."
          ],
          correct: 1,
          explain: "Hash link chỉ phát hiện thay đổi khi đối chiếu với một chain head đã được xác thực hoặc tin cậy. Nếu thiếu điểm neo tin cậy đó, toàn bộ chuỗi giả trông vẫn khớp nhau."
        },
        {
          q: "Trong cam kết băm có muối c = H(encode(r, m)), tính che giấu (Hiding) yêu cầu điều kiện nào?",
          options: [
            "Chỉ cần giữ bí mật thuật toán băm H.",
            "Không cần salt r nếu thông điệp m ngắn.",
            "Salt r phải có entropy đủ cao và cách mã hóa encode(r, m) phải không mơ hồ.",
            "Chỉ cần công bố thêm chữ ký số kèm theo."
          ],
          correct: 2,
          explain: "Nếu r thiếu ngẫu nhiên hoặc m chỉ có vài lựa chọn, kẻ xấu có thể thử băm mọi giá trị để đoán ra m. Mã hóa không mơ hồ giúp tránh nhập nhằng khi mở cam kết."
        },
        {
          q: "Nguyên tắc Authentication khác Authorization trong chữ ký số có nghĩa là gì?",
          options: [
            "Chữ ký hợp lệ chỉ xác thực một khóa đã ký; quyền thực thi còn tùy khóa đó có đúng vai trò theo quy tắc giao thức hay không.",
            "Chữ ký số chỉ dùng để mã hóa nội dung chứ không xác thực danh tính.",
            "Khóa công khai luôn có quyền ký giao dịch thay cho khóa bí mật.",
            "Authorization chỉ cần thiết khi không dùng hàm băm."
          ],
          correct: 0,
          explain: "Một khóa hợp lệ của người lạ vẫn tạo ra chữ ký EUF-CMA hợp lệ, nhưng giao thức phải kiểm tra khóa đó có quyền (role/policy) thực hiện hành động hay không."
        },
        {
          q: "Khi xảy ra phân vùng mạng (network partition), Voting-based BFT thường phản ứng thế nào?",
          options: [
            "Tự động giảm quorum xuống còn f phiếu để tiếp tục chạy.",
            "Chốt cả hai nhánh lịch sử song song rồi gộp lại sau.",
            "Giữ được Safety (không chốt hai lịch sử xung đột) nhưng tạm dừng tiến triển (Liveness).",
            "Chuyển sang mô hình chốt xác suất không cần phiếu bầu."
          ],
          correct: 2,
          explain: "Các giao thức BFT ưu tiên Safety khi mạng bị chia cắt: nhánh không gom đủ 2f + 1 phiếu sẽ ngừng tiến triển thay vì chốt nhánh xung đột."
        }
      ]
    },
    {
      id: "lecture-2",
      shortLabel: "L2",
      navTitle: "Mạng P2P & PoW",
      navSub: "Lecture 2",
      title: "Mạng P2P, lan truyền tin và đồng thuận kiểu Bitcoin",
      summary: "Xem cách một block đi vòng quanh thế giới qua cơ chế notice, request, data, cách phòng thủ Eclipse và Sybil, cùng cách chọn chu kỳ block và độ sâu xác nhận.",
      source: "Lecture2.md (30 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Trò chơi truyền tin qua tai",
      analogyText: "Nếu 10.000 người cùng đọc nguyên tờ báo 50 trang cho hàng xóm mỗi khi có tin mới, mạng sẽ nghẽn cứng vì bản trùng. Thay vào đó, người ta chỉ nhắn nhanh mã tin ngắn (notice). Ai chưa có mới xin bản đầy đủ (request). Nhưng nếu tin đi quá chậm so với tốc độ ra tin mới, hai đầu thế giới sẽ cùng viết hai trang tiếp theo khác nhau và sinh ra cuộc đua block.",
      sections: [
        {
          heading: "Quy trình lan truyền và 5 cơ chế tối ưu relay",
          html: `
            <p>Trong mạng <strong>P2P overlay</strong>, thời gian từ lúc block ra đời đến khi bên nhận tải và kiểm tra hợp lệ xong gọi là <strong>Time-to-reach (TTR)</strong>. Ta luôn phải đo median, <code>t90</code> và độ trễ đuôi (tail delay), vì riêng ví dụ <code>S -> A (80 ms) -> B (90 ms) -> D (70 ms)</code> đã mất <code>240 ms</code> một chiều chưa tính RTT và validation.</p>
            <div class="formula-strip">Notice (ID ngắn) -> Request (nếu thiếu) -> Data (đầy đủ) -> Validate -> Notice tiếp</div>
            <ul>
              <li><strong>Deduplication:</strong> Nhớ các block ID vừa thấy để chặn notice và request lặp.</li>
              <li><strong>Fan-out:</strong> Tăng số hàng xóm giảm số chặng (hop) nhưng tăng lưu lượng notice.</li>
              <li><strong>Compact blocks:</strong> Tái tạo block từ các giao dịch đã có sẵn trong mempool cục bộ; thiếu giao dịch nào mới tải bổ sung (fallback fetch).</li>
              <li><strong>Budgets và queues:</strong> Giới hạn tài nguyên mỗi peer nhưng chừa riêng năng lực cho dữ liệu block.</li>
              <li><strong>Validation:</strong> Kiểm tra kỹ header và payload trước khi chấp nhận và phát tiếp.</li>
            </ul>
            <p><strong>Tỷ lệ block lỗi thời (Stale rate)</strong> là tỷ lệ block hợp lệ được tạo ra nhưng không nằm trên chuỗi chính. Với mô hình Poisson, xác suất có block khác sinh ra trong độ trễ <code>d</code> là <code>1 - e^(-d/T)</code> (chỉ để minh họa cuộc đua, không phải công thức tính trực tiếp stale rate toàn mạng).</p>
          `
        },
        {
          heading: "Bốn dạng tấn công tầng mạng và cách phòng thủ",
          html: `
            <div class="table-wrap">
              <table class="data-table">
                <caption>Tóm tắt mô hình đe dọa tầng mạng và biện pháp giảm thiểu</caption>
                <thead>
                  <tr>
                    <th scope="col">Tấn công</th>
                    <th scope="col">Cơ chế tấn công</th>
                    <th scope="col">Phòng thủ chính</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Eclipse Attack</th>
                    <td>Peer của kẻ tấn công chiếm đa số kết nối nạn nhân để cô lập, giấu hoặc làm trễ block.</td>
                    <td>Đa dạng IP/ASN; giữ outbound độc lập inbound; nhiều nguồn khám phá địa chỉ; xoay vòng và đối chiếu notice.</td>
                  </tr>
                  <tr>
                    <th scope="row">Sybil Peers</th>
                    <td>Tạo hàng loạt khóa rẻ tiền giả làm nhiều máy để chiếm slot hàng xóm.</td>
                    <td>Đa dạng IP/ASN, giới hạn kết nối, phạt theo hành vi. <strong>Trọng số đồng thuận không bao giờ dựa vào số kết nối mạng.</strong></td>
                  </tr>
                  <tr>
                    <th scope="row">Flooding &amp; Queue Exhaustion</th>
                    <td>Gửi ồ ạt notice/payload để làm nghẽn băng thông hoặc hàng đợi validation.</td>
                    <td>Giới hạn kích thước, tốc độ; tách hàng đợi block data và tx gossip; <strong>rate-limit cả control message</strong>.</td>
                  </tr>
                  <tr>
                    <th scope="row">Mempool Spam</th>
                    <td>Nhồi giao dịch rác hoặc chuỗi phụ thuộc chiếm RAM và CPU.</td>
                    <td>Pipeline chặt: <code>parse -> verify sig -> policy -> insert</code>; giới hạn orphan; nhận/loại theo phí (fee-based); account-based kiểm thêm nonce.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p><strong>Ví dụ phân bổ băng thông (Busy Uplink 1.5 MB/s):</strong> Đặt token bucket mỗi peer tối đa 15% (<code>0.225 MB/s</code>) và trần tổng <code>1.5 MB/s</code>. Khi nghẽn mạng, thà bỏ bớt giao dịch gossip dư thừa trước khi làm đói dữ liệu block.</p>
          `
        },
        {
          heading: "Ba thuộc tính Nakamoto và quy trình chọn tham số",
          html: `
            <ul>
              <li><strong>Common Prefix:</strong> Sau khi bỏ đủ số block gần ngọn, phần thân chuỗi của các nút trung thực trùng khớp nhau với xác suất cao.</li>
              <li><strong>Chain Growth:</strong> Chuỗi trung thực luôn mở rộng với tốc độ tối thiểu trong các khoảng thời gian đủ dài.</li>
              <li><strong>Chain Quality:</strong> Luôn có cận dưới về tỷ trọng đóng góp của nút trung thực. Lưu ý: lan truyền không đều gây thiên lệch (propagation bias), làm thợ đào kết nối tốt có lợi thế hơn và giảm chain quality.</li>
            </ul>
            <div class="callout-warn"><strong>Hai lưu ý dễ sai khi đi thi:</strong> (1) Các phân vị đo thực tế như <code>t90, t99</code> không phải cận trên trường hợp xấu nhất (worst-case delivery bound). (2) Không được chọn độ sâu xác nhận <code>k</code> chỉ dựa vào TTR và stale rate: bắt buộc xét thêm tỷ trọng sức mạnh đối nghịch và chiến lược tấn công. (Quy ước <code>k</code> ở Lecture 2 là có thêm <code>k</code> block theo sau, khác quy ước <code>k - 1</code> ở Lecture 1.)</div>
            <ol>
              <li>Đo <code>t50, t90</code> và tail delay cho kích thước block thực tế.</li>
              <li>Cố định giả định đe dọa (tỷ lệ đối nghịch, chế độ trễ, rủi ro reorg chấp nhận).</li>
              <li>Tinh chỉnh relay và chọn peer; đo lại dưới tải cao và khi gặp sự cố.</li>
              <li>Đánh giá chu kỳ <code>T</code> và kích thước block theo stale rate và tài nguyên nút.</li>
              <li>Chọn độ sâu xác nhận <code>k</code> theo mô hình bảo mật rồi tiếp tục giám sát.</li>
            </ol>
          `
        }
      ],
      lab: {
        id: "lab-race-sim",
        title: "Thực hành: Bộ mô phỏng đua block (Poisson)",
        desc: "Kéo thanh độ trễ lan truyền d và chu kỳ block T để xem xác suất sinh block cạnh tranh 1 - e^(-d/T) và mức thiên lệch mạng."
      },
      quiz: [
        {
          q: "Lợi ích và chi phí chính của cơ chế Notice -> Request -> Data so với việc gửi thẳng cả block?",
          options: [
            "Giảm trùng lặp dữ liệu block nặng, nhưng tốn thêm một vòng RTT cho bước request.",
            "Loại bỏ hoàn toàn độ trễ lan truyền trong mạng P2P.",
            "Ngăn chặn tuyệt đối tấn công Eclipse mà không cần đa dạng IP.",
            "Giúp block tự động được chốt mà không cần đồng thuận."
          ],
          correct: 0,
          explain: "Gửi thông báo ID ngắn giúp tránh đẩy đi đẩy lại payload block nặng cho các nút đã có, đổi lại nút chưa có tốn thêm một vòng RTT để yêu cầu dữ liệu."
        },
        {
          q: "Compact blocks hoạt động dựa trên giả định nào?",
          options: [
            "Các block được nén bằng thuật toán mã hóa đối xứng.",
            "Phần lớn giao dịch trong block mới đã nằm sẵn trong mempool cục bộ của bên nhận.",
            "Người nhận có thể bỏ qua hoàn toàn bước kiểm tra chữ ký giao dịch.",
            "Mạng không bao giờ xảy ra gói tin bị rớt."
          ],
          correct: 1,
          explain: "Compact blocks chỉ gửi định danh ngắn để bên nhận tự lắp ghép từ mempool có sẵn; chỉ khi thiếu giao dịch nào mới gọi fallback fetch."
        },
        {
          q: "Khi phòng thủ tấn công Flooding trên đường truyền bận, điều nào sau đây bắt buộc phải làm?",
          options: [
            "Tắt hoàn toàn kiểm tra chữ ký để giảm CPU.",
            "Chỉ rate-limit giao dịch thường, để control message không giới hạn.",
            "Tách hàng đợi giữa block data và tx gossip, đồng thời rate-limit cả control message.",
            "Chấp nhận càng nhiều kết nối inbound từ cùng một dải IP càng tốt."
          ],
          correct: 2,
          explain: "Tách hàng đợi giúp giao dịch rác không chèn ép dữ liệu block, và vẫn phải rate-limit cả control message để kẻ xấu không làm nghẽn lớp ưu tiên cao."
        },
        {
          q: "Vì sao giao thức đồng thuận không bao giờ được tính trọng số theo số kết nối mạng (số peer)?",
          options: [
            "Vì kết nối mạng quá chậm để đếm.",
            "Vì một kẻ tấn công Sybil có thể tạo hàng loạt khóa và địa chỉ ảo giá rẻ để chiếm đa số kết nối.",
            "Vì mỗi máy tính chỉ mở được tối đa 2 kết nối TCP.",
            "Vì Eclipse attack chỉ ảnh hưởng đến nút khai thác nhỏ."
          ],
          correct: 1,
          explain: "Trong tấn công Sybil, việc tạo nhiều danh tính peer hầu như miễn phí. Trọng số đồng thuận phải neo vào tài nguyên khan hiếm của consensus (như hash power hoặc stake)."
        },
        {
          q: "Độ trễ lan truyền d = 3 giây, chu kỳ block T = 10 giây. Theo mô hình Poisson, xác suất có block khác sinh ra trong khoảng d xấp xỉ bao nhiêu?",
          options: [
            "Khoảng 3% (0.03).",
            "Khoảng 26% (1 - e^-0.3).",
            "Khoảng 74% (e^-0.3).",
            "Chính xác 100%."
          ],
          correct: 1,
          explain: "Áp dụng công thức 1 - e^(-d/T) = 1 - e^(-0.3) ≈ 1 - 0.7408 ≈ 0.259 (khoảng 25.9%)."
        },
        {
          q: "Có thể chọn độ sâu xác nhận k chỉ dựa trên số đo TTR và stale rate thực nghiệm hay không?",
          options: [
            "Có, vì t99 chính là cận trên trường hợp xấu nhất trong mọi tình huống.",
            "Có, chỉ cần nhân đôi stale rate là ra k.",
            "Không, bắt buộc xét thêm tỷ trọng sức mạnh đối nghịch và chiến lược tấn công.",
            "Không cần chọn k vì mạng Nakamoto có finality tất định."
          ],
          correct: 2,
          explain: "Các phân vị đo thực nghiệm (t90, t99) không tạo thành worst-case delivery bound. Việc chọn k phải dựa trên mô hình bảo mật đối nghịch."
        }
      ]
    },
    {
      id: "lecture-3",
      shortLabel: "L3",
      navTitle: "BFT, Casper & Gasper",
      navSub: "Lecture 3 (I-IV)",
      title: "Đồng thuận BFT, PoS Casper FFG, Gasper và Async BFT",
      summary: "Từ quy tắc vàng n = 3f + 1 và q = 2f + 1 của hội đồng BFT (PBFT, Tendermint, HotStuff) đến bỏ phiếu theo cổ phần (Casper FFG, Gasper) và đồ thị DAG bất đồng bộ.",
      source: "Lecture3-PartI đến PartIV (77 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Hội đồng bỏ phiếu và cổ đông đặt tiền cọc",
      analogyText: "Khác với Bitcoin chạy đua xác suất, BFT là hội đồng bỏ phiếu chính thức: đủ biên lai phiếu (Quorum Certificate) là chốt sổ ngay. Trên mạng công khai có thể bị tạo nick ảo, Proof-of-Stake biến hội đồng thành đại hội cổ đông đặt tiền cọc: bỏ phiếu theo lượng stake và cắt cọc thẳng tay (slashing) nếu bắt quả tang ký gian hai đầu.",
      sections: [
        {
          heading: "Partial Synchrony và toán học của Quorum (3f + 1, 2f + 1)",
          html: `
            <p>Mô hình <strong>Partial Synchrony</strong> giả định trước mốc <strong>GST</strong> (Global Stabilization Time) mạng có thể lag tùy ý; sau GST, mọi tin nhắn giữa nút trung thực đến nơi trong giới hạn <code>Δ</code>. Growing timeouts đảm bảo sau GST timeout cuối cùng sẽ vượt <code>Δ</code>. Nhờ vậy <strong>Safety đúng cả trước GST</strong>, còn <strong>Liveness đảm bảo sau GST</strong>.</p>
            <div class="formula-strip">Giao quorum (Safety): q >= ceil((n + f + 1) / 2)   |   Sẵn sàng (Liveness): q <= n - f   =>   n >= 3f + 1</div>
            <ul>
              <li>Với <code>n = 3f + 1</code> và <code>q = 2f + 1</code>, mọi cặp quorum đều giao nhau ít nhất <code>f + 1</code> nút (ít nhất 1 nút trung thực). Suy ra <strong>Same-Round QC Uniqueness</strong>: không thể có hai QC xung đột trong cùng một <code>(round, phase)</code>.</li>
              <li><strong>Phản ví dụ tính chặt (n = 3f, q = 2f):</strong> Chia thành <code>H1, H2</code> (trung thực) và <code>B</code> (Byzantine), mỗi nhóm cỡ <code>f</code>. Hai quorum <code>Q_X = H1 ∪ B</code> và <code>Q_Y = H2 ∪ B</code> giao đúng tại <code>B</code> toàn kẻ xấu. Hai QC xung đột hình thành cùng vòng mà không nút trung thực nào double-vote!</li>
              <li><strong>Safe-Vote Predicate (khóa xuyên vòng):</strong> Bầu cho block hợp lệ <code>b</code> kèm <code>QC_j</code> nếu <code>b extends locked value</code> HOẶC <code>round(QC_j) > locked round</code>. Muốn chứng minh finality đầy đủ phải chỉ rõ khi nào cập nhật lock, QC nào được justify và chuỗi QC nào kích hoạt commit.</li>
            </ul>
          `
        },
        {
          heading: "So sánh PBFT, Tendermint, Chained HotStuff và Gasper",
          html: `
            <div class="table-wrap">
              <table class="data-table">
                <caption>Đối chiếu 4 họ giao thức đồng thuận hiện đại</caption>
                <thead>
                  <tr>
                    <th scope="col">Giao thức</th>
                    <th scope="col">Bằng chứng Commit</th>
                    <th scope="col">Khóa / Phục hồi leader</th>
                    <th scope="col">Lưu lượng vote</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">PBFT</th>
                    <td>Prepare + Commit quorums (<code>2f + 1</code>)</td>
                    <td><code>prepared-local</code>; <code>View-Change</code> bảo lưu prepared cert view cao nhất.</td>
                    <td><code>O(n^2)</code></td>
                  </tr>
                  <tr>
                    <th scope="row">Tendermint</th>
                    <td>Precommit quorum tại một <code>(height, round)</code></td>
                    <td>Khóa tại <strong>PoLC</strong> (<code>2f + 1</code> prevotes); mở khóa bằng PoLC vòng sau hoặc PoLC cho <code>nil</code>.</td>
                    <td><code>O(n^2)</code></td>
                  </tr>
                  <tr>
                    <th scope="row">Chained HotStuff</th>
                    <td><strong>3-chain</strong> QC liên tiếp (<code>B3</code> kèm <code>QC(B2)</code> chốt <code>B0</code>)</td>
                    <td>2-chain cập nhật <code>lockedQC</code>; leader gom <code>highQC</code> cao nhất từ <code>New-View</code>.</td>
                    <td><strong><code>O(n)</code></strong></td>
                  </tr>
                  <tr>
                    <th scope="row">Gasper (Ethereum)</th>
                    <td>Liên kết checkpoint của <strong>Casper FFG</strong></td>
                    <td><strong>LMD-GHOST</strong> chọn head theo attestation mới nhất, loại trừ nhánh ngược finalized root.</td>
                    <td>Dùng committees &amp; aggregation</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p><strong>Pacemaker và Optimistic Responsiveness:</strong> Pacemaker giúp các nút trung thực trùng nhau đủ lâu trong một view có leader tốt sau GST. <em>Optimistic responsiveness</em> cho phép giao thức (nổi bật là HotStuff) tiến nhanh theo độ trễ mạng thực thay vì chờ hết cận trên <code>Δ</code>. Lưu ý: <strong>pipelining</strong> tăng thông lượng (throughput) nhưng không tự giảm finality latency của từng block riêng lẻ.</p>
          `
        },
        {
          heading: "PoS có trọng số, Casper FFG, Slashing và Weak Subjectivity",
          html: `
            <p>Với tổng trọng số <code>W</code>, tỷ trọng Byzantine <code>β = W_B / W</code>, và quorum ngưỡng <code>α</code>: phần giao trung thực luôn dương khi <strong><code>2α - 1 > β</code></strong> (vd: <code>α = 2/3, β &lt; 1/3</code>). Nếu hai chứng nhận dùng hai ngưỡng khác nhau <code>α1, α2</code>, điều kiện an toàn là <strong><code>α1 + α2 > 1 + β</code></strong>. Khi đổi thành viên theo <strong>epoch</strong> hoặc lấy mẫu <strong>committee</strong> nhỏ, cần thêm quy tắc tái cấu hình và cận xác suất riêng.</p>
            <ul>
              <li><strong>Casper FFG (Checkpoint finality):</strong> Một <em>supermajority link</em> <code>s -> t</code> có ít nhất <code>2W/3</code> trọng số. Checkpoint <code>t</code> là <strong>Justified</strong> nếu có link từ <code>s</code> đã justified (không cần epoch kề). Checkpoint <code>s</code> là <strong>Finalized</strong> nếu đã justified và có link tới con trực tiếp <code>e(t) = e(s) + 1</code>.</li>
              <li><strong>Hai điều kiện Slashing:</strong> (1) <strong>Double vote</strong> khi <code>e(t1) = e(t2)</code>. (2) <strong>Surround vote</strong> khi <code>e(s1) &lt; e(s2) &lt; e(t2) &lt; e(t1)</code>.</li>
              <li><strong>Accountable Safety:</strong> Hai checkpoint xung đột cùng finalize kéo theo ít nhất <strong><code>W/3</code> trọng số bị slashable</strong> (vd: <code>W = 10^6</code> ETH, giá 2.000 USD/ETH thì giá trị danh nghĩa khoảng 667 triệu USD).</li>
            </ul>
            <div class="callout-warn"><strong>Hai bẫy quan trọng:</strong> (1) <code>W/3</code> trọng số <em>slashable</em> khác với số tiền thực tế bị đốt (còn tùy luật phạt, cửa sổ rút/slashing và bằng chứng có lên chuỗi không). (2) Chống <strong>Long-Range Fork</strong> do khóa cũ đã rút stake đòi hỏi <strong>Weak Subjectivity</strong>: client mới hoặc offline lâu phải bắt đầu từ một recent trusted checkpoint.</div>
          `
        },
        {
          heading: "Hiệu năng tối ưu và Asynchronous BFT / DAG",
          html: `
            <p>Các kỹ thuật tăng tốc đều có đánh đổi: <em>signature aggregation</em> giảm kích thước QC nhưng tốn công gom share (và không rút ngắn truyền block lớn); <em>sampled committees</em> giảm cử tri nhưng có rủi ro sai số lấy mẫu; <em>faster leader rotation</em> giảm treo khi gặp leader lỗi nhưng tăng lưu lượng đồng bộ view.</p>
            <p>Trong mô hình <strong>Asynchronous BFT</strong> (không có cận trên độ trễ <code>Δ</code>), định lý bất khả thi <strong>FLP</strong> chặn giao thức tất định kết thúc mọi lúc. Lời giải là dùng ngẫu nhiên hóa (randomized):</p>
            <ul>
              <li><strong>HoneyBadgerBFT:</strong> Đồng thuận bất đồng bộ kèm threshold encryption để ẩn batch giao dịch đến khi chốt thứ tự.</li>
              <li><strong>Narwhal / Tusk / Bullshark:</strong> Narwhal tách riêng lan truyền dữ liệu khỏi đồng thuận; Tusk và Bullshark sắp thứ tự bất đồng bộ trên đồ thị DAG (Bullshark có fast path khi mạng ổn định). <strong>Jolteon</strong> chạy dưới partial synchrony.</li>
            </ul>
          `
        }
      ],
      lab: {
        id: "lab-bft-casper",
        title: "Thực hành: Hội đồng BFT và máy quét Slashing Casper FFG",
        desc: "Chuyển giữa hai chế độ để kiểm tra ngưỡng quorum n >= 3f + 1 (kể cả phản ví dụ n = 3f) và phát hiện double vote / surround vote."
      },
      quiz: [
        {
          q: "Tại sao hệ thống BFT với n = 3f nút và quorum q = 2f KHÔNG an toàn trước f nút Byzantine?",
          options: [
            "Vì 2f lớn hơn n - f nên không bao giờ đủ phiếu.",
            "Vì hai quorum cỡ 2f có thể giao nhau đúng tại tập B gồm f nút Byzantine, cho phép tạo 2 QC xung đột mà không nút trung thực nào vi phạm.",
            "Vì không có hàm băm nào chạy được khi n chia hết cho 3.",
            "Vì GST chỉ tồn tại khi n lẻ."
          ],
          correct: 1,
          explain: "Với H1, H2 (trung thực) và B (Byzantine) đều cỡ f, đặt Q_X = H1 ∪ B và Q_Y = H2 ∪ B thì Q_X ∩ Q_Y = B. Nhóm B ký cả hai nên sinh 2 QC xung đột hợp lệ."
        },
        {
          q: "Trong Chained HotStuff, khi nào block B0 chính thức được commit?",
          options: [
            "Ngay khi proposer gửi block B0 lần đầu.",
            "Khi có 1 QC trực tiếp cho B0.",
            "Khi có 3-chain QC liên tiếp B0 -> B1 -> B2 và replica xử lý B3 kèm QC(B2).",
            "Khi có đủ 2f + 1 báo cáo View-Change."
          ],
          correct: 2,
          explain: "Chained HotStuff dùng 2-chain QC để cập nhật lockedQC và 3-chain QC liên tiếp (kích hoạt khi xử lý B3 mang QC(B2)) để commit block cũ nhất B0."
        },
        {
          q: "Trong Casper FFG, một validator ký (s1=2, t1=7) và (s2=3, t2=5). Đây là loại vi phạm nào?",
          options: [
            "An toàn, vì không trùng target epoch.",
            "Double vote.",
            "Surround vote (vắt ngang bao trùm).",
            "Lỗi Long-Range Fork."
          ],
          correct: 2,
          explain: "Vì e(s1) < e(s2) < e(t2) < e(t1) (tức 2 < 3 < 5 < 7), phiếu đầu bao trọn nghiêm ngặt phiếu sau nên đây là Surround vote (slashable)."
        },
        {
          q: "Trong Casper FFG, hai checkpoint s -> t cần điều kiện gì để s (đã justified) trở thành Finalized?",
          options: [
            "Chỉ cần một supermajority link tới bất kỳ hậu duệ nào trong tương lai.",
            "Cần một supermajority link tới con trực tiếp thỏa e(t) = e(s) + 1.",
            "Cần 100% validator trên mạng đồng ý.",
            "Cần chờ ít nhất 100 epoch."
          ],
          correct: 1,
          explain: "Justification không đòi hỏi epoch kề nhau, nhưng Finalization yêu cầu s đã justified và có supermajority link tới con trực tiếp e(t) = e(s) + 1."
        },
        {
          q: "Hai chứng nhận dùng hai ngưỡng quorum α1 và α2 trên cùng snapshot validator (tỷ trọng Byzantine β). Điều kiện đảm bảo có ít nhất 1 nút trung thực ở phần giao là gì?",
          options: [
            "α1 + α2 > 1 + β.",
            "α1 * α2 > β.",
            "α1 - α2 >= 2/3.",
            "α1 + α2 >= 2."
          ],
          correct: 0,
          explain: "Phần giao có trọng số ít nhất (α1 + α2 - 1)W. Để lớn hơn phần Byzantine βW thì cần α1 + α2 - 1 > β, hay α1 + α2 > 1 + β."
        },
        {
          q: "Vì sao mạng Proof-of-Stake cần giả định Weak Subjectivity (checkpoint gần đây đáng tin)?",
          options: [
            "Để thay thế hoàn toàn chữ ký số.",
            "Để giảm phí gas giao dịch.",
            "Để client mới hoặc offline quá lâu từ chối nhánh Long-Range Fork do validator cũ đã rút stake ký.",
            "Để tăng tốc độ gom chữ ký aggregation."
          ],
          correct: 2,
          explain: "Validator đã rút stake không còn gì để bị slashing nữa, nhưng vẫn có thể dùng khóa cũ tạo chuỗi giả từ Genesis. Recent trusted checkpoint chặn đứng tấn công này."
        }
      ]
    },
    {
      id: "lecture-4",
      shortLabel: "L4",
      navTitle: "Thực thi, Rollup & Shard",
      navSub: "Lecture 4 (1-4)",
      title: "Thực thi, song song hóa, Rollups và Sharding",
      summary: "Hiểu máy trạng thái tất định, gas EIP-1559, cách chạy song song không đổi kết quả, và hai chiến lược mở rộng quy mô lớn: Layer 2 Rollups và Sharding.",
      source: "Lecture4-Part1 đến Part4 (88 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Quầy thu ngân siêu thị và đưa bếp ra ngoài",
      analogyText: "Đồng thuận mới thống nhất danh sách hóa đơn; tầng thực thi là cô thu ngân quét từng món và chốt sổ. Muốn nhanh hơn, ta mở nhiều làn thu ngân song song nhưng cuối ngày phải khớp từng xu như chạy một làn. Muốn phục vụ cả triệu khách, ta đưa bếp nấu ra ngoài (Rollups) chỉ nộp hóa đơn chốt về trụ sở, hoặc chia trụ sở thành nhiều chi nhánh (Sharding).",
      sections: [
        {
          heading: "Máy trạng thái, UTXO vs Account, Gas và EIP-1559",
          html: `
            <p>Mọi block có dạng <code>B = (H, txs, receipts)</code>. Hàm chuyển trạng thái <code>δ(σ, tx) -> σ'</code> phải <strong>tuyệt đối tất định</strong>: cấm dùng đồng hồ thực của máy (wall-clock), số ngẫu nhiên chưa cam kết (uncommitted RNG) và off-chain I/O. Mọi edge case (overflow, timestamp drift, block rỗng, re-entrancy, self-call) phải đặc tả giống hệt nhau để tránh lệch fork.</p>
            <ul>
              <li><strong>4 điều kiện Transaction validity:</strong> Authenticity (chữ ký), Freshness (<code>nonce</code>), Affordability (đủ tiền ứng trước), và Resource budget (<code>gasLimit >= intrinsic cost</code>).</li>
              <li><strong>4 điều kiện Block validity:</strong> Parent linkage, Resource limits, Commitment consistency (khớp <code>state-root</code> và <code>receipts-root</code>), và Header sanity.</li>
              <li><strong>UTXO vs Account/Balance:</strong> UTXO (như tiền mặt tờ lẻ) dễ song song hóa tự nhiên và thân thiện SPV. Account/Balance (như tài khoản ngân hàng) biểu đạt logic smart contract dễ hơn nhưng cần access-list khi song song. Cam kết trạng thái tiến từ <strong>Merkle-Patricia Trie</strong> sang <strong>Verkle Tree</strong> (dùng vector commitments) để witness nhỏ hơn, thuận lợi cho stateless clients.</li>
              <li><strong>Gas và EIP-1559:</strong> Định giá đủ 3 trục (compute, storage, bandwidth) và áp trần/bỏ bớt refund để chặn trò <em>gas token</em>. Phí gồm <strong>Base fee</strong> (tự chỉnh biên độ tối đa <code>±12.5%</code> mỗi block, bị đốt) cộng <strong>Priority tip</strong> (cho proposer).</li>
            </ul>
          `
        },
        {
          heading: "Thực thi song song tất định (Parallel Execution)",
          html: `
            <p>Song song hóa giữ cứng 2 bất biến: thứ tự giao dịch đã được consensus cố định, và kết quả (<code>receipts, logs, state-root</code>) phải giống hệt chạy tuần tự.</p>
            <ul>
              <li><strong>Điều kiện giao hoán:</strong> Với tập đọc/ghi <code>(R_i, W_i)</code> (gồm cả balance, nonce ngầm), hai tx giao hoán khi <code>W_i ∩ R_j = W_j ∩ R_i = W_i ∩ W_j = ∅</code>. Ở <strong>UTXO</strong>, input bị tiêu thụ phải coi là <strong>write-locked (consume)</strong> để không bị double-spend.</li>
              <li><strong>Hai cách tiếp cận:</strong> <em>OCC / Speculative</em> (cứ chạy song song trước rồi validate, abort/replay nếu xung đột) và <em>Static Declarations</em> (khai báo trước access set, không abort). Bộ lập lịch <strong>Kahn's algorithm</strong> tie-break theo chỉ mục block; bộ thực thi tối thiểu có 5 pha: <code>Trace -> Build G -> Topo schedule -> Commit (theo index order) -> Retry (serial lane)</code>.</li>
              <li><strong>Mô hình hiệu năng:</strong> Định luật Amdahl <code>S(k) = 1 / (ρ + (1 - ρ) / k)</code>; xác suất đụng độ hotspot <code>Σ π(x)^2</code>; chi phí abort OCC <code>M = 1 + a · c_r</code> (tốc độ hiệu dụng <code>≈ S(k) / M</code>).</li>
              <li><strong>Thiết kế contract thân thiện song song:</strong> Dùng per-user submaps, price buckets (thay pool AMM nguyên khối), append-only logs; tránh biến đếm toàn cục (global counter). Luôn gắn kết quả suy đoán theo <code>parent block hash</code> để chống reorg leakage.</li>
            </ul>
          `
        },
        {
          heading: "Rollups: Optimistic Rollup vs ZK Rollup",
          html: `
            <p>Rollup chuyển thực thi ra L2 nhưng neo toàn vẹn trên L1, dựa vào 3 bất biến: <strong>Safety</strong>, <strong>Liveness</strong> (qua <em>force-inclusion</em> ở L1 delayed inbox khi sequencer kiểm duyệt), và <strong>Data Availability (DA)</strong>.</p>
            <div class="table-wrap">
              <table class="data-table">
                <caption>So sánh hai kiến trúc Rollup chính</caption>
                <thead>
                  <tr>
                    <th scope="col">Tiêu chí</th>
                    <th scope="col">Optimistic Rollup (OPRollup)</th>
                    <th scope="col">ZK Rollup (zkRollup)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><th scope="row">Cơ chế</th><td>Hoãn xác minh: ai thấy sai gửi fraud proof (bisection xuống 1 bước trên L1) trong <code>W_ch</code>.</td><td>Xác minh trước: nộp validity proof <code>π</code> (SNARK/STARK) chứng minh đúng ngay khi đăng.</td></tr>
                  <tr><th scope="row">Giả định chính</th><td>Ít nhất 1 challenger trung thực trong cửa sổ <code>W_ch</code>.</td><td>Proof system sound, circuit đúng, prover hoạt động (liveness).</td></tr>
                  <tr><th scope="row">Rút L2 về L1</th><td><code>T_post + T_L1final + W_ch</code> (chậm, thường nhiều ngày).</td><td><code>T_prove + T_post + T_L1final</code> (nhanh hơn nhiều).</td></tr>
                </tbody>
              </table>
            </div>
            <ul>
              <li><strong>SNARK vs STARK:</strong> SNARK proof ngắn, verify rẻ nhưng nhiều lược đồ cần trusted setup. STARK không cần trusted setup (transparent), prover nhanh ở quy mô lớn nhưng proof to hơn (khắc phục dần bằng recursion).</li>
              <li><strong>Nơi lưu DA:</strong> <code>Calldata</code> (vĩnh viễn, đắt) vs <code>Blobs EIP-4844</code> (rẻ, hết hạn nên watcher phải tải kịp) vs <code>External DA</code> (thêm giả định tin cậy ủy ban). Thông điệp <code>L2 &lt;-> L1 &lt;-> L2</code> luôn <strong>bất đồng bộ và idempotent</strong>, tuyệt đối không coi là nguyên tử mặc định.</li>
            </ul>
          `
        },
        {
          heading: "DA Sharding (DAS) và Execution Sharding",
          html: `
            <ul>
              <li><strong>DA Sharding (<code>Commit -> Encode -> Sample</code>):</strong> Dùng <strong>2D Reed-Solomon</strong> mở rộng <code>k × k</code> thành <code>2k × 2k</code> (EDS): chỉ cần <code>&gt;= 50%</code> mảnh mỗi hàng/cột là tái tạo lại 100%. Ghép với cam kết <strong>KZG</strong> (Ethereum EIP-4844 proto-danksharding / danksharding) hoặc <strong>NMT</strong> (Celestia) và fraud proof chống bad encoding.</li>
              <li><strong>Số mẫu lấy ngẫu nhiên DAS:</strong> Nếu kẻ xấu giấu tỷ lệ <code>f</code> mảnh, cần <code>s &gt;= ceil((λ · ln 2) / (-ln(1 - f)))</code> mẫu để xác suất bỏ sót <code>&lt;= 2^(-λ)</code>. Ví dụ <code>f = 0.25, λ = 40</code> cần khoảng <code>97</code> mẫu; <code>f = 0.1, λ = 60</code> cần <code>395</code> mẫu (slide gốc ghi nhầm 921).</li>
              <li><strong>Execution Sharding:</strong> Chia state thành nhiều shard, <strong>xáo trộn validator mỗi epoch</strong> chống adaptive corruption. Ba mẫu nguyên tử xuyên shard: <strong>2PC</strong> (<code>≈ 2Δ</code>, blocking), <strong>Async Receipts</strong> (không half-commit, chịu reorg tốt, chậm hơn), và <strong>HTLC-style</strong> (giam thanh khoản). Tiêu biểu: <strong>Polkadot</strong> (relay chain + XCM/XCMP) và <strong>NEAR Nightshade</strong> (1 chuỗi logic duy nhất).</li>
            </ul>
          `
        }
      ],
      lab: {
        id: "lab-exec-das",
        title: "Thực hành: Định luật Amdahl (song song) và lấy mẫu DAS",
        desc: "Thử kéo tỷ lệ xung đột để xem giới hạn tăng tốc song song, hoặc chuyển sang tab lấy mẫu lưới 2D Reed-Solomon để bắt quả tang block giấu dữ liệu."
      },
      quiz: [
        {
          q: "Trong mô hình thực thi song song cho UTXO, vì sao hai giao dịch cùng đọc để tiêu thụ một UTXO #100 phải bị xem là xung đột?",
          options: [
            "Vì UTXO không có khóa công khai.",
            "Vì input bị tiêu thụ phải được mô hình hóa như write-locked (consume) để đảm bảo chỉ tiêu thụ đúng 1 lần.",
            "Vì thuật toán Kahn không hỗ trợ số chẵn.",
            "Vì phí gas của UTXO thay đổi ngẫu nhiên."
          ],
          correct: 1,
          explain: "Dù nhìn bề mặt không ghi chung khóa mới, hai giao dịch cùng tiêu một UTXO là double-spend nên input phải được coi là write-locked (consume)."
        },
        {
          q: "Theo định luật Amdahl với tỷ lệ xung đột ρ = 0.5 và k = 4 luồng CPU, mức tăng tốc lý tưởng S(4) tối đa là bao nhiêu?",
          options: [
            "4.0 lần.",
            "3.2 lần.",
            "1.6 lần.",
            "0.5 lần."
          ],
          correct: 2,
          explain: "S(k) = 1 / (ρ + (1 - ρ)/k) = 1 / (0.5 + 0.5/4) = 1 / 0.625 = 1.6 lần. Điểm nóng xung đột làm giảm mạnh hiệu quả thêm nhân CPU."
        },
        {
          q: "Cơ chế EIP-1559 tách phí giao dịch thành hai thành phần nào?",
          options: [
            "Phí lưu trữ vĩnh viễn và phí rút tiền.",
            "Base fee (tự chỉnh theo tải, biên độ như ±12.5%, thường bị đốt) và Priority tip (trả cho proposer).",
            "Phí xác thực chữ ký và phí mạng ngang hàng.",
            "Phí gas token và phí hoàn tiền (refund)."
          ],
          correct: 1,
          explain: "Base fee điều chỉnh tự động bám mục tiêu tải block và bị đốt bỏ, còn priority tip khuyến khích proposer ưu tiên đưa giao dịch vào block."
        },
        {
          q: "Điểm khác biệt cốt lõi nhất về giả định tin cậy giữa Optimistic Rollup và ZK Rollup là gì?",
          options: [
            "OPRollup cần ít nhất 1 challenger trung thực trong cửa sổ W_ch; zkRollup dựa vào soundness của proof system và prover liveness.",
            "OPRollup không cần công bố dữ liệu (DA), còn zkRollup thì cần.",
            "zkRollup luôn rút tiền chậm hơn OPRollup.",
            "OPRollup bắt buộc phải dùng STARK."
          ],
          correct: 0,
          explain: "OPRollup hoãn xác minh và dựa vào challenger phản biện fraud proof trong W_ch, còn zkRollup xác minh trước bằng validity proof nhưng cần circuit đúng và prover hoạt động."
        },
        {
          q: "Với Blobs (EIP-4844) trên Ethereum, vì sao các bên giám sát (watcher) cần tải hoặc lấy mẫu dữ liệu kịp thời?",
          options: [
            "Vì blobs chỉ được lưu trong một cửa sổ thời gian giới hạn, không vĩnh viễn như calldata.",
            "Vì blobs chỉ chứa chữ ký mà không chứa giao dịch.",
            "Vì blobs luôn bị mã hóa bí mật.",
            "Vì blobs làm mất tính tất định của máy trạng thái."
          ],
          correct: 0,
          explain: "Khác với calldata lưu vĩnh viễn trên execution layer, blobs lưu trên consensus layer trong một khoảng thời gian giới hạn để tiết kiệm dung lượng và chi phí."
        },
        {
          q: "Ưu điểm chính của mẫu Async Receipts so với 2PC trong giao dịch xuyên shard là gì?",
          options: [
            "Độ trễ luôn bằng đúng 0.",
            "Không bao giờ commit nửa vời (nếu shard A revert trước finality thì receipt biến mất) và không bị blocking bởi coordinator.",
            "Không cần bất kỳ root chain hay finality nào.",
            "Tự động giải quyết tấn công Eclipse."
          ],
          correct: 1,
          explain: "Async Receipts đơn giản, chịu reorg tốt và không bị khóa chết khi coordinator lỗi như 2PC, đổi lại không có tính nguyên tử tức thời."
        }
      ]
    },
    {
      id: "lecture-5",
      shortLabel: "L5",
      navTitle: "Ví, AA & Xác thực dApp",
      navSub: "Lecture 5 (I-II)",
      title: "Khóa, ví lưu ký, Smart Accounts (ERC-4337) và xác thực dApp",
      summary: "Biết rõ ví thực sự quản lý thứ gì, cách tránh lộ cây khóa BIP-32, bẫy ngân sách trong ERC-4337, và phân biệt Connect, SIWE với Permit.",
      source: "Lecture5-PartI và PartII (91 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Chùm chìa khóa và tài khoản có luật bảo vệ",
      analogyText: "Tiền luôn nằm trên sổ cái Blockchain, không nằm trong app ví. Ví thường (EOA) như két sắt chìa đồng: mất chìa là mất sạch. Smart Account (ERC-4337) nâng cấp lên tài khoản lập trình được: tách địa chỉ khỏi khóa ký để đổi khóa, dùng Passkey, đặt hạn mức chi tiêu ngày và nhờ Paymaster trả gas hộ.",
      sections: [
        {
          heading: "Địa chỉ, chống Replay và ví HD (BIP-39 / BIP-32 / BIP-84)",
          html: `
            <ul>
              <li><strong>Ethereum vs Bitcoin:</strong> Địa chỉ EOA Ethereum là 20 byte cuối của <code>Keccak256(x || y)</code>, có checksum chữ hoa/thường <strong>EIP-55</strong> và <code>chain ID</code> (EIP-155). Bitcoin UTXO có thêm địa chỉ tiền thừa (<strong>change</strong>) nên khi khôi phục phải quét cả nhánh nhận lẫn nhánh change.</li>
              <li><strong>Chống Replay và thay thế:</strong> Chữ ký hợp lệ chưa đủ: phải thỏa <code>Verify(pk, m, σ) ∧ Policy(pk, m, S)</code>. Yêu cầu thanh toán cần ký đủ <code>recipient &amp; amount</code> (cấm lấy từ caller), <code>nonce</code> (tiêu thụ nguyên tử 1 lần), <code>domain EIP-712</code> (chống cross-contract/cross-chain replay), và <code>deadline</code> (chỉ giới hạn thời gian nộp).</li>
              <li><strong>Cây ví HD:</strong> <code>Entropy + Checksum -> BIP-39 Mnemonic (12/24 từ) --(+ Passphrase, PBKDF2)--> 64-byte Seed --(BIP-32)--> Khóa con</code>. Nhớ phân biệt: checksum không mã hóa; gõ sai passphrase mở ra ví hợp lệ khác; PIN chỉ bảo vệ máy cục bộ.</li>
              <li><strong>Lỗ hổng lộ <code>xpub</code> + 1 khóa con non-hardened:</strong> Vì <code>xpub</code> chứa <code>(K_p, c_p)</code>, kẻ xấu tính được <code>δ_i</code> rồi suy ngược <strong><code>k_p = k_i - δ_i (mod n)</code></strong>, chiếm trọn mọi khóa anh em và tương lai của nhánh đó! Dẫn xuất <strong>hardened (<code>'</code>)</strong> đưa <code>k_p</code> vào HMAC để chặn đường rò rỉ này.</li>
              <li><strong>Khôi phục &amp; Gap Limit:</strong> Phải khớp đủ Seed (+ passphrase), Path (<code>BIP-44</code> P2PKH khác <code>BIP-84</code> P2WPKH), Script/Descriptor (<strong>BIP-380</strong>) và quét vượt <strong>gap limit</strong> (mặc định thường là 20 địa chỉ trống liên tiếp).</li>
            </ul>
          `
        },
        {
          heading: "Lưu ký (Custody): Ví cứng, Approve và kiểm soát chia sẻ",
          html: `
            <ul>
              <li><strong>Ranh giới tin cậy ví cứng:</strong> Ví cứng phải tự parse và hiển thị trường quyết định hiệu ứng. Ký mù (blind-signing) khiến bạn không kiểm chứng được lệnh.</li>
              <li><strong>Mất tiền không cần trộm khóa:</strong> Ký nhầm <code>approve(Mallory, 1000)</code> cho phép kẻ xấu gọi <code>transferFrom</code> rút sạch. Gỡ app ví hay khôi phục seed <strong>không</strong> xóa được allowance: bắt buộc gọi <code>revoke</code> on-chain.</li>
              <li><strong>4 cơ chế thực thi chính sách:</strong> <em>On-chain Multisig</em> (chuỗi tự chặn dưới ngưỡng), <em>Threshold Signing / MPC</em> (không ghép khóa đầy đủ, chuỗi chỉ thấy 1 chữ ký thường; Schnorr khác ECDSA), <em>Split Backup</em> (ghép xong có toàn quyền), và <em>Wallet UI Limit</em> (yếu, dễ bị bypass).</li>
              <li><strong>Độc lập miền lỗi:</strong> Chính sách 2-of-3 chỉ mạnh bằng đường yếu nhất. Nếu backup nằm chung 1 admin cloud hoặc có <em>emergency admin</em> đổi signer không cần quorum thì ngưỡng 2-of-3 vô tác dụng.</li>
            </ul>
          `
        },
        {
          heading: "Smart Accounts, ERC-4337 và bẫy V1, V2, E1, E2",
          html: `
            <p><strong>EIP-7702</strong> cho phép EOA ủy quyền code (nhưng khóa EOA gốc vẫn còn quyền lực!). <strong>ERC-1271</strong> (<code>isValidSignature</code>) giúp dịch vụ off-chain xác minh chữ ký contract account. Trong <strong>ERC-4337</strong>, luồng đi là: <code>Wallet -> UserOp -> Bundler -> EntryPoint -> (Paymaster) -> Smart Account -> Target</code>.</p>
            <div class="callout-warn"><strong>Thứ tự bắt buộc trong EntryPoint:</strong> Validation toàn bundle chạy trước Execution (<strong><code>V1, V2, E1, E2</code></strong>). Một giao dịch ngoài báo <code>included</code> không có nghĩa <code>UserOp</code> thành công (nếu <em>Execution reverts</em> thì vẫn mất gas và tiêu thụ nonce). <strong>Paymaster</strong> chỉ đổi người trả gas và phải tự giới hạn tổng ngân sách + eligibility.</div>
            <ul>
              <li><strong>Session key an toàn:</strong> Phải khóa chặt contract + method + đối số (tránh allowlist quá rộng gọi được <code>approve</code>), đặt ngân sách tích lũy, thời hạn và cấm quyền quản trị. Cập nhật <code>spent</code> ngay ở pha Execution <strong>trước</strong> khi gọi token ngoài để chặn bẫy <code>V1, V2, E1, E2</code>.</li>
              <li><strong>Recovery &amp; Upgrade:</strong> Delay 48h không chặn được guardian cấu kết hay kẻ trộm khóa rút tiền trước khi hết delay. Quyền nâng cấp mã account vượt mặt mọi hạn mức nên phải bảo vệ ngang spending và recovery.</li>
            </ul>
          `
        },
        {
          heading: "Xác thực dApp: Connect, SIWE, Permit, Passkeys và sau Recovery",
          html: `
            <div class="table-wrap">
              <table class="data-table">
                <caption>Ba hành động khác hẳn nhau trên dApp</caption>
                <thead>
                  <tr>
                    <th scope="col">Hành động</th>
                    <th scope="col">Thực chất làm gì</th>
                    <th scope="col">Cảnh báo sống còn</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><th scope="row">Connect wallet</th><td>Cho phép dApp đọc địa chỉ và gửi yêu cầu.</td><td>Đổi ví/mạng (EIP-1193) phải hủy ngay state cũ.</td></tr>
                  <tr><th scope="row">Sign in (SIWE, ERC-4361)</th><td>Ký <code>ERC-191</code> mở session đăng nhập server.</td><td>Chuyển <code>nonce</code> từ <code>pending -> consumed</code> nguyên tử để chống race condition.</td></tr>
                  <tr><th scope="row">Approve / ERC-2612 Permit</th><td>Cấp allowance on-chain (Permit ký <code>EIP-712</code> không tốn gas).</td><td><strong><code>deadline</code> của Permit chỉ giới hạn lúc nộp, không tự làm hết hạn allowance!</strong></td></tr>
                </tbody>
              </table>
            </div>
            <p><strong>Passkeys (WebAuthn):</strong> Dùng <code>UserOp hash</code> làm challenge, kiểm <code>RP ID hash / origin</code>, cờ UP/UV và chữ ký <strong>P-256 ECDSA</strong> (khác <code>secp256k1</code>). Passkey đồng bộ đám mây trên 2 máy vẫn phụ thuộc chung 1 tài khoản cloud.</p>
            <div class="callout-ok"><strong>Kiểm kê sau khi Recovery đổi owner:</strong> Chỉ có <em>owner credential cũ</em> tự động vô hiệu. Ba thứ vẫn sống nếu không thu hồi riêng là <strong>Session key</strong> (phải revoke/tăng policy version), <strong>Token allowance</strong> (gọi revoke on-chain), và <strong>Web session</strong> (server đăng xuất/revalidate).</div>
          `
        }
      ],
      lab: {
        id: "lab-aa-bip",
        title: "Thực hành: Bẫy ERC-4337 (V1, V2, E1, E2) và phạm vi lộ khóa BIP-84",
        desc: "Chạy từng bước 2 UserOp cùng xin 80/100 để thấy lỗi kiểm tra ở pha Validation, hoặc chuyển tab kiểm tra vùng khóa bị lộ bởi biên hardened."
      },
      quiz: [
        {
          q: "Kẻ tấn công lấy được xpub của nhánh m/84'/0'/0' và khóa bí mật con m/84'/0'/0'/0/17. Phạm vi bị lộ là gì?",
          options: [
            "Chỉ duy nhất địa chỉ số 17 bị lộ.",
            "Toàn bộ Account 0' bị lộ (kể cả nhánh change và địa chỉ tương lai), nhưng Account 1' vẫn an toàn nhờ biên hardened.",
            "Toàn bộ mọi account từ 0' đến 100' đều bị lộ.",
            "Không sao cả nếu bạn bấm xóa file chứa khóa 17 trên máy tính."
          ],
          correct: 1,
          explain: "Từ xpub (chứa chain code c_p) và 1 khóa con non-hardened, kẻ xấu tính ngược k_p = k_i - δ_i (mod n) lên tới nút account 0', nhưng bị chặn tại biên hardened nên không sang được 1'."
        },
        {
          q: "Khi khôi phục ví Bitcoin gặp tình huống giao dịch nằm ở index 27 nhưng các index 6 đến 26 đều trống, chuyện gì dễ xảy ra?",
          options: [
            "Checksum của 12 từ sẽ báo lỗi sai.",
            "Trình quét gặp gap limit mặc định 20 địa chỉ trống liên tiếp sẽ dừng ở 25 và bỏ sót tiền ở index 27.",
            "Ví sẽ tự động chuyển tiền sang BIP-44.",
            "Địa chỉ index 27 bị hết hạn vĩnh viễn."
          ],
          correct: 1,
          explain: "Gap limit mặc định dừng sau 20 địa chỉ trống liên tiếp (6..25), làm ví bỏ sót giao dịch ở index 27 nếu không tăng phạm vi quét."
        },
        {
          q: "Trong ERC-4337, giả sử hạn mức ngày là 100 và hai UserOp cùng xin 80. Vì sao kiểm tra spent + amount <= 100 chỉ ở pha Validation lại bị vỡ trần thành 160?",
          options: [
            "Vì Bundler có thể sửa trực tiếp chữ ký.",
            "Vì EntryPoint chạy cả hai bước Validation trước Execution (V1, V2, E1, E2) nên cả V1 và V2 đều thấy spent = 0.",
            "Vì Paymaster luôn cộng thêm 80 vào hạn mức.",
            "Vì nonce bị dùng lại hai lần."
          ],
          correct: 1,
          explain: "Thứ tự bắt buộc là V1, V2, E1, E2. Cần kiểm tra lại policy và cập nhật spent ngay trong pha Execution trước khi gọi hợp đồng token ngoài."
        },
        {
          q: "Điều nào đúng về trường deadline của chữ ký ERC-2612 Permit (không tốn gas)?",
          options: [
            "Hết deadline thì token allowance đã cấp tự động biến mất.",
            "Deadline chỉ giới hạn thời điểm nộp permit lên chuỗi; sau khi nộp thành công, allowance vẫn tồn tại cho đến khi dùng hết hoặc revoke.",
            "Permit không tốn gas nên không thể làm mất token.",
            "Chỉ cần ngắt kết nối ví khỏi dApp là permit vô hiệu."
          ],
          correct: 1,
          explain: "Deadline chỉ chặn nộp giao dịch permit trễ. Allowance đã ghi on-chain không tự hết hạn theo deadline."
        },
        {
          q: "Sau khi người dùng thực hiện recovery để đổi owner trên Smart Account, quyền nào sau đây TỰ ĐỘNG mất hiệu lực?",
          options: [
            "Cả session key, token allowance và web session.",
            "Chỉ duy nhất owner credential cũ.",
            "Chỉ token allowance trên hợp đồng token T.",
            "Không quyền nào mất cả."
          ],
          correct: 1,
          explain: "Đổi owner chỉ thay thế owner credential cũ. Session key, token allowance và web session trên backend vẫn sống nếu không thu hồi riêng."
        },
        {
          q: "Thuật toán chữ ký chuẩn nào thường dùng cho Passkeys (WebAuthn) trong Smart Account?",
          options: [
            "secp256k1 giống hệt EOA Ethereum.",
            "P-256 ECDSA (ES256).",
            "Chỉ dùng hàm băm SHA-256 không có khóa bí mật.",
            "Chỉ dùng mã OTP SMS."
          ],
          correct: 1,
          explain: "WebAuthn/Passkeys dùng ES256 (P-256 ECDSA), khác đường cong secp256k1 của tài khoản EOA Ethereum, và gắn UserOp hash làm challenge."
        }
      ]
    },
    {
      id: "fair-exchange",
      shortLabel: "FE",
      navTitle: "Fair Exchange & HTLC",
      navSub: "FairExchange",
      title: "Trao đổi công bằng (Fair Exchange) và hoán đổi nguyên tử",
      summary: "Giải bài toán hai người lạ trao đổi không cần tin nhau qua HTLC xuyên chuỗi, hiểu bẫy T_A > T_B, Publication khác Settlement, và bán file số bằng ZKCP vs FairSwap.",
      source: "FairExchange.md (39 slides, FIT HCMUS)",
      analogyTitle: "Ẩn dụ: Hai người lạ trao đổi qua khe cửa",
      analogyText: "An có 1 BTC, Bình có 10 ETH. Không ai muốn gửi trước vì sợ đối phương cầm đồ chạy mất. Trong mô hình 2 bên gửi tin thuần túy, luôn có khoảnh khắc một người nhận được trước và có thể tắt máy biến mất (Last-Message Problem). Blockchain và HTLC đóng vai trò két khóa tự động để chỉ xảy ra 2 kết cục: cả hai đều có đồ, hoặc cả hai cùng an toàn rút về.",
      sections: [
        {
          heading: "Ba thuộc tính bảo mật và Last-Message Problem",
          html: `
            <ul>
              <li><strong>Correctness:</strong> Hai bên trung thực với vật phẩm hợp lệ thì trao đổi thành công.</li>
              <li><strong>Fairness:</strong> Nếu kẻ gian lấy được đồ của người trung thực, người trung thực vẫn lấy được đồ đã thỏa thuận mà không cần kẻ gian hợp tác thêm.</li>
              <li><strong>Timeliness:</strong> Người trung thực kết thúc trong thời gian hữu hạn, không bị giam vô thời hạn.</li>
              <li><strong>Định lý Pagnia-Gärtner (Last-Message Problem):</strong> Trong giao thức 2 bên thuần túy không thể đạt strong fair exchange tổng quát nếu thiếu giả định bổ sung hoặc bên thứ ba tin cậy (TTP). Lưu ý: <strong>Commitment và ZKP chỉ chứng minh vật phẩm hợp lệ, không tự đảm bảo bạn lấy được vật phẩm!</strong></li>
            </ul>
            <p>Trên <strong>cùng 1 chuỗi</strong>, ta gói cả hai lệnh chuyển vào 1 giao dịch nguyên tử (thành công cùng nhau hoặc revert toàn bộ, dù phí vẫn có thể bị trừ). Xuyên <strong>hai chuỗi độc lập</strong> không chia sẻ trạng thái nên phải dùng <strong>HTLC</strong>.</p>
          `
        },
        {
          heading: "HTLC xuyên chuỗi và quy tắc sống còn T_A > T_B",
          html: `
            <p>Hợp đồng <strong>HTLC(A, B, v, h, T)</strong> dùng hai ổ khóa: <strong>Hashlock</strong> (nộp đúng bí mật <code>s</code> thỏa <code>H(s) = h</code> mới rút được) và <strong>Timelock</strong> (sau hạn <code>T</code>, người gửi chủ động gửi giao dịch <code>refund()</code> để lấy lại; lưu ý trên Bitcoin refund mở thêm đường chi tiêu cạnh tranh chứ không vô hiệu đường claim).</p>
            <div class="formula-strip">1. Alice khóa 1 BTC (h, T_A)  ->  2. Bob khóa 10 ETH (h, T_B)  ->  3. Alice claim ETH (lộ s)  ->  4. Bob claim BTC bằng s trước T_A</div>
            <ul>
              <li><strong>Tấn công deadline bằng nhau (<code>T_A = T_B = T</code>):</strong> Alice đợi sát hạn <code>T</code> mới lấy ETH, Bob không kịp chốt BTC trước <code>T</code>, rồi Alice gọi refund lấy lại BTC: Alice ăn cả hai!</li>
              <li><strong>Chọn biên an toàn:</strong> Nếu Bob cần tối đa <code>3h</code> để quan sát <code>s</code> và chốt BTC, chọn <code>T_A = 12h, T_B = 10h</code> (chênh 2h) là không đủ. Cần <code>T_A &gt; 13h</code> cộng biên an toàn.</li>
            </ul>
            <div class="callout-warn"><strong>Hai bẫy thực tế:</strong> (1) <strong>Publication ≠ Settlement:</strong> Khi Alice broadcast <code>claim(s)</code> lên mempool, <code>s</code> đã lộ công khai dù giao dịch ETH có thể thất bại hoặc bị reorg. (2) <strong>Free Option:</strong> Alice nắm quyền chọn miễn phí theo biến động tỷ giá (không mất vốn gốc không có nghĩa là không chịu thiệt hại kinh tế và phí).</div>
          `
        },
        {
          heading: "Bán dữ liệu số off-chain: ZKCP vs FairSwap",
          html: `
            <p>HTLC thuần bị lỗi <strong>Wrong File Attack</strong> khi bán file số: Alice mã hóa file rác <code>m'</code> (không thỏa vị từ <code>V(m) = 1</code>) thành <code>c = Enc_k(m')</code> rồi lộ đúng khóa <code>k</code> khớp <code>H(k) = h</code> để lấy tiền. Hợp đồng chỉ kiểm <code>H(k) = h</code> chứ không đọc ruột file!</p>
            <div class="table-wrap">
              <table class="data-table">
                <caption>So sánh ZKCP và FairSwap khi bán dữ liệu số</caption>
                <thead>
                  <tr>
                    <th scope="col">Tiêu chí</th>
                    <th scope="col">ZKCP</th>
                    <th scope="col">FairSwap</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><th scope="row">Thời điểm kiểm tra</th><td><strong>Trước khi</strong> người mua khóa tiền.</td><td><strong>Sau khi</strong> người bán tiết lộ khóa <code>k</code>.</td></tr>
                  <tr><th scope="row">Bằng chứng chính</th><td>Validity proof (ZKP) chứng minh tồn tại <code>(m, k)</code> hợp lệ.</td><td>Compact fraud proof (Merkle proof mở <strong>đúng 1 cổng logic sai</strong>).</td></tr>
                  <tr><th scope="row">Chi phí / Đánh đổi</th><td>Chi phí sinh bằng chứng ZKP cao.</td><td>Độ trễ challenge window và phải giám sát nộp khiếu nại kịp.</td></tr>
                </tbody>
              </table>
            </div>
            <p><strong>Ví dụ Local Fraud Proof trong FairSwap:</strong> Mạch <code>V</code> có 1 cổng <code>AND</code> bị tính sai với <code>a = 1, b = 0, z = 1</code>. Bob chỉ cần nộp 3 giá trị mã hóa kèm Merkle proof đối chiếu root: hợp đồng giải mã, tính lại đúng 1 cổng <code>AND</code> đó và hoàn tiền cho Bob! Lưu ý chung: vị từ <code>V(m)</code> phải tính toán được, khóa công khai có thể bị bên thứ ba giữ <code>c</code> giải mã, và không tự giải quyết giao hàng vật lý.</p>
          `
        }
      ],
      lab: {
        id: "lab-htlc-time",
        title: "Thực hành: Mô phỏng dòng thời gian HTLC (T_A vs T_B)",
        desc: "Thử các mức chênh lệch thời hạn T_A - T_B và thời gian phản ứng của Bob để thấy khi nào Alice lừa ăn cả BTC lẫn ETH, khi nào an toàn."
      },
      quiz: [
        {
          q: "Last-Message Problem (Pagnia-Gärtner) chứng minh điều gì?",
          options: [
            "Chữ ký số không bảo vệ được mật khẩu.",
            "Không có giao thức strong fair exchange tổng quát chỉ giữa 2 bên nếu thiếu giả định bổ sung hoặc TTP.",
            "Bitcoin không thể tạo mã băm.",
            "Luôn cần ít nhất 4 blockchain khác nhau để hoán đổi."
          ],
          correct: 1,
          explain: "Ở thời điểm bên đầu tiên nhận được vật phẩm của bên kia, nó luôn có thể dừng gửi thông điệp cuối. Vì vậy cần giả định bổ sung hoặc trung gian/smart contract."
        },
        {
          q: "Bob cần tối đa 3 giờ để quan sát bí mật s và chốt giao dịch claim BTC. Nếu T_B = 10 giờ, lựa chọn T_A nào dưới đây là KHÔNG an toàn?",
          options: [
            "T_A = 12 giờ.",
            "T_A = 16 giờ.",
            "T_A = 18 giờ.",
            "T_A = 20 giờ."
          ],
          correct: 0,
          explain: "Chênh lệch T_A - T_B = 12 - 10 = 2 giờ, nhỏ hơn thời gian 3 giờ Bob cần. Bắt buộc T_A > 13 giờ kèm biên an toàn."
        },
        {
          q: "Vì sao nguyên tắc 'Publication ≠ Settlement' là rủi ro nguy hiểm trong HTLC thực tế?",
          options: [
            "Vì mempool tự động hoàn trả phí giao dịch.",
            "Vì khi Alice broadcast claim(s), bí mật s đã lộ công khai dù giao dịch ETH có thể thất bại hoặc bị reorg, giúp Bob lấy được BTC.",
            "Vì hashlock không dùng được trên Ethereum.",
            "Vì refund luôn tự chạy trước hạn T."
          ],
          correct: 1,
          explain: "Một khi s xuất hiện trên mempool, Bob có thể lấy ngay để claim BTC, ngay cả khi giao dịch lấy ETH của Alice chưa chốt hoặc bị hủy."
        },
        {
          q: "Quyền chọn miễn phí (Free option) trong HTLC nghĩa là gì?",
          options: [
            "Không tốn phí gas khi triển khai hợp đồng.",
            "Sau khi cả hai khóa tiền, người giữ bí mật s có quyền chốt nếu tỷ giá có lợi hoặc bỏ mặc chờ refund nếu bất lợi, trong khi vốn đối phương bị giam.",
            "Bob có thể hủy giao dịch BTC bất kỳ lúc nào trước T_A.",
            "Người mua được tặng file miễn phí."
          ],
          correct: 1,
          explain: "Dù không mất vốn gốc, bên không giữ s chịu thiệt hại kinh tế do bị khóa thanh khoản và biến động tỷ giá."
        },
        {
          q: "Vì sao HTLC thuần thất bại khi dùng để bán một file dữ liệu số off-chain?",
          options: [
            "Vì Bitcoin không cho phép tạo timelock.",
            "Vì Alice có thể mã hóa một file rác rồi lộ đúng khóa k thỏa H(k) = h; hợp đồng không kiểm tra nội dung bản mã (Wrong File Attack).",
            "Vì file số không thể băm bằng hàm hash.",
            "Vì không ai biết địa chỉ của Bob."
          ],
          correct: 1,
          explain: "Hợp đồng chỉ kiểm tra H(k) = h chứ không biết bản mã có chứa file hợp lệ thỏa V(m) = 1 hay không."
        },
        {
          q: "Điểm khác biệt chính giữa ZKCP và FairSwap là gì?",
          options: [
            "ZKCP kiểm tra trước khi khóa tiền bằng validity proof (ZKP); FairSwap kiểm tra sau khi lộ khóa bằng compact fraud proof mở 1 cổng logic sai.",
            "ZKCP không cần hàm mã hóa; FairSwap không cần blockchain.",
            "FairSwap nặng chi phí sinh proof ZKP hơn ZKCP.",
            "Cả hai đều giải quyết trọn vẹn việc giao hàng vật lý."
          ],
          correct: 0,
          explain: "ZKCP chứng minh đúng từ trước (tốn chi phí prove), còn FairSwap dùng Merkle fraud proof nhỏ gọn khiếu nại sau khi giải mã (tốn thời gian challenge window)."
        }
      ]
    }
  ],
  formulas: [
    { topic: "Đua block (Poisson)", formula: "Pr = 1 - e^(-d / T)", note: "Xác suất minh họa có block khác trong độ trễ lan truyền d." },
    { topic: "BFT cổ điển", formula: "n >= 3f + 1,  q = 2f + 1", note: "Chịu tối đa f lỗi Byzantine; giao hai quorum >= f + 1 nút." },
    { topic: "PoS trọng số cố định", formula: "2α - 1 > β", note: "Ví dụ ngưỡng α = 2/3 an toàn khi đối nghịch β < 1/3." },
    { topic: "PoS hai ngưỡng khác nhau", formula: "α1 + α2 > 1 + β", note: "Kiểm tra cho mọi cặp chứng nhận có thể xung đột." },
    { topic: "Casper FFG Accountability", formula: "W_slashable >= W / 3", note: "Trọng số vi phạm tối thiểu (khác số tiền thực bị đốt)." },
    { topic: "EIP-1559 Base fee", formula: "max delta = ±12.5% / block", note: "Base fee tự chỉnh và thường bị đốt; tip trả cho proposer." },
    { topic: "Định luật Amdahl", formula: "S(k) = 1 / (ρ + (1 - ρ) / k)", note: "Giới hạn tăng tốc song song theo tỷ lệ xung đột ρ." },
    { topic: "Hotspot contention", formula: "Pr[collision] = Σ π(x)^2", note: "Độ lệch khóa nóng làm tăng vọt xác suất đụng độ." },
    { topic: "Chi phí abort OCC", formula: "M = 1 + a · c_r", note: "Tốc độ hiệu dụng xấp xỉ S(k) / M." },
    { topic: "Timeline OPRollup", formula: "T_post + T_L1final + W_ch", note: "Rút L2 -> L1 chậm vì cửa sổ tranh chấp W_ch." },
    { topic: "Timeline zkRollup", formula: "T_prove + T_post + T_L1final", note: "Rút nhanh sau khi verify proof và chốt L1." },
    { topic: "Số mẫu DAS", formula: "s >= ceil((λ · ln 2) / -ln(1 - f))", note: "Xác suất bỏ sót vùng dữ liệu bị giấu <= 2^(-λ)." },
    { topic: "Lỗ hổng BIP-32 xpub", formula: "k_p = k_i - δ_i (mod n)", note: "Lộ xpub + 1 khóa con non-hardened = lộ khóa cha." },
    { topic: "HTLC Atomic Swap", formula: "T_A > T_B + Δ_Bob + margin", note: "Bob cần đủ thời gian quan sát s và chốt BTC." }
  ],
  flashcards: [
    { lesson: "L1", term: "State Machine Replication", def: "Mô hình hóa sổ cái như log giao dịch có thứ tự: cùng trạng thái đầu + cùng thứ tự + thực thi tất định = cùng trạng thái cuối." },
    { lesson: "L1", term: "Safety", def: "Các nút trung thực không bao giờ chốt (finalize) hai lịch sử xung đột nhau." },
    { lesson: "L1", term: "Liveness", def: "Hệ thống tiếp tục tiến triển, tạo block mới và xử lý giao dịch dưới giả định mạng đã nêu." },
    { lesson: "L1", term: "Merkle Inclusion Proof", def: "Bằng chứng kích thước O(log N) chứng minh 1 phần tử có mặt trong một Merkle root đã xác thực (không tự chứng minh hợp lệ hay finality)." },
    { lesson: "L1", term: "EUF-CMA", def: "Chuẩn bảo mật của chữ ký số: không thể giả mạo chữ ký cho thông điệp mới dù xem nhiều chữ ký hợp lệ khác." },
    { lesson: "L2", term: "Compact Blocks", def: "Tái tạo block từ giao dịch có sẵn trong mempool cục bộ; thiếu giao dịch nào mới xin bổ sung (fallback fetch)." },
    { lesson: "L2", term: "Eclipse Attack", def: "Tấn công chiếm đa số kết nối của một nút để cô lập, làm trễ hoặc giấu block." },
    { lesson: "L2", term: "Sybil Attack", def: "Một tác nhân tạo hàng loạt danh tính rẻ tiền giả làm nhiều peer. Trọng số đồng thuận không bao giờ tính theo số peer." },
    { lesson: "L2", term: "Common Prefix", def: "Sau khi bỏ đủ số block mới nhất ở ngọn, chuỗi của các nút trung thực trùng khớp với xác suất cao." },
    { lesson: "L3", term: "Partial Synchrony & GST", def: "Trước GST mạng trễ tùy ý; sau GST mọi tin giữa nút trung thực đến nơi trong giới hạn Δ." },
    { lesson: "L3", term: "Quorum Certificate (QC)", def: "Tập chữ ký của ít nhất q validator phân biệt bầu cho cùng một block trong cùng vòng và cùng pha." },
    { lesson: "L3", term: "PoLC (Tendermint)", def: "Proof of Lock Change: 2f + 1 phiếu prevote giúp validator khóa hoặc mở khóa đề xuất." },
    { lesson: "L3", term: "3-Chain Commit", def: "Trong Chained HotStuff, ba block liên tiếp có QC kích hoạt khi xử lý B3 kèm QC(B2) sẽ chốt block B0." },
    { lesson: "L3", term: "Double / Surround Vote", def: "Hai điều kiện slashing trong Casper FFG: cùng target epoch (double) hoặc khoảng phiếu này bao trọn khoảng phiếu kia (surround)." },
    { lesson: "L3", term: "Weak Subjectivity", def: "Nhu cầu có một trusted checkpoint đủ gần khi client mới đồng bộ PoS để chống Long-Range Fork." },
    { lesson: "L4", term: "UTXO vs Account", def: "UTXO tiêu thụ tờ cũ tạo tờ mới (dễ song song); Account sửa số dư tại chỗ (tiện cho smart contract)." },
    { lesson: "L4", term: "Verkle Tree", def: "Cấu trúc cam kết dùng vector commitments giúp witness nhỏ hơn Merkle-Patricia Trie, thuận lợi cho stateless clients." },
    { lesson: "L4", term: "OCC", def: "Optimistic Concurrency Control: chạy song song suy đoán trước, phát hiện xung đột thì hủy và chạy lại." },
    { lesson: "L4", term: "Blob (EIP-4844)", def: "Gói dữ liệu tạm thời giá rẻ trên consensus layer cho Rollup đăng dữ liệu L2 (có cửa sổ lưu trữ giới hạn)." },
    { lesson: "L4", term: "DAS (2D Reed-Solomon)", def: "Mở rộng ma trận k x k thành 2k x 2k; light client chỉ bốc ngẫu nhiên vài mẫu để phát hiện dữ liệu bị giấu." },
    { lesson: "L5", term: "BIP-32 Hardened (')", def: "Dẫn xuất đưa khóa bí mật cha vào HMAC nên xpub cha không thể suy ra nhánh con, chặn đường rò rỉ khóa." },
    { lesson: "L5", term: "Gap Limit", def: "Số địa chỉ trống liên tiếp tối đa (thường là 20) mà ví quét khi khôi phục trước khi dừng lại." },
    { lesson: "L5", term: "ERC-4337 Paymaster", def: "Hợp đồng tài trợ gas thay user trong UserOperation; phải tự giới hạn tổng ngân sách và điều kiện eligibility." },
    { lesson: "FE", term: "HTLC", def: "Hợp đồng khóa tiền bằng mã băm bí mật (hashlock) và thời hạn hoàn tiền (timelock), bắt buộc T_A > T_B." }
  ],
  myths: [
    { myth: "Tiền nằm trong ứng dụng ví hoặc ví cứng của tôi.", truth: "Sai. Tiền luôn nằm trên sổ cái Blockchain; ví chỉ giữ chìa khóa và tạo yêu cầu ký." },
    { myth: "Merkle proof chứng minh giao dịch hợp lệ và đã chốt vĩnh viễn.", truth: "Sai. Nó chỉ chứng minh giao dịch có mặt trong một Merkle root đã xác thực." },
    { myth: "Chữ ký số hợp lệ nghĩa là giao dịch được phép thực thi.", truth: "Sai. Xác thực khóa (authentication) khác ủy quyền (authorization): còn phải qua kiểm tra role, nonce, domain, số dư và policy." },
    { myth: "Gỡ app ví, ngắt dApp hoặc khôi phục seed sẽ hủy quyền rút token độc hại.", truth: "Sai. Token allowance nằm on-chain trong hợp đồng token; bắt buộc gửi giao dịch revoke on-chain." },
    { myth: "ERC-2612 Permit có deadline 5 phút thì 5 phút sau allowance tự hết hạn.", truth: "Sai. Deadline chỉ chặn nộp tờ permit trễ; đã nộp thành công thì allowance tồn tại mãi cho đến khi dùng hết hoặc revoke." },
    { myth: "Recovery đổi owner xong là mọi quyền cũ đều tự mất hết.", truth: "Sai. Chỉ owner credential cũ mất hiệu lực; session key, token allowance và web session vẫn còn sống nếu không thu hồi riêng." },
    { myth: "Pipelining giúp từng block riêng lẻ được chốt nhanh hơn.", truth: "Sai. Pipelining tăng thông lượng (throughput), nhưng mỗi block vẫn phải đi đủ các chặng chứng nhận trước khi chốt." },
    { myth: "W/3 trọng số slashable trong Casper FFG nghĩa là W/3 tiền chắc chắn bị đốt sạch.", truth: "Sai. Đó là trọng số bị phát hiện vi phạm; tiền thực bị đốt tùy quy tắc phạt, cửa sổ rút tiền và bằng chứng có lên chuỗi không." },
    { myth: "Chuyển tiền L2 về L1 hay giữa hai chuỗi là nguyên tử mặc định.", truth: "Sai. Giao tiếp xuyên miền luôn bất đồng bộ, cần chờ finality, proof hoặc dùng HTLC kèm xử lý lỗi." },
    { myth: "Dùng ví cứng là không bao giờ mất tiền.", truth: "Sai. Nếu bạn blind-sign (ký mù) hoặc ký nhầm approve/permit độc hại, ví cứng vẫn ngoan ngoãn ký hộ kẻ lừa." },
    { myth: "Vừa bấm broadcast claim(s) trong Atomic Swap là cầm chắc ETH.", truth: "Sai. Publication khác Settlement: s lộ ngay trong mempool dù giao dịch có thể fail hoặc bị reorg." },
    { myth: "Phạt tiền thật nặng là đủ thay thế chứng minh an toàn.", truth: "Sai. Động lực kinh tế chỉ hỗ trợ và tăng chi phí tấn công, không thay thế chứng minh Safety mật mã và đồng thuận." }
  ]
};
