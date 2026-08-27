const DATA = JSON.parse(document.getElementById("project-data").textContent);
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[char]));

document.documentElement.style.setProperty("--accent", DATA.accent);
document.documentElement.style.setProperty("--accent-2", DATA.accent2);
$("#chips").innerHTML = DATA.chips.map((chip) => `<span>${esc(chip)}</span>`).join("");
$("#metrics").innerHTML = DATA.metrics.map((metric) => `<article><strong>${esc(metric.value)}</strong><span>${esc(metric.label)}</span></article>`).join("");
$("#workflow").innerHTML = DATA.workflow.map(([step, title, body]) => `<article><b>${esc(step)}</b><h3>${esc(title)}</h3><p>${esc(body)}</p></article>`).join("");
$("#signals").innerHTML = DATA.signals.map(([title, body]) => `<article><i></i><h3>${esc(title)}</h3><p>${esc(body)}</p></article>`).join("");
$("#sourceLink").textContent = DATA.source;
$("#sourceLink").href = DATA.source_url;
$("#accessText").textContent = DATA.data_access;
$("#noteText").textContent = DATA.data_note;
document.title = `${DATA.title} — Intelligence Demo`;

const bars = (values, max = Math.max(...values, 1)) => `<div class="bar-chart">${values.map((value) => `<i style="height:${Math.max(7, value / max * 100)}%"></i>`).join("")}</div>`;
const statusClass = (value) => String(value).toLowerCase().replace(/[^a-z]+/g, "-");

function renderAir() {
  const first = DATA.cities[0];
  return `<div class="air-layout"><div class="control-card"><label>CITY LENS<select id="citySelect">${DATA.cities.map((city, i) => `<option value="${i}">${esc(city.city)}</option>`).join("")}</select></label><div class="big-reading"><span>PM2.5 / µg·m³</span><strong id="pmValue">${first.pm}</strong><b id="airStatus" class="status-pill ${statusClass(first.status)}">${first.status}</b></div><div class="reading-row"><span>AQI INDEX</span><strong id="aqiValue">${first.aqi}</strong></div><button class="small-button" id="airRefresh">REFRESH SNAPSHOT ↗</button></div><div class="chart-card"><div class="card-label"><span>LAST 07 READINGS</span><b id="airTrendLabel">${first.city} / STATION CLUSTER</b></div><div id="airChart">${bars(first.trend, 70)}</div><div class="chart-axis"><span>−06h</span><span>NOW</span></div><div class="legend"><i></i>PM2.5 reading <b>Source: ${esc(DATA.source)}</b></div></div></div>`;
}

function renderFraud() {
  return `<div class="fraud-layout"><div class="control-card"><div class="card-label"><span>REVIEW POLICY</span><b id="fraudCount">02 QUEUED</b></div><label>THRESHOLD <output id="thresholdOutput">0.73</output><input id="threshold" type="range" min="0.45" max="0.95" value="0.73" step="0.01" /></label><p class="micro-copy">Move the threshold to see how a review queue changes. This is a decision-design demo, not an approval model.</p><div class="risk-scale"><span>LOW</span><i></i><span>HIGH</span></div></div><div class="table-card"><div class="card-label"><span>TRANSACTION QUEUE</span><b>REASON CODES ON</b></div><div class="risk-table" id="riskTable">${DATA.transactions.map((row) => `<div class="risk-row" data-risk="${row.risk}"><span><b>${esc(row.id)}</b>${esc(row.merchant)}</span><span>${esc(row.amount)}</span><strong>${row.risk.toFixed(2)}</strong><em>${esc(row.reason)}</em></div>`).join("")}</div></div></div>`;
}

function routeSupport(text) {
  const normalized = text.toLowerCase();
  let best = DATA.intents[0];
  let bestScore = 0;
  DATA.intents.forEach((intent) => { const score = intent.keywords.filter((word) => normalized.includes(word)).length; if (score > bestScore) { best = intent; bestScore = score; } });
  return { ...best, confidence: Math.min(0.98, best.confidence + bestScore * 0.025), matched: bestScore };
}

