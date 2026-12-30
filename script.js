const API_URL = "http://127.0.0.1:5000/predict";
const DEMO_MODE = true; // set to false once your backend is running
const $ = id => document.getElementById(id);
let file = null, history = [];
try { history = JSON.parse(localStorage.getItem("deepMorphHistory")) || []; } catch { }

function render() {
    const rows = history.map(h => `<div class="notification-item"><div><strong></strong><span>${new Date(h.time).toLocaleString()}</span></div></div>`).join("");
    [["historyList", "No detections yet."], ["notificationList", "No notifications yet."]].forEach(([id, empty]) => {
        $(id).innerHTML = rows || `<div class="history-empty"><p>${empty}</p></div>`;
        $(id).querySelectorAll("strong").forEach((el, i) => el.textContent = history[i].label);
    });
    $("scanCount").textContent = history.length;
    $("lastActivity").textContent = history[0] ? new Date(history[0].time).toLocaleDateString() : "No activity";
}
function save() {
    try { localStorage.setItem("deepMorphHistory", JSON.stringify(history)); } catch { }
    render();
}

$("tissueImage").onchange = e => {
    file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    ["uploadedTissue", "resultTissueImage", "base"].forEach(id => $(id).src = url);
    $("uploadedTissue").classList.remove("fade-out");
    $("uploadedTissue").classList.add("show");
    $("scannerPlaceholder").style.display = "none";
    $("analysisResult").style.display = "none";
    $("selectedFile").textContent = file.name;
    $("scanStatus").textContent = "Image ready";
    $("detectButton").disabled = false;
};

function demo() {
    const c = document.createElement("canvas");
    c.width = c.height = 300;
    const x = c.getContext("2d"), g = x.createRadialGradient(170, 130, 10, 170, 130, 150);
    g.addColorStop(0, "red"); g.addColorStop(.5, "yellow"); g.addColorStop(1, "blue");
    x.fillStyle = g; x.fillRect(0, 0, 300, 300);
    return { label: "Demo sample, not a real result", confidence: 0.999, heatmap: c.toDataURL() };
}

$("detectButton").onclick = async () => {
    $("detectButton").disabled = $("tissueImage").disabled = true;
    $("scannerArea").classList.add("scanning");
    $("scanStatus").textContent = "Analyzing...";
    try {
        let d;
        if (DEMO_MODE) {
            await new Promise(r => setTimeout(r, 4000));
            d = demo();
        } else {
            const body = new FormData();
            body.append("image", file);
            const res = await fetch(API_URL, { method: "POST", body });
            if (!res.ok) throw new Error(res.status);
            d = await res.json();
        }
        const pct = (d.confidence * 100).toFixed(1) + "%";
        $("resultDisease").textContent = d.label;
        $("dFile").textContent = file.name;
        $("dSize").textContent = $("base").naturalWidth + " × " + $("base").naturalHeight + " px";
        $("dTime").textContent = new Date().toLocaleString();
        $("dMode").textContent = DEMO_MODE ? "Demo (no model)" : "Model";
        $("resultDescription").textContent = "See the heatmap for the regions the model used. Ask a doctor about any health concern.";
        $("resultConfidence").textContent = DEMO_MODE ? pct + " (sample)" : pct;
        $("resultProgress").style.width = pct;
        $("heat").src = d.heatmap;
        $("heat").style.opacity = $("opacity").value / 100;
        $("analysisResult").style.display = "block";
        $("scanStatus").textContent = "Analysis complete";
        // fade the image out of the scanner, then bring the result into view
        $("uploadedTissue").classList.add("fade-out");
        await new Promise(r => setTimeout(r, 500));
        $("uploadedTissue").classList.remove("show");
        $("scannerPlaceholder").style.display = "";
        $("scannerArea").classList.remove("scanning");
        $("analysisResult").scrollIntoView({ behavior: "smooth", block: "start" });
        $("tissueImage").value = "";
        $("selectedFile").textContent = "No image selected";
        file = null;
        history.unshift({ label: d.label, time: Date.now() });
        history = history.slice(0, 20);
        save();
    } catch {
        $("scanStatus").textContent = "Couldn't reach the backend";
    }
    $("scannerArea").classList.remove("scanning");
    $("tissueImage").disabled = false;
    $("detectButton").disabled = !file;
};
$("opacity").oninput = e => $("heat").style.opacity = e.target.value / 100;
$("clearHistory").onclick = () => { history = []; save(); };

[["profileBtn", "profile"], ["notificationBtn", "notification"]].forEach(([btn, name]) => {
    const toggle = on => [name + "Panel", name + "Overlay"].forEach(id => $(id).classList.toggle("active", on));
    $(btn).onclick = () => toggle(true);
    $(name + "Close").onclick = $(name + "Overlay").onclick = () => toggle(false);
});

const slides = [["asset/slide-causes.jpg", "Causes", "Tobacco, areca nut (supari) and alcohol raise the risk."], ["asset/slide-signs.jpg", "Signs", "A sore, patch or lump lasting over two weeks needs a check."], ["asset/slide-check.jpg", "Early Check", "Found early, oral cancer is much easier to treat."]];
const dots = document.querySelectorAll(".Vision-dot");
let n = 0;
function show(i) {
    n = i;
    [$("VisionImage").src, $("VisionName").textContent, $("VisionDescription").textContent] = slides[i];
    $("VisionImage").alt = slides[i][1];
    $("VisionCounter").textContent = "0" + (i + 1);
    dots.forEach((d, k) => d.classList.toggle("active", k === i));
}
dots.forEach((d, i) => d.onclick = () => show(i));
setInterval(() => show((n + 1) % 3), 4000);

const stars = document.querySelectorAll("#stars i");
stars.forEach((s, i) => s.onclick = () => stars.forEach((t, k) => t.className = (k <= i ? "fa-solid" : "fa-regular") + " fa-star"));
$("feedbackForm").onsubmit = e => {
    e.preventDefault();
    e.target.querySelector("button").textContent = "Thanks! (demo: not sent)";
    $("feedback").value = "";
};
render();

// Blurred bacteria and virus icons drifting across the whole background
const bg = document.querySelector(".background");
bg.querySelectorAll(".floating-icon").forEach(el => el.remove());
for (let i = 0; i < 16; i++) {
    const g = document.createElement("span");
    g.className = "germ";
    g.textContent = ["🔬", "🦠", "🧪", "🧬", "🧫", "🤖"][i % 6];
    g.style.left = (i % 4) * 25 + Math.random() * 18 + "%";
    g.style.top = Math.floor(i / 4) * 25 + Math.random() * 18 + "%";
    g.style.fontSize = 28 + Math.random() * 40 + "px";
    g.style.animationDuration = 10 + Math.random() * 10 + "s";
    g.style.animationDelay = -Math.random() * 10 + "s";
    bg.appendChild(g);
}

$("enterBtn").onclick = () => $("welcome").classList.add("gone");

$("reportBtn").onclick = () => {
    const text = ["DeepMorph report (educational use only, not a diagnosis)", "",
        "Prediction: " + $("resultDisease").textContent,
        "Confidence: " + $("resultConfidence").textContent,
        "File: " + $("dFile").textContent,
        "Image size: " + $("dSize").textContent,
        "Analyzed: " + $("dTime").textContent,
        "Mode: " + $("dMode").textContent].join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    link.download = "deepmorph-report.txt";
    link.click();
};