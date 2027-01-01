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

    let movementChart = null;
    let selectedVideo = null;

    // ==========================================
    // 2. MOBILE MENU
    // ==========================================

    if (menuButton && navigation) {

        menuButton.addEventListener("click", function () {
            navigation.classList.toggle("open");
            navigation.classList.toggle("active");

            const isOpen =
                navigation.classList.contains("open") ||
                navigation.classList.contains("active");

            menuButton.textContent = isOpen ? "×" : "☰";
            menuButton.setAttribute("aria-expanded", String(isOpen));
        });
    }

    function closeMenu() {
        if (!menuButton || !navigation) {
            return;
        }
        navigation.classList.remove("open", "active");
        menuButton.textContent = "☰";
        menuButton.setAttribute("aria-expanded", "false");
    }

    if (navigation) {
        navigation.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", closeMenu);
        });
    }

    // ==========================================
    // 3. THEME
    // ==========================================

    if (themeButton) {

        try {
            const savedTheme = localStorage.getItem("athleteTheme");

            if (savedTheme === "light") {
                body.classList.add("light-theme");
            }
        } catch (error) {}

        themeButton.addEventListener("click", function () {

            body.classList.toggle("light-theme");

            applyChartTheme();

            try {
                localStorage.setItem(
                    "athleteTheme",
                    body.classList.contains("light-theme")
                        ? "light"
                        : "dark"
                );
            } catch (error) {}

        });
    }

    // ==========================================
    // 4. ANGLE CALCULATOR
    // ==========================================

    const calculateButton = document.getElementById("calculate");

    if (calculateButton) {

        calculateButton.addEventListener("click", function () {

            const ids = ["ax", "ay", "bx", "by", "cx", "cy"];
            const p = {};

            for (const id of ids) {

                const element = document.getElementById(id);

                if (!element || element.value.trim() === "") {
                    angleError("تمام مختصات را وارد کن.");
                    return;
                }

                p[id] = Number(element.value);

                if (!Number.isFinite(p[id])) {
                    angleError("مختصات معتبر نیست.");
                    return;
                }
            }

            const x1 = p.ax - p.bx;
            const y1 = p.ay - p.by;

            const x2 = p.cx - p.bx;
            const y2 = p.cy - p.by;

            const dot = x1 * x2 + y1 * y2;

            const len1 = Math.hypot(x1, y1);
            const len2 = Math.hypot(x2, y2);

            if (len1 === 0 || len2 === 0) {
                angleError("دو نقطه نباید یکسان باشند.");
                return;
            }

            const cosine = Math.max(
                -1,
                Math.min(1, dot / (len1 * len2))
            );

            const angle = Math.acos(cosine) * 180 / Math.PI;

            const result = document.getElementById("angleResult");
            const message = document.getElementById("angleMessage");

            if (result) {
                result.textContent = angle.toFixed(2) + "°";
            }

            if (message) {
                message.textContent =
                    angle < 90 ? "زاویه حاد" :
                    Math.abs(angle - 90) < 0.01 ? "زاویه قائمه" :
                    "زاویه منفرجه";
            }
        });
    }

    function angleError(message) {

        const result = document.getElementById("angleResult");
        const messageElement = document.getElementById("angleMessage");

        if (result) result.textContent = "—";
        if (messageElement) messageElement.textContent = message;
    }

    // ==========================================
    // 5. MOVEMENT CHART
    // ==========================================

    const chartCanvas = document.getElementById("movementChart");

    // Chart colors follow the current theme
    function cssVar(name) {
        return getComputedStyle(document.body).getPropertyValue(name).trim();
    }

    function applyChartTheme() {

        if (!movementChart) {
            return;
        }

        const green = cssVar("--green");
        const muted = cssVar("--muted");
        const line = cssVar("--line");
        const dataset = movementChart.data.datasets[0];

        dataset.borderColor = green;
        dataset.pointBackgroundColor = green;
        dataset.backgroundColor = green + "1f";

        movementChart.options.plugins.legend.labels.color = muted;

        ["x", "y"].forEach(axis => {
            const scale = movementChart.options.scales[axis];
            scale.ticks.color = muted;
            scale.grid.color = line;
            if (scale.title) {
                scale.title.color = muted;
            }
        });

        movementChart.update();
    }

    if (chartCanvas && window.Chart) {

        Chart.defaults.font.family = "Vazirmatn, sans-serif";
        Chart.defaults.font.size = 13;

        movementChart = new Chart(chartCanvas, {

            type: "line",

            data: {
                labels: [],

                datasets: [{
                    label: "زاویه زانو",
                    data: [],
                    borderColor: "#5af0bb",
                    backgroundColor: "rgba(90,240,187,0.12)",
                    borderWidth: 3,
                    tension: 0.35,
                    pointRadius: 4,
                    fill: true
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        display: true,
                        rtl: true,
                        labels: {}
                    }
                },

                scales: {
                    x: {
                        ticks: {},
                        grid: {}
                    },
                    y: {
                        ticks: {},
                        grid: {},
                        min: 0,
                        max: 180,
                        title: {
                            display: true,
                            text: "زاویه بر حسب درجه"
                        }
                    }
                }
            }
        });

        applyChartTheme();
    }

    // ==========================================
    // 6. VIDEO ANALYSIS INTERFACE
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
        controls.style.textAlign = "right";

        controls.innerHTML = `
            <label for="movementLabel" class="field-label">
                نوع حرکت
            </label>

            <select id="movementLabel">
                <option value="نامشخص">انتخاب نوع حرکت</option>
                <option value="اسکوات">اسکوات</option>
                <option value="لانج">لانج</option>
                <option value="پرش">پرش</option>
                <option value="حرکت ورزشی دیگر">حرکت دیگر</option>
            </select>

            <button id="analyzeButton"
                class="button button-primary full-button"
                type="button">
                شروع تحلیل هوشمند
            </button>

            <div id="analysisStatus"
                style="margin-top:15px;padding:12px;border-radius:10px;text-align:center">
                در انتظار انتخاب ویدئو
            </div>
            <div id="analysisResult" style="margin-top:18px"></div>
        `;

        if (fileResult) {
            fileResult.insertAdjacentElement("afterend", controls);
        } else if (uploadCard) {
            uploadCard.appendChild(controls);
        }

        analysisButton = document.getElementById("analyzeButton");
        analysisStatus = document.getElementById("analysisStatus");
        analysisResult = document.getElementById("analysisResult");
        movementSelect = document.getElementById("movementLabel");
    }

    // ==========================================
    // 7. SERVER CONNECTION
    // ==========================================

    const apiStatus = document.getElementById("apiStatus");

    function setApiPill(state, text) {

        if (!apiStatus) return;

        apiStatus.classList.remove("checking", "online", "offline");
        apiStatus.classList.add(state);

        const label = apiStatus.querySelector("b");

        if (label) label.textContent = text;
    }

    async function checkServer() {

        setApiPill("checking", "در حال بررسی اتصال");

        if (!analysisStatus) return;

        try {

            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 60000);

            const response = await fetch(
                API_URL + "/api/status",
                { signal: controller.signal }
            );

            clearTimeout(timer);

            if (!response.ok) {
                throw new Error("سرور پاسخ مناسب نداد.");
            }

            const data = await response.json();

            const online = data.success === true || data.status === "online";

            if (online && data.engine && data.model) {

                analysisStatus.textContent =
                    "اتصال به Python برقرار است. موتور و مدل آماده‌اند.";

                setApiPill("online", "سرور تحلیل متصل است");

                analysisStatus.className = "status-ok";

            } else {

                analysisStatus.textContent =
                    "سرور روشن است، اما موتور یا مدل آماده نیست.";

                setApiPill("offline", "مدل سرور آماده نیست");
            }

        } catch (error) {

            analysisStatus.textContent =
                "اتصال به سرور تحلیل برقرار نیست. تحلیل ویدئو فعلاً در دسترس نیست؛ بخش اندازه‌گیری قد بدون سرور کار می‌کند.";

            setApiPill("offline", "سرور تحلیل در دسترس نیست");

            analysisStatus.className = "status-error";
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

            const allowed = [".mp4", ".mov", ".avi", ".m4v"];

            const extension =
                "." + selectedVideo.name.split(".").pop().toLowerCase();

            if (!allowed.includes(extension)) {

                selectedVideo = null;
                videoInput.value = "";

                if (fileResult) {
                    fileResult.textContent =
                        "این فرمت پشتیبانی نمی‌شود.";
                }

                return;
            }

            const size = (
                selectedVideo.size / (1024 * 1024)
            ).toFixed(2);

            if (fileResult) {
                fileResult.textContent =
                    "فایل: " + selectedVideo.name +
                    " | حجم: " + size + " MB";
            }

            if (analysisResult) analysisResult.innerHTML = "";

            if (analysisStatus) {
                analysisStatus.textContent =
                    "ویدئو انتخاب شد. آماده ارسال به Python.";
            }
        });
    }

    // ==========================================
    // 9. SEND VIDEO TO PYTHON
    // ==========================================

    if (analysisButton) {

        analysisButton.addEventListener("click", async function () {

            if (!selectedVideo) {
                analysisStatus.textContent =
                    "ابتدا یک ویدئو انتخاب کن.";
                return;
            }

            if (selectedVideo.size > 200 * 1024 * 1024) {
                analysisStatus.textContent =
                    "حجم ویدئو نباید بیشتر از 200 مگابایت باشد.";
                return;
            }

            const formData = new FormData();

            // The server expects the upload in a field named "file".
            formData.append("file", selectedVideo);

            formData.append(
                "movement_label",
                movementSelect ? movementSelect.value : "نامشخص"
            );

            analysisButton.disabled = true;
            analysisButton.textContent = "در حال تحلیل ویدئو...";

            analysisStatus.textContent =
                "ویدئو در حال ارسال به موتور Python است. لطفاً صبر کن.";

            analysisResult.innerHTML = "";

            try {

                const response = await fetch(
                    API_URL + "/api/analyze",
                    {
                        method: "POST",
                        body: formData
                    }
                );

                let data = {};

                try {
                    data = await response.json();
                } catch (parseError) {
                    data = {};
                }

                if (!response.ok) {

                    let detail = data.detail;

                    if (Array.isArray(detail)) {
                        detail = detail.map(item => item.msg || "").join(" ");
                    }

                    throw new Error(
                        typeof detail === "string" && detail
                            ? detail
                            : "تحلیل ویدئو ناموفق بود (کد " + response.status + ")."
                    );
                }

                if (data.success === false) {
                    throw new Error("تحلیل با موفقیت انجام نشد.");
                }

                analysisStatus.textContent =
                    "تحلیل ویدئو با موفقیت انجام شد!";

                analysisStatus.className = "status-ok";

                showResults(data);

            } catch (error) {

                analysisStatus.textContent =
                    error.message.startsWith("خطا")
                        ? error.message
                        : "خطا: " + error.message;

                analysisStatus.className = "status-error";

            } finally {

                analysisButton.disabled = false;
                analysisButton.textContent = "شروع تحلیل هوشمند";
            }
        });
    }

    // ==========================================
    // 10. DISPLAY ANALYSIS RESULTS
    // ==========================================

    function showResults(data) {

        analysisResult.innerHTML = "";

        const heading = document.createElement("h3");
        heading.textContent = "گزارش تحلیل واقعی";
        analysisResult.appendChild(heading);

        if (data.frames != null) {

            const info = document.createElement("p");

            info.textContent =
                "تعداد فریم‌های پردازش‌شده: " + data.frames;

            analysisResult.appendChild(info);
        }

        const angleNames = {
            left_knee: "زاویه زانوی چپ",
            right_knee: "زاویه زانوی راست",
            left_knee_angle: "زاویه زانوی چپ",
            right_knee_angle: "زاویه زانوی راست",
            left_elbow_angle: "زاویه آرنج چپ",
            right_elbow_angle: "زاویه آرنج راست",
            left_shoulder_angle: "زاویه شانه چپ",
            right_shoulder_angle: "زاویه شانه راست",
            left_hip_angle: "زاویه لگن چپ",
            right_hip_angle: "زاویه لگن راست",
            left_ankle_angle: "زاویه مچ پای چپ",
            right_ankle_angle: "زاویه مچ پای راست"
        };

        const summary = document.createElement("div");

        summary.style.display = "grid";
        summary.style.gridTemplateColumns =
            "repeat(auto-fit,minmax(150px,1fr))";
        summary.style.gap = "10px";
        summary.style.margin = "15px 0";

        Object.entries(data.angles || {}).forEach(
            ([key, values]) => {

                const card = document.createElement("div");

                card.className = "analysis-angle-card";

                const name = document.createElement("strong");
                name.textContent = angleNames[key] || key;

                const average = document.createElement("p");
                average.textContent =
                    "میانگین: " + values.average + "°";

                const range = document.createElement("small");
                range.textContent =
                    "کمینه: " + values.minimum +
                    "° | بیشینه: " + values.maximum + "°";

                card.append(name, average, range);
                summary.appendChild(card);
            }
        );

        analysisResult.appendChild(summary);

        if (
            movementChart &&
            Array.isArray(data.chart) &&
            data.chart.length > 0
        ) {

            movementChart.data.labels = data.chart.map(
                point => Number(point.time).toFixed(1) + "s"
            );

            movementChart.data.datasets[0].data =
                data.chart.map(point => point.angle);

            movementChart.data.datasets[0].label =
                "زاویه زانوی چپ - داده واقعی";

            movementChart.update();

            const chartNote = document.querySelector(".chart-note");
            if (chartNote) {
                chartNote.hidden = true;
            }
        }

        if (data.output_video) {

            const videoHeading = document.createElement("h3");
            videoHeading.textContent = "ویدئوی پردازش‌شده";

            const video = document.createElement("video");

            video.controls = true;
            video.style.width = "100%";
            video.style.maxHeight = "450px";
            video.style.borderRadius = "12px";
            video.src = API_URL + data.output_video;

            analysisResult.append(videoHeading, video);

        } else {

            const note = document.createElement("p");
            note.textContent =
                "ویدئوی خروجی در پاسخ سرور موجود نیست.";

            analysisResult.appendChild(note);
        }

        if (data.csv_file) {

            const download = document.createElement("a");

            download.href = API_URL + data.csv_file;
            download.textContent = "دریافت فایل CSV نتایج";

            download.target = "_blank";
            download.rel = "noopener";
            download.className = "primary-button";

            download.style.display = "inline-block";
            download.style.marginTop = "15px";

            analysisResult.appendChild(download);
        }
    }

    // ==========================================
    // 11. HEIGHT MEASUREMENT ELEMENTS
    // ==========================================

    const heightCamera = document.getElementById("heightCamera");
    const heightCameraStage = document.getElementById("heightCameraStage");
    const heightOverlay = document.getElementById("heightOverlay");

    const startHeightCamera =
        document.getElementById("startHeightCamera");

    const stopHeightCamera =
        document.getElementById("stopHeightCamera");

    const heightCameraPlaceholder =
        document.getElementById("heightCameraPlaceholder");

    const heightCameraState =
        document.getElementById("heightCameraState");

    const heightStatus =
        document.getElementById("heightStatus");

    const heightPoseResult =
        document.getElementById("heightPoseResult");

    const startHeightCalibration =
        document.getElementById("startHeightCalibration");

    const resetHeightCalibration =
        document.getElementById("resetHeightCalibration");

    const heightCalibrationStatus =
        document.getElementById("heightCalibrationStatus");

    const heightCalibrationResult =
        document.getElementById("heightCalibrationResult");

    // Photo elements

    const heightPhotoInput =
        document.getElementById("heightPhotoInput");

    const heightPhotoPreview =
        document.getElementById("heightPhotoPreview");

    const heightPhotoFileName =
        document.getElementById("heightPhotoFileName");

    const clearHeightPhoto =
        document.getElementById("clearHeightPhoto");

    let heightStream = null;
    let poseLandmarker = null;
    let photoPoseLandmarker = null;

    let heightAnimationFrame = null;

    let cameraRunning = false;
    let poseModelPromise = null;
    let photoModelLoading = false;

    let lastVideoTime = -1;

    let calibrationMode = false;
    let calibrationPoints = [];
    let pixelsPerCm = null;

    let lastPoseLandmarks = null;

    // Photo calibration is independent of camera calibration.

    let photoCalibrationMode = false;
    let photoCalibrationPoints = [];
    let photoPixelsPerCm = null;
    let photoCanvas = null;
    let photoSelectedFile = null;
    let photoPoseLandmarks = null;
    let photoSegmentationData = null;
    let photoFootSuggestion = null;
    let photoHeadSuggestion = null;
    let photoFootPointSource = "manual";

    // مرجع کالیبراسیون دوربین زنده؛ این مقدار را تغییر نده.
    const HEIGHT_REFERENCE_CM = 100;

    // مرجع مستقل عکس: فاصله کف زمین تا علامت دیوار دقیقاً ۲۰۰ سانتی‌متر است.
    const PHOTO_HEIGHT_REFERENCE_CM = 200;

    // ==========================================
    // 12. HEIGHT STATUS HELPERS
    // ==========================================

    function setHeightStatus(message, type = "") {

        if (!heightStatus) return;

        heightStatus.textContent = message;
        heightStatus.className = "height-status " + type;
    }

    function setCalibrationStatus(message) {

        if (heightCalibrationStatus) {
            heightCalibrationStatus.textContent = message;
        }
    }

    function setCameraState(message, active = false) {

        if (!heightCameraState) return;

        heightCameraState.textContent = message;
        heightCameraState.classList.toggle("active", active);
    }

    function clearHeightCanvas() {

        if (!heightOverlay) return;

        const context = heightOverlay.getContext("2d");

        context.clearRect(
            0,
            0,
            heightOverlay.width,
            heightOverlay.height
        );
    }

    // ==========================================
    // 13. LOAD MEDIAPIPE VIDEO MODEL
    // ==========================================

    // Every caller shares one download of the model
    function loadPoseModel() {

        if (poseLandmarker) return Promise.resolve(poseLandmarker);

        if (!poseModelPromise) {
            setHeightStatus("در حال بارگذاری مدل تشخیص بدن...");
            poseModelPromise = createPoseModel().finally(() => {
                poseModelPromise = null;
            });
        }

        return poseModelPromise;
    }

    async function createPoseModel() {

        try {

            const vision = await import(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14"
            );

            const filesetResolver =
                await vision.FilesetResolver.forVisionTasks(
                    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
                );

            const modelOptions = {
                baseOptions: {
                    modelAssetPath:
                        "https://huggingface.co/litert-community/MediaPipe-PoseLandmarker-Lite/resolve/105f65fd3484e46a25fe517a3722932d4392083c/pose_landmarker_lite.task",
                    delegate: "GPU"
                },

                runningMode: "VIDEO",
                numPoses: 1,

                minPoseDetectionConfidence: 0.5,
                minPosePresenceConfidence: 0.5,
                minTrackingConfidence: 0.5
            };

            try {

                poseLandmarker =
                    await vision.PoseLandmarker.createFromOptions(
                        filesetResolver,
                        modelOptions
                    );

            } catch (gpuError) {

                console.warn("GPU unavailable, trying CPU.", gpuError);

                modelOptions.baseOptions.delegate = "CPU";

                poseLandmarker =
                    await vision.PoseLandmarker.createFromOptions(
                        filesetResolver,
                        modelOptions
                    );
            }

            return poseLandmarker;

        } catch (error) {

            console.error("Pose model error:", error);

            throw new Error(
                "بارگذاری مدل تشخیص بدن ناموفق بود. اتصال اینترنت را بررسی کن."
            );
        }
    }

    // ==========================================
    // 14. LOAD MEDIAPIPE IMAGE MODEL
    // ==========================================

    async function loadPhotoPoseModel() {

        if (photoPoseLandmarker) return photoPoseLandmarker;

        if (photoModelLoading) {
            throw new Error("مدل تحلیل عکس در حال بارگذاری است.");
        }

        photoModelLoading = true;

        try {

            const vision = await import(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14"
            );

            const filesetResolver =
                await vision.FilesetResolver.forVisionTasks(
                    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
                );

            const modelOptions = {
                baseOptions: {
                    modelAssetPath:
                        "https://huggingface.co/litert-community/MediaPipe-PoseLandmarker-Lite/resolve/105f65fd3484e46a25fe517a3722932d4392083c/pose_landmarker_lite.task",
                    delegate: "GPU"
                },

                runningMode: "IMAGE",
                numPoses: 1,

                minPoseDetectionConfidence: 0.5,
                minPosePresenceConfidence: 0.5,
                minTrackingConfidence: 0.5,
                outputSegmentationMasks: true
            };

            try {

                photoPoseLandmarker =
                    await vision.PoseLandmarker.createFromOptions(
                        filesetResolver,
                        modelOptions
                    );

            } catch (gpuError) {

                console.warn("Photo GPU unavailable, trying CPU.", gpuError);

                modelOptions.baseOptions.delegate = "CPU";

                photoPoseLandmarker =
                    await vision.PoseLandmarker.createFromOptions(
                        filesetResolver,
                        modelOptions
                    );
            }

            return photoPoseLandmarker;

        } finally {
            photoModelLoading = false;
        }
    }

    // ==========================================
    // 15. START CAMERA
    // ==========================================

    // Each start gets a token; stopping the camera makes older starts give up
    let cameraStartToken = 0;

    function abandonCameraStart(stream) {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
        if (heightCamera && heightCamera.srcObject === stream) {
            heightCamera.srcObject = null;
        }
    }

    async function startHeightCameraFunction() {

        if (!heightCamera || !heightOverlay) {
            setHeightStatus("عنصر دوربین در صفحه پیدا نشد.", "error");
            return;
        }

        if (cameraRunning) return;

        if (
            !navigator.mediaDevices ||
            !navigator.mediaDevices.getUserMedia
        ) {

            setHeightStatus(
                "برای دسترسی به دوربین باید سایت HTTPS باشد.",
                "error"
            );

            return;
        }

        const token = ++cameraStartToken;
        let stream = null;

        if (startHeightCamera) {
            startHeightCamera.disabled = true;
        }

        try {

            setHeightStatus("در حال آماده‌سازی دوربین...");

            await loadPoseModel();

            if (token !== cameraStartToken) {
                abandonCameraStart(stream);
                return;
            }

            stream =
                await navigator.mediaDevices.getUserMedia({
                    audio: false,

                    video: {
                        facingMode: "user",
                        width: { ideal: 720 },
                        height: { ideal: 1280 }
                    }
                });

            if (token !== cameraStartToken) {
                abandonCameraStart(stream);
                return;
            }

            heightStream = stream;
            heightCamera.srcObject = heightStream;

            await new Promise((resolve, reject) => {

                heightCamera.onloadedmetadata = resolve;

                heightCamera.onerror = () => {
                    reject(new Error("بارگذاری تصویر دوربین ناموفق بود."));
                };
            });

            await heightCamera.play();

            if (token !== cameraStartToken) {
                abandonCameraStart(stream);
                return;
            }

            heightOverlay.width = heightCamera.videoWidth;
            heightOverlay.height = heightCamera.videoHeight;

            // Video and canvas share the same size and both use object-fit: contain,
            // so the skeleton stays aligned without stretching the picture.
            heightCamera.style.objectFit = "contain";
            heightOverlay.style.objectFit = "contain";

            cameraRunning = true;

            if (photoSelectedFile) {
                clearUploadedPhoto();
            }

            if (heightCameraPlaceholder) {
                heightCameraPlaceholder.style.display = "none";
            }

            setCameraState("دوربین فعال است", true);

            setHeightStatus(
                "دوربین فعال شد. تمام بدن را در کادر قرار بده.",
                "success"
            );

            if (startHeightCamera) {
                startHeightCamera.disabled = true;
            }

            if (stopHeightCamera) {
                stopHeightCamera.disabled = false;
            }

            detectHeightPose();

        } catch (error) {

            if (token !== cameraStartToken) {
                abandonCameraStart(stream);
                return;
            }

            console.error("Camera error:", error);

            abandonCameraStart(stream);
            stopHeightCameraFunction();

            setHeightStatus(
                "خطا در راه‌اندازی دوربین: " + error.message,
                "error"
            );
        }
    }

    // ==========================================
    // 16. STOP CAMERA
    // ==========================================

    function stopHeightCameraFunction() {

        const wasActive = cameraRunning || Boolean(heightStream) ||
            (startHeightCamera && startHeightCamera.disabled);

        cameraStartToken++;
        cameraRunning = false;

        if (heightAnimationFrame) {
            cancelAnimationFrame(heightAnimationFrame);
            heightAnimationFrame = null;
        }

        if (heightStream) {

            heightStream.getTracks().forEach(track => {
                track.stop();
            });

            heightStream = null;
        }

        if (heightCamera) {
            heightCamera.pause();
            heightCamera.srcObject = null;
        }

        clearHeightCanvas();

        if (heightCameraPlaceholder) {
            heightCameraPlaceholder.style.display = "flex";
        }

        setCameraState("دوربین خاموش است", false);

        if (startHeightCamera) {
            startHeightCamera.disabled = false;
        }

        if (stopHeightCamera) {
            stopHeightCamera.disabled = true;
        }

        lastPoseLandmarks = null;

        if (heightPoseResult) {
            heightPoseResult.textContent = "در انتظار تصویر";
        }

        if (wasActive) {
            setHeightStatus("دوربین خاموش شد.");
        }
    }

    // ==========================================
    // 17. DRAW BODY LANDMARKS
    // ==========================================

    function drawPose(landmarks, canvas) {

        if (!canvas || !landmarks) return;

        const context = canvas.getContext("2d");

        const width = canvas.width;
        const height = canvas.height;

        context.clearRect(0, 0, width, height);

        const connections = [
            [11, 12], [11, 13], [13, 15],
            [12, 14], [14, 16],
            [11, 23], [12, 24],
            [23, 24],
            [23, 25], [25, 27],
            [24, 26], [26, 28],
            [27, 29], [29, 31],
            [28, 30], [30, 32]
        ];

        context.lineWidth = Math.max(2, width / 400);
        context.strokeStyle = "#5af0bb";
        context.fillStyle = "#62c9ff";

        connections.forEach(([start, end]) => {

            const a = landmarks[start];
            const b = landmarks[end];

            if (!a || !b) return;

            if (
                (a.visibility ?? 1) < 0.4 ||
                (b.visibility ?? 1) < 0.4
            ) return;

            context.beginPath();

            context.moveTo(
                a.x * width,
                a.y * height
            );

            context.lineTo(
                b.x * width,
                b.y * height
            );

            context.stroke();
        });

        landmarks.forEach(point => {

            if (!point || (point.visibility ?? 1) < 0.4) return;

            context.beginPath();

            context.arc(
                point.x * width,
                point.y * height,
                Math.max(3, width / 180),
                0,
                Math.PI * 2
            );

            context.fill();
        });
    }

    // ==========================================
    // 18. DRAW CALIBRATION POINTS
    // ==========================================

    function drawCameraCalibrationPoints() {

        if (!heightOverlay) return;

        const context = heightOverlay.getContext("2d");

        calibrationPoints.forEach((point, index) => {

            context.beginPath();

            context.arc(
                point.x,
                point.y,
                Math.max(8, heightOverlay.width / 100),
                0,
                Math.PI * 2
            );

            context.fillStyle =
                index === 0 ? "#ffbd59" : "#62c9ff";

            context.fill();

            context.lineWidth = 3;
            context.strokeStyle = "#ffffff";
            context.stroke();

            context.fillStyle = "#ffffff";
            context.font = "bold 16px sans-serif";

            context.fillText(
                index === 0 ? "1" : "2",
                point.x + 12,
                point.y - 10
            );
        });
    }

    // ==========================================
    // 19. HEIGHT ESTIMATION
    // ==========================================

    function estimateHeight(landmarks, canvas, scale) {

        if (!scale || !landmarks || landmarks.length < 33) {
            return null;
        }

        const nose = landmarks[0];

        const candidates = [
            landmarks[27],
            landmarks[28],
            landmarks[31],
            landmarks[32]
        ].filter(point =>
            point && (point.visibility ?? 1) > 0.5
        );

        if (!nose || candidates.length === 0) {
            return null;
        }

        const leftShoulder = landmarks[11];
        const rightShoulder = landmarks[12];

        // The model has no point on top of the head, so add the nose-to-crown
        // distance, which is about half the nose-to-shoulder distance.
        const shoulderY =
            (leftShoulder.y + rightShoulder.y) / 2 * canvas.height;

        const noseY = nose.y * canvas.height;

        const topY = noseY - (shoulderY - noseY) * 0.5;

        const bottomY = Math.max(
            ...candidates.map(point => point.y * canvas.height)
        );

        const pixelHeight = bottomY - topY;

        if (pixelHeight <= 0) {
            return null;
        }

        // This is a rough landmark-based estimate, not a clinical measurement.
        return pixelHeight / scale;
    }

    // ==========================================
    // 20. CAMERA POSE DETECTION
    // ==========================================

    function detectHeightPose() {

        if (!cameraRunning || !poseLandmarker) return;

        if (
            heightCamera.readyState >= 2 &&
            heightCamera.currentTime !== lastVideoTime
        ) {

            lastVideoTime = heightCamera.currentTime;

            try {

                const result = poseLandmarker.detectForVideo(
                    heightCamera,
                    performance.now()
                );

                if (result.landmarks && result.landmarks.length > 0) {

                    const landmarks = result.landmarks[0];

                    lastPoseLandmarks = landmarks;

                    drawPose(landmarks, heightOverlay);
                    drawCameraCalibrationPoints();

                    const estimate = estimateHeight(
                        landmarks,
                        heightOverlay,
                        pixelsPerCm
                    );

                    if (estimate !== null && heightPoseResult) {

                        heightPoseResult.textContent =
                            "برآورد اولیه بر اساس نقاط بدن: " +
                            estimate.toFixed(1) + " سانتی‌متر";

                    } else if (heightPoseResult) {

                        heightPoseResult.textContent =
                            pixelsPerCm
                                ? "بدن را کامل و مستقیم در کادر قرار بده."
                                : "ابتدا کالیبراسیون متر را انجام بده.";
                    }

                } else {

                    lastPoseLandmarks = null;
                    clearHeightCanvas();

                    if (heightPoseResult) {
                        heightPoseResult.textContent =
                            "بدن در تصویر تشخیص داده نشد.";
                    }
                }

            } catch (error) {
                console.error("Pose detection error:", error);
            }
        }

        heightAnimationFrame =
            requestAnimationFrame(detectHeightPose);
    }

    // ==========================================
    // 21. START CAMERA CALIBRATION
    // ==========================================

    if (startHeightCalibration) {

        startHeightCalibration.addEventListener("click", function () {

            if (!cameraRunning) {

                setCalibrationStatus(
                    "ابتدا دوربین را روشن کن."
                );

                return;
            }

            calibrationMode = true;
            calibrationPoints = [];
            pixelsPerCm = null;

            if (heightCalibrationResult) {
                heightCalibrationResult.textContent = "";
            }

            setCalibrationStatus(
                "نقطه اول: روی علامت ۱ متر روی متر نواری کلیک کن."
            );

            setHeightStatus(
                "حالت کالیبراسیون فعال شد. دو سر متر را روی تصویر انتخاب کن."
            );
        });
    }

    // ==========================================
    // 22. CAMERA CALIBRATION CLICKS
    // ==========================================

    if (heightOverlay) {

        heightOverlay.style.pointerEvents = "auto";
        heightOverlay.style.cursor = "crosshair";

        heightOverlay.addEventListener("click", function (event) {

            if (!calibrationMode) return;

            const rect = heightOverlay.getBoundingClientRect();

            // The canvas is letterboxed by object-fit: contain.
            const shown = Math.min(
                rect.width / heightOverlay.width,
                rect.height / heightOverlay.height
            );

            const offsetX = (rect.width - heightOverlay.width * shown) / 2;
            const offsetY = (rect.height - heightOverlay.height * shown) / 2;

            const x = (event.clientX - rect.left - offsetX) / shown;
            const y = (event.clientY - rect.top - offsetY) / shown;

            if (
                x < 0 || y < 0 ||
                x > heightOverlay.width || y > heightOverlay.height
            ) return;

            calibrationPoints.push({ x, y });

            if (calibrationPoints.length === 1) {

                setCalibrationStatus(
                    "نقطه اول ثبت شد. حالا روی علامت ۲ متر کلیک کن."
                );

            } else if (calibrationPoints.length === 2) {

                calibrationMode = false;

                const distance = Math.hypot(
                    calibrationPoints[1].x - calibrationPoints[0].x,
                    calibrationPoints[1].y - calibrationPoints[0].y
                );

                if (distance < 20) {

                    calibrationPoints = [];

                    setCalibrationStatus(
                        "فاصله دو نقطه خیلی کم است. دوباره کالیبراسیون کن."
                    );

                    return;
                }

                pixelsPerCm = distance / HEIGHT_REFERENCE_CM;

                setCalibrationStatus(
                    "کالیبراسیون اولیه دوربین انجام شد."
                );

                if (heightCalibrationResult) {

                    heightCalibrationResult.textContent =
                        "مقیاس تصویر: " +
                        pixelsPerCm.toFixed(3) +
                        " پیکسل بر سانتی‌متر";
                }

                setHeightStatus(
                    "مقیاس اولیه ثبت شد. شخص باید در همان صفحه متر و نزدیک دیوار بایستد.",
                    "success"
                );
            }
        });
    }

    // ==========================================
    // 23. RESET CAMERA CALIBRATION
    // ==========================================

    if (resetHeightCalibration) {

        resetHeightCalibration.addEventListener("click", function () {

            calibrationMode = false;
            calibrationPoints = [];
            pixelsPerCm = null;

            if (heightCalibrationResult) {
                heightCalibrationResult.textContent = "";
            }

            setCalibrationStatus(
                "کالیبراسیون پاک شد. برای شروع دوباره دکمه کالیبراسیون را بزن."
            );

            if (heightPoseResult) {
                heightPoseResult.textContent =
                    "ابتدا کالیبراسیون متر را انجام بده.";
            }

            clearHeightCanvas();

            setHeightStatus("کالیبراسیون دوربین پاک شد.");
        });
    }

    // ==========================================
    // 24. PHOTO UPLOAD ELEMENTS
    // ==========================================

    let photoWrapper = null;

    const photoCalibrationButton =
        document.getElementById("photoCalibrationButton");

    const undoPhotoPointButton =
        document.getElementById("undoPhotoPointButton");

    const resetPhotoPointsButton =
        document.getElementById("resetPhotoPointsButton");

    function updatePhotoPointControls() {
        const hasPoints = photoCalibrationPoints.length > 0;
        if (undoPhotoPointButton) {
            undoPhotoPointButton.disabled = !hasPoints;
        }
        if (resetPhotoPointsButton) {
            resetPhotoPointsButton.disabled = !photoSelectedFile || !hasPoints;
        }
    }

    if (heightPhotoPreview) {

        photoWrapper = document.createElement("div");

        photoWrapper.className = "height-photo-canvas-wrap";


        heightPhotoPreview.parentNode.insertBefore(
            photoWrapper,
            heightPhotoPreview
        );

        photoWrapper.appendChild(heightPhotoPreview);

        photoCanvas = document.createElement("canvas");

        photoCanvas.style.position = "absolute";
        photoCanvas.style.inset = "0";
        photoCanvas.style.width = "100%";
        photoCanvas.style.height = "100%";
        photoCanvas.style.pointerEvents = "auto";
        photoCanvas.style.cursor = "crosshair";

        photoWrapper.appendChild(photoCanvas);
    }

    // ==========================================
    // 25. PHOTO STATUS
    // ==========================================

    function setPhotoMessage(message, type = "") {

        const messageElement = document.getElementById(
            "heightPhotoStatus"
        );

        if (!messageElement) return;

        messageElement.hidden = false;
        messageElement.textContent = message;
        messageElement.className =
            "height-status height-photo-status " + type;
    }

    // ==========================================
    // 26. PHOTO CALIBRATION DRAWING
    // ==========================================

    function drawPhotoCalibrationPoints() {

        if (!photoCanvas) return;

        const context = photoCanvas.getContext("2d");

        context.clearRect(0, 0, photoCanvas.width, photoCanvas.height);

        if (photoPoseLandmarks) {
            drawPose(photoPoseLandmarks, photoCanvas);
        }

        const labels = [
            "۱: پایین مرجع (دستی)",
            "۲: بالای مرجع ۲ متر (دستی)",
            "۳: بالاترین نقطه سر (هوشمند)",
            "۴: تماس پشت پاشنه (هوشمند)"
        ];

        const colors = ["#ffbd59", "#62c9ff", "#5af0bb", "#ff6b81"];

        const drawSuggestion = (suggestion, label, color) => {
            if (!suggestion) return;
            context.beginPath();
            context.arc(suggestion.x, suggestion.y, Math.max(18, photoCanvas.width / 65), 0, Math.PI * 2);
            context.strokeStyle = suggestion.quality === "strong" ? color : "#ffbd59";
            context.lineWidth = Math.max(4, photoCanvas.width / 300);
            context.setLineDash([8, 6]);
            context.stroke();
            context.setLineDash([]);
            context.beginPath();
            context.moveTo(suggestion.x - 15, suggestion.y);
            context.lineTo(suggestion.x + 15, suggestion.y);
            context.moveTo(suggestion.x, suggestion.y - 15);
            context.lineTo(suggestion.x, suggestion.y + 15);
            context.stroke();
            context.fillStyle = "#ffffff";
            context.font = `bold ${Math.max(16, photoCanvas.width / 60)}px sans-serif`;
            context.shadowColor = "rgba(0, 0, 0, 0.9)";
            context.shadowBlur = 5;
            context.fillText(label, suggestion.x + 18, suggestion.y - 18);
            context.shadowBlur = 0;
        };

        // Show both AI suggestions immediately after photo analysis, before the
        // user starts calibration, so it is clear which two points are automatic.
        if (photoCalibrationPoints.length < 4) {
            drawSuggestion(photoHeadSuggestion, "سر: پیشنهاد هوشمند", "#5af0bb");
            drawSuggestion(photoFootSuggestion, "پاشنه: پیشنهاد هوشمند", "#ff6b81");
        }

        // Draw the two measured segments so the selected geometry is visible.
        const drawSegment = (first, second, color) => {
            if (!first || !second) return;
            context.beginPath();
            context.moveTo(first.x, first.y);
            context.lineTo(second.x, second.y);
            context.strokeStyle = color;
            context.lineWidth = Math.max(3, photoCanvas.width / 450);
            context.setLineDash([12, 8]);
            context.stroke();
            context.setLineDash([]);
        };

        drawSegment(photoCalibrationPoints[0], photoCalibrationPoints[1], "#62c9ff");
        drawSegment(photoCalibrationPoints[2], photoCalibrationPoints[3], "#5af0bb");

        photoCalibrationPoints.forEach((point, index) => {
            context.beginPath();
            context.arc(
                point.x,
                point.y,
                Math.max(8, photoCanvas.width / 100),
                0,
                Math.PI * 2
            );
            context.fillStyle = colors[index];
            context.fill();
            context.lineWidth = 3;
            context.strokeStyle = "#ffffff";
            context.stroke();

            context.fillStyle = "#ffffff";
            context.font = `bold ${Math.max(16, photoCanvas.width / 55)}px sans-serif`;
            context.shadowColor = "rgba(0, 0, 0, 0.9)";
            context.shadowBlur = 5;
            context.fillText(labels[index], point.x + 14, point.y - 12);
            context.shadowBlur = 0;
        });
    }

    // ==========================================
    // 26.5 HYBRID FOOT-GROUND CONTACT SUGGESTION
    // ==========================================

    function detectPhotoHeadTop() {
        if (!photoPoseLandmarks || !photoCanvas) return null;

        const nose = photoPoseLandmarks[0];
        const leftShoulder = photoPoseLandmarks[11];
        const rightShoulder = photoPoseLandmarks[12];
        if (!nose || !leftShoulder || !rightShoulder) return null;

        const width = photoCanvas.width;
        const height = photoCanvas.height;
        const noseX = nose.x * width;
        const noseY = nose.y * height;
        const shoulderWidth = Math.max(20, Math.abs(rightShoulder.x - leftShoulder.x) * width);

        // Prefer the upper silhouette in a narrow head region from the person mask.
        // If the mask is unavailable, use a conservative nose-to-crown estimate.
        if (photoSegmentationData) {
            const xRadius = shoulderWidth * 0.34;
            const yTop = Math.max(0, noseY - shoulderWidth * 0.95);
            const yBottom = Math.min(height - 1, noseY + shoulderWidth * 0.10);
            const xMin = Math.max(0, noseX - xRadius);
            const xMax = Math.min(width - 1, noseX + xRadius);
            const stepX = Math.max(1, Math.round(width / 700));
            const stepY = Math.max(1, Math.round(height / 900));
            let best = null;
            for (let y = Math.round(yTop); y <= yBottom; y += stepY) {
                for (let x = Math.round(xMin); x <= xMax; x += stepX) {
                    const value = getPhotoMaskValue(x / width, y / height);
                    if (value >= 0.55) {
                        best = { x, y };
                        break;
                    }
                }
                if (best) break;
            }
            if (best && best.y < noseY - shoulderWidth * 0.12) {
                return { ...best, source: "person-mask-head-crown", quality: "strong" };
            }
        }

        const shoulderY = ((leftShoulder.y + rightShoulder.y) / 2) * height;
        const crownY = noseY - Math.max(12, (shoulderY - noseY) * 0.52);
        if (!Number.isFinite(crownY) || crownY < 0 || crownY >= noseY) return null;
        return {
            x: noseX,
            y: crownY,
            source: "pose-crown-estimate",
            quality: "review"
        };
    }

    function findHeelGroundContact(heelIndex, ankleIndex) {

        if (!photoPoseLandmarks || !photoCanvas) return null;

        const heel = photoPoseLandmarks[heelIndex];
        const ankle = photoPoseLandmarks[ankleIndex];
        if (!heel || !ankle) return null;

        const visibility = Math.min(heel.visibility ?? 0.35, ankle.visibility ?? 0.35);
        // Keep a low-confidence estimate when coordinates exist. This lets the
        // system suggest the rear heel instead of silently switching to manual
        // selection; the UI marks it for human review.
        if (!Number.isFinite(heel.x) || !Number.isFinite(heel.y) ||
            !Number.isFinite(ankle.x) || !Number.isFinite(ankle.y) ||
            visibility < 0.12) return null;

        const imageWidth = photoCanvas.width;
        const imageHeight = photoCanvas.height;

        // MediaPipe's HEEL landmark (29/30) is the only anchor used here.
        // Do not search for the lowest segmentation pixel: loose trousers,
        // shadows, and the forefoot can pull that point toward the toes.
        // Move only a small, bounded distance down from the heel landmark
        // to estimate the visible heel-to-floor contact region.
        const heelX = heel.x * imageWidth;
        const heelY = heel.y * imageHeight;
        const ankleY = ankle.y * imageHeight;
        const downwardOffset = Math.min(
            imageHeight * 0.018,
            Math.max(imageHeight * 0.006, Math.abs(heelY - ankleY) * 0.22)
        );
        const contactX = Math.max(0, Math.min(imageWidth, heelX));
        const contactY = Math.max(0, Math.min(imageHeight, heelY + downwardOffset));

        // Segmentation is used only as a confidence check at the heel anchor;
        // it is never allowed to move the marker to another part of the foot.
        let maskSupport = 0;
        if (photoSegmentationData) {
            const samples = [
                [heel.x, heel.y],
                [heel.x, Math.min(1, heel.y + 0.006)],
                [heel.x, Math.min(1, heel.y + 0.012)]
            ];
            maskSupport = samples.reduce((sum, point) =>
                sum + (getPhotoMaskValue(point[0], point[1]) >= 0.45 ? 1 : 0), 0
            ) / samples.length;
        }

        return {
            x: contactX,
            y: contactY,
            visibility,
            maskSupport,
            source: "mediapipe-rear-heel-anchor",
            quality: visibility >= 0.75 && (!photoSegmentationData || maskSupport >= 0.34)
                ? "strong"
                : "review"
        };
    }

    function getPhotoMaskValue(normalizedX, normalizedY) {
        if (!photoSegmentationData) return 0;
        const { width, height, values } = photoSegmentationData;
        const x = Math.max(0, Math.min(width - 1, Math.round(normalizedX * (width - 1))));
        const y = Math.max(0, Math.min(height - 1, Math.round(normalizedY * (height - 1))));
        return values[y * width + x] || 0;
    }

    function suggestPhotoFootContact() {

        const left = findHeelGroundContact(29, 27);
        const right = findHeelGroundContact(30, 28);
        const candidates = [left, right].filter(Boolean);

        if (!candidates.length) return null;
        if (candidates.length === 1) return candidates[0];

        const verticalDifference = Math.abs(left.y - right.y) / Math.max(1, photoCanvas.height);
        // Prefer the heel with the stronger landmark visibility. Do not average
        // the two feet, because that can place the marker between the heels.
        const best = left.visibility >= right.visibility ? left : right;
        return {
            ...best,
            quality: best.quality === "strong" && verticalDifference <= 0.035 ? "strong" : "review",
            feetMismatch: verticalDifference > 0.035
        };
    }

    // ==========================================
    // 27. ANALYZE UPLOADED PHOTO
    // ==========================================

    async function analyzeUploadedPhoto() {

        if (!heightPhotoPreview || !photoSelectedFile) return;

        try {

            setPhotoMessage(
                "در حال بارگذاری مدل تشخیص بدن برای عکس..."
            );

            const model = await loadPhotoPoseModel();

            if (!heightPhotoPreview.complete) {
                await new Promise(resolve => {
                    heightPhotoPreview.onload = resolve;
                });
            }

            photoCanvas.width = heightPhotoPreview.naturalWidth;
            photoCanvas.height = heightPhotoPreview.naturalHeight;

            const result = model.detect(heightPhotoPreview);

            if (!result.landmarks || result.landmarks.length === 0) {

                photoPoseLandmarks = null;

                drawPhotoCalibrationPoints();

                setPhotoMessage(
                    "بدن در عکس تشخیص داده نشد. لطفاً عکس واضح‌تری انتخاب کن.",
                    "error"
                );

                return;
            }

            photoPoseLandmarks = result.landmarks[0];

            photoSegmentationData = null;
            try {
                const personMask = result.segmentationMasks && result.segmentationMasks[0];
                if (personMask && typeof personMask.getAsFloat32Array === "function") {
                    // Copy once: MediaPipe owns the original mask memory.
                    const maskValues = personMask.getAsFloat32Array();
                    if (maskValues && maskValues.length === personMask.width * personMask.height) {
                        photoSegmentationData = {
                            width: personMask.width,
                            height: personMask.height,
                            values: maskValues.slice()
                        };
                    }
                }
            } catch (maskError) {
                console.warn("Photo segmentation mask unavailable; using pose landmarks only.", maskError);
                photoSegmentationData = null;
            }

            photoHeadSuggestion = detectPhotoHeadTop();
            photoFootSuggestion = suggestPhotoFootContact();
            photoFootPointSource = "ai-auto";

            if (photoCalibrationButton) {
                photoCalibrationButton.disabled = false;
            }

            updatePhotoPointControls();
            drawPhotoCalibrationPoints();

            setPhotoMessage(
                "بدن تشخیص داده شد. برای اندازه‌گیری، فقط پایین و بالای خط مرجع ۲۰۰ سانتی‌متری را دستی مشخص کن؛ سر و پشت پاشنه را سیستم پیدا می‌کند.",
                "success"
            );

            if (photoPixelsPerCm) {
                showPhotoHeightEstimate();
            }

        } catch (error) {

            console.error("Photo analysis error:", error);

            setPhotoMessage(
                "تحلیل عکس ناموفق بود: " + error.message,
                "error"
            );
        }
    }

    // ==========================================
    // 28. PHOTO HEIGHT ESTIMATE
    // ==========================================

    function showPhotoHeightEstimate() {

        if (
            !photoCanvas ||
            !photoPixelsPerCm ||
            photoCalibrationPoints.length !== 4
        ) {
            return;
        }

        const floorPoint = photoCalibrationPoints[0];
        const markPoint = photoCalibrationPoints[1];
        const headPoint = photoCalibrationPoints[2];
        const footPoint = photoCalibrationPoints[3];

        // Project the head-to-foot vector onto the calibrated reference axis.
        // This compensates for a slightly rotated image.
        const referenceX = markPoint.x - floorPoint.x;
        const referenceY = markPoint.y - floorPoint.y;
        const referenceLength = Math.hypot(referenceX, referenceY);

        const bodyX = footPoint.x - headPoint.x;
        const bodyY = footPoint.y - headPoint.y;
        const bodyLength = Math.hypot(bodyX, bodyY);

        if (
            !Number.isFinite(referenceLength) ||
            !Number.isFinite(bodyLength) ||
            referenceLength < 20 ||
            bodyLength < 20
        ) {
            setPhotoMessage(
                "فاصله نقاط مرجع یا بدن معتبر نیست. نقاط را دوباره بررسی کن.",
                "error"
            );
            return;
        }

        const projectedBodyPixels = Math.abs(
            (bodyX * referenceX + bodyY * referenceY) / referenceLength
        );
        const estimate = projectedBodyPixels / photoPixelsPerCm;

        const cosine = Math.min(
            1,
            Math.abs((bodyX * referenceX + bodyY * referenceY) /
                (bodyLength * referenceLength))
        );
        const alignmentAngle = Math.acos(cosine) * 180 / Math.PI;

        if (
            !Number.isFinite(estimate) ||
            estimate < 50 ||
            estimate > 250
        ) {
            setPhotoMessage(
                "نتیجه خارج از محدوده قابل بررسی است. محل چهار نقطه و مرجع ۲۰۰ سانتی‌متری را بررسی کن.",
                "error"
            );
            return;
        }

        const qualityText = alignmentAngle <= 8
            ? "هم‌راستایی خوب"
            : alignmentAngle <= 18
                ? "هم‌راستایی متوسط؛ نقاط را بازبینی کن"
                : "هم‌راستایی ضعیف؛ عکس یا نقاط نیاز به اصلاح دارند";

        const qualityLabel = alignmentAngle <= 8
            ? "کیفیت هندسی: خوب"
            : alignmentAngle <= 18
                ? "کیفیت هندسی: متوسط"
                : "کیفیت هندسی: نیازمند بازبینی";

        const footSourceLabel = photoFootPointSource === "ai-auto"
            ? "نقطه پاشنه: تشخیص خودکار پشت پاشنه"
            : "نقطه پاشنه: انتخاب دستی";
        const suggestionNeedsReview = photoFootPointSource === "ai-auto" &&
            photoFootSuggestion && photoFootSuggestion.quality !== "strong";
        const finalType = alignmentAngle <= 18 && !suggestionNeedsReview ? "success" : "warning";
        const footReviewText = suggestionNeedsReview
            ? " پیشنهاد هوشمند کیفیت کافی نداشت؛ محل تماس پشت پاشنه را با تصویر دوباره بررسی کن."
            : "";

        setPhotoMessage(
            "قد برآوردشده: " + estimate.toFixed(1) +
            " سانتی‌متر (" + (estimate / 100).toFixed(3) + " متر). " +
            qualityLabel + " — " + qualityText + ". " + footSourceLabel + "." + footReviewText +
            " برای کاهش خطای پرسپکتیو، بدن و خط‌کش باید تقریباً در یک صفحه و با فاصله مشابه از دوربین باشند. یک مرجع عمودی به‌تنهایی عمق سه‌بعدی را از عکس دوبعدی حذف نمی‌کند؛ بنابراین اگر پا جلوتر یا عقب‌تر از مرجع باشد، نتیجه می‌تواند خطا داشته باشد. محل نقطه چهارم باید محل تماس پشت پاشنه با زمین باشد؛ نوک انگشت یا زانو معتبر نیست. این عدد تخمینی است.",
            finalType
        );
    }

    // ==========================================
    // 29. PHOTO FILE SELECTION
    // ==========================================

    if (heightPhotoInput) {

        heightPhotoInput.accept = "image/jpeg,image/png,image/webp";

        heightPhotoInput.addEventListener("change", function () {

            const file = heightPhotoInput.files[0];

            if (!file) return;

            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp"
            ];

            if (!allowedTypes.includes(file.type)) {

                setPhotoMessage(
                    "فرمت تصویر باید JPG، PNG یا WEBP باشد.",
                    "error"
                );

                heightPhotoInput.value = "";

                return;
            }

            if (file.size > 15 * 1024 * 1024) {

                setPhotoMessage(
                    "حجم تصویر نباید بیشتر از 15 مگابایت باشد.",
                    "error"
                );

                heightPhotoInput.value = "";

                return;
            }

            if (cameraRunning) {
                stopHeightCameraFunction();
            }

            photoSelectedFile = file;

            if (clearHeightPhoto) clearHeightPhoto.disabled = false;

            if (photoCalibrationButton) {
                photoCalibrationButton.disabled = true;
            }

            photoCalibrationMode = false;
            photoCalibrationPoints = [];
            photoPixelsPerCm = null;
            photoPoseLandmarks = null;
            photoSegmentationData = null;
            photoHeadSuggestion = null;
            photoFootSuggestion = null;
            photoFootPointSource = "manual";
            updatePhotoPointControls();

            if (heightPhotoFileName) {
                heightPhotoFileName.textContent =
                    "تصویر انتخاب‌شده: " + file.name;
            }

            const imageUrl = URL.createObjectURL(file);

            heightPhotoPreview.onload = function () {

                if (heightCameraStage) {
                    heightCameraStage.classList.add("photo-mode");
                }

                heightPhotoPreview.style.display = "block";

                if (heightPhotoPreview.parentElement) {
                    heightPhotoPreview.parentElement.style.display = "block";
                }

                if (heightCameraPlaceholder) {
                    heightCameraPlaceholder.style.display = "none";
                }

                if (photoCanvas) {

                    photoCanvas.width =
                        heightPhotoPreview.naturalWidth;

                    photoCanvas.height =
                        heightPhotoPreview.naturalHeight;
                }

                URL.revokeObjectURL(imageUrl);

                analyzeUploadedPhoto();
            };

            heightPhotoPreview.onerror = function () {

                URL.revokeObjectURL(imageUrl);

                setPhotoMessage(
                    "باز کردن تصویر ناموفق بود.",
                    "error"
                );
            };

            heightPhotoPreview.src = imageUrl;
        });
    }

    // ==========================================
    // 30. PHOTO CALIBRATION BUTTON
    // ==========================================

    if (photoCalibrationButton) photoCalibrationButton.addEventListener("click", function () {
        if (!photoSelectedFile || !photoPoseLandmarks) {
            setPhotoMessage("ابتدا یک عکس انتخاب کن و منتظر تشخیص بدن بمان.", "error");
            return;
        }

        photoCalibrationMode = true;
        photoCalibrationPoints = [];
        photoPixelsPerCm = null;
        photoFootPointSource = "ai-auto";
        updatePhotoPointControls();
        drawPhotoCalibrationPoints();
        const autoStatus = photoHeadSuggestion && photoFootSuggestion
            ? "سر و پشت پاشنه توسط هوش مصنوعی پیشنهاد شده‌اند. "
            : photoHeadSuggestion
                ? "سر به‌صورت خودکار پیشنهاد شده؛ محل پاشنه در صورت نیاز بازبینی می‌شود. "
                : photoFootSuggestion
                    ? "پاشنه به‌صورت خودکار پیشنهاد شده؛ محل سر در صورت نیاز بازبینی می‌شود. "
                    : "تشخیص خودکار نقاط بدن کامل نیست و در صورت نیاز از انتخاب دستی کمک می‌گیریم. ";
        setPhotoMessage(autoStatus + "نقطه اول: پایین خط مرجع ۲۰۰ سانتی‌متری را روی زمین مشخص کن.");
        drawPhotoCalibrationPoints();
    });

    // ==========================================
    // 31. PHOTO CALIBRATION CLICKS
    // ==========================================

