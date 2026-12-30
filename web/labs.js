/* global window, document */
(function () {
  "use strict";

  function miniHash(str) {
    let h1 = 0xdeadbeef ^ str.length;
    let h2 = 0x41c6ce57 ^ str.length;
    for (let i = 0; i < str.length; i += 1) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    const hex = (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
    return hex.slice(0, 12);
  }

  function wireTabs(container) {
    const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
    const panels = Array.from(container.querySelectorAll('[role="tabpanel"]'));

    function activate(tab) {
      tabs.forEach((t, idx) => {
        const selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.tabIndex = selected ? 0 : -1;
        panels[idx].hidden = !selected;
      });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => activate(tab));
      tab.addEventListener("keydown", (e) => {
        let next = idx;
        if (e.key === "ArrowRight") next = (idx + 1) % tabs.length;
        else if (e.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        else return;
        e.preventDefault();
        tabs[next].focus();
        activate(tabs[next]);
      });
    });
  }

  // 1. L1: Hash Chain & Chain Head Limit
  function mountHashChain(container) {
    const initialData = [
      "An -> Bình: 10 coin",
      "Bình -> Chi: 4 coin",
      "Chi -> Dũng: 2 coin"
    ];
    let chain = [];

    function buildOriginal() {
      let prev = "000000000000";
      chain = initialData.map((data, i) => {
        const hash = miniHash(`${i + 1}|${prev}|${data}`);
        const block = { id: i + 1, prev, data, hash };
        prev = hash;
        return block;
      });
    }

    buildOriginal();
    const trustedHead = chain[chain.length - 1].hash;

    container.innerHTML = `
      <div class="chain-grid" id="hc-grid"></div>
      <div class="control-row">
        <button type="button" class="pixel-btn primary" id="hc-forge-btn">Tạo chuỗi giả toàn bộ</button>
        <button type="button" class="pixel-btn" id="hc-reset-btn">Khôi phục chuỗi gốc</button>
      </div>
      <div class="status-line is-ok" id="hc-status"></div>
    `;

    const grid = container.querySelector("#hc-grid");
    const status = container.querySelector("#hc-status");

    function updateStatusMessage(brokenFrom, isForged) {
      const currentHead = chain[chain.length - 1].hash;
      if (brokenFrom !== -1) {
        status.className = "status-line is-bad";
        status.textContent = `Phát hiện sửa đổi! Liên kết gãy từ Khối #${brokenFrom + 1} trở đi vì hash lưu không còn khớp dữ liệu mới.`;
      } else if (isForged || currentHead !== trustedHead) {
        status.className = "status-line is-warn";
        status.textContent = `Cả 3 khối tự khớp nội bộ, NHƯNG chain head mới (${currentHead}) lệch với chain head tin cậy (${trustedHead})! Không có chain head tin cậy thì hash link không chặn được giả mạo toàn bộ.`;
      } else {
        status.className = "status-line is-ok";
        status.textContent = `Chuỗi nguyên vẹn! Chain head hiện tại khớp chain head tin cậy: ${trustedHead}.`;
      }
    }

    function updateStatusAndHashes(isForged) {
      let brokenFrom = -1;
      let prevHash = "000000000000";
      const nodes = grid.querySelectorAll(".block-node");
      chain.forEach((b, i) => {
        const expectedHash = miniHash(`${b.id}|${prevHash}|${b.data}`);
        const ok = b.prev === prevHash && b.hash === expectedHash;
        if (brokenFrom === -1 && !ok) brokenFrom = i;
        const isBroken = brokenFrom !== -1 && i >= brokenFrom;
        nodes[i].className = "block-node" + (isBroken ? " is-broken" : (isForged ? " is-forged" : ""));
        nodes[i].querySelector(".block-title span:last-child").textContent = isBroken ? "GÃY" : (isForged ? "GIẢ" : "HỢP LỆ");
        prevHash = b.hash;
      });
      updateStatusMessage(brokenFrom, isForged);
    }

    function render(isForged) {
      grid.innerHTML = "";
      let brokenFrom = -1;
      let prevHash = "000000000000";
      chain.forEach((b, i) => {
        const expectedHash = miniHash(`${b.id}|${prevHash}|${b.data}`);
        const ok = b.prev === prevHash && b.hash === expectedHash;
        if (brokenFrom === -1 && !ok) brokenFrom = i;
        const isBroken = brokenFrom !== -1 && i >= brokenFrom;
        const node = document.createElement("div");
        node.className = "block-node" + (isBroken ? " is-broken" : (isForged ? " is-forged" : ""));
        node.innerHTML = `
          <div class="block-title"><span>Khối #${b.id}</span><span>${isBroken ? "GÃY" : (isForged ? "GIẢ" : "HỢP LỆ")}</span></div>
          <label for="hc-input-${b.id}">Giao dịch:</label>
          <input type="text" id="hc-input-${b.id}" class="pixel-input" value="${b.data.replace(/"/g, "&quot;")}">
          <div class="hash-line"><span>Prev:</span> ${b.prev}</div>
          <div class="hash-line"><span>Hash:</span> ${b.hash}</div>
        `;
        const input = node.querySelector(`#hc-input-${b.id}`);
        input.addEventListener("input", () => {
          chain[i].data = input.value;
          updateStatusAndHashes(false);
        });
        grid.appendChild(node);
        prevHash = b.hash;
      });
      updateStatusMessage(brokenFrom, isForged);
    }

    container.querySelector("#hc-forge-btn").addEventListener("click", () => {
      let prev = "000000000000";
      chain = chain.map((b) => {
        const hash = miniHash(`${b.id}|${prev}|${b.data}`);
        const nextBlock = { id: b.id, prev, data: b.data, hash };
        prev = hash;
        return nextBlock;
      });
      render(chain[chain.length - 1].hash !== trustedHead);
    });
    container.querySelector("#hc-reset-btn").addEventListener("click", () => { buildOriginal(); render(false); });
    render(false);
  }

  // 2. L2: Poisson Race Simulator
  function mountRaceSim(container) {
    container.innerHTML = `
      <div class="control-row">
        <div class="control-field">
          <label for="race-d">Độ trễ lan truyền d: <span id="race-d-val" class="tabular">2.0</span> giây</label>
          <input type="range" id="race-d" class="pixel-range" min="0.2" max="15" step="0.2" value="2">
        </div>
        <div class="control-field">
          <label for="race-t">Chu kỳ block trung bình T: <span id="race-t-val" class="tabular">10</span> giây</label>
          <input type="range" id="race-t" class="pixel-range" min="2" max="60" step="1" value="10">
        </div>
      </div>
      <div class="lab-readout">
        <div class="readout-item"><span class="readout-label">Tỷ lệ d / T</span><span class="readout-value" id="race-ratio">0.20</span></div>
        <div class="readout-item"><span class="readout-label">Xác suất đua block</span><span class="readout-value" id="race-prob">18.1%</span></div>
        <div class="readout-item"><span class="readout-label">Mức độ rủi ro</span><span class="readout-value" id="race-level">Trung bình</span></div>
      </div>
      <div class="race-track">
        <div class="race-lane">
          <div class="race-lane-label"><span>Độ trễ d so với chu kỳ T</span><span id="race-bar-d-lbl">20%</span></div>
          <div class="race-bar-outer"><div class="race-bar-fill" id="race-bar-d" style="width:20%"></div></div>
        </div>
        <div class="race-lane">
          <div class="race-lane-label"><span>Xác suất đối thủ đào trùng 1 - e^(-d/T)</span><span id="race-bar-p-lbl">18.1%</span></div>
          <div class="race-bar-outer"><div class="race-bar-fill rival" id="race-bar-p" style="width:18.1%"></div></div>
        </div>
      </div>
      <div class="status-line" id="race-status"></div>
    `;
    const dInput = container.querySelector("#race-d");
    const tInput = container.querySelector("#race-t");
    function update() {
      const d = parseFloat(dInput.value);
      const t = parseFloat(tInput.value);
      const ratio = d / t;
      const pct = (1 - Math.exp(-ratio)) * 100;
      container.querySelector("#race-d-val").textContent = d.toFixed(1);
      container.querySelector("#race-t-val").textContent = String(t);
      container.querySelector("#race-ratio").textContent = ratio.toFixed(2);
      container.querySelector("#race-prob").textContent = `${pct.toFixed(1)}%`;
      const dPct = Math.min(100, ratio * 100);
      container.querySelector("#race-bar-d").style.width = `${dPct}%`;
      container.querySelector("#race-bar-d-lbl").textContent = `${dPct.toFixed(0)}%`;
      container.querySelector("#race-bar-p").style.width = `${pct}%`;
      container.querySelector("#race-bar-p-lbl").textContent = `${pct.toFixed(1)}%`;
      const level = container.querySelector("#race-level");
      const status = container.querySelector("#race-status");
      if (pct < 10) {
        level.textContent = "Thấp";
        status.className = "status-line is-ok";
        status.textContent = "Tin lan nhanh so với chu kỳ T: ít block cạnh tranh (nhưng vẫn cần phân tích độ sâu xác nhận k theo mô hình đối nghịch).";
      } else if (pct < 30) {
        level.textContent = "Trung bình";
        status.className = "status-line is-warn";
        status.textContent = "Đã có đua block rõ rệt: nên tối ưu compact blocks, fan-out và theo dõi tail delay t90/t99.";
      } else {
        level.textContent = "Cao";
        status.className = "status-line is-bad";
        status.textContent = "Độ trễ d quá lớn so với T: nhiều block cạnh tranh trên tip cũ, tăng thiên lệch propagation bias và giảm chain quality.";
      }
    }
    dInput.addEventListener("input", update);
    tInput.addEventListener("input", update);
    update();
  }

  // 3. L3-I: BFT Quorum Tester
  function mountBftQuorum(container) {
    container.innerHTML = `
      <div class="control-row">
        <div class="control-field">
          <label for="bft-n">Tổng số validator n: <span id="bft-n-val" class="tabular">4</span></label>
          <input type="range" id="bft-n" class="pixel-range" min="3" max="13" step="1" value="4">
        </div>
        <div class="control-field">
          <label for="bft-f">Số kẻ phản bội Byzantine f: <span id="bft-f-val" class="tabular">1</span></label>
          <input type="range" id="bft-f" class="pixel-range" min="1" max="4" step="1" value="1">
        </div>
        <button type="button" class="pixel-btn" id="bft-counter-btn">Thử phản ví dụ n = 3f</button>
      </div>
      <div class="node-grid" id="bft-grid" aria-label="Lưới validator"></div>
      <div class="lab-readout">
        <div class="readout-item"><span class="readout-label">Cần Safety (q &gt;=)</span><span class="readout-value" id="bft-q-safe">3</span></div>
        <div class="readout-item"><span class="readout-label">Trần Liveness (q &lt;=)</span><span class="readout-value" id="bft-q-live">3</span></div>
        <div class="readout-item"><span class="readout-label">Điều kiện 3f + 1</span><span class="readout-value" id="bft-ok">Đạt</span></div>
      </div>
      <div class="status-line" id="bft-status"></div>
    `;
    const nInput = container.querySelector("#bft-n");
    const fInput = container.querySelector("#bft-f");
    function update() {
      const n = parseInt(nInput.value, 10);
      const f = parseInt(fInput.value, 10);
      container.querySelector("#bft-n-val").textContent = String(n);
      container.querySelector("#bft-f-val").textContent = String(f);
      const qSafe = Math.ceil((n + f + 1) / 2);
      const qLive = n - f;
      const feasible = qSafe <= qLive;
      container.querySelector("#bft-q-safe").textContent = String(qSafe);
      container.querySelector("#bft-q-live").textContent = String(qLive);
      container.querySelector("#bft-ok").textContent = feasible ? "Đạt" : "Không đạt";
      const grid = container.querySelector("#bft-grid");
      grid.innerHTML = "";
      const honest = Math.max(0, n - f);
      for (let i = 0; i < n; i += 1) {
        const el = document.createElement("div");
        const bad = i >= honest;
        el.className = "pixel-agent" + (bad ? " byzantine" : "");
        el.textContent = bad ? "B" : "H";
        grid.appendChild(el);
      }
      const status = container.querySelector("#bft-status");
      if (feasible) {
        status.className = "status-line is-ok";
        status.textContent = `An toàn! Chọn q trong [${qSafe}, ${qLive}] đảm bảo giao quorum có >= 1 nút trung thực và vẫn đủ phiếu dù ${f} nút Byzantine im lặng.`;
      } else {
        status.className = "status-line is-bad";
        status.textContent = `Không an toàn! Không tồn tại q nào vừa >= ${qSafe} (Safety) vừa <= ${qLive} (Liveness). Với n = 3f, hai quorum 2f giao đúng tại f kẻ phản bội!`;
      }
    }
    container.querySelector("#bft-counter-btn").addEventListener("click", () => { fInput.value = "2"; nInput.value = "6"; update(); });
    nInput.addEventListener("input", update);
    fInput.addEventListener("input", update);
    update();
  }

  // 4. L3-II: BFT Protocol Vote Overhead O(n^2) vs O(n)
  function mountBftProtocols(container) {
    container.innerHTML = `
      <div class="control-row">
        <div class="control-field">
          <label for="bp-n">Số lượng validator n: <span id="bp-n-val" class="tabular">16</span></label>
          <input type="range" id="bp-n" class="pixel-range" min="4" max="100" step="4" value="16">
        </div>
      </div>
      <div class="lab-readout">
        <div class="readout-item"><span class="readout-label">PBFT / Tendermint (2 × n^2)</span><span class="readout-value" id="bp-quad">512</span></div>
        <div class="readout-item"><span class="readout-label">Chained HotStuff (2 × n)</span><span class="readout-value" id="bp-lin">32</span></div>
        <div class="readout-item"><span class="readout-label">Tiết kiệm số tin vote</span><span class="readout-value" id="bp-save">16x</span></div>
      </div>
      <div class="race-track">
        <div class="race-lane">
          <div class="race-lane-label"><span>All-to-all (PBFT / Tendermint)</span><span id="bp-quad-lbl">512 tin</span></div>
          <div class="race-bar-outer"><div class="race-bar-fill rival" id="bp-bar-quad" style="width:100%"></div></div>
        </div>
        <div class="race-lane">
          <div class="race-lane-label"><span>Leader gom QC nén (Chained HotStuff)</span><span id="bp-lin-lbl">32 tin</span></div>
          <div class="race-bar-outer"><div class="race-bar-fill" id="bp-bar-lin" style="width:6%"></div></div>
        </div>
      </div>
      <div class="status-line is-ok" id="bp-status"></div>
    `;
    const nEl = container.querySelector("#bp-n");
    function update() {
      const n = parseInt(nEl.value, 10);
      const quad = 2 * n * n;
      const lin = 2 * n;
      container.querySelector("#bp-n-val").textContent = String(n);
      container.querySelector("#bp-quad").textContent = quad.toLocaleString("vi-VN");
      container.querySelector("#bp-lin").textContent = lin.toLocaleString("vi-VN");
      container.querySelector("#bp-save").textContent = `${n}x`;
      container.querySelector("#bp-quad-lbl").textContent = `${quad.toLocaleString("vi-VN")} tin`;
      container.querySelector("#bp-lin-lbl").textContent = `${lin.toLocaleString("vi-VN")} tin`;
      container.querySelector("#bp-bar-quad").style.width = "100%";
      container.querySelector("#bp-bar-lin").style.width = `${Math.max(2, (lin / quad) * 100)}%`;
      container.querySelector("#bp-status").textContent = `Với n = ${n} validator, PBFT/Tendermint gửi khoảng O(n^2) = ${quad.toLocaleString("vi-VN")} phiếu (2 pha all-to-all), trong khi HotStuff nén QC gửi O(n) = ${lin.toLocaleString("vi-VN")} tin (giảm ${n} lần, chưa tính truyền tải block).`;
    }
    nEl.addEventListener("input", update);
    update();
  }

  // 5. L3-III: Casper FFG Slashing Detector
  function mountCasperSlashing(container) {
    container.innerHTML = `
      <div class="control-row">
        <div class="control-field">
          <label for="cp-s1">Phiếu 1 nguồn (s1)</label>
          <select id="cp-s1" class="pixel-select">
            <option value="0">Epoch 0</option><option value="1" selected>Epoch 1</option>
            <option value="2">Epoch 2</option><option value="3">Epoch 3</option>
            <option value="4">Epoch 4</option><option value="5">Epoch 5</option>
          </select>
        </div>
        <div class="control-field">
          <label for="cp-t1">Phiếu 1 đích (t1)</label>
          <select id="cp-t1" class="pixel-select">
            <option value="2">Epoch 2</option><option value="3">Epoch 3</option>
            <option value="4">Epoch 4</option><option value="5">Epoch 5</option>
            <option value="6" selected>Epoch 6</option><option value="7">Epoch 7</option>
          </select>
        </div>
        <div class="control-field">
          <label for="cp-s2">Phiếu 2 nguồn (s2)</label>
          <select id="cp-s2" class="pixel-select">
            <option value="0">Epoch 0</option><option value="1">Epoch 1</option>
            <option value="2" selected>Epoch 2</option><option value="3">Epoch 3</option>
            <option value="4">Epoch 4</option><option value="5">Epoch 5</option>
          </select>
        </div>
        <div class="control-field">
          <label for="cp-t2">Phiếu 2 đích (t2)</label>
          <select id="cp-t2" class="pixel-select">
            <option value="2">Epoch 2</option><option value="3">Epoch 3</option>
            <option value="4" selected>Epoch 4</option><option value="5">Epoch 5</option>
            <option value="6">Epoch 6</option><option value="7">Epoch 7</option>
          </select>
        </div>
      </div>
      <div class="control-row">
        <button type="button" class="pixel-btn" id="cp-double-btn">Mẫu Double Vote</button>
        <button type="button" class="pixel-btn" id="cp-surround-btn">Mẫu Surround Vote</button>
        <button type="button" class="pixel-btn" id="cp-safe-btn">Mẫu An toàn</button>
      </div>
      <svg class="checkpoint-svg" id="cp-svg" viewBox="0 0 640 165" role="img" aria-label="Sơ đồ vòm phiếu bầu giữa các epoch Casper FFG"></svg>
      <div class="status-line" id="cp-status"></div>
    `;
    const s1El = container.querySelector("#cp-s1");
    const t1El = container.querySelector("#cp-t1");
    const s2El = container.querySelector("#cp-s2");
    const t2El = container.querySelector("#cp-t2");
    const svg = container.querySelector("#cp-svg");
    const cpStatus = container.querySelector("#cp-status");

    function update() {
      const s1 = parseInt(s1El.value, 10);
      const t1 = parseInt(t1El.value, 10);
      const s2 = parseInt(s2El.value, 10);
      const t2 = parseInt(t2El.value, 10);
      const xFor = (ep) => 56 + ep * 75;
      let out = `<line x1="40" y1="128" x2="600" y2="128" stroke="currentColor" stroke-width="3"/>`;
      for (let e = 0; e <= 7; e += 1) {
        const x = xFor(e);
        out += `<rect x="${x - 8}" y="120" width="16" height="16" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"/>`;
        out += `<text x="${x}" y="152" text-anchor="middle" font-size="13" fill="var(--ink)" font-family="Be Vietnam Pro, sans-serif">E${e}</text>`;
      }
      const v1 = s1 < t1;
      const v2 = s2 < t2;
      const isDouble = v1 && v2 && t1 === t2 && s1 !== s2;
      const isSurround = v1 && v2 && ((s1 < s2 && t2 < t1) || (s2 < s1 && t1 < t2));
      if (v1) {
        const x1 = xFor(s1);
        const x2 = xFor(t1);
        const h = Math.min(92, (t1 - s1) * 18 + 20);
        out += `<path d="M ${x1} 120 Q ${(x1 + x2) / 2} ${120 - h * 1.4} ${x2} 120" fill="none" stroke="var(--accent)" stroke-width="4"/>`;
      }
      if (v2) {
        const x1 = xFor(s2);
        const x2 = xFor(t2);
        const h = Math.min(64, (t2 - s2) * 14 + 16);
        out += `<path d="M ${x1} 120 Q ${(x1 + x2) / 2} ${120 - h * 1.4} ${x2} 120" fill="none" stroke="${isDouble || isSurround ? "var(--bad)" : "var(--ok)"}" stroke-width="4" stroke-dasharray="6 4"/>`;
      }
      svg.innerHTML = out;
      if (!v1 || !v2) {
        cpStatus.className = "status-line is-warn";
        cpStatus.textContent = "Phiếu bầu không hợp lệ: luôn phải có s < t.";
      } else if (isDouble) {
        cpStatus.className = "status-line is-bad";
        cpStatus.textContent = `BỊ SLASHING: DOUBLE VOTE! Hai phiếu phân biệt cùng đích target E${t1} (e(t1) = e(t2)).`;
      } else if (isSurround) {
        cpStatus.className = "status-line is-bad";
        cpStatus.textContent = `BỊ SLASHING: SURROUND VOTE! Khoảng (${s1}->${t1}) và (${s2}->${t2}) bao trùm nghiêm ngặt nhau.`;
      } else if (s1 === s2 && t1 === t2) {
        cpStatus.className = "status-line is-warn";
        cpStatus.textContent = "Hai phiếu trùng hệt nhau (không tạo vi phạm slashing).";
      } else {
        cpStatus.className = "status-line is-ok";
        cpStatus.textContent = `Hợp lệ, an toàn: (${s1}->${t1}) và (${s2}->${t2}) không trùng đích và không bao trùm nhau.`;
      }
    }
    container.querySelector("#cp-double-btn").addEventListener("click", () => { s1El.value = "1"; t1El.value = "5"; s2El.value = "3"; t2El.value = "5"; update(); });
    container.querySelector("#cp-surround-btn").addEventListener("click", () => { s1El.value = "1"; t1El.value = "6"; s2El.value = "2"; t2El.value = "4"; update(); });
    container.querySelector("#cp-safe-btn").addEventListener("click", () => { s1El.value = "1"; t1El.value = "3"; s2El.value = "3"; t2El.value = "5"; update(); });
    [s1El, t1El, s2El, t2El].forEach((el) => el.addEventListener("change", update));
    update();
  }

  // 6. L3-IV: Economic Finality & Two-Threshold Checker
  function mountGasperThresholds(container) {
    container.innerHTML = `
      <div class="control-row">
        <div class="control-field">
          <label for="gt-w">Tổng stake W (triệu ETH): <span id="gt-w-val" class="tabular">1.0</span></label>
          <input type="range" id="gt-w" class="pixel-range" min="0.5" max="35" step="0.5" value="1">
        </div>
        <div class="control-field">
          <label for="gt-price">Giá ETH (USD): <span id="gt-p-val" class="tabular">2000</span></label>
          <input type="range" id="gt-price" class="pixel-range" min="500" max="6000" step="100" value="2000">
        </div>
      </div>
      <div class="lab-readout">
        <div class="readout-item"><span class="readout-label">W/3 slashable (ETH)</span><span class="readout-value" id="gt-eth">333.3k</span></div>
        <div class="readout-item"><span class="readout-label">Giá trị danh nghĩa</span><span class="readout-value" id="gt-usd">667M USD</span></div>
      </div>
      <div class="control-row" style="margin-top:0.5rem;">
        <div class="control-field">
          <label for="gt-a1">Ngưỡng α1: <span id="gt-a1-val" class="tabular">0.67</span></label>
          <input type="range" id="gt-a1" class="pixel-range" min="0.5" max="0.9" step="0.01" value="0.67">
        </div>
        <div class="control-field">
          <label for="gt-a2">Ngưỡng α2: <span id="gt-a2-val" class="tabular">0.67</span></label>
          <input type="range" id="gt-a2" class="pixel-range" min="0.5" max="0.9" step="0.01" value="0.67">
        </div>
        <div class="control-field">
          <label for="gt-beta">Đối nghịch β: <span id="gt-b-val" class="tabular">0.30</span></label>
          <input type="range" id="gt-beta" class="pixel-range" min="0.1" max="0.49" step="0.01" value="0.30">
        </div>
      </div>
      <div class="status-line" id="gt-status"></div>
    `;
    const els = ["gt-w", "gt-price", "gt-a1", "gt-a2", "gt-beta"].map((id) => container.querySelector(`#${id}`));
    function update() {
      const wM = parseFloat(els[0].value);
      const price = parseInt(els[1].value, 10);
      const a1 = parseFloat(els[2].value);
      const a2 = parseFloat(els[3].value);
      const beta = parseFloat(els[4].value);
      const ethThird = (wM * 1e6) / 3;
      const usdM = (ethThird * price) / 1e6;

      container.querySelector("#gt-w-val").textContent = wM.toFixed(1);
      container.querySelector("#gt-p-val").textContent = String(price);
      container.querySelector("#gt-eth").textContent = ethThird >= 1e6 ? `${(ethThird / 1e6).toFixed(2)}M` : `${(ethThird / 1e3).toFixed(1)}k`;
      container.querySelector("#gt-usd").textContent = usdM >= 1000 ? `${(usdM / 1000).toFixed(2)}B USD` : `${Math.round(usdM)}M USD`;
      container.querySelector("#gt-a1-val").textContent = a1.toFixed(2);
      container.querySelector("#gt-a2-val").textContent = a2.toFixed(2);
      container.querySelector("#gt-b-val").textContent = beta.toFixed(2);

      const sum = a1 + a2;
      const need = 1 + beta;
      const status = container.querySelector("#gt-status");
      if (sum > need) {
        status.className = "status-line is-ok";
        status.textContent = `Giao trung thực đảm bảo! α1 + α2 = ${sum.toFixed(2)} > 1 + β = ${need.toFixed(2)} (dư ${(sum - need).toFixed(2)}). Nhớ: W/3 slashable khác số tiền thực bị đốt.`;
      } else {
        status.className = "status-line is-bad";
        status.textContent = `KHÔNG AN TOÀN! α1 + α2 = ${sum.toFixed(2)} <= 1 + β = ${need.toFixed(2)}. Phần giao hai quorum có thể rơi trọn vào tay validator Byzantine!`;
      }
    }
    els.forEach((e) => e.addEventListener("input", update));
    update();
  }

  // 7. L4-1: EIP-1559 Base Fee Simulator
  function mountEip1559(container) {
    let history = [20];
    container.innerHTML = `
      <div class="control-row">
        <div class="control-field">
          <label for="fee-full">Độ đầy của block tiếp theo: <span id="fee-full-val" class="tabular">100%</span> (mục tiêu 50%)</label>
          <input type="range" id="fee-full" class="pixel-range" min="0" max="100" step="10" value="100">
        </div>
        <button type="button" class="pixel-btn primary" id="fee-mine-btn">Tạo block mới</button>
        <button type="button" class="pixel-btn" id="fee-reset-btn">Đặt lại (20 gwei)</button>
      </div>
      <div class="lab-readout">
        <div class="readout-item"><span class="readout-label">Base fee hiện tại</span><span class="readout-value" id="fee-cur">20.0</span></div>
        <div class="readout-item"><span class="readout-label">Biên đổi block mới</span><span class="readout-value" id="fee-delta">+12.5%</span></div>
        <div class="readout-item"><span class="readout-label">Phí tx 21.000 gas (gwei)</span><span class="readout-value" id="fee-burn">420k</span></div>
      </div>
      <div class="bar-chart" id="fee-chart" aria-label="Biểu đồ cột Base Fee qua các block"></div>
      <div class="status-line is-ok" id="fee-status"></div>
    `;
    const fullEl = container.querySelector("#fee-full");
    function render() {
      const cur = history[history.length - 1];
      const full = parseInt(fullEl.value, 10);
      const ratio = (full - 50) / 50; // -1 to +1
      const deltaPct = ratio * 12.5;
      container.querySelector("#fee-full-val").textContent = `${full}%`;
      container.querySelector("#fee-cur").textContent = `${cur.toFixed(1)}`;
      container.querySelector("#fee-delta").textContent = `${deltaPct >= 0 ? "+" : ""}${deltaPct.toFixed(1)}%`;
      container.querySelector("#fee-burn").textContent = `${Math.round((cur * 21000) / 1000)}k`;
      const maxVal = Math.max(30, ...history);
      const chart = container.querySelector("#fee-chart");
      chart.innerHTML = history.map((v, i) => {
        const h = Math.max(12, Math.round((v / maxVal) * 100));
        const prev = i > 0 ? history[i - 1] : v;
        const cls = v > prev ? "is-up" : (v < prev ? "is-down" : "");
        return `<div class="bar-col"><div class="bar-rect ${cls}" style="height:${h}px"></div><span class="bar-caption">${v.toFixed(1)}</span></div>`;
      }).join("");
      const status = container.querySelector("#fee-status");
      status.textContent = full > 50
        ? `Block đầy ${full}% (> 50% mục tiêu): Base fee block kế tiếp tăng +${deltaPct.toFixed(1)}% và phần base fee bị đốt bỏ.`
        : (full < 50
          ? `Block đầy ${full}% (< 50% mục tiêu): Base fee block kế tiếp giảm ${deltaPct.toFixed(1)}%.`
          : "Block đúng 50% mục tiêu: Base fee giữ nguyên ổn định.");
    }
    container.querySelector("#fee-mine-btn").addEventListener("click", () => {
      const cur = history[history.length - 1];
      const full = parseInt(fullEl.value, 10);
      const next = Math.max(1, cur * (1 + ((full - 50) / 50) * 0.125));
      history.push(next);
      if (history.length > 8) history.shift();
      render();
    });
    container.querySelector("#fee-reset-btn").addEventListener("click", () => { history = [20]; render(); });
    fullEl.addEventListener("input", render);
    render();
  }

  // 8. L4-2: Amdahl & OCC Parallel Execution
  function mountParallelAmdahl(container) {
    container.innerHTML = `
      <div class="control-row">
        <div class="control-field">
          <label for="par-rho">Tỷ lệ xung đột ρ: <span id="par-rho-val" class="tabular">0.25</span></label>
          <input type="range" id="par-rho" class="pixel-range" min="0" max="1" step="0.05" value="0.25">
        </div>
        <div class="control-field">
          <label for="par-k">Số luồng CPU k: <span id="par-k-val" class="tabular">4</span></label>
          <input type="range" id="par-k" class="pixel-range" min="1" max="16" step="1" value="4">
        </div>
        <div class="control-field">
          <label for="par-a">Tỷ lệ abort OCC a: <span id="par-a-val" class="tabular">0.15</span></label>
          <input type="range" id="par-a" class="pixel-range" min="0" max="0.6" step="0.05" value="0.15">
        </div>
      </div>
      <div class="lab-readout">
        <div class="readout-item"><span class="readout-label">Amdahl S(k)</span><span class="readout-value" id="par-sk">2.29x</span></div>
        <div class="readout-item"><span class="readout-label">Phạt M = 1 + a (c_r=1)</span><span class="readout-value" id="par-m">1.15</span></div>
        <div class="readout-item"><span class="readout-label">Tốc độ hiệu dụng</span><span class="readout-value" id="par-eff">1.99x</span></div>
      </div>
      <div class="lane-grid" aria-label="Case study A: 4 giao dịch mẫu">
        <div class="tx-lane wave-1"><strong>Đợt 1 · tx1</strong><span>A -> B (đọc/ghi A, B)</span></div>
        <div class="tx-lane wave-1"><strong>Đợt 1 · tx2</strong><span>C -> D (độc lập)</span></div>
        <div class="tx-lane wave-1"><strong>Đợt 1 · tx4</strong><span>F -> G (độc lập)</span></div>
        <div class="tx-lane wave-2"><strong>Đợt 2 · tx3</strong><span>A -> E (đụng A với tx1)</span></div>
      </div>
      <div class="status-line" id="par-status"></div>
    `;
    const rhoEl = container.querySelector("#par-rho");
    const kEl = container.querySelector("#par-k");
    const aEl = container.querySelector("#par-a");
    function update() {
      const rho = parseFloat(rhoEl.value);
      const k = parseInt(kEl.value, 10);
      const a = parseFloat(aEl.value);
      const sk = 1 / (rho + (1 - rho) / k);
      const m = 1 + a;
      const eff = sk / m;
      container.querySelector("#par-rho-val").textContent = rho.toFixed(2);
      container.querySelector("#par-k-val").textContent = String(k);
      container.querySelector("#par-a-val").textContent = a.toFixed(2);
      container.querySelector("#par-sk").textContent = `${sk.toFixed(2)}x`;
      container.querySelector("#par-m").textContent = m.toFixed(2);
      container.querySelector("#par-eff").textContent = `${eff.toFixed(2)}x`;
      const status = container.querySelector("#par-status");
      if (rho >= 0.7) {
        status.className = "status-line is-bad";
        status.textContent = "Điểm nóng quá nặng! Thêm nhân CPU hầu như không tăng tốc: cần tách state (price buckets, per-user submaps).";
      } else if (eff >= k * 0.5) {
        status.className = "status-line is-ok";
        status.textContent = "Song song hiệu quả! Giữ xung đột và abort thấp giúp khai thác tốt đa nhân CPU.";
      } else {
        status.className = "status-line is-warn";
        status.textContent = "Tăng tốc bị kìm bởi phần tuần tự và chi phí abort/replay. Có thể thêm gợi ý khai báo access set.";
      }
    }
    [rhoEl, kEl, aEl].forEach((el) => el.addEventListener("input", update));
    update();
  }

  // 9. L4-3: Rollup Timeline & Bisection Stepper
  function mountRollupTimeline(container) {
    let low = 0;
    let high = 1024;
    let round = 0;
    container.innerHTML = `
      <div class="mode-tablist" role="tablist" aria-label="Chế độ thực hành Rollup">
        <button type="button" role="tab" id="ru-tab-time" aria-selected="true" tabindex="0">So sánh Timeline</button>
        <button type="button" role="tab" id="ru-tab-bisect" aria-selected="false" tabindex="-1">Bisection Fraud Proof</button>
      </div>
      <div role="tabpanel" aria-labelledby="ru-tab-time">
        <div class="control-row" style="margin-top:1rem;">
          <div class="control-field">
            <label for="ru-post">T_post (phút): <span id="ru-post-val" class="tabular">15</span></label>
            <input type="range" id="ru-post" class="pixel-range" min="5" max="60" step="5" value="15">
          </div>
          <div class="control-field">
            <label for="ru-prove">T_prove zk (phút): <span id="ru-prove-val" class="tabular">20</span></label>
            <input type="range" id="ru-prove" class="pixel-range" min="5" max="90" step="5" value="20">
          </div>
          <div class="control-field">
            <label for="ru-wch">W_ch OPRollup (ngày): <span id="ru-wch-val" class="tabular">7</span></label>
            <input type="range" id="ru-wch" class="pixel-range" min="1" max="14" step="1" value="7">
          </div>
        </div>
        <div class="lab-readout">
          <div class="readout-item"><span class="readout-label">OPRollup rút L2 -> L1</span><span class="readout-value" id="ru-op">7 ngày 30p</span></div>
          <div class="readout-item"><span class="readout-label">zkRollup rút L2 -> L1</span><span class="readout-value" id="ru-zk">50 phút</span></div>
        </div>
        <div class="status-line is-ok" id="ru-status">Giả định T_L1final = 15 phút. OPRollup bị chi phối bởi cửa sổ tranh chấp W_ch; zkRollup rút nhanh sau khi hoàn tất prove và L1 finality.</div>
      </div>
      <div role="tabpanel" aria-labelledby="ru-tab-bisect" hidden>
        <p class="lab-desc" style="margin-top:1rem;">Batch có 1024 bước thực thi; giả sử bước sai nằm ở bước <strong>#617</strong>. Bấm chia đôi để khoanh vùng đúng 1 bước gửi lên L1!</p>
        <div class="bisect-range" style="margin-block:0.75rem;">
          <span id="bs-low">0</span>
          <div class="bisect-track"><div class="bisect-window" id="bs-win" style="left:0%; width:100%;"></div></div>
          <span id="bs-high">1024</span>
        </div>
        <div class="control-row">
          <button type="button" class="pixel-btn primary" id="bs-step-btn">Chia đôi (Bisect)</button>
          <button type="button" class="pixel-btn" id="bs-reset-btn">Đặt lại (0..1024)</button>
          <span class="tabular" id="bs-round">Vòng: 0</span>
        </div>
        <div class="status-line" id="bs-status" style="margin-top:0.75rem;"></div>
      </div>
    `;
    wireTabs(container);

    const postEl = container.querySelector("#ru-post");
    const proveEl = container.querySelector("#ru-prove");
    const wchEl = container.querySelector("#ru-wch");
    function updateTime() {
      const post = parseInt(postEl.value, 10);
      const prove = parseInt(proveEl.value, 10);
      const wch = parseInt(wchEl.value, 10);
      const l1 = 15;
      container.querySelector("#ru-post-val").textContent = String(post);
      container.querySelector("#ru-prove-val").textContent = String(prove);
      container.querySelector("#ru-wch-val").textContent = String(wch);
      container.querySelector("#ru-op").textContent = `${wch}n ${post + l1}p`;
      container.querySelector("#ru-zk").textContent = `${prove + post + l1} phút`;
    }
    [postEl, proveEl, wchEl].forEach((e) => e.addEventListener("input", updateTime));
    updateTime();

    const target = 617;
    function renderBisect() {
      const win = container.querySelector("#bs-win");
      win.style.left = `${(low / 1024) * 100}%`;
      win.style.width = `${Math.max(1.5, ((high - low) / 1024) * 100)}%`;
      container.querySelector("#bs-low").textContent = String(low);
      container.querySelector("#bs-high").textContent = String(high);
      container.querySelector("#bs-round").textContent = `Vòng: ${round}`;
      const done = high - low <= 1;
      container.querySelector("#bs-step-btn").disabled = done;
      const bsStatus = container.querySelector("#bs-status");
      if (done) {
        bsStatus.className = "status-line is-ok";
        bsStatus.textContent = `Đã thu hẹp về đúng 1 bước duy nhất [${low} -> ${high}] sau đúng ${round} vòng (log2(1024) = 10)! L1 chỉ cần chạy lại đúng 1 bước này để phán quyết.`;
      } else {
        bsStatus.className = "status-line";
        bsStatus.textContent = `Khoảng tranh chấp còn ${high - low} bước. Bấm 'Chia đôi' để hỏi trung điểm ${(low + high) >> 1}.`;
      }
    }
    container.querySelector("#bs-step-btn").addEventListener("click", () => {
      if (high - low <= 1) return;
      const mid = (low + high) >> 1;
      if (target <= mid) high = mid;
      else low = mid;
      round += 1;
      renderBisect();
    });
    container.querySelector("#bs-reset-btn").addEventListener("click", () => { low = 0; high = 1024; round = 0; renderBisect(); });
    renderBisect();
  }

  // 10. L4-4: DAS 2D Reed-Solomon Sampler
  function mountDasSharding(container) {
    container.innerHTML = `
      <div class="control-row">
        <div class="control-field">
          <label for="das-f">Tỷ lệ mảnh bị giấu f: <span id="das-f-val" class="tabular">25%</span></label>
          <input type="range" id="das-f" class="pixel-range" min="10" max="50" step="5" value="25">
        </div>
        <div class="control-field">
          <label for="das-lam">Mức bảo mật λ (bit): <span id="das-lam-val" class="tabular">40</span></label>
          <input type="range" id="das-lam" class="pixel-range" min="10" max="80" step="10" value="40">
        </div>
        <button type="button" class="pixel-btn primary" id="das-sample-btn">Bốc 8 mẫu ngẫu nhiên</button>
      </div>
      <div class="lab-readout">
        <div class="readout-item"><span class="readout-label">Số mẫu tối thiểu s</span><span class="readout-value" id="das-s">97</span></div>
        <div class="readout-item"><span class="readout-label">Xác suất bỏ sót</span><span class="readout-value" id="das-miss">2^-40</span></div>
      </div>
      <div class="das-grid" id="das-grid" aria-label="Lưới 64 mảnh 2D Reed-Solomon"></div>
      <div class="status-line" id="das-status"></div>
    `;
    const fEl = container.querySelector("#das-f");
    const lamEl = container.querySelector("#das-lam");
    const grid = container.querySelector("#das-grid");
    const status = container.querySelector("#das-status");
    let hiddenSet = new Set();

    function build(sampledSet) {
      const f = parseInt(fEl.value, 10) / 100;
      const lam = parseInt(lamEl.value, 10);
      const s = Math.ceil((lam * Math.LN2) / (-Math.log(1 - f)));
      container.querySelector("#das-f-val").textContent = `${Math.round(f * 100)}%`;
      container.querySelector("#das-lam-val").textContent = String(lam);
      container.querySelector("#das-s").textContent = String(s);
      container.querySelector("#das-miss").textContent = `2^-${lam}`;
      if (!sampledSet) {
        hiddenSet = new Set();
        const total = Math.round(64 * f);
        while (hiddenSet.size < total) hiddenSet.add(Math.floor(Math.random() * 64));
      }
      grid.innerHTML = "";
      let caught = 0;
      for (let i = 0; i < 64; i += 1) {
        const cell = document.createElement("div");
        const isHid = hiddenSet.has(i);
        const isSamp = sampledSet && sampledSet.has(i);
        if (isSamp && isHid) { cell.className = "das-cell sampled-caught"; cell.textContent = "X"; caught += 1; }
        else if (isSamp) { cell.className = "das-cell sampled-ok"; cell.textContent = "O"; }
        else if (isHid) { cell.className = "das-cell hidden-share"; cell.textContent = "?"; }
        else { cell.className = "das-cell"; }
        grid.appendChild(cell);
      }
      if (!sampledSet) {
        status.className = "status-line";
        status.textContent = `Lưới 64 mảnh đang giấu ${hiddenSet.size} mảnh (?). Bấm nút để bốc thử 8 mẫu ngẫu nhiên.`;
      } else if (caught > 0) {
        status.className = "status-line is-bad";
        status.textContent = `BẮT QUẢ TANG! Trúng ${caught} mảnh bị giấu (X). Light client bác bỏ block mà không cần tải hết dữ liệu!`;
      } else {
        status.className = "status-line is-warn";
        status.textContent = `8 mẫu lần này trượt vùng giấu: vì vậy công thức yêu cầu bốc đủ s = ${s} mẫu để độ tin cậy đạt 1 - 2^-${lam}.`;
      }
    }
    container.querySelector("#das-sample-btn").addEventListener("click", () => {
      const samp = new Set();
      while (samp.size < 8) samp.add(Math.floor(Math.random() * 64));
      build(samp);
    });
    fEl.addEventListener("input", () => build(null));
    lamEl.addEventListener("input", () => build(null));
    build(null);
  }

  // 11. L5-I: BIP-84 Leak Inspector + Gap Limit Simulator
  function mountBip84Leak(container) {
    container.innerHTML = `
      <div class="mode-tablist" role="tablist" aria-label="Chế độ thực hành Lecture 5 Part I">
        <button type="button" role="tab" id="l51-tab-leak" aria-selected="true" tabindex="0">Phạm vi lộ khóa BIP-84</button>
        <button type="button" role="tab" id="l51-tab-gap" aria-selected="false" tabindex="-1">Mô phỏng Gap Limit</button>
      </div>
      <div role="tabpanel" aria-labelledby="l51-tab-leak">
        <div class="control-row" style="margin-block:0.75rem;">
          <label class="quiz-option" style="flex:1 1 200px; min-block-size:44px;">
            <input type="checkbox" id="leak-xpub" checked><span>Lộ <code>xpub</code> của Account 0'</span>
          </label>
          <label class="quiz-option" style="flex:1 1 200px; min-block-size:44px;">
            <input type="checkbox" id="leak-child" checked><span>Lộ khóa con <code>m/84'/0'/0'/0/17</code></span>
          </label>
        </div>
        <div class="tree-grid" id="bip-tree"></div>
        <div class="status-line" id="bip-status" style="margin-top:0.75rem;"></div>
      </div>
      <div role="tabpanel" aria-labelledby="l51-tab-gap" hidden>
        <p class="lab-desc" style="margin-top:1rem;">Ví từng có giao dịch tại <strong>index 5</strong> và <strong>index 27</strong> (các index 6..26 đều trống).</p>
        <div class="control-row" style="margin-block:0.75rem;">
          <div class="control-field">
            <label for="gap-val">Cấu hình Gap Limit của ví: <span id="gap-lbl" class="tabular">20</span></label>
            <input type="range" id="gap-val" class="pixel-range" min="5" max="30" step="1" value="20">
          </div>
        </div>
        <div class="lab-readout">
          <div class="readout-item"><span class="readout-label">Dừng quét tại index</span><span class="readout-value" id="gap-stop">25</span></div>
          <div class="readout-item"><span class="readout-label">Tìm thấy index 27?</span><span class="readout-value" id="gap-found">BỎ SÓT</span></div>
        </div>
        <div class="status-line" id="gap-status"></div>
      </div>
    `;
    wireTabs(container);

    const leakXpub = container.querySelector("#leak-xpub");
    const leakChild = container.querySelector("#leak-child");
    function renderBip() {
      const hasXpub = leakXpub.checked;
      const hasChild = leakChild.checked;
      const acct0 = hasXpub && hasChild;
      const rows = [
        { path: "m / 84' / 0' / 0'  (Account 0' gốc)", leaked: acct0, label: acct0 ? "BỊ SUY NGƯỢC (k_p = k_i - δ_i)" : "An toàn" },
        { path: "m / 84' / 0' / 0' / 0 / 17  (địa chỉ con)", leaked: hasChild, label: hasChild ? "Bị lộ trực tiếp" : "An toàn" },
        { path: "m / 84' / 0' / 0' / 0 / 18  (anh em)", leaked: acct0, label: acct0 ? "Bị chiếm toàn bộ" : "An toàn" },
        { path: "m / 84' / 0' / 0' / 1 / 0   (nhánh change)", leaked: acct0, label: acct0 ? "Bị chiếm toàn bộ" : "An toàn" },
        { path: "m / 84' / 0' / 1'  (Account 1' sau biên hardened)", leaked: false, label: "An toàn nhờ biên hardened (')" }
      ];
      container.querySelector("#bip-tree").innerHTML = rows.map((r) => `
        <div class="tree-branch ${r.leaked ? "leaked" : ""}"><code>${r.path}</code><span>${r.label}</span></div>
      `).join("");
      const st = container.querySelector("#bip-status");
      if (acct0) { st.className = "status-line is-bad"; st.textContent = "BÁO ĐỘNG! Lộ cả xpub lẫn 1 khóa con non-hardened làm lộ trọn Account 0'. Biên hardened chặn sang Account 1'."; }
      else if (hasChild) { st.className = "status-line is-warn"; st.textContent = "Lộ duy nhất khóa 0/17 (không có chain code c_p). Vẫn phải chuyển tiền ngay khỏi địa chỉ 17."; }
      else if (hasXpub) { st.className = "status-line is-warn"; st.textContent = "Chỉ lộ quyền riêng tư xem địa chỉ, chưa lộ quyền ký. Tuyệt đối không lộ thêm khóa con!"; }
      else { st.className = "status-line is-ok"; st.textContent = "Toàn bộ cây khóa an toàn."; }
    }
    leakXpub.addEventListener("change", renderBip);
    leakChild.addEventListener("change", renderBip);
    renderBip();

    const gapEl = container.querySelector("#gap-val");
    function renderGap() {
      const gap = parseInt(gapEl.value, 10);
      const stopAt = 5 + gap;
      const found = stopAt >= 27;
      container.querySelector("#gap-lbl").textContent = String(gap);
      container.querySelector("#gap-stop").textContent = String(stopAt);
      container.querySelector("#gap-found").textContent = found ? "TÌM THẤY" : "BỎ SÓT";
      const gs = container.querySelector("#gap-status");
      gs.className = found ? "status-line is-ok" : "status-line is-bad";
      gs.textContent = found
        ? `Với gap limit = ${gap}, trình quét đi tới index ${stopAt} (>= 27) nên khôi phục đầy đủ giao dịch ở index 27!`
        : `Với gap limit = ${gap}, gặp ${gap} địa chỉ trống liên tiếp sau index 5 nên dừng tại index ${stopAt} và BỎ SÓT tiền ở index 27!`;
    }
    gapEl.addEventListener("input", renderGap);
    renderGap();
  }

  // 12. L5-II: ERC-4337 Budget Bug + Post-Recovery Checklist
  function mountErc4337Bug(container) {
    container.innerHTML = `
      <div class="mode-tablist" role="tablist" aria-label="Chế độ thực hành Lecture 5 Part II">
        <button type="button" role="tab" id="l52-tab-aa" aria-selected="true" tabindex="0">Bẫy V1, V2, E1, E2</button>
        <button type="button" role="tab" id="l52-tab-rec" aria-selected="false" tabindex="-1">Kiểm kê sau Recovery</button>
      </div>
      <div role="tabpanel" aria-labelledby="l52-tab-aa">
        <p class="lab-desc" style="margin-top:1rem;">Hạn mức ngày = <strong>100</strong>. Gửi 2 UserOp cùng xin <strong>80</strong>.</p>
        <div class="control-row" style="margin-block:0.75rem;">
          <div class="control-field">
            <label for="aa-mode">Chế độ cài đặt</label>
            <select id="aa-mode" class="pixel-select">
              <option value="buggy">Code lỗi (kiểm ở Validation)</option>
              <option value="fixed">Code chuẩn (kiểm &amp; cộng spent ở Execution)</option>
            </select>
          </div>
          <button type="button" class="pixel-btn primary" id="aa-step-btn">Chạy bước kế</button>
          <button type="button" class="pixel-btn" id="aa-reset-btn">Đặt lại</button>
        </div>
        <div class="lab-readout">
          <div class="readout-item"><span class="readout-label">Hạn mức ngày</span><span class="readout-value">100</span></div>
          <div class="readout-item"><span class="readout-label">Đã tiêu (spent)</span><span class="readout-value" id="aa-spent">0</span></div>
          <div class="readout-item"><span class="readout-label">Bước</span><span class="readout-value" id="aa-cur">0 / 4</span></div>
        </div>
        <div class="step-row" id="aa-steps" style="margin-block:0.75rem;"></div>
        <div class="status-line" id="aa-status"></div>
      </div>
      <div role="tabpanel" aria-labelledby="l52-tab-rec" hidden>
        <p class="lab-desc" style="margin-top:1rem;">Bấm vào từng quyền để kiểm tra xem nó có <strong>tự động vô hiệu</strong> sau khi đổi owner hay không (bài tập Phone Compromise):</p>
        <div class="check-list" id="rec-list" style="margin-top:0.75rem;"></div>
      </div>
    `;
    wireTabs(container);

    const modeEl = container.querySelector("#aa-mode");
    const stepBtn = container.querySelector("#aa-step-btn");
    let step = 0;
    const getScen = () => modeEl.value === "buggy"
      ? [
          { code: "V1", spent: 0, cls: "active-warn", note: "Thấy spent=0 <= 100 -> PASS" },
          { code: "V2", spent: 0, cls: "active-warn", note: "Vẫn thấy spent=0 -> PASS!" },
          { code: "E1", spent: 80, cls: "active-ok", note: "Chuyển 80 (spent=80)" },
          { code: "E2", spent: 160, cls: "active-bad", note: "Chuyển tiếp 80 -> VỠ TRẦN 160!" }
        ]
      : [
          { code: "V1", spent: 0, cls: "active-ok", note: "Kiểm chữ ký & nonce -> PASS" },
          { code: "V2", spent: 0, cls: "active-ok", note: "Kiểm chữ ký & nonce -> PASS" },
          { code: "E1", spent: 80, cls: "active-ok", note: "0+80<=100, cộng spent=80, chuyển" },
          { code: "E2", spent: 80, cls: "active-bad", note: "80+80>100 -> REVERT E2 an toàn!" }
        ];
    function renderAa() {
      const scen = getScen();
      container.querySelector("#aa-steps").innerHTML = scen.map((s, i) => `
        <div class="step-slot ${i < step ? s.cls : ""}"><strong>${s.code}</strong><span>${i < step ? s.note : "Chờ..."}</span></div>
      `).join("");
      container.querySelector("#aa-spent").textContent = String(step === 0 ? 0 : scen[step - 1].spent);
      container.querySelector("#aa-cur").textContent = `${step} / 4`;
      stepBtn.disabled = step >= 4;
      const st = container.querySelector("#aa-status");
      if (step === 0) { st.className = "status-line"; st.textContent = "Bấm 'Chạy bước kế' để theo dõi EntryPoint chạy V1, V2, E1, E2."; }
      else if (step < 4) { st.className = "status-line is-warn"; st.textContent = `${scen[step - 1].code}: ${scen[step - 1].note}`; }
      else if (modeEl.value === "buggy") { st.className = "status-line is-bad"; st.textContent = "Vỡ trần! Cả V1 và V2 đều qua ải ở Validation nên tổng chi lên 160 / 100."; }
      else { st.className = "status-line is-ok"; st.textContent = "An toàn! Cập nhật spent ngay trong Execution trước khi gọi token ngoài đã chặn đứng E2 (dù vẫn mất gas và tiêu nonce)."; }
    }
    stepBtn.addEventListener("click", () => { if (step < 4) { step += 1; renderAa(); } });
    container.querySelector("#aa-reset-btn").addEventListener("click", () => { step = 0; renderAa(); });
    modeEl.addEventListener("change", () => { step = 0; renderAa(); });
    renderAa();

    const items = [
      { name: "Owner credential cũ", dead: true, note: "Tự vô hiệu khi thay đổi owner." },
      { name: "Session key đã cấp", dead: false, note: "VẪN SỐNG! Phải revoke tường minh hoặc tăng policy version." },
      { name: "Token allowance trên contract T", dead: false, note: "VẪN SỐNG! Account A phải gọi revoke/giảm allowance on-chain." },
      { name: "Web session (SIWE) trên backend", dead: false, note: "VẪN SỐNG! Backend phải invalidate hoặc revalidate định kỳ." }
    ];
    const recList = container.querySelector("#rec-list");
    items.forEach((it) => {
      const row = document.createElement("div");
      row.className = "check-row";
      row.innerHTML = `<strong>${it.name}</strong><button type="button" class="pixel-btn">Kiểm tra</button><span class="rec-ans" hidden></span>`;
      row.querySelector("button").addEventListener("click", (e) => {
        row.classList.add(it.dead ? "is-dead" : "is-alive");
        const ans = row.querySelector(".rec-ans");
        ans.hidden = false;
        ans.textContent = it.note;
        e.target.disabled = true;
      });
      recList.appendChild(row);
    });
  }

  // 13. Fair Exchange: HTLC Timeline + FairSwap Local Fraud Proof
  function mountHtlcTime(container) {
    container.innerHTML = `
      <div class="mode-tablist" role="tablist" aria-label="Chế độ thực hành Fair Exchange">
        <button type="button" role="tab" id="fe-tab-htlc" aria-selected="true" tabindex="0">Dòng thời gian HTLC</button>
        <button type="button" role="tab" id="fe-tab-fs" aria-selected="false" tabindex="-1">FairSwap: Cổng AND</button>
      </div>
      <div role="tabpanel" aria-labelledby="fe-tab-htlc">
        <div class="control-row" style="margin-top:1rem;">
          <div class="control-field">
            <label for="htlc-ta">Hạn BTC (T_A): <span id="htlc-ta-val" class="tabular">12</span>h</label>
            <input type="range" id="htlc-ta" class="pixel-range" min="6" max="24" step="1" value="12">
          </div>
          <div class="control-field">
            <label for="htlc-tb">Hạn ETH (T_B): <span id="htlc-tb-val" class="tabular">10</span>h</label>
            <input type="range" id="htlc-tb" class="pixel-range" min="4" max="20" step="1" value="10">
          </div>
          <div class="control-field">
            <label for="htlc-db">Δ_Bob cần: <span id="htlc-db-val" class="tabular">3</span>h</label>
            <input type="range" id="htlc-db" class="pixel-range" min="1" max="8" step="1" value="3">
          </div>
        </div>
        <div class="control-row">
          <button type="button" class="pixel-btn" id="htlc-preset-bad">Mẫu lỗi (12/10/3)</button>
          <button type="button" class="pixel-btn" id="htlc-preset-equal">Bằng nhau (10/10)</button>
          <button type="button" class="pixel-btn primary" id="htlc-preset-good">An toàn (16/10/3)</button>
        </div>
        <div class="htlc-track" style="margin-block:0.75rem;">
          <div class="race-lane">
            <div class="race-lane-label"><span>Bitcoin (Alice khóa 1 BTC đến T_A)</span><span id="htlc-btc-lbl"></span></div>
            <div class="timeline-bar" id="htlc-btc-bar"></div>
          </div>
          <div class="race-lane">
            <div class="race-lane-label"><span>Ethereum (Bob khóa 10 ETH đến T_B)</span><span id="htlc-eth-lbl"></span></div>
            <div class="timeline-bar" id="htlc-eth-bar"></div>
          </div>
        </div>
        <div class="lab-readout">
          <div class="readout-item"><span class="readout-label">Đệm T_A - T_B</span><span class="readout-value" id="htlc-gap">2h</span></div>
          <div class="readout-item"><span class="readout-label">Bob xong lúc</span><span class="readout-value" id="htlc-bob-end">13h</span></div>
          <div class="readout-item"><span class="readout-label">Kết cục</span><span class="readout-value" id="htlc-outcome">NGUY HIỂM</span></div>
        </div>
        <div class="status-line" id="htlc-status" style="margin-top:0.75rem;"></div>
      </div>
      <div role="tabpanel" aria-labelledby="fe-tab-fs" hidden>
        <p class="lab-desc" style="margin-top:1rem;">Mô phỏng hợp đồng FairSwap kiểm đúng <strong>1 cổng AND</strong> (kèm Merkle proof) mà không cần chạy lại cả file:</p>
        <div class="control-row" style="margin-block:0.75rem;">
          <div class="control-field"><label for="fs-a">Đầu vào a</label><select id="fs-a" class="pixel-select"><option value="1" selected>1</option><option value="0">0</option></select></div>
          <div class="control-field"><label for="fs-b">Đầu vào b</label><select id="fs-b" class="pixel-select"><option value="0" selected>0</option><option value="1">1</option></select></div>
          <div class="control-field"><label for="fs-z">Đầu ra cam kết z</label><select id="fs-z" class="pixel-select"><option value="1" selected>1 (gian lận!)</option><option value="0">0</option></select></div>
        </div>
        <div class="status-line" id="fs-status"></div>
      </div>
    `;
    wireTabs(container);

    const taEl = container.querySelector("#htlc-ta");
    const tbEl = container.querySelector("#htlc-tb");
    const dbEl = container.querySelector("#htlc-db");
    function updateHtlc() {
      const ta = parseInt(taEl.value, 10);
      const tb = parseInt(tbEl.value, 10);
      const db = parseInt(dbEl.value, 10);
      const maxH = Math.max(24, tb + db);
      const gap = ta - tb;
      const bobEnd = tb + db;
      const safe = gap > db;
      const tight = gap === db;
      const toPct = (v) => `${Math.max(0, Math.min(100, (v / maxH) * 100))}%`;
      container.querySelector("#htlc-ta-val").textContent = String(ta);
      container.querySelector("#htlc-tb-val").textContent = String(tb);
      container.querySelector("#htlc-db-val").textContent = String(db);
      container.querySelector("#htlc-btc-lbl").textContent = `0h -> ${ta}h`;
      container.querySelector("#htlc-eth-lbl").textContent = `0h -> ${tb}h (Alice claim sát ${tb}h)`;
      container.querySelector("#htlc-gap").textContent = `${gap}h`;
      container.querySelector("#htlc-bob-end").textContent = `${bobEnd}h`;
      container.querySelector("#htlc-btc-bar").innerHTML = `<div class="timeline-seg btc" style="left:0; width:${toPct(ta)}">BTC (${ta}h)</div><div class="timeline-seg ${safe ? "bob-react" : "bob-late"}" style="left:${toPct(tb)}; width:${toPct(db)}">${safe ? "Kịp" : "TRỄ!"}</div>`;
      container.querySelector("#htlc-eth-bar").innerHTML = `<div class="timeline-seg eth" style="left:0; width:${toPct(tb)}">ETH (${tb}h)</div>`;
      const outcome = container.querySelector("#htlc-outcome");
      const st = container.querySelector("#htlc-status");
      if (safe) { outcome.textContent = "AN TOÀN"; st.className = "status-line is-ok"; st.textContent = `An toàn! Bob chốt BTC xong lúc ${bobEnd}h, còn dư ${gap - db}h trước hạn T_A = ${ta}h.`; }
      else if (tight) { outcome.textContent = "SÁT NÚT"; st.className = "status-line is-warn"; st.textContent = `Vừa khít bằng Δ_Bob (${db}h), không còn biên an toàn nếu mạng chậm.`; }
      else { outcome.textContent = "NGUY HIỂM"; st.className = "status-line is-bad"; st.textContent = `Alice lấy ETH sát ${tb}h, Bob đến ${bobEnd}h mới kịp nhưng BTC hết hạn lúc ${ta}h -> Alice refund BTC, ăn cả hai!`; }
    }
    container.querySelector("#htlc-preset-bad").addEventListener("click", () => { taEl.value = "12"; tbEl.value = "10"; dbEl.value = "3"; updateHtlc(); });
    container.querySelector("#htlc-preset-equal").addEventListener("click", () => { taEl.value = "10"; tbEl.value = "10"; dbEl.value = "3"; updateHtlc(); });
    container.querySelector("#htlc-preset-good").addEventListener("click", () => { taEl.value = "16"; tbEl.value = "10"; dbEl.value = "3"; updateHtlc(); });
    [taEl, tbEl, dbEl].forEach((e) => e.addEventListener("input", updateHtlc));
    updateHtlc();

    const fsA = container.querySelector("#fs-a");
    const fsB = container.querySelector("#fs-b");
    const fsZ = container.querySelector("#fs-z");
    function updateFs() {
      const a = parseInt(fsA.value, 10);
      const b = parseInt(fsB.value, 10);
      const z = parseInt(fsZ.value, 10);
      const expected = a & b;
      const st = container.querySelector("#fs-status");
      if (z !== expected) {
        st.className = "status-line is-ok";
        st.textContent = `FRAUD PROOF HỢP LỆ! Hợp đồng tính ${a} AND ${b} = ${expected} ≠ ${z}. Alice bị bắt quả tang gian lận, hợp đồng hoàn tiền ngay cho Bob!`;
      } else {
        st.className = "status-line is-warn";
        st.textContent = `Cổng này tính đúng (${a} AND ${b} = ${expected}). Khiếu nại cho cổng này không hợp lệ.`;
      }
    }
    [fsA, fsB, fsZ].forEach((e) => e.addEventListener("change", updateFs));
    updateFs();
  }

  window.CODEX_LABS = {
    "lab-hash-chain": mountHashChain,
    "lab-race-sim": mountRaceSim,
    "lab-bft-quorum": mountBftQuorum,
    "lab-bft-protocols": mountBftProtocols,
    "lab-casper-slashing": mountCasperSlashing,
    "lab-gasper-thresholds": mountGasperThresholds,
    "lab-eip1559": mountEip1559,
    "lab-parallel-amdahl": mountParallelAmdahl,
    "lab-rollup-timeline": mountRollupTimeline,
    "lab-das-sharding": mountDasSharding,
    "lab-bip84-leak": mountBip84Leak,
    "lab-erc4337-bug": mountErc4337Bug,
    "lab-htlc-time": mountHtlcTime
  };
})();