function renderSupport() {
  return `<div class="support-layout"><div class="control-card support-input"><div class="card-label"><span>INBOUND MESSAGE</span><b>PII MASKED / DEMO</b></div><textarea id="supportText">The exchange rate on my card payment looks wrong.</textarea><button class="small-button" id="routeButton">ROUTE MESSAGE ↗</button><div class="example-row">${["Where is my card?", "I do not recognise this cash withdrawal", "Why was I charged at the ATM?"] .map((text) => `<button data-example="${esc(text)}">${esc(text)}</button>`).join("")}</div></div><div class="route-result" id="routeResult"><span class="result-kicker">SUGGESTED QUEUE</span><strong>CARD PAYMENTS</strong><div class="confidence-line"><span>CONFIDENCE</span><b>91%</b></div><div class="route-reason">Intent: <b>card_payment_wrong_exchange_rate</b><br />Suggested macro: <b>explain_exchange_rate</b></div><span class="human-note">Human review remains available.</span></div></div>`;
}

function renderReceipt() {
  const first = DATA.receipts[0];
  return `<div class="receipt-layout"><div class="receipt-preview"><div class="receipt-paper"><span>NORTHSTAR CAFE</span><small>21 AUG 2026 / DEMO SCAN</small><hr /><p>Cold brew × 2 <b>₹520</b></p><p>Avocado toast × 1 <b>₹280</b></p><p>Service fee <b>₹42</b></p><hr /><strong>TOTAL <b>₹842.00</b></strong></div><span class="scan-tag">DOCUMENT PREVIEW / LOCAL</span></div><div class="control-card"><label>RECEIPT FIXTURE<select id="receiptSelect">${DATA.receipts.map((receipt, i) => `<option value="${i}">${esc(receipt.name)}</option>`).join("")}</select></label><div class="field-list" id="receiptFields">${receiptFields(first)}</div><button class="small-button" id="receiptReview">FLAG LOW CONFIDENCE ↗</button></div></div>`;
}
function receiptFields(receipt) { return [["MERCHANT", receipt.merchant, receipt.confidence], ["DATE", receipt.date, receipt.confidence + .01], ["TOTAL", receipt.total, receipt.confidence], ["TAX", receipt.tax, Math.max(.77, receipt.confidence - .08)]].map(([label, value, confidence]) => `<div><span>${label}</span><b>${esc(value)}</b><i style="--confidence:${confidence * 100}%"></i><small>${Math.round(confidence * 100)}%</small></div>`).join(""); }

function renderNet() {
  return `<div class="net-layout"><div class="radar-card"><div class="radar-grid"><i></i><i></i><i></i><i></i><b>FLOW FIELD</b></div><div class="radar-footer"><span>ANOMALY SCORE</span><strong id="netScore">0.97</strong></div></div><div class="table-card"><div class="card-label"><span>FLOW INSPECTOR</span><button class="table-action" id="netScan">SCAN NEXT WINDOW ↗</button></div><div class="flow-table" id="flowTable">${DATA.flows.map((row) => `<div class="flow-row ${statusClass(row.status)}"><span>${esc(row.time)}</span><span>${esc(row.source)} → ${esc(row.dest)}</span><span>${esc(row.protocol)}</span><span>${esc(row.bytes)}</span><b>${row.score.toFixed(2)}</b></div>`).join("")}</div></div></div>`;
}

function renderReco() {
  const profile = DATA.profiles[0];
  return `<div class="reco-layout"><div class="control-card"><label>PROFILE<select id="profileSelect">${DATA.profiles.map((item, i) => `<option value="${i}">${esc(item.name)}</option>`).join("")}</select></label><div class="liked-list" id="likedList"><span>LIKES</span>${profile.likes.map((like) => `<b>${esc(like)}</b>`).join("")}</div><div class="rank-note">Rank blends preference similarity, freshness, and a small discovery budget.</div></div><div class="recommendation-card"><div class="card-label"><span>TOP RECOMMENDATIONS</span><b>WHY INCLUDED</b></div><div id="recommendations">${recommendationCards(profile)}</div></div></div>`;
}
function recommendationCards(profile) { return profile.recommendations.map(([title, score, reason], i) => `<div class="recommendation-row"><span>0${i + 1}</span><strong>${esc(title)}</strong><b>${score}</b><em>${esc(reason)}</em></div>`).join(""); }