if (photoCanvas) {
    photoCanvas.addEventListener("click", function (event) {
        if (!photoCalibrationMode) return;

        const rect = photoCanvas.getBoundingClientRect();
        const scaleX = photoCanvas.width / rect.width;
        const scaleY = photoCanvas.height / rect.height;
        const x = (event.clientX - rect.left) * scaleX;
        const y = (event.clientY - rect.top) * scaleY;
        if (x < 0 || y < 0 || x > photoCanvas.width || y > photoCanvas.height) return;

        // The user manually selects only the two reference endpoints first.
        if (photoCalibrationPoints.length < 2) {
            photoCalibrationPoints.push({ x, y, source: "manual", quality: "manual" });

            if (photoCalibrationPoints.length === 1) {
                setPhotoMessage("نقطه اول ثبت شد. حالا بالای خط مرجع دقیقاً ۲۰۰ سانتی‌متری را مشخص کن.");
            } else {
                const floorPoint = photoCalibrationPoints[0];
                const markPoint = photoCalibrationPoints[1];
                const referenceDistance = Math.hypot(markPoint.x - floorPoint.x, markPoint.y - floorPoint.y);
                const verticalDistance = Math.abs(markPoint.y - floorPoint.y);
                const horizontalDistance = Math.abs(markPoint.x - floorPoint.x);

                if (referenceDistance < 20 || verticalDistance < referenceDistance * 0.85 || horizontalDistance > referenceDistance * 0.35) {
                    photoCalibrationPoints = [];
                    photoPixelsPerCm = null;
                    setPhotoMessage("دو نقطه مرجع باید تقریباً روی یک خط عمودی و با فاصله کافی باشند. دوباره انتخاب کن.", "error");
                    updatePhotoPointControls();
                    drawPhotoCalibrationPoints();
                    return;
                }

                photoPixelsPerCm = referenceDistance / PHOTO_HEIGHT_REFERENCE_CM;
                photoHeadSuggestion = photoHeadSuggestion || detectPhotoHeadTop();
                photoFootSuggestion = photoFootSuggestion || suggestPhotoFootContact();

                // Keep the fixed order: reference bottom, reference top, head, heel.
                if (photoHeadSuggestion) {
                    photoCalibrationPoints.push({
                        x: photoHeadSuggestion.x,
                        y: photoHeadSuggestion.y,
                        source: photoHeadSuggestion.source,
                        quality: photoHeadSuggestion.quality
                    });
                }

                if (photoHeadSuggestion && photoFootSuggestion) {
                    photoCalibrationPoints.push({
                        x: photoFootSuggestion.x,
                        y: photoFootSuggestion.y,
                        source: photoFootSuggestion.source,
                        quality: photoFootSuggestion.quality
                    });
                    photoFootPointSource = "ai-auto";
                    photoCalibrationMode = false;
                    showPhotoHeightEstimate();
                    const reviewNeeded = photoHeadSuggestion.quality !== "strong" || photoFootSuggestion.quality !== "strong";
                    setPhotoMessage(
                        "دو نقطه مرجع دستی ثبت شد؛ سر و پشت پاشنه به‌صورت خودکار پیشنهاد شدند." +
                        (reviewNeeded ? " یکی از پیشنهادها نیازمند بازبینی است؛ محل نشانگرها را بررسی کن." : " کیفیت هر دو پیشنهاد مناسب است.") +
                        " برای دقت بهتر، بدن و مرجع باید تقریباً هم‌صفحه باشند.",
                        reviewNeeded ? "warning" : "success"
                    );
                } else if (!photoHeadSuggestion) {
                    photoCalibrationMode = true;
                    setPhotoMessage(
                        photoFootSuggestion
                            ? "پاشنه به‌صورت خودکار پیشنهاد شده است. حالا فقط بالاترین نقطه سر را دستی مشخص کن."
                            : "تشخیص خودکار کامل نبود. حالا فقط بالاترین نقطه سر را دستی مشخص کن؛ سپس پاشنه را بررسی می‌کنیم.",
                        "warning"
                    );
                } else {
                    photoCalibrationMode = true;
                    setPhotoMessage("سر به‌صورت خودکار پیشنهاد شده است. حالا فقط محل تماس پشت پاشنه با زمین را مشخص کن.", "warning");
                }
            }
        } else if (photoCalibrationPoints.length === 2) {
            // Head was not detected: this click supplies the head.
            photoCalibrationPoints.push({ x, y, source: "manual", quality: "manual" });
            if (photoFootSuggestion) {
                photoCalibrationPoints.push({
                    x: photoFootSuggestion.x,
                    y: photoFootSuggestion.y,
                    source: photoFootSuggestion.source,
                    quality: photoFootSuggestion.quality
                });
                photoFootPointSource = "ai-auto";
                photoCalibrationMode = false;
                showPhotoHeightEstimate();
                setPhotoMessage("سر دستی ثبت شد و پشت پاشنه به‌صورت خودکار پیشنهاد شد؛ نشانگر پاشنه را بررسی کن.", "warning");
            } else {
                photoFootPointSource = "manual";
                setPhotoMessage("نقطه سر ثبت شد. حالا فقط محل تماس پشت پاشنه با زمین را انتخاب کن.");
            }
        } else if (photoCalibrationPoints.length === 3) {
            // Head is already present; the only missing point is the rear heel.
            photoCalibrationPoints.push({ x, y, source: "manual", quality: "manual" });
            photoFootPointSource = "manual";
            photoCalibrationMode = false;
            if (photoCalibrationPoints[3].y <= photoCalibrationPoints[2].y) {
                photoCalibrationPoints.pop();
                photoCalibrationMode = true;
                setPhotoMessage("نقطه پا باید پایین‌تر از نقطه سر باشد. محل تماس پشت پاشنه را دوباره انتخاب کن.", "error");
            } else {
                showPhotoHeightEstimate();
            }
        }

        updatePhotoPointControls();
        drawPhotoCalibrationPoints();
    });
}

    if (undoPhotoPointButton) {
        undoPhotoPointButton.addEventListener("click", function () {
            if (!photoCalibrationPoints.length) return;

            photoCalibrationPoints.pop();
            photoPixelsPerCm = null;
            photoCalibrationMode = true;
            photoFootPointSource = "manual";

            updatePhotoPointControls();
            drawPhotoCalibrationPoints();

            const nextStep = [
                "نقطه اول: پایین خط مرجع ۲۰۰ سانتی‌متری را انتخاب کن.",
                "نقطه دوم: بالای خط مرجع ۲۰۰ سانتی‌متری را انتخاب کن.",
                "تشخیص خودکار سر/پاشنه انجام نشد یا بازگشت داده شد؛ نقطه بالای سر را انتخاب کن.",
                "حالا محل تماس پشت پاشنه با زمین را انتخاب کن؛ نه مچ پا و نه نوک انگشتان."
            ];

            setPhotoMessage(nextStep[photoCalibrationPoints.length]);
        });
    }

    if (resetPhotoPointsButton) {
        resetPhotoPointsButton.addEventListener("click", function () {
            if (!photoSelectedFile || !photoPoseLandmarks) return;

            photoCalibrationPoints = [];
            photoPixelsPerCm = null;
            photoCalibrationMode = true;
            photoHeadSuggestion = detectPhotoHeadTop();
            photoFootSuggestion = suggestPhotoFootContact();
            photoFootPointSource = "ai-auto";

            updatePhotoPointControls();
            drawPhotoCalibrationPoints();
            setPhotoMessage(
                "انتخاب نقاط از ابتدا آغاز شد. فقط پایین خط مرجع ۲۰۰ سانتی‌متری را انتخاب کن؛ نقطه بالای مرجع را بعدش مشخص کن."
            );
        });
    }

    // ==========================================
    // 32. CLEAR PHOTO
    // ==========================================

    function clearUploadedPhoto() {

        if (heightCameraStage) {
            heightCameraStage.classList.remove("photo-mode");
        }

        photoSelectedFile = null;
        photoPoseLandmarks = null;

        photoCalibrationMode = false;
        photoCalibrationPoints = [];
        photoPixelsPerCm = null;
        photoSegmentationData = null;
        photoHeadSuggestion = null;
        photoFootSuggestion = null;
        photoFootPointSource = "manual";
        updatePhotoPointControls();

        if (heightPhotoInput) {
            heightPhotoInput.value = "";
        }

        if (heightPhotoPreview) {
            heightPhotoPreview.removeAttribute("src");
            heightPhotoPreview.style.display = "none";
        }

        if (photoCanvas) {

            const context = photoCanvas.getContext("2d");

            context.clearRect(
                0,
                0,
                photoCanvas.width,
                photoCanvas.height
            );
        }

        if (heightPhotoFileName) {
            heightPhotoFileName.textContent =
                "هنوز تصویری انتخاب نشده است.";
        }

        const parent = heightPhotoPreview
            ? heightPhotoPreview.parentElement
            : null;

        if (parent) {
            parent.style.display = "none";
        }

        if (heightCameraPlaceholder && !cameraRunning) {
            heightCameraPlaceholder.style.display = "flex";
        }

        if (clearHeightPhoto) clearHeightPhoto.disabled = true;

        if (photoCalibrationButton) {
            photoCalibrationButton.disabled = true;
        }

        setPhotoMessage("تصویر پاک شد.");
    }

    if (clearHeightPhoto) {
        clearHeightPhoto.addEventListener(
            "click",
            clearUploadedPhoto
        );
    }

    // ==========================================
    // 33. CAMERA BUTTONS
    // ==========================================

    if (startHeightCamera) {

        startHeightCamera.addEventListener(
            "click",
            startHeightCameraFunction
        );
    }

    if (stopHeightCamera) {

        stopHeightCamera.disabled = true;

        stopHeightCamera.addEventListener(
            "click",
            stopHeightCameraFunction
        );
    }

    // ==========================================
    // 34. PRINT REPORT
    // ==========================================

    const printButton = document.getElementById("printButton");

    if (printButton) {
        printButton.addEventListener("click", function () {
            window.print();
        });
    }

    const downloadSummary = document.getElementById("downloadSummary");

    if (downloadSummary) {
        downloadSummary.addEventListener("click", function () {

            const text = (element) =>
                element ? element.textContent.trim() : "—";

            const lines = [
                "ATHLETE AI — خلاصه وضعیت",
                "تاریخ: " + new Date().toLocaleString("fa-IR-u-nu-latn"),
                "",
                "اتصال سرور: " + text(apiStatus && apiStatus.querySelector("b")),
                "وضعیت تحلیل ویدئو: " + text(analysisStatus),
                "ویدئوی انتخاب‌شده: " + text(fileResult),
                "",
                "اندازه‌گیری قد (دوربین): " + text(heightPoseResult),
                "اندازه‌گیری قد (عکس): " + text(document.getElementById("heightPhotoStatus")),
                "",
                "آخرین زاویه محاسبه‌شده: " + text(document.getElementById("angleResult"))
            ];

            const blob = new Blob(
                ["\ufeff" + lines.join("\n")],
                { type: "text/plain;charset=utf-8" }
            );

            const link = document.createElement("a");

            link.href = URL.createObjectURL(blob);
            link.download = "athlete-ai-summary.txt";
            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        });
    }

    // ==========================================
    // 35. YEAR
    // ==========================================

    const year = document.getElementById("year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

    // ==========================================
    // 36. SCROLL PROGRESS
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
    // 37. BACK TO TOP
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
    // 37b. PAGES (hash routing)
    // ==========================================

    const pages = document.querySelectorAll(".page");
    const pageLinks = document.querySelectorAll(".nav-link[data-page]");
    const baseTitle = "ATHLETE AI";
    const subTargets = { results: "analysis" };
    let currentPage = null;

    if ("scrollRestoration" in history) {
        history.scrollRestoration = "manual";
    }

    function showPage(event) {

        closeMenu();

        const hash = location.hash.replace("#", "") || "home";
        let pageName = subTargets[hash] || hash;

        if (!document.querySelector('.page[data-page="' + pageName + '"]')) {
            pageName = "home";
        }

        // Leaving the height page stops the camera, but keeps a chosen photo
        const cameraBusy = cameraRunning || Boolean(heightStream) ||
            (startHeightCamera && startHeightCamera.disabled);

        if (currentPage === "height" && pageName !== "height" && cameraBusy) {
            stopHeightCameraFunction();
        }

        pages.forEach(page => {
            page.hidden = page.dataset.page !== pageName;
        });

        pageLinks.forEach(link => {
            const active = link.dataset.page === pageName;
            link.classList.toggle("active", active);
            if (active) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });

        const page = document.querySelector('.page[data-page="' + pageName + '"]');
        document.title = baseTitle + " — " + (page.dataset.title || "");

        if (subTargets[hash]) {
            const target = document.getElementById(hash);
            if (target) {
                requestAnimationFrame(() => {
                    target.scrollIntoView({ behavior: "instant", block: "start" });
                });
            }
        } else {
            window.scrollTo({ top: 0, behavior: "instant" });
        }

        // After a click, move focus to the new page heading for screen readers
        if (event && event.type === "click" && currentPage !== pageName) {
            const heading = page.querySelector("h1, h2");
            if (heading) {
                heading.setAttribute("tabindex", "-1");
                heading.focus({ preventScroll: true });
            }
        }

        currentPage = pageName;
        updateScroll();
    }

    window.addEventListener("popstate", showPage);

    // In-page links switch pages without the browser jumping to the anchor
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener("click", function (event) {
            const href = link.getAttribute("href");
            if (href.length < 2) {
                return;
            }
            event.preventDefault();
            if (href !== location.hash) {
                history.pushState(null, "", href);
            }
            showPage(event);
        });
    });

    showPage();

    // ==========================================
    // 38. CLEANUP
    // ==========================================

    window.addEventListener("beforeunload", function () {

        stopHeightCameraFunction();

        if (poseLandmarker) {
            poseLandmarker.close();
        }

        if (photoPoseLandmarker) {
            photoPoseLandmarker.close();
        }
    });

    console.log("ATHLETE AI interface loaded successfully.");

});
