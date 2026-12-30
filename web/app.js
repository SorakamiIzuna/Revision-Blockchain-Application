/* global window, document, localStorage */
(function () {
  "use strict";

  const STORAGE_KEY = "blockcodex_progress_v1";
  const DATA = window.CODEX_DATA;
  const LABS = window.CODEX_LABS;

  const defaultState = () => ({
    theme: "light",
    scores: {},        // { lessonId: numberCorrect }
    bestAnswers: {},   // { lessonId: [selectedIndex...] }
    learnedCards: []   // [term...]
  });

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed);
    } catch (_err) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota / private mode errors
    }
  }

  let state = loadState();
  let currentViewId = "lecture-1";
  const openGroups = new Set();
  const LEGACY_HASH_MAP = {
    "lecture-3": "lecture-3-1",
    "lecture-4": "lecture-4-1",
    "lecture-5": "lecture-5-1"
  };

  const navList = document.getElementById("lesson-nav-list");
  const lessonRoot = document.getElementById("lesson-root");
  const progressBar = document.getElementById("overall-progress");
  const progressText = document.getElementById("progress-text");
  const xpText = document.getElementById("xp-text");
  const announcer = document.getElementById("live-announcer");
  const sidebar = document.getElementById("lesson-sidebar");
  const backdrop = document.getElementById("sidebar-backdrop");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const closeSidebarBtn = document.getElementById("close-sidebar-btn");
  const themeBtn = document.getElementById("theme-toggle-btn");
  const themeLabel = document.getElementById("theme-toggle-label");
  const iconSun = document.getElementById("theme-icon-sun");
  const iconMoon = document.getElementById("theme-icon-moon");
  const dialog = document.getElementById("cheatsheet-dialog");
  const openCheatBtn = document.getElementById("open-cheatsheet-btn");
  const closeCheatBtn = document.getElementById("close-cheatsheet-btn");
  const dialogSearch = document.getElementById("dialog-formula-search");
  const dialogFormulaList = document.getElementById("dialog-formula-list");
  const dialogSearchForm = document.getElementById("dialog-search-form");

  function announce(msg) {
    announcer.textContent = "";
    window.setTimeout(() => {
      announcer.textContent = msg;
    }, 30);
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    themeBtn.setAttribute("aria-pressed", String(isDark));
    themeBtn.setAttribute("aria-label", isDark ? "Bật chế độ sáng" : "Bật chế độ tối");
    themeLabel.textContent = isDark ? "Sáng" : "Tối";
    iconSun.hidden = isDark;
    iconMoon.hidden = !isDark;
    state.theme = isDark ? "dark" : "light";
    saveState();
  }

  function openMobileSidebar() {
    sidebar.classList.add("is-open");
    backdrop.hidden = false;
    mobileMenuBtn.setAttribute("aria-expanded", "true");
    closeSidebarBtn.focus();
  }

  function closeMobileSidebar() {
    sidebar.classList.remove("is-open");
    backdrop.hidden = true;
    mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  function updateHeaderProgress() {
    const totalLessons = DATA.lessons.length;
    let completed = 0;
    let xp = 0;
    DATA.lessons.forEach((l) => {
      const s = state.scores[l.id];
      if (typeof s === "number") {
        xp += s * 10;
        if (s >= 4) completed += 1;
      }
    });
    xp += state.learnedCards.length * 5;
    progressBar.max = totalLessons;
    progressBar.value = completed;
    progressBar.textContent = `${completed} trên ${totalLessons} bài`;
    progressText.textContent = `${completed}/${totalLessons}`;
    xpText.textContent = `${xp} XP`;
  }

  function getLessonById(id) {
    return DATA.lessons.find((l) => l.id === id);
  }

  function renderNav() {
    navList.innerHTML = "";
    DATA.navGroups.forEach((entry) => {
      const li = document.createElement("li");

      if (entry.type === "single") {
        const lesson = getLessonById(entry.lessonId);
        if (!lesson) return;
        const btn = document.createElement("button");
        btn.type = "button";
        const score = state.scores[lesson.id];
        const passed = typeof score === "number" && score >= 4;
        btn.className = "nav-item-btn" + (passed ? " completed" : "");
        if (currentViewId === lesson.id) {
          btn.setAttribute("aria-current", "page");
        }
        const scoreText = typeof score === "number" ? `${score}/${lesson.quiz.length}` : "";
        btn.innerHTML = `
          <span class="nav-icon" aria-hidden="true">${passed ? "OK" : lesson.shortLabel}</span>
          <span class="nav-text">
            <span>${lesson.navTitle}</span>
            <span class="nav-sub">${lesson.navSub}</span>
          </span>
          <span class="nav-score tabular">${scoreText}</span>
        `;
        btn.addEventListener("click", () => {
          navigateTo(lesson.id);
          closeMobileSidebar();
        });
        li.appendChild(btn);
        navList.appendChild(li);
        return;
      }

      // Nested submenu group using <details> / <summary>
      const children = entry.lessonIds.map(getLessonById).filter(Boolean);
      const passedCount = children.filter((l) => typeof state.scores[l.id] === "number" && state.scores[l.id] >= 4).length;
      const hasActive = children.some((l) => l.id === currentViewId);
      const allCompleted = passedCount === children.length && children.length > 0;
      if (hasActive) openGroups.add(entry.id);

      const details = document.createElement("details");
      details.className = "nav-group" + (hasActive ? " has-active" : "") + (allCompleted ? " all-completed" : "");
      details.open = openGroups.has(entry.id);
      details.addEventListener("toggle", () => {
        if (details.open) openGroups.add(entry.id);
        else openGroups.delete(entry.id);
      });

      const summary = document.createElement("summary");
      summary.className = "nav-group-summary";
      summary.innerHTML = `
        <span class="nav-icon" aria-hidden="true">${allCompleted ? "OK" : entry.icon}</span>
        <span class="nav-text"><span>${entry.title}</span></span>
        <span class="nav-group-count tabular">${passedCount}/${children.length}</span>
        <span class="nav-group-toggle" aria-hidden="true"></span>
      `;
      details.appendChild(summary);

      const subUl = document.createElement("ul");
      subUl.className = "nav-sublist";
      children.forEach((lesson) => {
        const subLi = document.createElement("li");
        const subBtn = document.createElement("button");
        subBtn.type = "button";
        const score = state.scores[lesson.id];
        const passed = typeof score === "number" && score >= 4;
        subBtn.className = "nav-sub-btn" + (passed ? " completed" : "");
        if (currentViewId === lesson.id) {
          subBtn.setAttribute("aria-current", "page");
        }
        const scoreText = typeof score === "number" ? `${score}/${lesson.quiz.length}` : "";
        subBtn.innerHTML = `
          <span class="nav-sub-icon" aria-hidden="true">${passed ? "OK" : lesson.shortLabel}</span>
          <span class="nav-text"><span>${lesson.navTitle}</span></span>
          <span class="nav-score tabular">${scoreText}</span>
        `;
        subBtn.addEventListener("click", () => {
          navigateTo(lesson.id);
          closeMobileSidebar();
        });
        subLi.appendChild(subBtn);
        subUl.appendChild(subLi);
      });

      details.appendChild(subUl);
      li.appendChild(details);
      navList.appendChild(li);
    });

    // Review hub link
    const revLi = document.createElement("li");
    const revBtn = document.createElement("button");
    revBtn.type = "button";
    revBtn.className = "nav-item-btn";
    if (currentViewId === "review") {
      revBtn.setAttribute("aria-current", "page");
    }
    revBtn.innerHTML = `
      <span class="nav-icon" aria-hidden="true">ON</span>
      <span class="nav-text">
        <span>Ôn tập tổng hợp</span>
        <span class="nav-sub">Thẻ nhớ &amp; 12 hiểu lầm</span>
      </span>
      <span class="nav-score tabular">${state.learnedCards.length}/${DATA.flashcards.length}</span>
    `;
    revBtn.addEventListener("click", () => {
      navigateTo("review");
      closeMobileSidebar();
    });
    revLi.appendChild(revBtn);
    navList.appendChild(revLi);
  }

  function renderFormulaTable(query, targetEl) {
    const q = (query || "").trim().toLowerCase();
    const rows = DATA.formulas.filter((f) => {
      if (!q) return true;
      return (
        f.topic.toLowerCase().includes(q) ||
        f.formula.toLowerCase().includes(q) ||
        f.note.toLowerCase().includes(q)
      );
    });

    if (rows.length === 0) {
      targetEl.innerHTML = `<p>Không tìm thấy công thức nào khớp với "${q.replace(/"/g, "&quot;")}".</p>`;
      return;
    }

    targetEl.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <caption>Bảng công thức và ngưỡng cốt lõi (${rows.length} mục)</caption>
          <thead>
            <tr>
              <th scope="col">Chủ đề</th>
              <th scope="col">Công thức / Ngưỡng</th>
              <th scope="col">Ý nghĩa nhanh</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((r) => `
              <tr>
                <th scope="row">${r.topic}</th>
                <td><code>${r.formula}</code></td>
                <td>${r.note}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderLesson(lesson) {
    const lessonIdx = DATA.lessons.findIndex((l) => l.id === lesson.id);
    const prevLesson = lessonIdx > 0 ? DATA.lessons[lessonIdx - 1] : null;
    const nextLesson = lessonIdx < DATA.lessons.length - 1 ? DATA.lessons[lessonIdx + 1] : null;
    const savedScore = state.scores[lesson.id];

    const wrapper = document.createElement("div");
    wrapper.className = "lesson-panel-enter";
    wrapper.style.display = "flex";
    wrapper.style.flexDirection = "column";
    wrapper.style.gap = "2rem";

    wrapper.innerHTML = `
      <header class="lesson-header">
        <h1 class="lesson-title">${lesson.title}</h1>
        <p class="lesson-summary">${lesson.summary}</p>
        <p class="lesson-source">Nguồn: ${lesson.source}</p>
      </header>

      <section class="analogy-box" aria-labelledby="analogy-heading">
        <h2 id="analogy-heading">${lesson.analogyTitle}</h2>
        <p>${lesson.analogyText}</p>
      </section>

      ${lesson.sections.map((sec, idx) => `
        <section class="content-section" aria-labelledby="sec-h-${idx}">
          <h2 id="sec-h-${idx}">${sec.heading}</h2>
          ${sec.html}
        </section>
      `).join("")}

      <section class="lab-stage" aria-labelledby="lab-heading">
        <h2 id="lab-heading">${lesson.lab.title}</h2>
        <p class="lab-desc">${lesson.lab.desc}</p>
        <div id="lab-mount"></div>
      </section>

      <section class="quiz-section" aria-labelledby="quiz-heading">
        <div class="quiz-header">
          <h2 id="quiz-heading">Quiz kiểm tra nhanh cuối bài (${lesson.quiz.length} câu)</h2>
          <span id="quiz-best" class="tabular">${typeof savedScore === "number" ? `Điểm gần nhất: ${savedScore}/${lesson.quiz.length}` : "Chưa làm bài"}</span>
        </div>
        <form id="quiz-form" class="quiz-form" novalidate></form>
      </section>

      <nav class="lesson-footer-nav" aria-label="Chuyển bài học">
        ${prevLesson
          ? `<button type="button" class="pixel-btn" id="footer-prev-btn">Bài trước: ${prevLesson.navTitle}</button>`
          : `<span></span>`}
        ${nextLesson
          ? `<button type="button" class="pixel-btn primary" id="footer-next-btn">Bài tiếp: ${nextLesson.navTitle}</button>`
          : `<button type="button" class="pixel-btn primary" id="footer-next-btn">Tới Ôn tập tổng hợp</button>`}
      </nav>
    `;

    lessonRoot.innerHTML = "";
    lessonRoot.appendChild(wrapper);

    // Mount interactive lab
    const labMount = wrapper.querySelector("#lab-mount");
    if (LABS[lesson.lab.id]) {
      LABS[lesson.lab.id](labMount);
    }

    // Build quiz form semantically
    const quizForm = wrapper.querySelector("#quiz-form");
    const savedAns = state.bestAnswers[lesson.id] || [];

    lesson.quiz.forEach((item, qIdx) => {
      const fs = document.createElement("fieldset");
      fs.className = "quiz-fieldset";
      const legend = document.createElement("legend");
      legend.className = "quiz-legend";
      legend.textContent = `Câu ${qIdx + 1}: ${item.q}`;
      fs.appendChild(legend);

      item.options.forEach((optText, oIdx) => {
        const label = document.createElement("label");
        label.className = "quiz-option";
        label.setAttribute("for", `q-${lesson.id}-${qIdx}-${oIdx}`);

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.id = `q-${lesson.id}-${qIdx}-${oIdx}`;
        radio.name = `q-${qIdx}`;
        radio.value = String(oIdx);
        if (savedAns[qIdx] === oIdx) {
          radio.checked = true;
        }

        const span = document.createElement("span");
        span.textContent = optText;

        label.appendChild(radio);
        label.appendChild(span);
        fs.appendChild(label);
      });

      const fb = document.createElement("div");
      fb.className = "quiz-feedback";
      fb.id = `fb-${qIdx}`;
      fb.hidden = true;
      fs.appendChild(fb);

      quizForm.appendChild(fs);
    });

    const actions = document.createElement("div");
    actions.className = "quiz-actions";
    actions.innerHTML = `
      <button type="submit" class="pixel-btn primary" id="quiz-submit-btn">Chấm điểm</button>
      <button type="button" class="pixel-btn" id="quiz-reset-btn">Làm lại</button>
      <span class="quiz-result" id="quiz-result-text" role="status" aria-live="polite"></span>
    `;
    quizForm.appendChild(actions);

    function gradeQuiz(showFocus) {
      let score = 0;
      let unanswered = 0;
      const chosen = [];

      lesson.quiz.forEach((item, qIdx) => {
        const fs = quizForm.querySelectorAll(".quiz-fieldset")[qIdx];
        const checked = fs.querySelector('input[type="radio"]:checked');
        const labels = fs.querySelectorAll(".quiz-option");
        const fb = fs.querySelector(`#fb-${qIdx}`);

        labels.forEach((lb) => lb.classList.remove("is-correct", "is-wrong"));

        if (!checked) {
          unanswered += 1;
          chosen.push(null);
          fb.hidden = false;
          fb.className = "quiz-feedback bad";
          fb.textContent = "Bạn chưa chọn đáp án cho câu này.";
          return;
        }

        const val = parseInt(checked.value, 10);
        chosen.push(val);
        labels[item.correct].classList.add("is-correct");

        if (val === item.correct) {
          score += 1;
          fb.className = "quiz-feedback ok";
          fb.textContent = `Chính xác! ${item.explain}`;
        } else {
          labels[val].classList.add("is-wrong");
          fb.className = "quiz-feedback bad";
          fb.textContent = `Chưa đúng. ${item.explain}`;
        }
        fb.hidden = false;
      });

      const resultText = quizForm.querySelector("#quiz-result-text");
      if (unanswered > 0) {
        resultText.textContent = `Bạn còn ${unanswered} câu chưa chọn. Điểm tạm: ${score}/${lesson.quiz.length}.`;
        if (showFocus) {
          const firstMissing = Array.from(quizForm.querySelectorAll(".quiz-fieldset")).find((f) => !f.querySelector("input:checked"));
          if (firstMissing) {
            firstMissing.querySelector("input").focus();
          }
        }
      } else {
        resultText.textContent = score >= 4
          ? `Tuyệt vời! Bạn đạt ${score}/${lesson.quiz.length} câu (+${score * 10} XP). Đã đánh dấu hoàn thành!`
          : `Bạn đạt ${score}/${lesson.quiz.length} câu. Đạt từ 4 câu trở lên để hoàn thành bài nhé.`;
      }

      state.scores[lesson.id] = score;
      state.bestAnswers[lesson.id] = chosen;
      saveState();
      wrapper.querySelector("#quiz-best").textContent = `Điểm gần nhất: ${score}/${lesson.quiz.length}`;
      updateHeaderProgress();
      renderNav();
      announce(resultText.textContent);
    }

    quizForm.addEventListener("submit", (e) => {
      e.preventDefault();
      gradeQuiz(true);
    });

    quizForm.querySelector("#quiz-reset-btn").addEventListener("click", () => {
      quizForm.reset();
      quizForm.querySelectorAll(".quiz-option").forEach((lb) => lb.classList.remove("is-correct", "is-wrong"));
      quizForm.querySelectorAll(".quiz-feedback").forEach((fb) => {
        fb.hidden = true;
        fb.textContent = "";
      });
      quizForm.querySelector("#quiz-result-text").textContent = "";
      delete state.bestAnswers[lesson.id];
      saveState();
      const firstRadio = quizForm.querySelector('input[type="radio"]');
      if (firstRadio) firstRadio.focus();
    });

    if (prevLesson) {
      wrapper.querySelector("#footer-prev-btn").addEventListener("click", () => navigateTo(prevLesson.id));
    }
    wrapper.querySelector("#footer-next-btn").addEventListener("click", () => {
      navigateTo(nextLesson ? nextLesson.id : "review");
    });

    document.title = `${lesson.navSub}: ${lesson.navTitle} | BLOCKCODEX`;
  }

  function renderReviewHub() {
    let filterLesson = "all";
    let cardIndex = 0;
    let isFlipped = false;

    const getFilteredCards = () =>
      filterLesson === "all"
        ? DATA.flashcards
        : DATA.flashcards.filter((c) => c.lesson === filterLesson);

    const wrapper = document.createElement("div");
    wrapper.className = "lesson-panel-enter";
    wrapper.style.display = "flex";
    wrapper.style.flexDirection = "column";
    wrapper.style.gap = "2rem";

    wrapper.innerHTML = `
      <header class="lesson-header">
        <h1 class="lesson-title">Ôn tập tổng hợp</h1>
        <p class="lesson-summary">Luyện trí nhớ với ${DATA.flashcards.length} thẻ lật, kiểm tra lại ${DATA.myths.length} hiểu lầm kinh điển và tra cứu nhanh toàn bộ công thức quan trọng.</p>
      </header>

      <section class="content-section" aria-labelledby="fc-heading">
        <h2 id="fc-heading">Thẻ lật ghi nhớ thuật ngữ (Flashcards)</h2>
        <div class="flashcard-controls">
          <div class="control-field" style="max-inline-size: 260px;">
            <label for="fc-filter">Lọc theo bài giảng</label>
            <select id="fc-filter" class="pixel-select">
              <option value="all">Tất cả (${DATA.flashcards.length} thẻ)</option>
              <option value="L1">Lecture 1: Nền móng</option>
              <option value="L2">Lecture 2: Mạng P2P</option>
              <option value="L3">Lecture 3: BFT &amp; Casper</option>
              <option value="L4">Lecture 4: Thực thi &amp; Rollup</option>
              <option value="L5">Lecture 5: Ví &amp; ERC-4337</option>
              <option value="FE">Fair Exchange &amp; HTLC</option>
            </select>
          </div>
          <span id="fc-counter" class="tabular">Thẻ 1 / ${DATA.flashcards.length}</span>
        </div>

        <button type="button" class="flashcard-stage" id="fc-stage" aria-label="Lật thẻ nhớ">
          <span class="flashcard-hint" id="fc-side-label">Mặt trước (bấm để lật xem nghĩa)</span>
          <span class="flashcard-term" id="fc-front"></span>
          <span class="flashcard-body" id="fc-back" hidden></span>
        </button>

        <div class="control-row">
          <button type="button" class="pixel-btn" id="fc-prev-btn">Thẻ trước</button>
          <button type="button" class="pixel-btn primary" id="fc-next-btn">Thẻ sau</button>
          <button type="button" class="pixel-btn" id="fc-learn-btn" aria-pressed="false">Đánh dấu đã thuộc</button>
        </div>
      </section>

      <section class="content-section" aria-labelledby="myths-heading">
        <h2 id="myths-heading">12 hiểu lầm kinh điển người mới hay mắc phải</h2>
        <div class="myths-list">
          ${DATA.myths.map((m, idx) => `
            <details class="note-details">
              <summary>${idx + 1}. "${m.myth}"</summary>
              <div class="note-details-body">
                <p><strong>Sự thật:</strong> ${m.truth}</p>
              </div>
            </details>
          `).join("")}
        </div>
      </section>

      <section class="content-section" aria-labelledby="rev-formula-heading">
        <h2 id="rev-formula-heading">Tờ công thức và con số vàng</h2>
        <div id="rev-formula-table"></div>
      </section>
    `;

    lessonRoot.innerHTML = "";
    lessonRoot.appendChild(wrapper);

    const filterEl = wrapper.querySelector("#fc-filter");
    const counterEl = wrapper.querySelector("#fc-counter");
    const stageBtn = wrapper.querySelector("#fc-stage");
    const sideLabel = wrapper.querySelector("#fc-side-label");
    const frontEl = wrapper.querySelector("#fc-front");
    const backEl = wrapper.querySelector("#fc-back");
    const learnBtn = wrapper.querySelector("#fc-learn-btn");

    function renderCard() {
      const cards = getFilteredCards();
      if (cardIndex >= cards.length) cardIndex = 0;
      const card = cards[cardIndex];
      const learned = state.learnedCards.includes(card.term);

      counterEl.textContent = `Thẻ ${cardIndex + 1} / ${cards.length} (${card.lesson})`;
      stageBtn.classList.toggle("is-flipped", isFlipped);
      sideLabel.textContent = isFlipped ? "Mặt sau: giải thích ngắn gọn (bấm để lật lại)" : "Mặt trước: thuật ngữ (bấm để xem nghĩa)";
      frontEl.hidden = isFlipped;
      backEl.hidden = !isFlipped;
      frontEl.textContent = card.term;
      backEl.textContent = card.def;

      learnBtn.setAttribute("aria-pressed", String(learned));
      learnBtn.className = "pixel-btn" + (learned ? " success" : "");
      learnBtn.textContent = learned ? "Đã thuộc (+5 XP)" : "Đánh dấu đã thuộc";
    }

    stageBtn.addEventListener("click", () => {
      isFlipped = !isFlipped;
      renderCard();
    });
    filterEl.addEventListener("change", () => {
      filterLesson = filterEl.value;
      cardIndex = 0;
      isFlipped = false;
      renderCard();
    });
    wrapper.querySelector("#fc-prev-btn").addEventListener("click", () => {
      const cards = getFilteredCards();
      cardIndex = (cardIndex - 1 + cards.length) % cards.length;
      isFlipped = false;
      renderCard();
    });
    wrapper.querySelector("#fc-next-btn").addEventListener("click", () => {
      const cards = getFilteredCards();
      cardIndex = (cardIndex + 1) % cards.length;
      isFlipped = false;
      renderCard();
    });
    learnBtn.addEventListener("click", () => {
      const card = getFilteredCards()[cardIndex];
      const pos = state.learnedCards.indexOf(card.term);
      if (pos === -1) state.learnedCards.push(card.term);
      else state.learnedCards.splice(pos, 1);
      saveState();
      updateHeaderProgress();
      renderNav();
      renderCard();
    });

    renderCard();
    renderFormulaTable("", wrapper.querySelector("#rev-formula-table"));
    document.title = "Ôn tập tổng hợp | BLOCKCODEX";
  }

  function navigateTo(rawViewId, skipHash) {
    const viewId = LEGACY_HASH_MAP[rawViewId] || rawViewId;
    if (viewId === "review") {
      currentViewId = "review";
      renderReviewHub();
    } else {
      const lesson = DATA.lessons.find((l) => l.id === viewId) || DATA.lessons[0];
      currentViewId = lesson.id;
      renderLesson(lesson);
    }

    renderNav();
    if (!skipHash) {
      window.location.hash = currentViewId;
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  // Events
  mobileMenuBtn.addEventListener("click", openMobileSidebar);
  closeSidebarBtn.addEventListener("click", closeMobileSidebar);
  backdrop.addEventListener("click", closeMobileSidebar);

  document.getElementById("brand-home").addEventListener("click", (e) => {
    e.preventDefault();
    navigateTo("lecture-1");
  });

  themeBtn.addEventListener("click", () => {
    applyTheme(state.theme === "dark" ? "light" : "dark");
  });

  document.getElementById("reset-progress-btn").addEventListener("click", () => {
    const keepTheme = state.theme;
    state = defaultState();
    state.theme = keepTheme;
    saveState();
    updateHeaderProgress();
    navigateTo(currentViewId, true);
    announce("Đã xóa toàn bộ tiến độ học tập đã lưu.");
  });

  // Cheatsheet dialog
  openCheatBtn.addEventListener("click", () => {
    renderFormulaTable(dialogSearch.value, dialogFormulaList);
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    dialogSearch.focus();
  });

  closeCheatBtn.addEventListener("click", () => {
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  });

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) {
      dialog.close();
    }
  });

  dialogSearchForm.addEventListener("submit", (e) => e.preventDefault());
  dialogSearch.addEventListener("input", () => {
    renderFormulaTable(dialogSearch.value, dialogFormulaList);
  });

  window.addEventListener("hashchange", () => {
    const id = window.location.hash.replace(/^#/, "");
    if (id && id !== currentViewId) {
      navigateTo(id, true);
    }
  });

  // Boot
  applyTheme(state.theme);
  updateHeaderProgress();
  const initialHash = window.location.hash.replace(/^#/, "");
  navigateTo(initialHash || "lecture-1", true);
})();
