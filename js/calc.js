document.addEventListener("DOMContentLoaded", () => {

    const methodSelect = document.getElementById("calcMethod");
    const wireSelect = document.getElementById("wireSize");
    const necInputs = document.getElementById("necInputs");
    const calcBtn = document.getElementById("calculateBtn");
    const clearBtn = document.getElementById("clearBtn");

    const modal = document.getElementById("resultModal");
    const closeBtn = document.querySelector(".close-btn");

    const modalDropV = document.getElementById("modalDropV");
    const modalDropPct = document.getElementById("modalDropPct");
    const modalR = document.getElementById("modalR");
    const modalX = document.getElementById("modalX");
    const modalZ = document.getElementById("modalZ");

    const mathI = document.getElementById("mathI");
    const mathL = document.getElementById("mathL");
    const mathMult = document.getElementById("mathMult");
    const formulaMult = document.getElementById("formulaMult");
    const mathZ = document.getElementById("mathZ");
    const mathResFinal = document.getElementById("mathResFinal");
    const mathPctFinal = document.getElementById("mathPctFinal");

    const NEC_DATA = [
        { label: "18 AWG", r: 3.14, x: 0.073 },
        { label: "16 AWG", r: 1.98, x: 0.068 },
        { label: "14 AWG", r: 3.1, x: 0.063 },
        { label: "12 AWG", r: 2.0, x: 0.059 },
        { label: "10 AWG", r: 1.2, x: 0.055 },
        { label: "8 AWG", r: 0.78, x: 0.052 },
        { label: "6 AWG", r: 0.49, x: 0.051 },
        { label: "4 AWG", r: 0.31, x: 0.048 },
        { label: "3 AWG", r: 0.25, x: 0.046 },
        { label: "2 AWG", r: 0.19, x: 0.045 },
        { label: "1 AWG", r: 0.15, x: 0.044 },
        { label: "1/0 AWG", r: 0.12, x: 0.043 },
        { label: "2/0 AWG", r: 0.10, x: 0.042 },
        { label: "3/0 AWG", r: 0.077, x: 0.041 },
        { label: "4/0 AWG", r: 0.062, x: 0.040 }
    ];

    const METRIC_OPTIONS = [
        { label: "1.0 mm²", val: 1.0 },
        { label: "1.5 mm²", val: 1.5 },
        { label: "2.5 mm²", val: 2.5 },
        { label: "4.0 mm²", val: 4.0 },
        { label: "6.0 mm²", val: 6.0 },
        { label: "10 mm²", val: 10.0 },
        { label: "16 mm²", val: 16.0 },
        { label: "25 mm²", val: 25.0 },
        { label: "35 mm²", val: 35.0 },
        { label: "50 mm²", val: 50.0 }
    ];

    const ASNZS_DATA = [
        { label: "1.0 mm²", r: 25.8, x: 0.119 },
        { label: "1.5 mm²", r: 15.6, x: 0.114 },
        { label: "2.5 mm²", r: 9.01, x: 0.109 },
        { label: "4.0 mm²", r: 5.61, x: 0.102 },
        { label: "6.0 mm²", r: 3.75, x: 0.097 },
        { label: "10 mm²", r: 2.23, x: 0.091 },
        { label: "16 mm²", r: 1.40, x: 0.086 },
        { label: "25 mm²", r: 0.884, x: 0.086 },
        { label: "35 mm²", r: 0.628, x: 0.083 },
        { label: "50 mm²", r: 0.478, x: 0.083 }
    ];

    function updateWireOptions() {
        const method = methodSelect.value;
        wireSelect.innerHTML = "";

        const isMetric = (method === "asnzs");

        if (isMetric) {
            METRIC_OPTIONS.forEach(optData => {
                const opt = document.createElement("option");
                opt.value = optData.val;
                opt.textContent = optData.label;
                wireSelect.appendChild(opt);
            });
            wireSelect.value = "4";
        } else {
            NEC_DATA.forEach((item, index) => {
                const opt = document.createElement("option");
                opt.value = index;
                opt.textContent = item.label;
                wireSelect.appendChild(opt);
            });
            wireSelect.value = "4";
        }

        if (method === "asnzs") {
            if (necInputs) necInputs.classList.add("hidden");
        } else {
            if (necInputs) necInputs.classList.remove("hidden");
        }
    }

    function mainCalculate() {
        const method = methodSelect.value;
        if (method === "asnzs") calculateASNZS();
        else calculateNEC();
    }

    function calculateASNZS() {

        const selectedVal = parseFloat(wireSelect.value);
        const data = ASNZS_DATA.find(d => parseFloat(d.label) === selectedVal);
        const V = parseFloat(document.getElementById("voltage").value);
        const I = parseFloat(document.getElementById("amps").value);
        const dist = parseFloat(document.getElementById("distance").value);
        const unit = document.getElementById("distUnit").value;
        const phase = document.getElementById("phase").value;
        const mat = document.getElementById("material").value;

        if (!data || !V || !I || !dist) return;

        let L_disp = (unit === "ft") ? dist * 0.3048 : dist;
        const L_km = L_disp / 1000;

        let R = data.r;
        let X = data.x;

        if (mat === "Al") R *= 1.64;

        let Z = Math.sqrt(R * R + X * X);
        if (phase.includes("dc")) Z = R;

        let mult = (phase === "3_ac") ? Math.sqrt(3) : 2;

        const vDrop = mult * I * L_km * Z;

        updateModal({
            vDrop: vDrop,
            totalV: V,
            R: R,
            X: X,
            Z: Z,
            I: I,
            L_disp: L_disp,
            mult: mult
        });
    }

    function calculateNEC() {
        const data = NEC_DATA[wireSelect.value];
        let R = data.r;
        let X = data.x;

        const V = parseFloat(document.getElementById("voltage").value);
        const I = parseFloat(document.getElementById("amps").value);
        const dist = parseFloat(document.getElementById("distance").value);
        const unit = document.getElementById("distUnit").value;
        const phase = document.getElementById("phase").value;
        const mat = document.getElementById("material").value;
        const pf = parseFloat(document.getElementById("pf").value) || 0.85;

        if (!V || !I || !dist) return;

        let L_disp = 0;
        if (unit === "mt") L_disp = dist * 3.28084;
        else L_disp = dist;

        const L_kft = L_disp / 1000;

        if (mat === "Al") R *= 1.64;

        let Z_eff = R;
        if (!phase.includes("dc")) {
            const theta = Math.acos(pf);
            Z_eff = (R * pf) + (X * Math.sin(theta));
        }

        let mult = (phase === "3_ac") ? Math.sqrt(3) : 2;

        const vDrop = mult * I * L_kft * Z_eff;

        updateModal({
            vDrop: vDrop,
            totalV: V,
            R: R,
            X: X,
            Z: Z_eff,
            I: I,
            L_disp: L_disp,
            mult: mult
        });
    }

    function animateValue(obj, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const easedProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            obj.innerHTML = (start + easedProgress * (end - start)).toFixed(2);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    function updateModal(res) {
        const percent = (res.vDrop / res.totalV) * 100;

        modalDropV.innerHTML = `<span id="animV">0.00</span> V`;

        modalDropPct.className = "badge";
        let badgeClass = "";
        let icon = "";

        if (res.vDrop >= 0) {
            badgeClass = "badge-danger";
            icon = `↓`;
        } else {
            badgeClass = "badge-success";
            icon = `↑`;
        }

        modalDropPct.classList.add(badgeClass);
        modalDropPct.innerHTML = `${icon} <span id="animPct">0.00</span> %`;
        modalDropPct.style.color = "";

        animateValue(document.getElementById("animV"), 0, res.vDrop, 1500);
        animateValue(document.getElementById("animPct"), 0, Math.abs(percent), 1500);

        setTimeout(() => {
            modalDropPct.classList.add("badge-visible");
        }, 1500);

        modalR.innerHTML = res.R.toFixed(4) + ` <span class="unit">Ω</span>`;
        modalX.innerHTML = res.X.toFixed(4) + ` <span class="unit">Ω</span>`;
        modalZ.innerHTML = res.Z.toFixed(4) + ` <span class="unit">Ω</span>`;

        mathI.textContent = res.I;
        mathL.textContent = res.L_disp.toFixed(1);

        const multDisplay = res.mult.toFixed(3).replace(/[.]?0+$/, "");
        mathMult.textContent = multDisplay;
        formulaMult.textContent = res.mult === 2 ? "2" : "√3";

        mathZ.textContent = res.Z.toFixed(4);
        mathResFinal.textContent = res.vDrop.toFixed(2) + " V";
        mathPctFinal.innerHTML = `${percent.toFixed(2)} <span class="unit" style="font-size: 0.8em">%</span>`;

        modal.classList.add("active");
        document.body.classList.add("no-scroll");
    }

    if (methodSelect) {
        methodSelect.addEventListener("change", () => {
            updateWireOptions();
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener("click", () => {
            document.getElementById("voltage").value = "120";
            document.getElementById("amps").value = "10";
            document.getElementById("distance").value = "30";
            document.getElementById("distUnit").value = "ft";
            updateWireOptions();
        });
    }

    if (calcBtn) calcBtn.addEventListener("click", mainCalculate);

    if (closeBtn) {
        closeBtn.addEventListener("click", () => {
            modal.classList.remove("active");
            document.body.classList.remove("no-scroll");
        });
    }

    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) {
                modal.classList.remove("active");
                document.body.classList.remove("no-scroll");
            }
        });
    }

    const card = document.querySelector(".calculator-card");
    let ticking = false;
    window.addEventListener("scroll", () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                if (card && window.scrollY < 600) {
                    const speed = -0.15;
                    card.style.transform = `translateY(${window.scrollY * speed}px)`;
                }
                ticking = false;
            });
            ticking = true;
        }
    });

    if (wireSelect) updateWireOptions();

    const faqQuestions = document.querySelectorAll(".faq-question");

    faqQuestions.forEach((question) => {
        question.addEventListener("click", () => {
            const item = question.parentElement;
            const answer = item.querySelector(".faq-answer");

            const isOpen = item.classList.contains("active");
            // READ: Get height before any class mutations
            const contentHeight = answer.scrollHeight;

            document.querySelectorAll(".faq-item").forEach((otherItem) => {
                otherItem.classList.remove("active");
                const otherAnswer = otherItem.querySelector(".faq-answer");
                if (otherAnswer) otherAnswer.style.maxHeight = null;
            });

            if (!isOpen) {
                item.classList.add("active");
                // WRITE: Apply height from previously read value
                answer.style.maxHeight = contentHeight + "px";
            }
        });
    });
});