function renderAd() {
  const first = DATA.segments[0];
  return `<div class="ad-layout"><div class="control-card"><div class="card-label"><span>CAMPAIGN LEVERS</span><b>WHAT-IF MODE</b></div><label>QUALITY <output id="qualityOutput">${first.quality}</output><input id="quality" type="range" min="20" max="100" value="${first.quality}" /></label><label>REACH <output id="reachOutput">${first.reach}</output><input id="reach" type="range" min="20" max="100" value="${first.reach}" /></label><div class="predicted"><span>PREDICTED CTR</span><strong id="ctrOutput">${first.base.toFixed(1)}%</strong><b id="adRankOutput">RANK 01</b></div></div><div class="segment-list" id="segmentList">${DATA.segments.map((segment, i) => `<button class="segment-row ${i === 0 ? "active" : ""}" data-index="${i}"><span>0${i + 1}</span><strong>${esc(segment.name)}</strong><b>${segment.base.toFixed(1)}%</b><i style="--fill:${segment.quality}%"></i></button>`).join("")}</div></div>`;
}

function renderDota() {
  return `<div class="dota-layout"><div class="draft-board"><div class="team-label"><span>YOUR SIDE / PICK 03</span><b id="draftEdge">EDGE +7.8%</b></div><div class="picked" id="pickedHeroes"><span class="empty-pick">Choose up to three heroes</span></div><div class="draft-advice" id="draftAdvice">A balanced opening: select a control or save hero to reveal the next layer.</div></div><div class="hero-list"><div class="card-label"><span>RECOMMENDED POOL</span><b>SYNERGY MATRIX</b></div><div id="heroButtons">${DATA.heroes.map((hero, i) => `<button class="hero-button" data-index="${i}"><span>${String(i + 1).padStart(2, "0")}</span><strong>${esc(hero.name)}</strong><em>${esc(hero.role)}</em><b>${hero.synergy}</b></button>`).join("")}</div></div></div>`;
}

function renderAdaptive() {
  return `<div class="adaptive-layout"><div class="arena-card"><div class="arena-ring"><span id="arenaScore">00</span><small>SESSION XP</small></div><p id="arenaMessage">Pick a challenge. The arena will tune the next one around your result.</p><div class="arena-actions"><button data-arm="0">SCOUT</button><button data-arm="1">SURGE</button><button data-arm="2">APEX</button></div></div><div class="arm-list"><div class="card-label"><span>ADAPTIVE POLICY</span><b id="arenaState">WAITING FOR SIGNAL</b></div><div id="arms">${DATA.arms.map((arm, i) => `<div class="arm-row"><span>${String(i + 1).padStart(2, "0")}</span><strong>${esc(arm.name)}</strong><em>${esc(arm.detail)}</em><i style="--fill:${arm.success}%"></i><b>${arm.success}%</b></div>`).join("")}</div></div></div>`;
}

function renderOps() {
  const model = DATA.models[0];
  return `<div class="ops-layout"><div class="control-card"><label>MODEL<select id="modelSelect">${DATA.models.map((item, i) => `<option value="${i}">${esc(item.name)}</option>`).join("")}</select></label><div class="health-score"><span>HEALTH SCORE</span><strong id="healthScore">${model.health}</strong><b id="modelStatus" class="status-pill ${statusClass(model.status)}">${model.status}</b></div><div class="health-bar"><i id="healthBar" style="width:${model.health}%"></i></div><div class="owner-line"><span>OWNER</span><b id="modelOwner">${esc(model.owner)}</b></div></div><div class="ops-grid" id="opsGrid"><div><span>FEATURE DRIFT</span><strong id="driftValue">${model.drift.toFixed(2)}</strong>${bars([18, 25, 42, 36, 54, model.drift * 100], 100)}</div><div><span>P95 LATENCY</span><strong id="latencyValue">${model.latency}ms</strong>${bars([32, 38, 35, 47, 58, model.latency / 3], 100)}</div><div><span>QUALITY LABELS</span><strong id="qualityValue">${model.health > 80 ? "STABLE" : "REVIEW"}</strong>${bars([68, 74, 70, 82, 77, model.health], 100)}</div></div></div>`;
}

