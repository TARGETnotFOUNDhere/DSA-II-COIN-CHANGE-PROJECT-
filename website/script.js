let dpTableData = [];
let dpStepIdx = 0;
let autoTimer = null;

function parseDenominations() {
  return document
    .getElementById("denomInput")
    .value.split(",")
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => !isNaN(n));
}

function applyPreset(coins, amount) {
  document.getElementById("denomInput").value = coins.join(", ");
  document.getElementById("targetAmount").value = amount;
  runSim("both");
}

function showAlert(msg, type) {
  const el = document.getElementById("simAlert");
  el.textContent = msg;
  el.className = `alert alert-${type}`;
}

function animateCount(el, target) {
  if (target < 0) {
    el.textContent = "Unreachable";
    return;
  }
  let cur = 0;
  const inc = Math.max(1, Math.ceil(target / 14));
  const t = setInterval(() => {
    cur += inc;
    if (cur >= target) {
      el.textContent = `${target} coin(s)`;
      clearInterval(t);
    } else {
      el.textContent = `${cur} coin(s)`;
    }
  }, 22);
}

function renderGoldenCoins(coins) {
  const stage = document.getElementById("coinStage");
  stage.innerHTML = "";
  if (!coins.length) {
    stage.innerHTML = '<p class="muted">0 coins needed.</p>';
    return;
  }
  coins.slice(0, 25).forEach((c, i) => {
    const coin = document.createElement("div");
    coin.className = "dispensed-coin";
    coin.style.animationDelay = `${i * 60}ms`;
    coin.textContent = c;
    stage.appendChild(coin);
  });
  if (coins.length > 25) {
    const more = document.createElement("span");
    more.style.color = "#94a3b8";
    more.textContent = `+${coins.length - 25} more`;
    stage.appendChild(more);
  }
}

function solveGreedy(denoms, amount) {
  if (amount === 0) return { reachable: true, count: 0, coins: [] };
  const sorted = [...new Set(denoms)].sort((a, b) => b - a);
  let rem = amount;
  const coins = [];
  for (const c of sorted) {
    while (rem >= c) {
      rem -= c;
      coins.push(c);
    }
  }
  return { reachable: rem === 0, count: rem === 0 ? coins.length : -1, coins: rem === 0 ? coins : [] };
}

function solveDP(denoms, amount) {
  const unique = [...new Set(denoms)].sort((a, b) => a - b);
  const INF = Number.MAX_SAFE_INTEGER;
  const dp = new Array(amount + 1).fill(INF);
  const parent = new Array(amount + 1).fill(-1);
  dp[0] = 0;

  for (let x = 1; x <= amount; x++) {
    for (const c of unique) {
      if (c <= x && dp[x - c] !== INF && 1 + dp[x - c] < dp[x]) {
        dp[x] = 1 + dp[x - c];
        parent[x] = c;
      }
    }
  }

  const reachable = dp[amount] !== INF;
  const coins = [];
  if (reachable) {
    let curr = amount;
    while (curr > 0) {
      coins.push(parent[curr]);
      curr -= parent[curr];
    }
    coins.sort((a, b) => b - a);
  }
  return { reachable, count: reachable ? dp[amount] : -1, coins, dp, parent };
}

function runSim(mode) {
  const amount = parseInt(document.getElementById("targetAmount").value, 10);
  const denoms = parseDenominations();

  if (isNaN(amount) || amount < 0) {
    showAlert("Invalid target amount: enter an integer >= 0.", "err");
    return;
  }
  if (!denoms.length || denoms.some((c) => c <= 0)) {
    showAlert("Invalid denominations: enter positive integers separated by commas.", "err");
    return;
  }

  const g = mode === "greedy" || mode === "both" ? solveGreedy(denoms, amount) : null;
  const d = mode === "dp" || mode === "both" ? solveDP(denoms, amount) : null;

  if (g) {
    animateCount(document.getElementById("greedyCount"), g.count);
    document.getElementById("greedyCombo").textContent = g.reachable ? `Combination: [${g.coins.join(", ")}]` : "Combination: Unreachable";
    document.getElementById("greedyStatus").textContent = g.reachable ? "Completed" : "Failed";
    if (mode === "greedy") {
      document.getElementById("vizTotalCoins").textContent = g.reachable ? g.count : 0;
      document.getElementById("vizTargetAmt").textContent = amount;
      renderGoldenCoins(g.coins);
    }
  }

  if (d) {
    animateCount(document.getElementById("dpCount"), d.count);
    document.getElementById("dpCombo").textContent = d.reachable ? `Combination: [${d.coins.join(", ")}]` : "Combination: Unreachable";
    document.getElementById("dpStatus").textContent = d.reachable ? "Optimal" : "Unreachable";
    document.getElementById("vizTotalCoins").textContent = d.reachable ? d.count : 0;
    document.getElementById("vizTargetAmt").textContent = amount;
    renderGoldenCoins(d.coins);
    buildDPTable(d, amount);
  }

  const dpCard = document.getElementById("dpCard");
  dpCard.classList.remove("winner");

  if (g && d) {
    if (d.reachable && (!g.reachable || g.count > d.count)) {
      const diff = g.reachable ? `${g.count - d.count} fewer coin(s)` : "Greedy failed";
      showAlert(`Greedy Failed! Dynamic Programming found the optimal solution (${diff}).`, "warn");
      dpCard.classList.add("winner");
    } else if (d.reachable && g.reachable) {
      showAlert(`Both algorithms found the optimal minimum (${d.count} coins).`, "ok");
    } else {
      showAlert(`Target amount ${amount} is unreachable with [${denoms.join(", ")}].`, "err");
    }
  }
}

