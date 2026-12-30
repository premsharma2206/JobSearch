// Renders the Learn tab: tracks, topic lessons, quizzes, flashcards and interactive demos.
(function () {
  var TRACKS = window.TRACKS || [], GLOSSARY = window.GLOSSARY || [];
  var KEY = "anannya-learn-v1";
  var st = { learned: {}, quiz: {} };
  try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) st = Object.assign(st, s); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var root = document.getElementById("learn-root");
  if (!root) return;

  var ALL = [];
  TRACKS.forEach(function (t) { t.topics.forEach(function (p) { p.track = t; ALL.push(p); }); });
  var activeTrack = "all";

  /* ---------- math helpers ---------- */
  function erf(x) { var s = x < 0 ? -1 : 1; x = Math.abs(x); var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; }
  function ncdf(z) { return 0.5 * (1 + erf(z / Math.SQRT2)); }
  function zinv(p) { // inverse normal CDF (Acklam)
    var a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239],
        b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572],
        c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783],
        d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416], q, r;
    if (p < 0.02425) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 0.97575) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    q = p - 0.5; r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  function binom(n, p) { // normal approximation for speed; exact enough for n >= 100
    var mu = n * p, sd = Math.sqrt(n * p * (1 - p));
    var u1 = Math.random() || 1e-9, u2 = Math.random();
    var z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return Math.max(0, Math.min(n, Math.round(mu + sd * z)));
  }
  function ztest(xa, na, xb, nb) {
    var pa = xa / na, pb = xb / nb, pp = (xa + xb) / (na + nb);
    var se0 = Math.sqrt(pp * (1 - pp) * (1 / na + 1 / nb)) || 1e-9;
    var z = (pb - pa) / se0, p = 2 * (1 - ncdf(Math.abs(z)));
    var se = Math.sqrt(pa * (1 - pa) / na + pb * (1 - pb) / nb);
    return { pa: pa, pb: pb, p: p, lo: (pb - pa) - 1.96 * se, hi: (pb - pa) + 1.96 * se };
  }
  function pct(x, d) { return (x * 100).toFixed(d == null ? 1 : d) + "%"; }

  /* ---------- widgets ---------- */
  var W = {};

  W.joins = function (el) {
    var users = [[1, "Asha"], [2, "Ben"], [3, "Chen"], [4, "Dev"]];
    var pays = [[1, 20], [1, 35], [3, 12], [5, 50]];
    var NOTE = {
      INNER: "Only users who have a payment, and only payments that have a user. Ben, Dev and the $50 payment from unknown user 5 all disappear.",
      LEFT: "Every user stays. Ben and Dev get NULL because they never paid. This is the join for 'all users, including ones with no payments'.",
      RIGHT: "Every payment stays. Payment from user 5 shows NULL for name, which could be a data-quality issue worth flagging.",
      FULL: "Everything from both sides, with NULLs filling the gaps. Useful for reconciling two systems."
    };
    function run(type) {
      var rows = [], matchedP = {};
      users.forEach(function (u) {
        var m = pays.filter(function (p, i) { if (p[0] === u[0]) { matchedP[i] = 1; return true; } return false; });
        if (m.length) m.forEach(function (p) { rows.push([u[0], u[1], p[1], "m"]); });
        else if (type === "LEFT" || type === "FULL") rows.push([u[0], u[1], null, "l"]);
      });
      if (type === "RIGHT" || type === "FULL") pays.forEach(function (p, i) { if (!matchedP[i]) rows.push([p[0], null, p[1], "r"]); });
      if (type === "RIGHT") rows = rows.filter(function (r) { return r[2] !== null; });
      return rows;
    }
    function cell(v) { return v === null ? '<td class="null">NULL</td>' : "<td>" + esc(v) + "</td>"; }
    function draw(type) {
      var rows = run(type);
      el.querySelector(".w-out").innerHTML =
        '<pre class="code small">SELECT u.id, u.name, p.amount\nFROM users u\n' + type + ' JOIN payments p ON p.user_id = u.id;</pre>' +
        '<div class="tablewrap"><table class="mini"><thead><tr><th>id</th><th>name</th><th>amount</th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr class="' + r[3] + '">' + cell(r[0]) + cell(r[1]) + cell(r[2] === null ? null : "$" + r[2]) + "</tr>"; }).join("") +
        '</tbody></table></div><p class="w-note">' + rows.length + " rows. " + NOTE[type] + "</p>";
      el.querySelectorAll(".seg button").forEach(function (b) { b.setAttribute("aria-pressed", b.textContent === type ? "true" : "false"); });
    }
    el.innerHTML = '<div class="w-head">Try it: join two tiny tables</div>' +
      '<div class="w-tables"><div><b>users</b><table class="mini"><tr><th>id</th><th>name</th></tr>' + users.map(function (u) { return "<tr><td>" + u[0] + "</td><td>" + u[1] + "</td></tr>"; }).join("") + '</table></div>' +
      '<div><b>payments</b><table class="mini"><tr><th>user_id</th><th>amount</th></tr>' + pays.map(function (p) { return "<tr><td>" + p[0] + "</td><td>$" + p[1] + "</td></tr>"; }).join("") + '</table></div></div>' +
      '<div class="seg" role="group" aria-label="Join type"><button type="button">INNER</button><button type="button">LEFT</button><button type="button">RIGHT</button><button type="button">FULL</button></div><div class="w-out"></div>';
    el.querySelectorAll(".seg button").forEach(function (b) { b.addEventListener("click", function () { draw(b.textContent); }); });
    draw("LEFT");
  };

  W.window = function (el) {
    var data = [["Asha", "Jan 03", 20], ["Asha", "Jan 09", 35], ["Asha", "Jan 20", 15], ["Ben", "Jan 05", 50], ["Ben", "Jan 18", 10]];
    var F = {
      rn: ["ROW_NUMBER() OVER (PARTITION BY user ORDER BY date)", "nth_payment", function (rows) { var c = {}; return rows.map(function (r) { c[r[0]] = (c[r[0]] || 0) + 1; return c[r[0]]; }); }, "Counts 1, 2, 3 for each user and restarts for Ben. Filter WHERE nth_payment = 1 to get each user's first payment."],
      sum: ["SUM(amount) OVER (PARTITION BY user ORDER BY date)", "running_total", function (rows) { var c = {}; return rows.map(function (r) { c[r[0]] = (c[r[0]] || 0) + r[2]; return "$" + c[r[0]]; }); }, "A running total that restarts for each user. Every row is still there."],
      lag: ["LAG(amount) OVER (PARTITION BY user ORDER BY date)", "previous_amount", function (rows) { var last = {}; return rows.map(function (r) { var v = last[r[0]]; last[r[0]] = r[2]; return v == null ? null : "$" + v; }); }, "The previous row's value. The first row per user has no previous one, so it's NULL. Use it for 'change since last time'."],
      grp: ["GROUP BY user  →  SUM(amount)", "total", null, "Compare: GROUP BY squashes to one row per user, so the detail is gone. Window functions keep every row."]
    };
    function draw(k) {
      var f = F[k], body;
      if (k === "grp") {
        var t = {}; data.forEach(function (r) { t[r[0]] = (t[r[0]] || 0) + r[2]; });
        body = '<thead><tr><th>user</th><th>total</th></tr></thead><tbody>' + Object.keys(t).map(function (u) { return "<tr><td>" + u + "</td><td>$" + t[u] + "</td></tr>"; }).join("") + "</tbody>";
      } else {
        var col = f[2](data);
        body = '<thead><tr><th>user</th><th>date</th><th>amount</th><th class="new">' + f[1] + '</th></tr></thead><tbody>' +
          data.map(function (r, i) { return '<tr class="' + (r[0] === "Ben" ? "alt" : "") + '"><td>' + r[0] + "</td><td>" + r[1] + "</td><td>$" + r[2] + '</td><td class="new' + (col[i] === null ? " null" : "") + '">' + (col[i] === null ? "NULL" : col[i]) + "</td></tr>"; }).join("") + "</tbody>";
      }
      el.querySelector(".w-out").innerHTML = '<pre class="code small">' + esc(f[0]) + '</pre><div class="tablewrap"><table class="mini">' + body + '</table></div><p class="w-note">' + f[3] + "</p>";
      el.querySelectorAll(".seg button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-k") === k ? "true" : "false"); });
    }
    el.innerHTML = '<div class="w-head">Try it: same data, different window functions</div><div class="seg" role="group" aria-label="Function"><button type="button" data-k="rn">ROW_NUMBER</button><button type="button" data-k="sum">Running SUM</button><button type="button" data-k="lag">LAG</button><button type="button" data-k="grp">vs GROUP BY</button></div><div class="w-out"></div>';
    el.querySelectorAll(".seg button").forEach(function (b) { b.addEventListener("click", function () { draw(b.getAttribute("data-k")); }); });
    draw("rn");
  };

  W.samplesize = function (el) {
    el.innerHTML = '<div class="w-head">Try it: how many users does a test need?</div>' +
      '<div class="w-form">' +
      '<label>Baseline conversion <span><input type="number" id="ss-b" value="10" min="0.1" max="95" step="0.1">%</span></label>' +
      '<label>Smallest lift worth detecting (relative) <span><input type="number" id="ss-m" value="5" min="0.5" max="200" step="0.5">%</span></label>' +
      '<label>Users per day entering the test <span><input type="number" id="ss-t" value="8000" min="100" step="100"></span></label>' +
      '<label>Power <span><select id="ss-p"><option value="0.8" selected>80%</option><option value="0.9">90%</option></select></span></label>' +
      '</div><div class="w-out"></div>';
    function calc() {
      var b = +el.querySelector("#ss-b").value / 100, m = +el.querySelector("#ss-m").value / 100, t = +el.querySelector("#ss-t").value, pw = +el.querySelector("#ss-p").value;
      if (!(b > 0 && b < 1 && m > 0 && t > 0)) { el.querySelector(".w-out").innerHTML = '<p class="w-note">Enter a baseline between 0 and 100% and a positive lift.</p>'; return; }
      var p2 = Math.min(0.999, b * (1 + m)), za = 1.959964, zb = zinv(pw);
      var n = Math.ceil(Math.pow(za + zb, 2) * (b * (1 - b) + p2 * (1 - p2)) / Math.pow(p2 - b, 2));
      var days = Math.ceil(2 * n / t), weeks = Math.max(1, Math.ceil(days / 7));
      el.querySelector(".w-out").innerHTML =
        '<div class="w-stats"><div><b>' + n.toLocaleString() + '</b><span>users per group</span></div><div><b>' + (2 * n).toLocaleString() + '</b><span>users total</span></div><div><b>' + days + ' days</b><span>→ run ' + weeks + ' full week' + (weeks > 1 ? "s" : "") + '</span></div></div>' +
        '<p class="w-note">Detecting ' + pct(b) + ' → ' + pct(p2, 2) + ' at 5% significance and ' + pw * 100 + '% power. Try halving the lift: the users needed roughly quadruple. That\'s why small effects need big tests.</p>';
    }
    el.querySelectorAll("input,select").forEach(function (i) { i.addEventListener("input", calc); });
    calc();
  };

  W.absim = function (el) {
    el.innerHTML = '<div class="w-head">Try it: simulate an A/B test</div>' +
      '<div class="w-form">' +
      '<label>Control (A) true conversion <span><input type="number" id="ab-a" value="10" step="0.1" min="0.1" max="95">%</span></label>' +
      '<label>Treatment (B) true conversion <span><input type="number" id="ab-b" value="10.6" step="0.1" min="0.1" max="95">%</span></label>' +
      '<label>Users per group <span><input type="number" id="ab-n" value="20000" step="1000" min="200" max="2000000"></span></label>' +
      '</div><div class="w-actions"><button class="btn" type="button" id="ab-one">Run 1 experiment</button><button class="btn ghost" type="button" id="ab-many">Run 200 experiments</button></div><div class="w-out"><p class="w-note">You set the "true" rates, which you never know in real life. Each run draws random users, the way real traffic does. Watch how often the test correctly finds the difference.</p></div>';
    function vals() { return [+el.querySelector("#ab-a").value / 100, +el.querySelector("#ab-b").value / 100, Math.round(+el.querySelector("#ab-n").value)]; }
    el.querySelector("#ab-one").addEventListener("click", function () {
      var v = vals(); if (!(v[0] > 0 && v[1] > 0 && v[2] >= 100)) return;
      var xa = binom(v[2], v[0]), xb = binom(v[2], v[1]), r = ztest(xa, v[2], xb, v[2]);
      var sig = r.p < 0.05;
      el.querySelector(".w-out").innerHTML =
        '<div class="w-stats"><div><b>' + pct(r.pa, 2) + '</b><span>A observed (' + xa.toLocaleString() + ' conv.)</span></div><div><b>' + pct(r.pb, 2) + '</b><span>B observed (' + xb.toLocaleString() + ' conv.)</span></div><div><b>' + (r.p < 0.001 ? "< 0.001" : r.p.toFixed(3)) + '</b><span>p-value</span></div></div>' +
        '<p class="w-verdict ' + (sig ? "ok" : "no") + '">' + (sig ? "Significant (p < 0.05)" : "Not significant (p ≥ 0.05)") + ' · 95% CI for B − A: ' + (r.lo * 100).toFixed(2) + 'pp to ' + (r.hi * 100).toFixed(2) + 'pp</p>' +
        '<p class="w-note">' + (v[0] === v[1] ? "A and B are truly identical here, so any 'significant' result is a false positive." : sig ? "The test caught the real difference this time. Run it again: does it always?" : "There IS a real difference, but this run missed it. That's what low power looks like.") + '</p>';
    });
    el.querySelector("#ab-many").addEventListener("click", function () {
      var v = vals(); if (!(v[0] > 0 && v[1] > 0 && v[2] >= 100)) return;
      var hits = 0, dots = "";
      for (var i = 0; i < 200; i++) { var r = ztest(binom(v[2], v[0]), v[2], binom(v[2], v[1]), v[2]); var s = r.p < 0.05; if (s) hits++; dots += '<i class="' + (s ? "y" : "") + '"></i>'; }
      var same = v[0] === v[1];
      el.querySelector(".w-out").innerHTML = '<div class="dots" aria-hidden="true">' + dots + '</div>' +
        '<p class="w-verdict ' + (same ? "no" : hits / 200 >= 0.8 ? "ok" : "no") + '">' + hits + ' of 200 runs were significant (' + Math.round(hits / 2) + '%)</p>' +
        '<p class="w-note">' + (same ? "A and B are identical, so every highlighted dot is a false positive. With a 0.05 threshold, expect about 5%. That's what the 0.05 means." :
        "This percentage is the test's <b>power</b>. Below 80%? Add users or test a bigger change. Try 10% vs 10.6% with 20,000 users, then 60,000.") + '</p>';
    });
  };

  W.funnel = function (el) {
    var steps = [["Start checkout", 10000], ["Enter payment details", 6200], ["Submit payment", 4100], ["Payment approved", 3700]];
    el.innerHTML = '<div class="w-head">Try it: edit the funnel and find the biggest leak</div><div class="w-out"></div>';
    function draw() {
      var worst = -1, worstRate = 2;
      for (var i = 1; i < steps.length; i++) { var r = steps[i][1] / (steps[i - 1][1] || 1); if (r < worstRate) { worstRate = r; worst = i; } }
      el.querySelector(".w-out").innerHTML = '<div class="funnel-w">' + steps.map(function (s, i) {
        var w = Math.max(4, s[1] / (steps[0][1] || 1) * 100), step = i ? s[1] / (steps[i - 1][1] || 1) : 1;
        return '<div class="fw-row' + (i === worst ? " worst" : "") + '"><label for="fw-' + i + '">' + esc(s[0]) + '</label><input type="number" id="fw-' + i + '" data-i="' + i + '" value="' + s[1] + '" min="0">' +
          '<div class="fw-bar"><i style="width:' + w + '%"></i></div><span class="fw-r">' + (i ? pct(step) + " of previous" : "100%") + '</span></div>';
      }).join("") + '</div><p class="w-note">Overall: ' + pct(steps[steps.length - 1][1] / (steps[0][1] || 1)) + ' of starters pay. Biggest leak: <b>' + esc(steps[worst - 1][0]) + ' → ' + esc(steps[worst][0]) + '</b> (' + pct(1 - worstRate) + ' drop off). In an interview, ask why there: too many form fields? Is it mobile only? Is a payment method missing?</p>';
      el.querySelectorAll("input").forEach(function (inp) { inp.addEventListener("change", function () { steps[+inp.getAttribute("data-i")][1] = Math.max(0, +inp.value || 0); draw(); }); });
    }
    draw();
  };

  W.rca = function (el) {
    var tree = [
      ["1. Clarify the question", ["Which metric exactly, and how is it defined?", "Compared to what: yesterday, last week, the same day last year?", "How big and how sudden? A one-day dip or a steady slide?"]],
      ["2. Is the data wrong?", ["Did tracking or logging change in a release?", "Is a data pipeline delayed, or is there missing data?", "Did the metric definition or a dashboard filter change?"]],
      ["3. Did we change something?", ["App or web release, or a new feature flag?", "An experiment launched or ended?", "Pricing, fees, marketing campaign, or an outage?"]],
      ["4. Did the world change?", ["Holiday, seasonality, payday cycle?", "Competitor launch or promotion?", "Partner issue: an issuer bank outage, a card network incident?"]],
      ["5. Where exactly is the drop? (segment)", ["Platform: iOS, Android or web", "Country or region; new vs. returning users", "Payment method, issuer bank, merchant category"]],
      ["6. Conclude", ["State the most likely cause, with the evidence", "Estimate the impact in users or dollars", "Recommend: fix, roll back, monitor, or tell partners"]]
    ];
    el.innerHTML = '<div class="w-head">Use this every time: the root-cause checklist (tap to expand)</div>' + tree.map(function (n) {
      return '<details class="rca"><summary>' + esc(n[0]) + '</summary><ul>' + n[1].map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></details>";
    }).join("") + '<p class="w-note">Practice out loud: "Payment approval rate dropped 3 points this morning." Walk through all 6 steps in under 5 minutes.</p>';
  };

  W.payflow = function (el) {
    var A = ["Customer", "Merchant", "Acquirer / processor", "Card network", "Issuer (customer's bank)"];
    var S = [
      [0, 1, "Customer taps Pay on a $80 order.", "Authorization"],
      [1, 2, "Merchant's checkout sends the card details and amount to its processor (for example PayPal, Stripe or Adyen).", "Authorization"],
      [2, 3, "The processor routes the request to the right card network based on the card number (Visa, Mastercard…).", "Authorization"],
      [3, 4, "The network forwards it to the customer's bank. The issuer checks: real card? enough funds or credit? looks like fraud?", "Authorization"],
      [4, 0, "Issuer replies APPROVED (funds put on hold) or DECLINED with a reason code. The whole trip takes about 1–2 seconds. This is where authorization rate is measured.", "Authorization"],
      [1, 2, "Later, often at the end of the day, the merchant 'captures' the final amount and the processor sends the batch through the network (clearing).", "Clearing"],
      [4, 2, "The issuer pays the acquirer the $80 minus interchange (a small percentage, often around 1–3% for US credit cards). The network takes a small fee too.", "Settlement"],
      [2, 1, "The acquirer deposits the rest into the merchant's account, minus its own processing fee. The money has finally moved.", "Settlement"]
    ];
    var i = 0;
    el.innerHTML = '<div class="w-head">Step through a card payment</div><div class="pf-actors">' + A.map(function (a, k) { return '<div class="pf-a" data-k="' + k + '">' + esc(a) + "</div>"; }).join("") +
      '</div><div class="pf-step"></div><div class="w-actions"><button class="btn ghost" type="button" id="pf-prev">Back</button><button class="btn" type="button" id="pf-next">Next step</button></div>';
    function draw() {
      var s = S[i];
      el.querySelectorAll(".pf-a").forEach(function (a) { var k = +a.getAttribute("data-k"); a.className = "pf-a" + (k === s[0] ? " from" : "") + (k === s[1] ? " to" : ""); });
      el.querySelector(".pf-step").innerHTML = '<span class="pf-phase">' + s[3] + " · step " + (i + 1) + " of " + S.length + '</span><p><b>' + esc(A[s[0]]) + " → " + esc(A[s[1]]) + ":</b> " + esc(s[2]) + "</p>";
      el.querySelector("#pf-prev").disabled = i === 0;
      el.querySelector("#pf-next").textContent = i === S.length - 1 ? "Start over" : "Next step";
    }
    el.querySelector("#pf-next").addEventListener("click", function () { i = i === S.length - 1 ? 0 : i + 1; draw(); });
    el.querySelector("#pf-prev").addEventListener("click", function () { if (i > 0) { i--; draw(); } });
    draw();
  };

  W.star = function (el) {
    var F = [["S", "Situation", "At PayPal, payment failures were rising across several merchant segments and nobody knew why."],
             ["T", "Task", "I owned finding where the failures came from and whether we could recover them."],
             ["A", "Action", "I queried 4.6M transactions in SQL, split them by payment method, merchant segment and decline reason, and found a cluster of soft declines that could be retried. I sized the opportunity, wrote the requirements with acceptance criteria, and walked Product and Risk through the evidence."],
             ["R", "Result", "We identified about $420K a year in recovery opportunity, and the retry logic went onto the roadmap. I learned to bring Risk in early on anything that touches retries."]];
    el.innerHTML = '<div class="w-head">Build a STAR answer (pre-filled with her PayPal story. Edit it, or write a new one.)</div><div class="star-grid">' +
      F.map(function (f) { return '<label class="star-f"><span><b>' + f[0] + '</b> ' + f[1] + '</span><textarea id="star-' + f[0] + '" rows="3">' + esc(f[2]) + "</textarea></label>"; }).join("") + '</div><div class="w-out"></div>';
    function check() {
      var txt = F.map(function (f) { return el.querySelector("#star-" + f[0]).value.trim(); });
      var words = txt.join(" ").split(/\s+/).filter(Boolean).length, secs = Math.round(words / 150 * 60);
      var aw = txt[2].split(/\s+/).filter(Boolean).length, tips = [];
      if (secs > 120) tips.push("Over 2 minutes. Trim the Situation and Task.");
      if (secs < 45) tips.push("Under 45 seconds. Add more detail to the Action.");
      if (aw < words * 0.4) tips.push("Action should be the biggest part (about 40%+ of the words).");
      if (!/\d/.test(txt[3])) tips.push("Add a number to the Result: dollars, percent, hours or users.");
      if (/\bwe\b/i.test(txt[2]) && !/\bI\b/.test(txt[2])) tips.push("Say 'I' in the Action, so the interviewer hears what you did.");
      el.querySelector(".w-out").innerHTML = '<div class="w-stats"><div><b>' + words + '</b><span>words</span></div><div><b>~' + Math.floor(secs / 60) + "m " + (secs % 60) + 's</b><span>speaking time</span></div><div><b>' + Math.round(aw / (words || 1) * 100) + '%</b><span>in Action</span></div></div>' +
        (tips.length ? '<ul class="tips">' + tips.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>" : '<p class="w-verdict ok">Good structure. Now say it out loud three times.</p>');
    }
    el.querySelectorAll("textarea").forEach(function (t) { t.addEventListener("input", check); });
    check();
  };

  /* ---------- render ---------- */
  function trackProgress(t) { var d = t.topics.filter(function (p) { return st.learned[p.id]; }).length; return [d, t.topics.length]; }
  function renderHeader() {
    var done = ALL.filter(function (p) { return st.learned[p.id]; }).length;
    var hrs = Math.round(ALL.reduce(function (a, p) { return a + p.mins; }, 0) / 60);
    document.getElementById("learn-summary").innerHTML =
      '<div class="ls-top"><div><span class="big">' + done + ' / ' + ALL.length + '</span> <span class="lede">topics learned · about ' + hrs + ' hours of study in total</span></div></div>' +
      '<div class="bar"><i style="width:' + (done / ALL.length * 100) + '%"></i></div>' +
      '<div class="tracks">' + '<button type="button" class="trk' + (activeTrack === "all" ? " on" : "") + '" data-t="all"><span class="code">ALL</span>Everything</button>' +
      TRACKS.map(function (t) { var p = trackProgress(t); return '<button type="button" class="trk' + (activeTrack === t.id ? " on" : "") + '" data-t="' + t.id + '"><span class="code">' + t.code + '</span>' + esc(t.name.split(":")[0]) + '<span class="tp">' + p[0] + "/" + p[1] + "</span></button>"; }).join("") + "</div>";
    document.querySelectorAll("#learn-summary .trk").forEach(function (b) { b.addEventListener("click", function () { activeTrack = b.getAttribute("data-t"); renderHeader(); renderTopics(); }); });
  }
  function topicHTML(p, n) {
    var q = p.quiz, qs = st.quiz[p.id];
    return '<details class="topic' + (st.learned[p.id] ? " done" : "") + '" id="topic-' + p.id + '"><summary>' +
      '<span class="tn">' + p.track.code + " " + n + '</span><span class="tt">' + esc(p.title) + '</span><span class="tm">' + (p.mins >= 60 ? (p.mins / 60).toFixed(p.mins % 60 ? 1 : 0) + " h" : p.mins + " min") + '</span>' +
      '<span class="tk" aria-label="' + (st.learned[p.id] ? "Learned" : "Not learned yet") + '">' + (st.learned[p.id] ? "✓" : "") + '</span></summary><div class="tbody">' +
      '<div class="lesson"><h4>In plain English</h4><p>' + p.plain + '</p>' +
      '<div class="analogy"><span>Picture it</span>' + esc(p.analogy) + '</div>' +
      '<h4>Example</h4><pre class="code">' + esc(p.example) + '</pre>' +
      (p.widget ? '<div class="widget" data-w="' + p.widget + '"></div>' : '') +
      '<h4>Why interviewers ask</h4><p>' + esc(p.why) + '</p></div>' +
      '<div class="side"><h4>Watch</h4><ul class="vids">' + p.videos.map(function (v) {
        return '<li><a href="' + esc(v.url) + '" target="_blank" rel="noopener"><span class="play" aria-hidden="true">▶</span><span><b>' + esc(v.t) + '</b><small>' + esc(v.ch) + " · " + esc(v.len) + "</small></span></a></li>"; }).join("") + '</ul>' +
      (p.links.length ? '<h4>Practice and read</h4><ul class="vids">' + p.links.map(function (l) {
        return '<li><a href="' + esc(l.url) + '" target="_blank" rel="noopener"><span class="play doc" aria-hidden="true">↗</span><span><b>' + esc(l.t) + '</b><small>' + esc(l.note) + "</small></span></a></li>"; }).join("") + "</ul>" : "") +
      '<h4>Check yourself</h4><div class="quiz" data-id="' + p.id + '"><p class="qq">' + esc(q.q) + '</p>' + q.o.map(function (o, i) {
        var cls = qs != null ? (i === q.a ? " right" : i === qs ? " wrong" : "") : "";
        return '<button type="button" class="qo' + cls + '" data-i="' + i + '">' + esc(o) + "</button>"; }).join("") +
      '<p class="qe"' + (qs == null ? " hidden" : "") + '>' + (qs === q.a ? "Correct. " : qs != null ? "Not quite. " : "") + esc(q.e) + '</p></div>' +
      '<label class="learned"><input type="checkbox" id="lrn-' + p.id + '" data-id="' + p.id + '"' + (st.learned[p.id] ? " checked" : "") + '> I understand this well enough to explain it</label>' +
      '</div></div></details>';
  }
  function renderTopics() {
    var html = TRACKS.filter(function (t) { return activeTrack === "all" || t.id === activeTrack; }).map(function (t) {
      return '<section class="track"><header><span class="code">' + t.code + '</span><div><h3>' + esc(t.name) + '</h3><p class="lede">' + esc(t.blurb) + '</p></div></header>' +
        t.topics.map(function (p, i) { return topicHTML(p, i + 1); }).join("") + "</section>";
    }).join("");
    var host = document.getElementById("learn-topics");
    host.innerHTML = html;
    host.querySelectorAll("details.topic").forEach(function (d) {
      d.addEventListener("toggle", function () {
        if (d.open) d.querySelectorAll(".widget:not([data-done])").forEach(function (w) { w.setAttribute("data-done", "1"); (W[w.getAttribute("data-w")] || function () {})(w); });
      });
    });
  }
  document.getElementById("learn-topics").addEventListener("click", function (e) {
    var b = e.target.closest(".qo"); if (!b) return;
    var box = b.closest(".quiz"), id = box.getAttribute("data-id"), p = ALL.filter(function (x) { return x.id === id; })[0], i = +b.getAttribute("data-i");
    st.quiz[id] = i; save();
    box.querySelectorAll(".qo").forEach(function (o) { var k = +o.getAttribute("data-i"); o.className = "qo" + (k === p.quiz.a ? " right" : k === i ? " wrong" : ""); });
    var qe = box.querySelector(".qe"); qe.hidden = false; qe.textContent = (i === p.quiz.a ? "Correct. " : "Not quite. ") + p.quiz.e;
  });
  document.getElementById("learn-topics").addEventListener("change", function (e) {
    var id = e.target.getAttribute("data-id"); if (!id || e.target.type !== "checkbox") return;
    if (e.target.checked) st.learned[id] = true; else delete st.learned[id];
    save();
    var d = document.getElementById("topic-" + id);
    d.classList.toggle("done", !!st.learned[id]);
    d.querySelector(".tk").textContent = st.learned[id] ? "✓" : "";
    renderHeader();
  });

  /* flashcards */
  var fi = 0, flipped = false;
  function drawCard() {
    var c = GLOSSARY[fi];
    document.getElementById("flash").innerHTML =
      '<button type="button" class="card-flip' + (flipped ? " back" : "") + '" id="flip" aria-label="Flip card"><span class="fc-k">' + (flipped ? "Meaning" : "Term " + (fi + 1) + " of " + GLOSSARY.length) + '</span><span class="fc-t">' + esc(flipped ? c[1] : c[0]) + '</span><span class="fc-h">' + (flipped ? "Tap to see the term" : "Say the meaning out loud, then tap") + '</span></button>' +
      '<div class="w-actions"><button class="btn ghost" type="button" id="fc-prev">Previous</button><button class="btn ghost" type="button" id="fc-shuf">Shuffle</button><button class="btn" type="button" id="fc-next">Next</button></div>';
    document.getElementById("flip").addEventListener("click", function () { flipped = !flipped; drawCard(); });
    document.getElementById("fc-next").addEventListener("click", function () { fi = (fi + 1) % GLOSSARY.length; flipped = false; drawCard(); });
    document.getElementById("fc-prev").addEventListener("click", function () { fi = (fi - 1 + GLOSSARY.length) % GLOSSARY.length; flipped = false; drawCard(); });
    document.getElementById("fc-shuf").addEventListener("click", function () { fi = Math.floor(Math.random() * GLOSSARY.length); flipped = false; drawCard(); });
  }

  window.openTopic = function (id) {
    activeTrack = "all"; renderHeader(); renderTopics();
    var d = document.getElementById("topic-" + id);
    if (d) { d.open = true; d.dispatchEvent(new Event("toggle")); setTimeout(function () { d.scrollIntoView({ block: "start" }); }, 30); }
  };
  window.learnTitle = function (id) { var p = ALL.filter(function (x) { return x.id === id; })[0]; return p ? p.title : id; };

  renderHeader(); renderTopics(); drawCard();
})();