function renderSkills() {
  const path = DATA.paths[0];
  return `<div class="skills-layout"><div class="control-card"><label>TARGET DIRECTION<select id="pathSelect">${DATA.paths.map((item, i) => `<option value="${i}">${esc(item.name)}</option>`).join("")}</select></label><div class="match-score"><span>DEMO MATCH</span><strong id="matchValue">${path.match}%</strong></div><div class="missing-list" id="missingList">${path.missing.map((item) => `<span>GAP / ${esc(item)}</span>`).join("")}</div></div><div class="path-card"><div class="card-label"><span>NEXT SIX-WEEK SPRINT</span><b>PROJECT PROOF</b></div><div class="path-line"><i></i><i></i><i></i><i></i></div><div class="path-copy" id="pathCopy"><strong>${esc(path.next)}</strong><p>Week 01 / frame the problem · Week 03 / ship the first slice · Week 06 / publish the evidence.</p></div></div></div>`;
}

function renderFire() {
  const first = DATA.regions[0];
  return `<div class="fire-layout"><div class="map-card"><div class="map-grid">${Array.from({ length: 36 }, (_, i) => `<i class="hot-${(i * 7) % 10}"></i>`).join("")}<b>REGIONAL DETECTION FIELD</b></div><div class="map-legend"><span><i class="low"></i>LOW</span><span><i class="mid"></i>WATCH</span><span><i class="high"></i>ALERT</span></div></div><div class="control-card"><label>WATCH REGION<select id="regionSelect">${DATA.regions.map((item, i) => `<option value="${i}">${esc(item.name)}</option>`).join("")}</select></label><div class="fire-stat"><span>HOTSPOTS</span><strong id="hotspotValue">${first.hotspots}</strong><b id="fireStatus" class="status-pill ${statusClass(first.status)}">${first.status}</b></div><div class="reading-row"><span>CONFIDENCE FLOOR</span><strong id="confidenceValue">${first.confidence}%</strong></div><div class="reading-row"><span>12H TREND</span><strong id="trendValue">${first.trend > 0 ? "+" : ""}${first.trend}%</strong></div><button class="small-button" id="fireVerify">MARK FOR HUMAN VERIFY ↗</button></div></div>`;
}

function renderFiling() {
  const issuer = DATA.issuers[0];
  return `<div class="filing-layout"><div class="control-card"><label>ISSUER<select id="issuerSelect">${DATA.issuers.map((item, i) => `<option value="${i}">${esc(item.name)} / ${esc(item.ticker)}</option>`).join("")}</select></label><div class="filing-signal"><span>NARRATIVE SIGNAL</span><strong id="filingSignal">${issuer.signal}</strong><b id="filingScore">${issuer.score.toFixed(2)}</b></div><div class="theme-list" id="themeList">${issuer.themes.map((theme) => `<span>${esc(theme)}</span>`).join("")}</div></div><div class="filing-card"><div class="card-label"><span>CHANGE MAP / LAST FILING</span><b id="filingDate">${issuer.date}</b></div><div class="filing-bars" id="filingBars">${["Revenue language", "Margin pressure", "Supply risk", "Demand tone"].map((label, i) => `<div><span>${label}</span><i><b style="width:${Math.round((issuer.score * 40 + i * 11) % 90 + 10)}%"></b></i><em>${i === 1 ? "watch" : "scan"}</em></div>`).join("")}</div><p class="quote">“A signal is only useful when the reader can return to the paragraph that created it.”</p></div></div>`;
}

