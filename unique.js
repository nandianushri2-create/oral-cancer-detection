const pic = document.querySelector(".hero-pic");
if (pic) {
    const lens = document.createElement("i");
    lens.className = "lens";
    pic.appendChild(lens);
    const move = e => {
        const r = pic.getBoundingClientRect();
        lens.style.left = e.clientX - r.left + "px";
        lens.style.top = e.clientY - r.top + "px";
    };
    pic.addEventListener("pointermove", move);
    pic.addEventListener("pointerdown", move);
}

document.querySelectorAll(".learn-card, .upload-card, .more-card, .history-card, .feedback-card").forEach(card => {
    card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - r.left + "px");
        card.style.setProperty("--my", e.clientY - r.top + "px");
    });
});

const bar = document.createElement("div");
bar.id = "heatbar";
document.body.appendChild(bar);
addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
}, { passive: true });