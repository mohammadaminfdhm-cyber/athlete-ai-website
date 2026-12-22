
document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // 1. ATHLETE AI SETTINGS
    // ==========================================

    const API_URL = "https://athlete-ai-backend-z8yf.onrender.com";

    const body = document.body;

    const menuButton = document.getElementById("menuButton");
    const navigation = document.getElementById("navigation");
    const themeButton = document.getElementById("themeButton");

    const progressBar = document.getElementById("progressBar");
    const backTop = document.getElementById("backTop");

    const videoInput = document.getElementById("videoInput");
    const fileResult = document.getElementById("fileResult");

    const calculateButton = document.getElementById("calculate");

    let selectedVideo = null;

    // ==========================================
    // 2. HELPERS
    // ==========================================

    function createElement(tag, text, styles = {}) {

        const element = document.createElement(tag);

        if (text !== undefined && text !== null) {
            element.textContent = text;
        }

        Object.assign(element.style, styles);

        return element;
    }

    function createGrid() {

        return createElement("div", null, {
            display: "grid",
            gridTemplateColumns:
                "repeat(auto-fit,minmax(min(100%,210px),1fr))",
            gap: "14px"
        });

    }

    function createSection(title, description) {

        const section = createElement("section", null, {
            marginTop: "24px",
            padding: "20px",
            borderRadius: "18px",
            background: "linear-gradient(145deg,#17263b,#101a2b)",
            border: "1px solid rgba(125,211,252,0.17)",
            color: "#f8fafc"
        });

        section.appendChild(
            createElement("h3", title, {
                fontSize: "20px",
                fontWeight: "800",
                color: "#7dd3fc",
                margin: "0 0 10px"
            })
        );

        if (description) {

            section.appendChild(
                createElement("p", description, {
                    color: "#cbd5e1",
                    fontSize: "13px",
                    lineHeight: "2",
                    marginBottom: "18px"
                })
            );

        }

        return section;
    }

    function createInfoCard(title, value, description) {

        const card = createElement("div", null, {
            padding: "17px",
            borderRadius: "15px",
            background: "rgba(255,255,255,0.055)",
            border: "1px solid rgba(125,211,252,0.15)",
            minWidth: "0"
        });

        card.appendChild(
            createElement("strong", title, {
                display: "block",
                color: "#7dd3fc",
                fontSize: "13px",
                marginBottom: "10px"
            })
        );

        card.appendChild(
            createElement("div", value, {
                color: "#ffffff",
                fontSize: "25px",
                fontWeight: "800",
                marginBottom: "9px",
                overflowWrap: "anywhere"
            })
        );

        card.appendChild(
            createElement("p", description, {
                color: "#cbd5e1",
                fontSize: "12px",
                lineHeight: "1.9",
                margin: "0"
            })
        );

        return card;
    }

    function createDownloadLink(title, url) {

        if (!url) return null;

        const link = document.createElement("a");

        link.href = API_URL + url;
        link.textContent = title;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        link.className = "primary-button";

        Object.assign(link.style, {
            display: "inline-block",
            padding: "12px 18px",
            margin: "5px",
            borderRadius: "11px",
            textDecoration: "none",
            textAlign: "center",
            cursor: "pointer"
        });

        return link;
    }

    function setStatus(message, type = "normal") {

        if (!analysisStatus) return;

        analysisStatus.textContent = message;

        const styles = {

            success: {
                background: "#d9fbe5",
                color: "#126b38"
            },

            error: {
                background: "#ffe4e4",
                color: "#a32020"
            },

            normal: {
                background: "rgba(125,211,252,0.10)",
                color: "#7dd3fc"
            }

        };

        Object.assign(
            analysisStatus.style,
            styles[type]
        );

    }

    // ==========================================
    // 3. MOBILE MENU
    // ==========================================

    if (menuButton && navigation) {

        menuButton.addEventListener("click", function () {

            navigation.classList.toggle("open");

            menuButton.textContent =
                navigation.classList.contains("open") ? "×" : "☰";

        });

        navigation.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", function () {

                navigation.classList.remove("open");
                menuButton.textContent = "☰";

            });

        });

    }

    // ==========================================
    // 4. DARK MODE
    // ==========================================

    if (themeButton) {

        try {

            if (localStorage.getItem("athleteTheme") === "dark") {
                body.classList.add("dark");
            }

        } catch (error) {}

        themeButton.addEventListener("click", function () {

            body.classList.toggle("dark");

            try {

                localStorage.setItem(
                    "athleteTheme",
                    body.classList.contains("dark") ? "dark" : "light"
                );

            } catch (error) {}

        });

    }

    // ==========================================
    // 5. ANGLE CALCULATOR
    // ==========================================

    if (calculateButton) {

        calculateButton.addEventListener("click", function () {

            const ids = ["ax", "ay", "bx", "by", "cx", "cy"];
            const points = {};

            for (const id of ids) {

                const element = document.getElementById(id);

                if (!element || element.value.trim() === "") {

                    angleError("لطفاً تمام مختصات را وارد کنید.");
                    return;

                }

                points[id] = Number(element.value);

                if (!Number.isFinite(points[id])) {

                    angleError("مختصات واردشده معتبر نیست.");
                    return;

                }

            }

            const x1 = points.ax - points.bx;
            const y1 = points.ay - points.by;

            const x2 = points.cx - points.bx;
            const y2 = points.cy - points.by;

            const dot = x1 * x2 + y1 * y2;

            const len1 = Math.hypot(x1, y1);
            const len2 = Math.hypot(x2, y2);

            if (len1 === 0 || len2 === 0) {

                angleError("دو نقطه نباید مختصات یکسان داشته باشند.");
                return;

            }

            const cosine = Math.max(
                -1,
                Math.min(1, dot / (len1 * len2))
            );

            const angle =
                Math.acos(cosine) * 180 / Math.PI;

            const result = document.getElementById("angleResult");
            const message = document.getElementById("angleMessage");

            if (result) {
                result.textContent = angle.toFixed(2) + "°";
            }

            if (message) {

                message.textContent =
                    angle < 90 ? "زاویه حاد" :
                    Math.abs(angle - 90) < 0.01
                        ? "زاویه قائمه"
                        : "زاویه منفرجه";

            }

        });

    }

    function angleError(message) {

        const result = document.getElementById("angleResult");
        const output = document.getElementById("angleMessage");

        if (result) result.textContent = "—";
        if (output) output.textContent = message;

    }

    // ==========================================
    // 6. ANALYSIS INTERFACE
    // ==========================================

    let analysisButton = null;
    let analysisStatus = null;
    let analysisResult = null;
    let movementSelect = null;

    if (videoInput) {

        const uploadCard = videoInput.closest(".tool-card");

        videoInput.accept = ".mp4,.mov,.avi,.m4v";

        const controls = document.createElement("div");

        controls.style.marginTop = "18px";

        controls.innerHTML = `
            <label style="
                display:block;
                margin-bottom:8px;
                font-weight:bold;
            ">
                نوع حرکت ورزشی
            </label>

            <select id="movementLabel" style="
                width:100%;
                padding:12px;
                border-radius:10px;
                border:1px solid #999;
                margin-bottom:12px;
                font-family:inherit;
            ">
                <option value="نامشخص">انتخاب نوع حرکت</option>
                <option value="اسکوات">اسکوات</option>
                <option value="لانج">لانج</option>
                <option value="پرش">پرش</option>
                <option value="حرکت ورزشی دیگر">حرکت دیگر</option>
            </select>

            <button id="analyzeButton"
                class="primary-button full-button"
                type="button">
                شروع تحلیل هوشمند
            </button>

            <div id="analysisStatus" style="
                margin-top:15px;
                padding:12px;
                border-radius:10px;
                background:rgba(125,211,252,0.10);
                color:#7dd3fc;
                line-height:1.9;
            ">
                در انتظار انتخاب ویدئو
            </div>

            <div id="analysisResult" style="
                margin-top:18px;
            "></div>
        `;

        if (fileResult) {

            fileResult.insertAdjacentElement(
                "afterend",
                controls
            );

        } else if (uploadCard) {

            uploadCard.appendChild(controls);

        }

        analysisButton =
            document.getElementById("analyzeButton");

        analysisStatus =
            document.getElementById("analysisStatus");

        analysisResult =
            document.getElementById("analysisResult");

        movementSelect =
            document.getElementById("movementLabel");

    }

    // ==========================================
    // 7. SERVER CONNECTION
    // ==========================================

    async function checkServer() {

        if (!analysisStatus) return;

        try {

            const response = await fetch(
                API_URL + "/api/status"
            );

            if (!response.ok) {
                throw new Error("Server error");
            }

            const data = await response.json();

            // پاسخ واقعی api_server.py
            if (data.engine && data.model) {

                setStatus(
                    "اتصال برقرار است؛ سامانه آماده تحلیل ویدئو است.",
                    "success"
                );

            } else {

                setStatus(
                    "سرور روشن است، اما موتور یا مدل آماده نیست.",
                    "error"
                );

            }

        } catch (error) {

            setStatus(
                "اتصال به Python برقرار نیست. سرور را بررسی کنید.",
                "error"
            );

        }

    }

    checkServer();

    // ==========================================
    // 8. VIDEO SELECTION
    // ==========================================

    if (videoInput) {

        videoInput.addEventListener("change", function () {

            selectedVideo = videoInput.files[0] || null;

            if (!selectedVideo) {

                if (fileResult) {
                    fileResult.textContent =
                        "هنوز ویدئویی انتخاب نشده است.";
                }

                return;

            }

            const allowed = [
                ".mp4",
                ".mov",
                ".avi",
                ".m4v"
            ];

            const extension =
                "." + selectedVideo.name.split(".").pop().toLowerCase();

            if (!allowed.includes(extension)) {

                selectedVideo = null;
                videoInput.value = "";

                if (fileResult) {
                    fileResult.textContent =
                        "فرمت این ویدئو پشتیبانی نمی‌شود.";
                }

                return;

            }

            if (selectedVideo.size > 200 * 1024 * 1024) {

                selectedVideo = null;
                videoInput.value = "";

                if (fileResult) {
                    fileResult.textContent =
                        "حجم ویدئو نباید بیشتر از ۲۰۰ مگابایت باشد.";
                }

                return;

            }

            const size = (
                selectedVideo.size / (1024 * 1024)
            ).toFixed(2);

            if (fileResult) {

                fileResult.textContent =
                    "فایل انتخاب‌شده: " +
                    selectedVideo.name +
                    " | حجم: " + size + " MB";

            }

            if (analysisResult) {
                analysisResult.innerHTML = "";
            }

            setStatus(
                "ویدئو انتخاب شده و آماده تحلیل است.",
                "success"
            );

        });

    }

    // ==========================================
    // 9. SEND VIDEO TO PYTHON
    // ==========================================

    if (analysisButton) {

        analysisButton.addEventListener("click", async function () {

            if (!selectedVideo) {

                setStatus(
                    "ابتدا یک ویدئو انتخاب کنید.",
                    "error"
                );

                return;

            }

            const formData = new FormData();

            // بسیار مهم: نام فیلد باید file باشد.
            formData.append("file", selectedVideo);

            analysisButton.disabled = true;

            analysisButton.textContent =
                "در حال تحلیل ویدئو...";

            setStatus(
                "ویدئو به موتور هوش مصنوعی ارسال شد. لطفاً صبر کنید.",
                "normal"
            );

            analysisResult.innerHTML = "";

            try {

                const response = await fetch(
                    API_URL + "/api/analyze",
                    {
                        method: "POST",
                        body: formData
                    }
                );

                const data = await response.json();

                if (!response.ok) {

                    throw new Error(
                        data.detail || "تحلیل ویدئو ناموفق بود."
                    );

                }

                if (!data.success) {

                    throw new Error(
                        data.message || "تحلیل موفق نبود."
                    );

                }

                setStatus(
                    "تحلیل با موفقیت انجام شد! گزارش آماده است.",
                    "success"
                );

                showResults(data);

            } catch (error) {

                setStatus(
                    "خطا در تحلیل: " + error.message,
                    "error"
                );

            } finally {

                analysisButton.disabled = false;

                analysisButton.textContent =
                    "شروع تحلیل هوشمند";

            }

        });

    }

    // ==========================================
    // 10. DISPLAY ANALYSIS RESULTS
    // ==========================================

    function showResults(data) {

        if (!analysisResult) return;

        analysisResult.innerHTML = "";

        const statistics = data.statistics || {};
        const files = data.files || {};

        analysisResult.appendChild(
            createElement(
                "h2",
                "گزارش تحلیل حرکت ورزشکار",
                {
                    color: "#ffffff",
                    fontSize: "25px",
                    fontWeight: "900",
                    margin: "25px 0 12px"
                }
            )
        );

        analysisResult.appendChild(
            createElement(
                "p",
                "نتایج واقعی استخراج‌شده از ویدئوی شما در ادامه نمایش داده می‌شوند.",
                {
                    color: "#cbd5e1",
                    lineHeight: "2",
                    fontSize: "14px"
                }
            )
        );

        // ======================================
        // BASIC INFORMATION
        // ======================================

        const basicSection = createSection(
            "اطلاعات ویدئو",
            "مشخصات کلی ویدئوی تحلیل‌شده."
        );

        const basicGrid = createGrid();

        basicGrid.appendChild(
            createInfoCard(
                "نام ویدئو",
                data.video_name || "نامشخص",
                "نام فایل ارسال‌شده."
            )
        );

        basicGrid.appendChild(
            createInfoCard(
                "تعداد فریم‌ها",
                data.frame_count ?? "نامشخص",
                "تعداد تصاویر پردازش‌شده."
            )
        );

        basicGrid.appendChild(
            createInfoCard(
                "تعداد لانج‌ها",
                data.lunge_count ?? 0,
                "تعداد لانج‌های شناسایی‌شده توسط موتور تحلیل."
            )
        );

        basicGrid.appendChild(
            createInfoCard(
                "شناسه تحلیل",
                data.analysis_id || "نامشخص",
                "شناسه اختصاصی این گزارش."
            )
        );

        basicSection.appendChild(basicGrid);

        analysisResult.appendChild(basicSection);

        // ======================================
        // KNEE STATISTICS
        // ======================================

        const statsSection = createSection(
            "آمار زاویه زانو",
            "آمار محاسبه‌شده از داده‌های واقعی موتور Python."
        );

        const statsGrid = createGrid();

        if (statistics.average !== undefined) {

            statsGrid.appendChild(
                createInfoCard(
                    "میانگین زاویه",
                    Number(statistics.average).toFixed(2) + "°",
                    "میانگین مقادیر معتبر ثبت‌شده."
                )
            );

            statsGrid.appendChild(
                createInfoCard(
                    "کمترین زاویه",
                    Number(statistics.minimum).toFixed(2) + "°",
                    "کمترین زاویه ثبت‌شده."
                )
            );

            statsGrid.appendChild(
                createInfoCard(
                    "بیشترین زاویه",
                    Number(statistics.maximum).toFixed(2) + "°",
                    "بیشترین زاویه ثبت‌شده."
                )
            );

            statsGrid.appendChild(
                createInfoCard(
                    "تعداد داده معتبر",
                    statistics.count ?? 0,
                    "تعداد مقادیر معتبر مورد استفاده در محاسبه."
                )
            );

            statsSection.appendChild(statsGrid);

            statsSection.appendChild(
                createElement(
                    "p",
                    "ستون آماری استفاده‌شده: " +
                    (statistics.column || "نامشخص"),
                    {
                        color: "#94a3b8",
                        marginTop: "15px",
                        fontSize: "12px"
                    }
                )
            );

        } else {

            statsSection.appendChild(
                createElement(
                    "p",
                    "آمار زاویه زانو در پاسخ سرور موجود نیست.",
                    { color: "#fca5a5" }
                )
            );

        }

        analysisResult.appendChild(statsSection);

        // ======================================
        // REAL CHART IMAGE
        // ======================================

        const chartSection = createSection(
            "نمودار تغییرات زاویه",
            "نمودار تولیدشده توسط موتور تحلیل Python."
        );

        if (files.chart) {

            const chartImage = document.createElement("img");

            chartImage.src =
                API_URL + files.chart + "?t=" + Date.now();

            chartImage.alt = "نمودار تغییرات زاویه زانو";

            chartImage.loading = "lazy";

            Object.assign(chartImage.style, {
                display: "block",
                width: "100%",
                maxWidth: "850px",
                margin: "15px auto",
                borderRadius: "14px",
                background: "#ffffff",
                padding: "8px"
            });

            chartImage.onerror = function () {

                chartSection.appendChild(
                    createElement(
                        "p",
                        "تصویر نمودار بارگذاری نشد.",
                        { color: "#fca5a5" }
                    )
                );

            };

            chartSection.appendChild(chartImage);

        } else {

            chartSection.appendChild(
                createElement(
                    "p",
                    "فایل نمودار در پاسخ سرور موجود نیست.",
                    { color: "#fca5a5" }
                )
            );

        }

        analysisResult.appendChild(chartSection);

        // ======================================
        // PROCESSED VIDEO
        // ======================================

        if (files.video) {

            const videoSection = createSection(
                "ویدئوی پردازش‌شده",
                "ویدئوی خروجی اسکلت‌بندی و تحلیل حرکت."
            );

            const video = document.createElement("video");

            video.controls = true;
            video.playsInline = true;
            video.preload = "metadata";

            video.src = API_URL + files.video;

            Object.assign(video.style, {
                width: "100%",
                maxHeight: "480px",
                background: "#000000",
                borderRadius: "16px",
                display: "block"
            });

            videoSection.appendChild(video);

            videoSection.appendChild(
                createElement(
                    "p",
                    "برای مشاهده ویدئو از دکمه پخش استفاده کنید.",
                    {
                        color: "#cbd5e1",
                        fontSize: "12px",
                        marginTop: "10px"
                    }
                )
            );

            analysisResult.appendChild(videoSection);

        }

        // ======================================
        // DOWNLOAD FILES
        // ======================================

        const downloadSection = createSection(
            "دانلود خروجی‌های تحلیل",
            "فایل‌های تولیدشده توسط ATHLETE AI را دریافت کنید."
        );

        const downloadItems = [
            {
                title: "دانلود گزارش PDF",
                url: files.pdf
            },
            {
                title: "دانلود اطلاعات زاویه‌ها CSV",
                url: files.angles
            },
            {
                title: "دانلود اطلاعات لانج‌ها CSV",
                url: files.lunges
            },
            {
                title: "دانلود نمودار PNG",
                url: files.chart
            },
            {
                title: "دانلود ویدئوی تحلیل‌شده",
                url: files.video
            }
        ];

        downloadItems.forEach(item => {

            const link = createDownloadLink(
                item.title,
                item.url
            );

            if (link) {
                downloadSection.appendChild(link);
            }

        });

        if (!downloadSection.querySelector("a")) {

            downloadSection.appendChild(
                createElement(
                    "p",
                    "فایل قابل دانلودی دریافت نشد.",
                    { color: "#fca5a5" }
                )
            );

        }

        analysisResult.appendChild(downloadSection);

        // ======================================
        // INTERPRETATION
        // ======================================

        const interpretation = createSection(
            "راهنمای تفسیر نتایج",
            "برای درک بهتر اعداد این نکات را در نظر بگیرید."
        );

        const notes = [
            "میانگین زاویه، نمای کلی تغییرات زاویه در ویدئو را نشان می‌دهد.",
            "کمینه و بیشینه، محدوده مقادیر ثبت‌شده را مشخص می‌کنند.",
            "تعداد لانج‌ها تعداد رویدادهای شناسایی‌شده توسط الگوریتم است.",
            "تفاوت زاویه‌ها به‌تنهایی به معنی آسیب یا مشکل حرکتی نیست.",
            "کیفیت ویدئو و زاویه دوربین می‌توانند بر دقت تشخیص اثر بگذارند."
        ];

        notes.forEach(note => {

            interpretation.appendChild(
                createElement(
                    "p",
                    "• " + note,
                    {
                        color: "#cbd5e1",
                        lineHeight: "2",
                        fontSize: "13px",
                        margin: "8px 0"
                    }
                )
            );

        });

        analysisResult.appendChild(interpretation);

        // ======================================
        // FINAL NOTE
        // ======================================

        const finalNote = createElement("div", null, {
            marginTop: "22px",
            padding: "17px",
            borderRadius: "14px",
            background: "rgba(245,158,11,0.09)",
            border: "1px solid rgba(245,158,11,0.25)"
        });

        finalNote.appendChild(
            createElement(
                "strong",
                "نکته مهم",
                {
                    display: "block",
                    color: "#fbbf24",
                    marginBottom: "8px"
                }
            )
        );

        finalNote.appendChild(
            createElement(
                "p",
                "این گزارش بر اساس اندازه‌گیری تخمینی نقاط بدن در تصاویر تهیه شده است. نتایج برای بررسی ورزشی و آموزشی هستند و به‌تنهایی تشخیص پزشکی محسوب نمی‌شوند.",
                {
                    color: "#e2e8f0",
                    fontSize: "12px",
                    lineHeight: "2",
                    margin: "0"
                }
            )
        );

        analysisResult.appendChild(finalNote);

    }

    // ==========================================
    // 11. PRINT REPORT
    // ==========================================

    const printButton = document.getElementById("printButton");

    if (printButton) {

        printButton.addEventListener("click", function () {
            window.print();
        });

    }

    // ==========================================
    // 12. DOWNLOAD SUMMARY BUTTON
    // ==========================================

    const downloadSummary =
        document.getElementById("downloadSummary");

    if (downloadSummary) {

        downloadSummary.addEventListener("click", function () {

            const pdfLink = analysisResult
                ? analysisResult.querySelector(
                    'a[href*="_report.pdf"]'
                )
                : null;

            if (pdfLink) {

                window.open(
                    pdfLink.href,
                    "_blank",
                    "noopener"
                );

            } else {

                alert(
                    "ابتدا یک ویدئو را تحلیل کنید تا گزارش PDF ساخته شود."
                );

            }

        });

    }

    // ==========================================
    // 13. YEAR
    // ==========================================

    const year = document.getElementById("year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

    // ==========================================
    // 14. SCROLL PROGRESS
    // ==========================================

    function updateScroll() {

        const height =
            document.documentElement.scrollHeight -
            window.innerHeight;

        const percent = height > 0
            ? window.scrollY / height * 100
            : 0;

        if (progressBar) {
            progressBar.style.width = percent + "%";
        }

        if (backTop) {
            backTop.classList.toggle(
                "show",
                window.scrollY > 400
            );
        }

    }

    window.addEventListener("scroll", updateScroll);

    updateScroll();

    // ==========================================
    // 15. BACK TO TOP
    // ==========================================

    if (backTop) {

        backTop.addEventListener("click", function () {

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });

    }

    // ==========================================
    // 16. READY
    // ==========================================

    console.log(
        "ATHLETE AI loaded successfully."
    );

});