function renderRepo() {
  const repo = DATA.repositories[0];
  return `<div class="repo-layout"><div class="control-card"><label>REPOSITORY<select id="repoSelect">${DATA.repositories.map((item, i) => `<option value="${i}">${esc(item.name)}</option>`).join("")}</select></label><div class="repo-health"><span>HEALTH</span><strong id="repoHealth">${repo.health}</strong><b id="repoCI" class="status-pill ${statusClass(repo.ci)}">${repo.ci}</b></div><div class="health-bar"><i id="repoBar" style="width:${repo.health}%"></i></div><div class="owner-line"><span>STALE WINDOW</span><b id="repoStale">${repo.stale}</b></div></div><div class="maint-card"><div class="card-label"><span>NEXT MAINTENANCE ACTION</span><b id="repoHotspot">${esc(repo.hotspot)}</b></div><h3 id="repoAction">Refresh the data card and link the latest demo evidence.</h3><div class="maintenance-list"><span><i></i>README clarity</span><span><i></i>CI confidence</span><span><i></i>Issue ownership</span></div></div></div>`;
}

function renderCrop() {
  const crop = DATA.crops[0];
  return `<div class="crop-layout"><div class="upload-card"><label class="upload-zone"><input id="cropInput" type="file" accept="image/*" /><span>DROP A LEAF IMAGE</span><b>LOCAL PREVIEW ONLY</b></label><div class="leaf-placeholder" id="leafPreview"><i></i><span>IMAGE PREVIEW</span></div></div><div class="control-card"><label>DEMO PROFILE<select id="cropSelect">${DATA.crops.map((item, i) => `<option value="${i}">${esc(item.name)}</option>`).join("")}</select></label><div class="crop-diagnosis"><span>LIKELY CLASS</span><strong id="cropName">${esc(crop.name)}</strong><b id="cropConfidence">${Math.round(crop.confidence * 100)}% CONFIDENCE</b></div><p class="action-copy" id="cropAction">${esc(crop.action)}</p><button class="small-button" id="cropReview">REQUEST EXPERT REVIEW ↗</button></div></div>`;
}

const renderers = { air: renderAir, fraud: renderFraud, support: renderSupport, receipt: renderReceipt, net: renderNet, reco: renderReco, ad: renderAd, dota: renderDota, adaptive: renderAdaptive, ops: renderOps, skills: renderSkills, fire: renderFire, filing: renderFiling, repo: renderRepo, crop: renderCrop };
$("#panel").innerHTML = renderers[DATA.type]();