function buildDPTable(d, amount) {
  clearInterval(autoTimer);
  document.getElementById("autoBtn").textContent = "Auto Play";
  if (amount > 30) {
    document.getElementById("dpStatusText").textContent = `Amount (${amount}) > 30. Use amount <= 30 to animate the DP table.`;
    document.getElementById("dpTable").innerHTML = "";
    return;
  }
  dpTableData = d.dp.map((val, idx) => ({ idx, val, par: d.parent[idx] }));
  dpStepIdx = amount;
  renderDPTable();
}

function renderDPTable() {
  const container = document.getElementById("dpTable");
  container.innerHTML = "";
  dpTableData.forEach((cell, i) => {
    const div = document.createElement("div");
    div.className = "dp-cell" + (i === dpStepIdx ? " active" : "");
    div.innerHTML = `
      <div class="dp-idx">dp[${cell.idx}]</div>
      <div class="dp-val">${cell.val >= Number.MAX_SAFE_INTEGER ? "∞" : cell.val}</div>
      <div class="dp-par">${cell.par === -1 ? "—" : `+${cell.par}`}</div>
    `;
    container.appendChild(div);
  });
  const cur = dpTableData[dpStepIdx];
  if (cur) {
    document.getElementById("dpStatusText").textContent = `dp[${cur.idx}] = ${cur.val >= Number.MAX_SAFE_INTEGER ? "∞" : cur.val} | Last coin chosen: ${cur.par === -1 ? "None" : cur.par}`;
  }
}

function stepDP(delta) {
  if (!dpTableData.length) return;
  dpStepIdx = Math.max(0, Math.min(dpTableData.length - 1, dpStepIdx + delta));
  renderDPTable();
}

function autoPlayDP() {
  const btn = document.getElementById("autoBtn");
  if (autoTimer) {
    clearInterval(autoTimer);
    autoTimer = null;
    btn.textContent = "Auto Play";
    return;
  }
  dpStepIdx = 0;
  btn.textContent = "Pause";
  autoTimer = setInterval(() => {
    if (dpStepIdx < dpTableData.length - 1) stepDP(1);
    else {
      clearInterval(autoTimer);
      autoTimer = null;
      btn.textContent = "Auto Play";
    }
  }, 380);
}

function initChart() {
  new Chart(document.getElementById("perfChart"), {
    type: "line",
    data: {
      labels: ["100", "500", "1000", "5000", "10000"],
      datasets: [
        { label: "Greedy (us)", data: [0.20, 0.43, 0.57, 1.12, 1.47], borderColor: "#3b82f6", backgroundColor: "#3b82f6", tension: 0.3 },
        { label: "Dynamic Programming (us)", data: [1.59, 6.99, 12.47, 57.13, 106.66], borderColor: "#a78bfa", backgroundColor: "#a78bfa", tension: 0.3 },
      ],
    },
    options: {
      responsive: true,
      plugins: { legend: { labels: { color: "#e2e8f0" } } },
      scales: {
        x: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.06)" } },
        y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.06)" }, beginAtZero: true },
      },
    },
  });
}

function initScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add("visible");
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

window.addEventListener("DOMContentLoaded", () => {
  initScrollReveal();
  initChart();
  runSim("both");
});

let isHeroFlipping = false;
let isSimFlipping = false;

function flipHeroCoin() {
  if (isHeroFlipping) return;
  const coin = document.getElementById("heroCoin3d");
  const shadow = document.getElementById("heroCoinShadow");
  if (!coin || !shadow) return;

  isHeroFlipping = true;
  coin.classList.remove("is-flipping");
  shadow.classList.remove("is-flipping");
  void coin.offsetWidth; // Force reflow for clean reset
  coin.classList.add("is-flipping");
  shadow.classList.add("is-flipping");

  setTimeout(() => {
    coin.classList.remove("is-flipping");
    shadow.classList.remove("is-flipping");
    isHeroFlipping = false;
  }, 850);
}

function triggerFlipAndRun(mode, btnEl) {
  if (isSimFlipping) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    runSim(mode);
    return;
  }

  isSimFlipping = true;
  const buttons = document.querySelectorAll(".flip-btn");
  buttons.forEach((b) => (b.disabled = true));

  btnEl.classList.remove("is-flipping");
  void btnEl.offsetWidth;
  btnEl.classList.add("is-flipping");

  setTimeout(() => {
    btnEl.classList.remove("is-flipping");
    buttons.forEach((b) => (b.disabled = false));
    isSimFlipping = false;
    runSim(mode);
  }, 800);
}

function initSpotlight() {
  const hero = document.getElementById("hero");
  const spotlight = document.getElementById("heroSpotlight");
  if (!hero || !spotlight) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  hero.addEventListener("mousemove", (e) => {
    const rect = hero.getBoundingClientRect();
    spotlight.style.left = `${e.clientX - rect.left}px`;
    spotlight.style.top = `${e.clientY - rect.top}px`;
    spotlight.style.opacity = "1";
  });

  hero.addEventListener("mouseleave", () => {
    spotlight.style.opacity = "0";
  });
}

window.addEventListener("DOMContentLoaded", initSpotlight);
