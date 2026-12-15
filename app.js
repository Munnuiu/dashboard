const ADMIN_PIN = "2026";
const STORAGE_KEY = "pulse-safety-dashboard-data";
const defaults = {
  reportDate: "2026-12-14", totalDevices: 152196, activeDevices: 144076, offDevices: 8120,
  districts: [
    { name: "Сонгинохайрхан", short: "СХД", alerts: 234, visits: 35, connected: 0, calls: 49, affected: 129, deaths: 4 },
    { name: "Баянзүрх", short: "БЗД", alerts: 122, visits: 15, connected: 0, calls: 37, affected: 107, deaths: 0 },
    { name: "Чингэлтэй", short: "ЧД", alerts: 66, visits: 6, connected: 172, calls: 40, affected: 98, deaths: 0 },
    { name: "Сүхбаатар", short: "СБД", alerts: 34, visits: 4, connected: 0, calls: 8, affected: 32, deaths: 1 },
    { name: "Хан-Уул", short: "ХУД", alerts: 35, visits: 4, connected: 0, calls: 18, affected: 52, deaths: 0 },
    { name: "Баянгол", short: "БГД", alerts: 24, visits: 19, connected: 40, calls: 4, affected: 10, deaths: 0 },
    { name: "Налайх", short: "Налайх", alerts: 46, visits: 6, connected: 0, calls: 7, affected: 12, deaths: 0 }
  ]
};

function loadData() {
  try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); return saved?.districts?.length ? saved : structuredClone(defaults); }
  catch { return structuredClone(defaults); }
}
let data = loadData();
const el = id => document.getElementById(id);
const number = value => new Intl.NumberFormat("mn-MN").format(Number(value) || 0);
const sum = key => data.districts.reduce((total, item) => total + (Number(item[key]) || 0), 0);
const setText = (id, text) => { el(id).textContent = text; };

function dateText(value) { return new Intl.DateTimeFormat("mn-MN", { year: "numeric", month: "long", day: "numeric" }).format(new Date(`${value}T12:00:00`)); }

function render() {
  const activeRate = data.totalDevices ? (data.activeDevices / data.totalDevices) * 100 : 0;
  const offRate = data.totalDevices ? (data.offDevices / data.totalDevices) * 100 : 0;
  setText("dateLabel", dateText(data.reportDate)); setText("revenueValue", number(data.totalDevices)); setText("activeRate", `${activeRate.toFixed(1)}%`);
  setText("activeValue", number(data.activeDevices)); setText("offValue", number(data.offDevices)); setText("alertsValue", number(sum("alerts"))); setText("visitsValue", number(sum("visits")));
  setText("activeChange", `${activeRate.toFixed(1)}% нийтээс`); setText("offChange", `${offRate.toFixed(1)}% нийтээс`);
  setText("goalPercent", `${activeRate.toFixed(1)}%`); setText("goalTarget", number(data.totalDevices)); setText("goalRemaining", number(data.offDevices));
  el("goalRing").style.background = `conic-gradient(#536dfe ${Math.min(100, activeRate) * 3.6}deg, #e8ecf5 0deg)`;
  drawChart(); renderDistrictTable();
}

function drawChart() {
  const values = data.districts.map(item => item.alerts), max = Math.max(...values, 1), top = Math.ceil(max / 50) * 50;
  el("yAxis").innerHTML = [top, top * .75, top * .5, top * .25, 0].map(value => `<span>${Math.round(value)}</span>`).join("");
  el("districtAxis").innerHTML = data.districts.map(item => `<span>${item.short}</span>`).join("");
  const w = 640, h = 212;
  const points = values.map((value, index) => ({ x: index * (w / (values.length - 1)), y: h - (value / (top * 1.08)) * h }));
  const line = points.map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ");
  el("linePath").setAttribute("d", line); el("areaPath").setAttribute("d", `${line} L ${w} ${h} L 0 ${h} Z`);
  el("chartDots").innerHTML = points.map(point => `<circle cx="${point.x}" cy="${point.y}" r="4.7" fill="#fff" stroke="#536dfe" stroke-width="3"/>`).join("");
}