if (DATA.type === "air") {
  const select = $("#citySelect"); const update = () => { const city = DATA.cities[Number(select.value)]; $("#pmValue").textContent = city.pm; $("#aqiValue").textContent = city.aqi; $("#airStatus").textContent = city.status; $("#airStatus").className = `status-pill ${statusClass(city.status)}`; $("#airTrendLabel").textContent = `${city.city} / STATION CLUSTER`; $("#airChart").innerHTML = bars(city.trend, 70); }; select.addEventListener("change", update); $("#airRefresh").addEventListener("click", () => { $("#consoleState").textContent = "SNAPSHOT REFRESHED"; setTimeout(() => $("#consoleState").textContent = "READY", 1200); });
}
if (DATA.type === "fraud") {
  const slider = $("#threshold"); const update = () => { const threshold = Number(slider.value); $("#thresholdOutput").textContent = threshold.toFixed(2); const rows = $$(".risk-row"); let queued = 0; rows.forEach((row) => { const flagged = Number(row.dataset.risk) >= threshold; row.classList.toggle("flagged", flagged); if (flagged) queued += 1; }); $("#fraudCount").textContent = `${String(queued).padStart(2, "0")} QUEUED`; }; slider.addEventListener("input", update); update();
}
if (DATA.type === "support") {
  const input = $("#supportText"); const result = $("#routeResult"); const route = () => { const match = routeSupport(input.value); result.innerHTML = `<span class="result-kicker">SUGGESTED QUEUE</span><strong>${esc(match.queue)}</strong><div class="confidence-line"><span>CONFIDENCE</span><b>${Math.round(match.confidence * 100)}%</b></div><div class="route-reason">Intent: <b>${esc(match.label)}</b><br />Matched signals: <b>${match.matched}</b></div><span class="human-note">Human review remains available.</span>`; }; $("#routeButton").addEventListener("click", route); $$("[data-example]").forEach((button) => button.addEventListener("click", () => { input.value = button.dataset.example; route(); }));
}
if (DATA.type === "receipt") {
  const select = $("#receiptSelect"); select.addEventListener("change", () => { $("#receiptFields").innerHTML = receiptFields(DATA.receipts[Number(select.value)]); }); $("#receiptReview").addEventListener("click", () => { $("#consoleState").textContent = "REVIEW QUEUE +1"; setTimeout(() => $("#consoleState").textContent = "READY", 1200); });
}
if (DATA.type === "net") { $("#netScan").addEventListener("click", () => { const score = (0.71 + Math.random() * .25).toFixed(2); $("#netScore").textContent = score; $("#consoleState").textContent = "WINDOW SCANNED"; setTimeout(() => $("#consoleState").textContent = "READY", 1200); }); }
if (DATA.type === "reco") { $("#profileSelect").addEventListener("change", (event) => { const profile = DATA.profiles[Number(event.target.value)]; $("#likedList").innerHTML = `<span>LIKES</span>${profile.likes.map((like) => `<b>${esc(like)}</b>`).join("")}`; $("#recommendations").innerHTML = recommendationCards(profile); }); }
if (DATA.type === "ad") {
  let active = 0; const quality = $("#quality"); const reach = $("#reach"); const update = () => { const segment = DATA.segments[active]; const q = Number(quality.value); const r = Number(reach.value); const ctr = segment.base * (0.72 + q / 250 + r / 400); $("#qualityOutput").textContent = q; $("#reachOutput").textContent = r; $("#ctrOutput").textContent = `${ctr.toFixed(1)}%`; $("#adRankOutput").textContent = `RANK ${String(Math.max(1, 5 - Math.round(q / 30))).padStart(2, "0")}`; }; quality.addEventListener("input", update); reach.addEventListener("input", update); $$(".segment-row").forEach((button) => button.addEventListener("click", () => { active = Number(button.dataset.index); $$(".segment-row").forEach((item) => item.classList.remove("active")); button.classList.add("active"); const segment = DATA.segments[active]; quality.value = segment.quality; reach.value = segment.reach; update(); })); update();
}
if (DATA.type === "dota") {
  const picks = []; const renderPicks = () => { $("#pickedHeroes").innerHTML = picks.length ? picks.map((hero) => `<span>${esc(hero.name)}<b>${esc(hero.role)}</b></span>`).join("") : `<span class="empty-pick">Choose up to three heroes</span>`; const score = picks.reduce((sum, hero) => sum + hero.synergy, 0) / Math.max(1, picks.length); $("#draftEdge").textContent = `EDGE +${(score / 11).toFixed(1)}%`; $("#draftAdvice").textContent = picks.length >= 3 ? "Core shape visible: check the opponent counters before lock-in." : "A balanced opening: select a control or save hero to reveal the next layer."; }; $$(".hero-button").forEach((button) => button.addEventListener("click", () => { const hero = DATA.heroes[Number(button.dataset.index)]; const existing = picks.findIndex((item) => item.name === hero.name); if (existing >= 0) picks.splice(existing, 1); else if (picks.length < 3) picks.push(hero); button.classList.toggle("selected", existing < 0 && picks.includes(hero)); renderPicks(); }));
}
if (DATA.type === "adaptive") {
  let xp = 0; $$("[data-arm]").forEach((button) => button.addEventListener("click", () => { const arm = DATA.arms[Number(button.dataset.arm)]; const success = Math.random() * 100 < arm.success; xp += success ? 10 : 4; $("#arenaScore").textContent = String(xp).padStart(2, "0"); $("#arenaState").textContent = success ? `${arm.name.toUpperCase()} / FLOW SIGNAL` : `${arm.name.toUpperCase()} / RECALIBRATE`; $("#arenaMessage").textContent = success ? "Good read. The next challenge moves one step toward mastery." : "Useful miss. The arena holds the difficulty and offers another path."; }));
}
if (DATA.type === "ops") { $("#modelSelect").addEventListener("change", (event) => { const model = DATA.models[Number(event.target.value)]; $("#healthScore").textContent = model.health; $("#modelStatus").textContent = model.status; $("#modelStatus").className = `status-pill ${statusClass(model.status)}`; $("#healthBar").style.width = `${model.health}%`; $("#modelOwner").textContent = model.owner; $("#driftValue").textContent = model.drift.toFixed(2); $("#latencyValue").textContent = `${model.latency}ms`; $("#qualityValue").textContent = model.health > 80 ? "STABLE" : "REVIEW"; }); }
if (DATA.type === "skills") { $("#pathSelect").addEventListener("change", (event) => { const path = DATA.paths[Number(event.target.value)]; $("#matchValue").textContent = `${path.match}%`; $("#missingList").innerHTML = path.missing.map((item) => `<span>GAP / ${esc(item)}</span>`).join(""); $("#pathCopy").innerHTML = `<strong>${esc(path.next)}</strong><p>Week 01 / frame the problem · Week 03 / ship the first slice · Week 06 / publish the evidence.</p>`; }); }
if (DATA.type === "fire") { $("#regionSelect").addEventListener("change", (event) => { const region = DATA.regions[Number(event.target.value)]; $("#hotspotValue").textContent = region.hotspots; $("#confidenceValue").textContent = `${region.confidence}%`; $("#trendValue").textContent = `${region.trend > 0 ? "+" : ""}${region.trend}%`; $("#fireStatus").textContent = region.status; $("#fireStatus").className = `status-pill ${statusClass(region.status)}`; }); $("#fireVerify").addEventListener("click", () => { $("#consoleState").textContent = "VERIFY QUEUE +1"; setTimeout(() => $("#consoleState").textContent = "READY", 1200); }); }
if (DATA.type === "filing") { $("#issuerSelect").addEventListener("change", (event) => { const issuer = DATA.issuers[Number(event.target.value)]; $("#filingSignal").textContent = issuer.signal; $("#filingScore").textContent = issuer.score.toFixed(2); $("#filingDate").textContent = issuer.date; $("#themeList").innerHTML = issuer.themes.map((theme) => `<span>${esc(theme)}</span>`).join(""); }); }
if (DATA.type === "repo") { $("#repoSelect").addEventListener("change", (event) => { const repo = DATA.repositories[Number(event.target.value)]; $("#repoHealth").textContent = repo.health; $("#repoCI").textContent = repo.ci; $("#repoCI").className = `status-pill ${statusClass(repo.ci)}`; $("#repoBar").style.width = `${repo.health}%`; $("#repoStale").textContent = repo.stale; $("#repoHotspot").textContent = repo.hotspot; $("#repoAction").textContent = repo.health < 75 ? "Open a small maintenance issue and attach one owner before the next feature." : "Refresh the data card and link the latest demo evidence."; }); }
if (DATA.type === "crop") { const select = $("#cropSelect"); const update = () => { const crop = DATA.crops[Number(select.value)]; $("#cropName").textContent = crop.name; $("#cropConfidence").textContent = `${Math.round(crop.confidence * 100)}% CONFIDENCE`; $("#cropAction").textContent = crop.action; }; select.addEventListener("change", update); $("#cropInput").addEventListener("change", (event) => { const file = event.target.files[0]; if (!file) return; const url = URL.createObjectURL(file); $("#leafPreview").style.backgroundImage = `url(${url})`; $("#leafPreview").classList.add("has-image"); $("#leafPreview span").textContent = "LOCAL IMAGE PREVIEW"; }); $("#cropReview").addEventListener("click", () => { $("#consoleState").textContent = "EXPERT REVIEW REQUESTED"; setTimeout(() => $("#consoleState").textContent = "READY", 1200); }); }

document.addEventListener("pointermove", (event) => { const x = (event.clientX / innerWidth - .5) * 10; const y = (event.clientY / innerHeight - .5) * -10; $(".hero-art").style.transform = `rotateX(${y}deg) rotateY(${x}deg)`; });
