/* global window, document */
(function () {
  "use strict";

  // Deterministic lightweight 32-bit hex hash for instant offline lab demos (works on file://)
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

  // LAB 1: Hash Chain & Chain Head Limit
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
    const forgeBtn = container.querySelector("#hc-forge-btn");
    const resetBtn = container.querySelector("#hc-reset-btn");

    function render(isForged) {
      grid.innerHTML = "";
      let brokenFrom = -1;
      let prevHash = "000000000000";

      chain.forEach((b, i) => {
        const expectedHash = miniHash(`${b.id}|${prevHash}|${b.data}`);
        const linkOk = b.prev === prevHash;
        const hashOk = b.hash === expectedHash;
        if (brokenFrom === -1 && (!linkOk || !hashOk)) {
          brokenFrom = i;
        }
        const isBroken = brokenFrom !== -1 && i >= brokenFrom;
        const node = document.createElement("div");
        node.className = "block-node" + (isBroken ? " is-broken" : (isForged ? " is-forged" : ""));

        const labelText = isBroken ? "GÃY" : (isForged ? "GIẢ" : "HỢP LỆ");
        node.innerHTML = `
          <div class="block-title">
            <span>Khối #${b.id}</span>
            <span>${labelText}</span>
          </div>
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

    function updateStatusAndHashes(isForged) {
      let brokenFrom = -1;
      let prevHash = "000000000000";
      const nodes = grid.querySelectorAll(".block-node");
      chain.forEach((b, i) => {
        const expectedHash = miniHash(`${b.id}|${prevHash}|${b.data}`);
        const linkOk = b.prev === prevHash;
        const hashOk = b.hash === expectedHash;
        if (brokenFrom === -1 && (!linkOk || !hashOk)) {
          brokenFrom = i;
        }
        const isBroken = brokenFrom !== -1 && i >= brokenFrom;
        nodes[i].className = "block-node" + (isBroken ? " is-broken" : (isForged ? " is-forged" : ""));
        nodes[i].querySelector(".block-title span:last-child").textContent = isBroken ? "GÃY" : (isForged ? "GIẢ" : "HỢP LỆ");
        prevHash = b.hash;
      });
      updateStatusMessage(brokenFrom, isForged);
    }

    function updateStatusMessage(brokenFrom, isForged) {
      const currentHead = chain[chain.length - 1].hash;
      if (brokenFrom !== -1) {
        status.className = "status-line is-bad";
        status.textContent = `Phát hiện sửa đổi! Liên kết gãy từ Khối #${brokenFrom + 1} trở đi vì hash lưu không còn khớp dữ liệu mới.`;
      } else if (isForged || currentHead !== trustedHead) {
        status.className = "status-line is-warn";
        status.textContent = `Cả 3 khối đều tự khớp nội bộ, NHƯNG chain head mới (${currentHead}) lệch với chain head tin cậy (${trustedHead})! Không có chain head tin cậy thì hash link không chặn được giả mạo toàn bộ.`;
      } else {
        status.className = "status-line is-ok";
        status.textContent = `Chuỗi nguyên vẹn! Chain head hiện tại khớp chain head tin cậy: ${trustedHead}.`;
      }
    }

    forgeBtn.addEventListener("click", () => {
      let prev = "000000000000";
      chain = chain.map((b) => {
        const hash = miniHash(`${b.id}|${prev}|${b.data}`);
        const nextBlock = { id: b.id, prev, data: b.data, hash };
        prev = hash;
        return nextBlock;
      });
      render(chain[chain.length - 1].hash !== trustedHead);
    });

    resetBtn.addEventListener("click", () => {
      buildOriginal();
      render(false);
    });

    render(false);
  }

  // LAB 2: Propagation Race Simulator (Poisson)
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
        <div class="readout-item">
          <span class="readout-label">Tỷ lệ d / T</span>
          <span class="readout-value" id="race-ratio">0.20</span>
        </div>
        <div class="readout-item">
          <span class="readout-label">Xác suất đua block</span>
          <span class="readout-value" id="race-prob">18.1%</span>
        </div>
        <div class="readout-item">
          <span class="readout-label">Mức độ rủi ro</span>
          <span class="readout-value" id="race-level">Trung bình</span>
        </div>
      </div>
      <div class="race-track">
        <div class="race-lane">
          <div class="race-lane-label"><span>Độ trễ lan truyền d so với T</span><span id="race-bar-d-lbl">20%</span></div>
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
    const dVal = container.querySelector("#race-d-val");
    const tVal = container.querySelector("#race-t-val");
    const ratioEl = container.querySelector("#race-ratio");
    const probEl = container.querySelector("#race-prob");
    const levelEl = container.querySelector("#race-level");
    const barD = container.querySelector("#race-bar-d");
    const barDLbl = container.querySelector("#race-bar-d-lbl");
    const barP = container.querySelector("#race-bar-p");
    const barPLbl = container.querySelector("#race-bar-p-lbl");
    const status = container.querySelector("#race-status");

    function update() {
      const d = parseFloat(dInput.value);
      const t = parseFloat(tInput.value);
      const ratio = d / t;
      const prob = 1 - Math.exp(-ratio);
      const pct = prob * 100;

      dVal.textContent = d.toFixed(1);
      tVal.textContent = String(t);
      ratioEl.textContent = ratio.toFixed(2);
      probEl.textContent = `${pct.toFixed(1)}%`;

      const barDPct = Math.min(100, ratio * 100);
      barD.style.width = `${barDPct}%`;
      barDLbl.textContent = `${barDPct.toFixed(0)}%`;
      barP.style.width = `${pct}%`;
      barPLbl.textContent = `${pct.toFixed(1)}%`;

      if (pct < 10) {
        levelEl.textContent = "Thấp";
        status.className = "status-line is-ok";
        status.textContent = "Tin lan nhanh so với chu kỳ T: ít block cạnh tranh, mạng ổn định (lưu ý: không tự thay thế phân tích độ sâu xác nhận k).";
      } else if (pct < 30) {
        levelEl.textContent = "Trung bình";
        status.className = "status-line is-warn";
        status.textContent = "Đã bắt đầu xuất hiện đua block rõ rệt: nên tối ưu compact blocks, fan-out và theo dõi độ trễ đuôi t90/t99.";
      } else {
        levelEl.textContent = "Cao";
        status.className = "status-line is-bad";
        status.textContent = "Nguy hiểm! Độ trễ d quá lớn so với T khiến thợ đào liên tục đào trên tip cũ, tăng thiên lệch mạng (propagation bias) và giảm chain quality.";
      }
    }

    dInput.addEventListener("input", update);
    tInput.addEventListener("input", update);
    update();
  }

  // LAB 3: BFT Quorum Tester + Casper FFG Slashing Detector
  function mountBftCasper(container) {
    container.innerHTML = `
      <div class="mode-tablist" role="tablist" aria-label="Chế độ thực hành Lecture 3">
        <button type="button" role="tab" id="l3-tab-bft" aria-selected="true" tabindex="0">Hội đồng BFT (3f + 1)</button>
        <button type="button" role="tab" id="l3-tab-casper" aria-selected="false" tabindex="-1">Máy quét Slashing Casper FFG</button>
      </div>

      <div role="tabpanel" aria-labelledby="l3-tab-bft" id="l3-panel-bft">
        <div class="control-row" style="margin-top: 1rem;">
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
        <div class="node-grid" id="bft-grid" style="margin-block: 1rem;" aria-label="Lưới validator"></div>
        <div class="lab-readout">
          <div class="readout-item"><span class="readout-label">Cần Safety (q &gt;=)</span><span class="readout-value" id="bft-q-safe">3</span></div>
          <div class="readout-item"><span class="readout-label">Trần Liveness (q &lt;=)</span><span class="readout-value" id="bft-q-live">3</span></div>
          <div class="readout-item"><span class="readout-label">Điều kiện 3f + 1</span><span class="readout-value" id="bft-ok">Đạt</span></div>
        </div>
        <div class="status-line" id="bft-status" style="margin-top: 1rem;"></div>
      </div>

      <div role="tabpanel" aria-labelledby="l3-tab-casper" id="l3-panel-casper" hidden>
        <div class="control-row" style="margin-top: 1rem;">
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
        <div class="control-row" style="margin-block: 0.75rem;">
          <button type="button" class="pixel-btn" id="cp-double-btn">Mẫu Double Vote</button>
          <button type="button" class="pixel-btn" id="cp-surround-btn">Mẫu Surround Vote</button>
          <button type="button" class="pixel-btn" id="cp-safe-btn">Mẫu An toàn</button>
        </div>
        <svg class="checkpoint-svg" id="cp-svg" viewBox="0 0 640 165" role="img" aria-label="Sơ đồ vòm phiếu bầu giữa các epoch Casper FFG"></svg>
        <div class="status-line" id="cp-status" style="margin-top: 1rem;"></div>
      </div>
    `;

    wireTabs(container);

    // BFT logic
    const nInput = container.querySelector("#bft-n");
    const fInput = container.querySelector("#bft-f");
    const nVal = container.querySelector("#bft-n-val");
    const fVal = container.querySelector("#bft-f-val");
    const grid = container.querySelector("#bft-grid");
    const qSafeEl = container.querySelector("#bft-q-safe");
    const qLiveEl = container.querySelector("#bft-q-live");
    const okEl = container.querySelector("#bft-ok");
    const status = container.querySelector("#bft-status");

    function updateBft() {
      const n = parseInt(nInput.value, 10);
      const f = parseInt(fInput.value, 10);
      nVal.textContent = String(n);
      fVal.textContent = String(f);

      const qSafe = Math.ceil((n + f + 1) / 2);
      const qLive = n - f;
      const feasible = qSafe <= qLive;

      qSafeEl.textContent = String(qSafe);
      qLiveEl.textContent = String(qLive);
      okEl.textContent = feasible ? "Đạt" : "Không đạt";

      grid.innerHTML = "";
      const honestCount = Math.max(0, n - f);
      for (let i = 0; i < n; i += 1) {
        const el = document.createElement("div");
        const isBad = i >= honestCount;
        el.className = "pixel-agent" + (isBad ? " byzantine" : "");
        el.textContent = isBad ? "B" : "H";
        el.title = isBad ? "Validator Byzantine" : "Validator trung thực";
        grid.appendChild(el);
      }

      if (feasible) {
        status.className = "status-line is-ok";
        status.textContent = `An toàn! Chọn quorum q trong khoảng [${qSafe}, ${qLive}] sẽ vừa đảm bảo giao quorum có >= 1 nút trung thực, vừa đủ phiếu ngay cả khi ${f} nút Byzantine im lặng.`;
      } else {
        status.className = "status-line is-bad";
        status.textContent = `Không an toàn! Với n = ${n}, f = ${f}, không tồn tại q nào vừa >= ${qSafe} (Safety) vừa <= ${qLive} (Liveness). Ví dụ với n = 3f, hai quorum cỡ 2f có thể giao đúng tại f kẻ phản bội!`;
      }
    }

    container.querySelector("#bft-counter-btn").addEventListener("click", () => {
      fInput.value = "2";
      nInput.value = "6";
      updateBft();
    });
    nInput.addEventListener("input", updateBft);
    fInput.addEventListener("input", updateBft);
    updateBft();

    // Casper FFG Slashing logic
    const s1El = container.querySelector("#cp-s1");
    const t1El = container.querySelector("#cp-t1");
    const s2El = container.querySelector("#cp-s2");
    const t2El = container.querySelector("#cp-t2");
    const svg = container.querySelector("#cp-svg");
    const cpStatus = container.querySelector("#cp-status");

    function updateCasper() {
      const s1 = parseInt(s1El.value, 10);
      const t1 = parseInt(t1El.value, 10);
      const s2 = parseInt(s2El.value, 10);
      const t2 = parseInt(t2El.value, 10);

      const xFor = (ep) => 56 + ep * 75;
      let nodesSvg = `<line x1="40" y1="128" x2="600" y2="128" stroke="currentColor" stroke-width="3"/>`;
      for (let e = 0; e <= 7; e += 1) {
        const x = xFor(e);
        nodesSvg += `<rect x="${x - 8}" y="120" width="16" height="16" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"/>`;
        nodesSvg += `<text x="${x}" y="152" text-anchor="middle" font-size="13" fill="var(--ink)" font-family="Be Vietnam Pro, sans-serif">E${e}</text>`;
      }

      const valid1 = s1 < t1;
      const valid2 = s2 < t2;
      const isDouble = valid1 && valid2 && t1 === t2 && s1 !== s2;
      const isSurround = valid1 && valid2 && ((s1 < s2 && t2 < t1) || (s2 < s1 && t1 < t2));

      if (valid1) {
        const x1 = xFor(s1);
        const x2 = xFor(t1);
        const mx = (x1 + x2) / 2;
        const h = Math.min(92, (t1 - s1) * 18 + 20);
        nodesSvg += `<path d="M ${x1} 120 Q ${mx} ${120 - h * 1.4} ${x2} 120" fill="none" stroke="var(--accent)" stroke-width="4"/>`;
      }
      if (valid2) {
        const x1 = xFor(s2);
        const x2 = xFor(t2);
        const mx = (x1 + x2) / 2;
        const h = Math.min(64, (t2 - s2) * 14 + 16);
        nodesSvg += `<path d="M ${x1} 120 Q ${mx} ${120 - h * 1.4} ${x2} 120" fill="none" stroke="${isDouble || isSurround ? "var(--bad)" : "var(--ok)"}" stroke-width="4" stroke-dasharray="6 4"/>`;
      }
      svg.innerHTML = nodesSvg;

      if (!valid1 || !valid2) {
        cpStatus.className = "status-line is-warn";
        cpStatus.textContent = "Phiếu bầu không hợp lệ: luôn phải có nguồn nhỏ hơn đích (s < t).";
      } else if (isDouble) {
        cpStatus.className = "status-line is-bad";
        cpStatus.textContent = `BỊ SLASHING: DOUBLE VOTE! Hai phiếu khác nhau cùng trỏ tới target epoch E${t1} (e(t1) = e(t2)).`;
      } else if (isSurround) {
        cpStatus.className = "status-line is-bad";
        cpStatus.textContent = `BỊ SLASHING: SURROUND VOTE! Một phiếu (${s1}->${t1}) và phiếu kia (${s2}->${t2}) bao trùm nghiêm ngặt lên nhau.`;
      } else if (s1 === s2 && t1 === t2) {
        cpStatus.className = "status-line is-warn";
        cpStatus.textContent = "Hai phiếu trùng hệt nhau (cùng nguồn, cùng đích). Để xảy ra slashing cần hai phiếu phân biệt vi phạm double hoặc surround vote.";
      } else {
        cpStatus.className = "status-line is-ok";
        cpStatus.textContent = `Hợp lệ, không vi phạm slashing: (${s1}->${t1}) và (${s2}->${t2}) không trùng đích và không bao trùm nhau.`;
      }
    }

    container.querySelector("#cp-double-btn").addEventListener("click", () => {
      s1El.value = "1"; t1El.value = "5"; s2El.value = "3"; t2El.value = "5"; updateCasper();
    });
    container.querySelector("#cp-surround-btn").addEventListener("click", () => {
      s1El.value = "1"; t1El.value = "6"; s2El.value = "2"; t2El.value = "4"; updateCasper();
    });
    container.querySelector("#cp-safe-btn").addEventListener("click", () => {
      s1El.value = "1"; t1El.value = "3"; s2El.value = "3"; t2El.value = "5"; updateCasper();
    });
    [s1El, t1El, s2El, t2El].forEach((el) => el.addEventListener("change", updateCasper));
    updateCasper();
  }

  // LAB 4: Amdahl Parallel Execution + DAS 2D Sampler
  function mountExecDas(container) {
    container.innerHTML = `
      <div class="mode-tablist" role="tablist" aria-label="Chế độ thực hành Lecture 4">
        <button type="button" role="tab" id="l4-tab-par" aria-selected="true" tabindex="0">Amdahl &amp; Song song hóa</button>
        <button type="button" role="tab" id="l4-tab-das" aria-selected="false" tabindex="-1">Lấy mẫu dữ liệu DAS</button>
      </div>

      <div role="tabpanel" aria-labelledby="l4-tab-par" id="l4-panel-par">
        <div class="control-row" style="margin-top: 1rem;">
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
          <div class="readout-item"><span class="readout-label">Hệ số phạt M = 1 + a</span><span class="readout-value" id="par-m">1.15</span></div>
          <div class="readout-item"><span class="readout-label">Tốc độ hiệu dụng</span><span class="readout-value" id="par-eff">1.99x</span></div>
        </div>
        <div class="lane-grid" style="margin-top: 1rem;" aria-label="Minh họa đợt chạy 4 giao dịch mẫu">
          <div class="tx-lane wave-1"><strong>Đợt 1 · tx1</strong><span>A -> B (đọc/ghi A, B)</span></div>
          <div class="tx-lane wave-1"><strong>Đợt 1 · tx2</strong><span>C -> D (độc lập)</span></div>
          <div class="tx-lane wave-1"><strong>Đợt 1 · tx4</strong><span>F -> G (độc lập)</span></div>
          <div class="tx-lane wave-2"><strong>Đợt 2 · tx3</strong><span>A -> E (đụng A với tx1!)</span></div>
        </div>
        <div class="status-line" id="par-status" style="margin-top: 1rem;"></div>
      </div>

      <div role="tabpanel" aria-labelledby="l4-tab-das" id="l4-panel-das" hidden>
        <div class="control-row" style="margin-top: 1rem;">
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
          <div class="readout-item"><span class="readout-label">Số mẫu cần s</span><span class="readout-value" id="das-s">97</span></div>
          <div class="readout-item"><span class="readout-label">Cận xác suất bỏ sót</span><span class="readout-value" id="das-miss">2^-40</span></div>
        </div>
        <div class="das-grid" id="das-grid" style="margin-block: 1rem;" aria-label="Lưới 64 mảnh dữ liệu 2D Reed-Solomon"></div>
        <div class="status-line" id="das-status"></div>
      </div>
    `;

    wireTabs(container);

    // Parallel
    const rhoEl = container.querySelector("#par-rho");
    const kEl = container.querySelector("#par-k");
    const aEl = container.querySelector("#par-a");
    const updatePar = () => {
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
        status.textContent = "Điểm nóng quá nặng! Dù tăng k lên rất cao, tốc độ vẫn bị kìm gần 1x. Cần tách state (price buckets, per-user submaps).";
      } else if (eff >= k * 0.5) {
        status.className = "status-line is-ok";
        status.textContent = "Song song hiệu quả! Giữ tỷ lệ xung đột và abort thấp giúp khai thác tốt đa nhân.";
      } else {
        status.className = "status-line is-warn";
        status.textContent = "Tăng tốc bị hạn chế bởi phần tuần tự và chi phí abort/replay. Có thể thêm gợi ý khai báo access set.";
      }
    };
    [rhoEl, kEl, aEl].forEach((el) => el.addEventListener("input", updatePar));
    updatePar();

    // DAS 8x8 visual grid
    const fEl = container.querySelector("#das-f");
    const lamEl = container.querySelector("#das-lam");
    const grid = container.querySelector("#das-grid");
    const dasStatus = container.querySelector("#das-status");
    let hiddenSet = new Set();

    function buildGrid(sampledSet) {
      const f = parseInt(fEl.value, 10) / 100;
      const lam = parseInt(lamEl.value, 10);
      const s = Math.ceil((lam * Math.LN2) / (-Math.log(1 - f)));

      container.querySelector("#das-f-val").textContent = `${Math.round(f * 100)}%`;
      container.querySelector("#das-lam-val").textContent = String(lam);
      container.querySelector("#das-s").textContent = String(s);
      container.querySelector("#das-miss").textContent = `2^-${lam}`;

      if (!sampledSet) {
        hiddenSet = new Set();
        const totalHidden = Math.round(64 * f);
        while (hiddenSet.size < totalHidden) {
          hiddenSet.add(Math.floor(Math.random() * 64));
        }
      }

      grid.innerHTML = "";
      let caught = 0;
      for (let i = 0; i < 64; i += 1) {
        const cell = document.createElement("div");
        const isHid = hiddenSet.has(i);
        const isSamp = sampledSet && sampledSet.has(i);
        if (isSamp && isHid) {
          cell.className = "das-cell sampled-caught";
          cell.textContent = "X";
          caught += 1;
        } else if (isSamp) {
          cell.className = "das-cell sampled-ok";
          cell.textContent = "O";
        } else if (isHid) {
          cell.className = "das-cell hidden-share";
          cell.textContent = "?";
        } else {
          cell.className = "das-cell";
          cell.textContent = "";
        }
        grid.appendChild(cell);
      }

      if (!sampledSet) {
        dasStatus.className = "status-line";
        dasStatus.textContent = `Lưới 64 mảnh giả lập đang có ${hiddenSet.size} mảnh bị giấu (?). Bấm nút để light client bốc thử 8 mẫu ngẫu nhiên.`;
      } else if (caught > 0) {
        dasStatus.className = "status-line is-bad";
        dasStatus.textContent = `BẮT QUẢ TANG! Trong 8 mẫu ngẫu nhiên đã trúng ${caught} mảnh bị giấu (X). Light client từ chối block ngay mà không cần tải cả 64 mảnh!`;
      } else {
        dasStatus.className = "status-line is-warn";
        dasStatus.textContent = `Lần bốc 8 mẫu này trượt vùng bị giấu (vì mới bốc 8 mẫu!). Đó là lý do toán học yêu cầu bốc đủ s = ${s} mẫu để độ tin cậy đạt 1 - 2^-${lam}.`;
      }
    }

    container.querySelector("#das-sample-btn").addEventListener("click", () => {
      const sampled = new Set();
      while (sampled.size < 8) {
        sampled.add(Math.floor(Math.random() * 64));
      }
      buildGrid(sampled);
    });
    fEl.addEventListener("input", () => buildGrid(null));
    lamEl.addEventListener("input", () => buildGrid(null));
    buildGrid(null);
  }

  // LAB 5: ERC-4337 V1,V2,E1,E2 Bug + BIP-84 Leak Scope
  function mountAaBip(container) {
    container.innerHTML = `
      <div class="mode-tablist" role="tablist" aria-label="Chế độ thực hành Lecture 5">
        <button type="button" role="tab" id="l5-tab-4337" aria-selected="true" tabindex="0">Bẫy ERC-4337 (V1, V2, E1, E2)</button>
        <button type="button" role="tab" id="l5-tab-bip" aria-selected="false" tabindex="-1">Phạm vi lộ khóa BIP-84</button>
      </div>

      <div role="tabpanel" aria-labelledby="l5-tab-4337" id="l5-panel-4337">
        <p class="lab-desc" style="margin-top: 1rem;">Hạn mức ngày = <strong>100</strong>. Kẻ gian gửi 2 UserOp liên tiếp cùng xin chuyển <strong>80</strong>.</p>
        <div class="control-row" style="margin-block: 0.75rem;">
          <div class="control-field">
            <label for="aa-mode">Chế độ cài đặt Smart Account</label>
            <select id="aa-mode" class="pixel-select">
              <option value="buggy">Code lỗi (chỉ kiểm tra ở pha Validation)</option>
              <option value="fixed">Code chuẩn (kiểm &amp; cộng spent ở pha Execution)</option>
            </select>
          </div>
          <button type="button" class="pixel-btn primary" id="aa-step-btn">Chạy bước kế tiếp</button>
          <button type="button" class="pixel-btn" id="aa-reset-btn">Đặt lại</button>
        </div>
        <div class="lab-readout">
          <div class="readout-item"><span class="readout-label">Hạn mức ngày</span><span class="readout-value">100</span></div>
          <div class="readout-item"><span class="readout-label">Đã tiêu (spent)</span><span class="readout-value" id="aa-spent">0</span></div>
          <div class="readout-item"><span class="readout-label">Bước hiện tại</span><span class="readout-value" id="aa-cur">0 / 4</span></div>
        </div>
        <div class="step-row" id="aa-steps" style="margin-block: 1rem;"></div>
        <div class="status-line" id="aa-status"></div>
      </div>

      <div role="tabpanel" aria-labelledby="l5-tab-bip" id="l5-panel-bip" hidden>
        <p class="lab-desc" style="margin-top: 1rem;">Chọn thành phần bị lộ trên ví <code>m / 84' / 0' / ...</code> để xem vùng khóa nào bị kẻ tấn công chiếm:</p>
        <div class="control-row" style="margin-block: 0.75rem;">
          <label class="quiz-option" style="flex:1 1 200px; min-block-size:44px;">
            <input type="checkbox" id="leak-xpub" checked>
            <span>Lộ <code>xpub</code> của Account 0'</span>
          </label>
          <label class="quiz-option" style="flex:1 1 200px; min-block-size:44px;">
            <input type="checkbox" id="leak-child" checked>
            <span>Lộ khóa con <code>m/84'/0'/0'/0/17</code></span>
          </label>
        </div>
        <div class="tree-grid" id="bip-tree"></div>
        <div class="status-line" id="bip-status" style="margin-top: 1rem;"></div>
      </div>
    `;

    wireTabs(container);

    // ERC-4337 debugger
    const modeEl = container.querySelector("#aa-mode");
    const stepBtn = container.querySelector("#aa-step-btn");
    const resetBtn = container.querySelector("#aa-reset-btn");
    const spentEl = container.querySelector("#aa-spent");
    const curEl = container.querySelector("#aa-cur");
    const stepsEl = container.querySelector("#aa-steps");
    const aaStatus = container.querySelector("#aa-status");
    let step = 0;

    const getScenario = () => modeEl.value === "buggy"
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
      const scen = getScenario();
      stepsEl.innerHTML = "";
      scen.forEach((s, i) => {
        const div = document.createElement("div");
        const active = i < step;
        div.className = "step-slot" + (active ? ` ${s.cls}` : "");
        div.innerHTML = `<strong>${s.code}</strong><span>${active ? s.note : "Chờ thực thi..."}</span>`;
        stepsEl.appendChild(div);
      });

      const currentSpent = step === 0 ? 0 : scen[step - 1].spent;
      spentEl.textContent = String(currentSpent);
      curEl.textContent = `${step} / 4`;
      stepBtn.disabled = step >= 4;

      if (step === 0) {
        aaStatus.className = "status-line";
        aaStatus.textContent = "Bấm 'Chạy bước kế tiếp' để theo dõi EntryPoint chạy V1, V2, E1, E2.";
      } else if (step < 4) {
        aaStatus.className = "status-line is-warn";
        aaStatus.textContent = `Đang ở ${scen[step - 1].code}: ${scen[step - 1].note}`;
      } else if (modeEl.value === "buggy") {
        aaStatus.className = "status-line is-bad";
        aaStatus.textContent = "Thất bại bảo mật! Vì chỉ kiểm ở pha Validation, cả V1 và V2 đều qua ải, tổng chi vọt lên 160 / 100.";
      } else {
        aaStatus.className = "status-line is-ok";
        aaStatus.textContent = "An toàn! Nhờ kiểm tra và cập nhật spent ngay trong pha Execution trước khi gọi token ngoài, E2 bị chặn (dù vẫn mất gas và tiêu nonce).";
      }
    }

    stepBtn.addEventListener("click", () => {
      if (step < 4) {
        step += 1;
        renderAa();
      }
    });
    resetBtn.addEventListener("click", () => { step = 0; renderAa(); });
    modeEl.addEventListener("change", () => { step = 0; renderAa(); });
    renderAa();

    // BIP-84 leak inspector
    const leakXpub = container.querySelector("#leak-xpub");
    const leakChild = container.querySelector("#leak-child");
    const tree = container.querySelector("#bip-tree");
    const bipStatus = container.querySelector("#bip-status");

    function renderBip() {
      const hasXpub = leakXpub.checked;
      const hasChild = leakChild.checked;
      const acct0Leaked = hasXpub && hasChild;
      const rows = [
        { path: "m / 84' / 0' / 0'  (Account 0' gốc)", leaked: acct0Leaked, label: acct0Leaked ? "BỊ SUY NGƯỢC (k_p = k_i - δ_i)" : "An toàn" },
        { path: "m / 84' / 0' / 0' / 0 / 17  (địa chỉ con)", leaked: hasChild, label: hasChild ? "Bị lộ trực tiếp" : "An toàn" },
        { path: "m / 84' / 0' / 0' / 0 / 18  (anh em cùng nhánh)", leaked: acct0Leaked, label: acct0Leaked ? "Bị chiếm toàn bộ" : "An toàn" },
        { path: "m / 84' / 0' / 0' / 1 / 0   (nhánh tiền thừa change)", leaked: acct0Leaked, label: acct0Leaked ? "Bị chiếm toàn bộ" : "An toàn" },
        { path: "m / 84' / 0' / 1'  (Account 1' sau biên hardened)", leaked: false, label: "An toàn nhờ biên hardened (')" }
      ];

      tree.innerHTML = rows.map((r) => `
        <div class="tree-branch ${r.leaked ? "leaked" : ""}">
          <code>${r.path}</code>
          <span>${r.label}</span>
        </div>
      `).join("");

      if (acct0Leaked) {
        bipStatus.className = "status-line is-bad";
        bipStatus.textContent = "BÁO ĐỘNG ĐỎ! Lộ cả xpub lẫn 1 khóa con non-hardened làm lộ trọn bộ Account 0' (chuyển tiền ngay). Rất may biên hardened chặn kẻ xấu sang Account 1'.";
      } else if (hasChild) {
        bipStatus.className = "status-line is-warn";
        bipStatus.textContent = "Lộ duy nhất khóa 0/17 (vì không có xpub để biết chain code c_p). Vẫn phải chuyển ngay tiền ở địa chỉ 17.";
      } else if (hasXpub) {
        bipStatus.className = "status-line is-warn";
        bipStatus.textContent = "Chỉ lộ quyền riêng tư (xem được mọi địa chỉ của Account 0'), chưa lộ quyền ký. Tuyệt đối không để lộ thêm khóa con!";
      } else {
        bipStatus.className = "status-line is-ok";
        bipStatus.textContent = "Không có khóa hay xpub nào bị lộ. Toàn bộ cây khóa an toàn.";
      }
    }

    leakXpub.addEventListener("change", renderBip);
    leakChild.addEventListener("change", renderBip);
    renderBip();
  }

  // LAB 6: HTLC Timeline (T_A vs T_B)
  function mountHtlcTime(container) {
    container.innerHTML = `
      <div class="control-row">
        <div class="control-field">
          <label for="htlc-ta">Hạn BTC của Alice (T_A): <span id="htlc-ta-val" class="tabular">12</span>h</label>
          <input type="range" id="htlc-ta" class="pixel-range" min="6" max="24" step="1" value="12">
        </div>
        <div class="control-field">
          <label for="htlc-tb">Hạn ETH của Bob (T_B): <span id="htlc-tb-val" class="tabular">10</span>h</label>
          <input type="range" id="htlc-tb" class="pixel-range" min="4" max="20" step="1" value="10">
        </div>
        <div class="control-field">
          <label for="htlc-db">Thời gian Bob cần (Δ_Bob): <span id="htlc-db-val" class="tabular">3</span>h</label>
          <input type="range" id="htlc-db" class="pixel-range" min="1" max="8" step="1" value="3">
        </div>
      </div>
      <div class="control-row">
        <button type="button" class="pixel-btn" id="htlc-preset-bad">Mẫu lỗi (12h / 10h / 3h)</button>
        <button type="button" class="pixel-btn" id="htlc-preset-equal">Mẫu bằng nhau (10h / 10h)</button>
        <button type="button" class="pixel-btn primary" id="htlc-preset-good">Mẫu an toàn (16h / 10h / 3h)</button>
      </div>
      <div class="htlc-track">
        <div class="race-lane">
          <div class="race-lane-label"><span>Chuỗi Bitcoin: Alice khóa 1 BTC đến T_A</span><span id="htlc-btc-lbl">0h -> 12h</span></div>
          <div class="timeline-bar" id="htlc-btc-bar"></div>
        </div>
        <div class="race-lane">
          <div class="race-lane-label"><span>Chuỗi Ethereum: Bob khóa 10 ETH đến T_B</span><span id="htlc-eth-lbl">0h -> 10h</span></div>
          <div class="timeline-bar" id="htlc-eth-bar"></div>
        </div>
      </div>
      <div class="lab-readout">
        <div class="readout-item"><span class="readout-label">Khoảng đệm T_A - T_B</span><span class="readout-value" id="htlc-gap">2h</span></div>
        <div class="readout-item"><span class="readout-label">Thời điểm Bob claim xong</span><span class="readout-value" id="htlc-bob-end">13h</span></div>
        <div class="readout-item"><span class="readout-label">Kết cục xấu nhất</span><span class="readout-value" id="htlc-outcome">NGUY HIỂM</span></div>
      </div>
      <div class="status-line" id="htlc-status"></div>
    `;

    const taEl = container.querySelector("#htlc-ta");
    const tbEl = container.querySelector("#htlc-tb");
    const dbEl = container.querySelector("#htlc-db");

    function update() {
      const ta = parseInt(taEl.value, 10);
      const tb = parseInt(tbEl.value, 10);
      const db = parseInt(dbEl.value, 10);
      const maxH = Math.max(24, tb + db);
      const gap = ta - tb;
      const bobEnd = tb + db;
      const safe = gap > db;
      const tight = gap === db;

      container.querySelector("#htlc-ta-val").textContent = String(ta);
      container.querySelector("#htlc-tb-val").textContent = String(tb);
      container.querySelector("#htlc-db-val").textContent = String(db);
      container.querySelector("#htlc-btc-lbl").textContent = `0h -> ${ta}h`;
      container.querySelector("#htlc-eth-lbl").textContent = `0h -> ${tb}h (Alice claim sát ${tb}h!)`;
      container.querySelector("#htlc-gap").textContent = `${gap}h`;
      container.querySelector("#htlc-bob-end").textContent = `${bobEnd}h`;

      const btcBar = container.querySelector("#htlc-btc-bar");
      const ethBar = container.querySelector("#htlc-eth-bar");
      const toPct = (v) => `${Math.max(0, Math.min(100, (v / maxH) * 100))}%`;

      btcBar.innerHTML = `
        <div class="timeline-seg btc" style="left:0; width:${toPct(ta)}">BTC khóa (${ta}h)</div>
        <div class="timeline-seg ${safe ? "bob-react" : "bob-late"}" style="left:${toPct(tb)}; width:${toPct(db)}">${safe ? "Bob kịp" : "TRỄ!"}</div>
      `;
      ethBar.innerHTML = `
        <div class="timeline-seg eth" style="left:0; width:${toPct(tb)}">ETH khóa (${tb}h)</div>
      `;

      const outcomeEl = container.querySelector("#htlc-outcome");
      const status = container.querySelector("#htlc-status");

      if (safe) {
        outcomeEl.textContent = "AN TOÀN";
        status.className = "status-line is-ok";
        status.textContent = `An toàn! Dù Alice đợi sát ${tb}h mới lộ s lấy ETH, Bob vẫn chốt xong BTC lúc ${bobEnd}h, còn dư biên an toàn ${gap - db}h trước T_A = ${ta}h.`;
      } else if (tight) {
        outcomeEl.textContent = "SÁT NÚT";
        status.className = "status-line is-warn";
        status.textContent = `Rủi ro cao! Khoảng đệm T_A - T_B (${gap}h) vừa khít bằng Δ_Bob (${db}h), không còn biên an toàn nếu mạng BTC hơi tắc.`;
      } else {
        outcomeEl.textContent = "NGUY HIỂM";
        status.className = "status-line is-bad";
        status.textContent = `Mất công bằng! Alice lấy ETH sát ${tb}h, Bob cần đến ${bobEnd}h mới chốt nổi BTC nhưng BTC đã hết hạn từ ${ta}h. Alice gọi refund lấy lại BTC: ăn cả hai!`;
      }
    }

    container.querySelector("#htlc-preset-bad").addEventListener("click", () => {
      taEl.value = "12"; tbEl.value = "10"; dbEl.value = "3"; update();
    });
    container.querySelector("#htlc-preset-equal").addEventListener("click", () => {
      taEl.value = "10"; tbEl.value = "10"; dbEl.value = "3"; update();
    });
    container.querySelector("#htlc-preset-good").addEventListener("click", () => {
      taEl.value = "16"; tbEl.value = "10"; dbEl.value = "3"; update();
    });
    [taEl, tbEl, dbEl].forEach((el) => el.addEventListener("input", update));
    update();
  }

  window.CODEX_LABS = {
    "lab-hash-chain": mountHashChain,
    "lab-race-sim": mountRaceSim,
    "lab-bft-casper": mountBftCasper,
    "lab-exec-das": mountExecDas,
    "lab-aa-bip": mountAaBip,
    "lab-htlc-time": mountHtlcTime
  };
})();