function renderDistrictTable() {
  const columns = ["alerts", "visits", "connected", "calls", "affected", "deaths"];
  const titles = ["Сэрэмжлүүлэг", "Гэрээр очсон", "Холбогдсон өрх", "Угаарын дуудлага", "Өртсөн хүн", "Нас баралт"];
  const rows = data.districts.map(item => `<tr><td>${item.name}</td>${columns.map(key => `<td>${number(item[key])}</td>`).join("")}</tr>`).join("");
  const totals = columns.map(key => `<td>${number(sum(key))}</td>`).join("");
  el("districtTableWrap").innerHTML = `<table class="district-table"><thead><tr><th>Дүүрэг</th>${titles.map(title => `<th>${title}</th>`).join("")}</tr></thead><tbody>${rows}</tbody><tfoot><tr><td>Нийт</td>${totals}</tr></tfoot></table>`;
}

function openAdmin() { el("adminModal").hidden = false; document.body.style.overflow = "hidden"; el("pinInput").focus(); }
function closeAdmin() { el("adminModal").hidden = true; document.body.style.overflow = ""; }
function openEditor() {
  el("pinScreen").hidden = true; el("editorScreen").hidden = false;
  const form = el("editorScreen"); ["reportDate", "totalDevices", "activeDevices", "offDevices"].forEach(key => form.elements[key].value = data[key]);
  el("districtInputs").innerHTML = data.districts.map((item, index) => `<div class="district-edit"><strong>${item.name}</strong><div class="district-edit-grid">
    <label>Сэрэмжлүүлэг<input name="d-${index}-alerts" type="number" min="0" value="${item.alerts}" required /></label><label>Гэрээр очсон<input name="d-${index}-visits" type="number" min="0" value="${item.visits}" required /></label><label>Холбогдсон өрх<input name="d-${index}-connected" type="number" min="0" value="${item.connected}" required /></label><label>Угаарын дуудлага<input name="d-${index}-calls" type="number" min="0" value="${item.calls}" required /></label><label>Өртсөн хүн<input name="d-${index}-affected" type="number" min="0" value="${item.affected}" required /></label><label>Нас баралт<input name="d-${index}-deaths" type="number" min="0" value="${item.deaths}" required /></label>
  </div></div>`).join("");
}
function showToast() { const toast = el("toast"); toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 2600); }

el("openAdmin").addEventListener("click", openAdmin); el("closeAdmin").addEventListener("click", closeAdmin);
el("adminModal").addEventListener("click", event => { if (event.target === el("adminModal")) closeAdmin(); });
el("pinForm").addEventListener("submit", event => {
  event.preventDefault(); const pin = el("pinInput");
  if (pin.value === ADMIN_PIN) { pin.value = ""; openEditor(); return; }
  pin.setCustomValidity("Нууц код буруу байна"); pin.reportValidity(); pin.addEventListener("input", () => pin.setCustomValidity(""), { once: true });
});
el("lockAdmin").addEventListener("click", () => { el("editorScreen").hidden = true; el("pinScreen").hidden = false; });
el("closeEditor").addEventListener("click", closeAdmin);
document.addEventListener("keydown", event => { if (event.key === "Escape" && !el("adminModal").hidden) closeAdmin(); });
el("editorScreen").addEventListener("submit", event => {
  event.preventDefault(); const form = event.currentTarget;
  ["reportDate", "totalDevices", "activeDevices", "offDevices"].forEach(key => data[key] = key === "reportDate" ? form.elements[key].value : Number(form.elements[key].value));
  data.districts = data.districts.map((item, index) => ({ ...item, alerts: Number(form.elements[`d-${index}-alerts`].value), visits: Number(form.elements[`d-${index}-visits`].value), connected: Number(form.elements[`d-${index}-connected`].value), calls: Number(form.elements[`d-${index}-calls`].value), affected: Number(form.elements[`d-${index}-affected`].value), deaths: Number(form.elements[`d-${index}-deaths`].value) }));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); render(); closeAdmin(); showToast();
});
el("mobileMenu").addEventListener("click", () => document.querySelector(".sidebar").classList.toggle("open"));
render();
