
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
        });

        navigation.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", function () {
                navigation.classList.remove("open", "active");
                menuButton.textContent = "☰";
            });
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

    if (chartCanvas && window.Chart) {

        movementChart = new Chart(chartCanvas, {

            type: "line",

            data: {
                labels: [
                    "شروع",
                    "مرحله ۱",
                    "مرحله ۲",
                    "مرحله ۳",
                    "مرحله ۴",
                    "پایان"
                ],

                datasets: [{
                    label: "زاویه زانو",
                    data: [110, 95, 80, 65, 85, 105],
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
                        rtl: true
                    }
                },

                scales: {
                    y: {
                        title: {
                            display: true,
                            text: "زاویه بر حسب درجه"
                        }
                    }
                }
            }
        });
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

        controls.innerHTML = `
            <label style="display:block;margin-bottom:8px;font-weight:bold">
                نوع حرکت
            </label>

            <select id="movementLabel"
                style="width:100%;padding:12px;border-radius:10px;
                border:1px solid #999;margin-bottom:12px;font-family:inherit">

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

            <div id="analysisStatus"
                style="margin-top:15px;padding:12px;border-radius:10px">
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

    async function checkServer() {

        if (!analysisStatus) return;

        try {

            const response = await fetch(API_URL + "/api/status");

            if (!response.ok) {
                throw new Error("سرور پاسخ مناسب نداد.");
            }

            const data = await response.json();

            if (data.success && data.engine && data.model) {

                analysisStatus.textContent =
                    "اتصال به Python برقرار است. موتور و مدل آماده‌اند.";

                analysisStatus.style.background = "#d9fbe5";
                analysisStatus.style.color = "#126b38";

            } else {

                analysisStatus.textContent =
                    "سرور روشن است، اما موتور یا مدل آماده نیست.";
            }

        } catch (error) {

            analysisStatus.textContent =
                "اتصال به Python برقرار نیست. سرور را بررسی کن.";

            analysisStatus.style.background = "#ffe4e4";
            analysisStatus.style.color = "#a32020";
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
                    "حجم ویدئو نباید بیشتر از ۲۰۰ مگابایت باشد.";
                return;
            }

            const formData = new FormData();

            formData.append("video", selectedVideo);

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

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.detail || "تحلیل ویدئو ناموفق بود."
                    );
                }

                if (!data.success) {
                    throw new Error("تحلیل با موفقیت انجام نشد.");
                }

                analysisStatus.textContent =
                    "تحلیل ویدئو با موفقیت انجام شد!";

                analysisStatus.style.background = "#d9fbe5";
                analysisStatus.style.color = "#126b38";

                showResults(data);

            } catch (error) {

                analysisStatus.textContent =
                    "خطا: " + error.message;

                analysisStatus.style.background = "#ffe4e4";
                analysisStatus.style.color = "#a32020";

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

        const info = document.createElement("p");

        info.textContent =
            "تعداد فریم‌های پردازش‌شده: " + data.frames;

        analysisResult.appendChild(info);

        const angleNames = {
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

                card.style.padding = "14px";
                card.style.borderRadius = "12px";
                card.style.background = "var(--soft, #eeeeee)";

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
                point => point.time + "s"
            );

            movementChart.data.datasets[0].data =
                data.chart.map(point => point.angle);

            movementChart.data.datasets[0].label =
                "زاویه زانوی چپ - داده واقعی";

            movementChart.update();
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
    let modelLoading = false;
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

    const HEIGHT_REFERENCE_CM = 149;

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

    async function loadPoseModel() {

        if (poseLandmarker) return poseLandmarker;

        if (modelLoading) {
            throw new Error("مدل در حال بارگذاری است.");
        }

        modelLoading = true;

        setHeightStatus("در حال بارگذاری مدل تشخیص بدن...");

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
                        "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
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

            setHeightStatus("مدل تشخیص بدن آماده است.", "success");

            return poseLandmarker;

        } catch (error) {

            console.error("Pose model error:", error);

            setHeightStatus(
                "بارگذاری مدل تشخیص بدن ناموفق بود. اتصال اینترنت را بررسی کن.",
                "error"
            );

            throw error;

        } finally {
            modelLoading = false;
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
                        "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
                    delegate: "GPU"
                },

                runningMode: "IMAGE",
                numPoses: 1,

                minPoseDetectionConfidence: 0.5,
                minPosePresenceConfidence: 0.5,
                minTrackingConfidence: 0.5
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

        try {

            setHeightStatus("در حال آماده‌سازی دوربین...");

            await loadPoseModel();

            heightStream =
                await navigator.mediaDevices.getUserMedia({
                    audio: false,

                    video: {
                        facingMode: "user",
                        width: { ideal: 720 },
                        height: { ideal: 1280 }
                    }
                });

            heightCamera.srcObject = heightStream;

            await new Promise((resolve, reject) => {

                heightCamera.onloadedmetadata = resolve;

                heightCamera.onerror = () => {
                    reject(new Error("بارگذاری تصویر دوربین ناموفق بود."));
                };
            });

            await heightCamera.play();

            heightOverlay.width = heightCamera.videoWidth;
            heightOverlay.height = heightCamera.videoHeight;

            // Keep the video and canvas coordinates aligned.
            heightCamera.style.objectFit = "fill";

            cameraRunning = true;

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

            console.error("Camera error:", error);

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
                index === 0 ? "150" : "1",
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

        const topY = nose.y * canvas.height;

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
                "نقطه اول: روی عدد ۱۵۰ متر، دقیقاً کنار زمین، کلیک کن."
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

            const scaleX = heightOverlay.width / rect.width;
            const scaleY = heightOverlay.height / rect.height;

            const x = (event.clientX - rect.left) * scaleX;
            const y = (event.clientY - rect.top) * scaleY;

            calibrationPoints.push({ x, y });

            if (calibrationPoints.length === 1) {

                setCalibrationStatus(
                    "نقطه اول ثبت شد. حالا روی عدد ۱ متر در بالای متر کلیک کن."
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

    if (heightPhotoPreview) {

        photoWrapper = document.createElement("div");

        photoWrapper.className = "height-photo-canvas-wrap";

        photoWrapper.style.position = "relative";
        photoWrapper.style.width = "100%";
        photoWrapper.style.display = "block";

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

        let messageElement = document.getElementById(
            "heightPhotoStatus"
        );

        if (!messageElement && heightPhotoPreview) {

            messageElement = document.createElement("div");

            messageElement.id = "heightPhotoStatus";
            messageElement.className = "height-status";

            const parent = heightPhotoPreview.parentElement;

            if (parent) {
                parent.insertAdjacentElement("afterend", messageElement);
            }
        }

        if (!messageElement) return;

        messageElement.textContent = message;
        messageElement.className = "height-status " + type;
    }

    // ==========================================
    // 26. PHOTO CALIBRATION DRAWING
    // ==========================================

    function drawPhotoCalibrationPoints() {

        if (!photoCanvas) return;

        const context = photoCanvas.getContext("2d");

        context.clearRect(
            0,
            0,
            photoCanvas.width,
            photoCanvas.height
        );

        if (photoPoseLandmarks) {
            drawPose(photoPoseLandmarks, photoCanvas);
        }

        photoCalibrationPoints.forEach((point, index) => {

            context.beginPath();

            context.arc(
                point.x,
                point.y,
                Math.max(8, photoCanvas.width / 100),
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
            context.font = "bold 18px sans-serif";

            context.fillText(
                index === 0 ? "150" : "1",
                point.x + 12,
                point.y - 10
            );
        });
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

            drawPhotoCalibrationPoints();

            setPhotoMessage(
                "بدن در عکس تشخیص داده شد. برای برآورد قد، باید متر هم در همین عکس دیده شود.",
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
            !photoPoseLandmarks ||
            !photoCanvas ||
            !photoPixelsPerCm
        ) return;

        const estimate = estimateHeight(
            photoPoseLandmarks,
            photoCanvas,
            photoPixelsPerCm
        );

        if (estimate === null) {

            setPhotoMessage(
                "نقاط لازم برای تخمین قد به‌خوبی تشخیص داده نشدند.",
                "error"
            );

            return;
        }

        setPhotoMessage(
            "برآورد اولیه بر اساس نقاط تشخیص‌داده‌شده: " +
            estimate.toFixed(1) +
            " سانتی‌متر. این عدد اندازه‌گیری دقیق قد نیست.",
            "success"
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
                    "حجم تصویر نباید بیشتر از ۱۵ مگابایت باشد.",
                    "error"
                );

                heightPhotoInput.value = "";

                return;
            }

            photoSelectedFile = file;

            photoCalibrationMode = false;
            photoCalibrationPoints = [];
            photoPixelsPerCm = null;
            photoPoseLandmarks = null;

            if (heightPhotoFileName) {
                heightPhotoFileName.textContent =
                    "تصویر انتخاب‌شده: " + file.name;
            }

            const imageUrl = URL.createObjectURL(file);

            heightPhotoPreview.onload = function () {

                heightPhotoPreview.style.display = "block";

                if (heightPhotoPreview.parentElement) {
                    heightPhotoPreview.parentElement.style.display = "block";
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

    const photoCalibrationButton = document.createElement("button");

    photoCalibrationButton.type = "button";
    photoCalibrationButton.className = "secondary-button";
    photoCalibrationButton.textContent = "کالیبراسیون عکس با متر";

    photoCalibrationButton.style.marginTop = "12px";
    photoCalibrationButton.style.marginLeft = "8px";

    if (heightPhotoPreview && heightPhotoPreview.parentElement) {

        heightPhotoPreview.parentElement.appendChild(
            photoCalibrationButton
        );
    }

    photoCalibrationButton.addEventListener("click", function () {

        if (!photoSelectedFile || !photoPoseLandmarks) {

            setPhotoMessage(
                "ابتدا یک عکس انتخاب کن و منتظر تشخیص بدن بمان.",
                "error"
            );

            return;
        }

        photoCalibrationMode = true;
        photoCalibrationPoints = [];
        photoPixelsPerCm = null;

        setPhotoMessage(
            "روی عدد ۱۵۰ متر در پایین آن کلیک کن."
        );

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

            photoCalibrationPoints.push({ x, y });

            if (photoCalibrationPoints.length === 1) {

                setPhotoMessage(
                    "نقطه اول ثبت شد. حالا روی عدد ۱ در بالای متر کلیک کن."
                );

            } else if (photoCalibrationPoints.length === 2) {

                photoCalibrationMode = false;

                const distance = Math.hypot(
                    photoCalibrationPoints[1].x -
                    photoCalibrationPoints[0].x,

                    photoCalibrationPoints[1].y -
                    photoCalibrationPoints[0].y
                );

                if (distance < 20) {

                    photoCalibrationPoints = [];

                    setPhotoMessage(
                        "فاصله دو نقطه کافی نیست. دوباره تلاش کن.",
                        "error"
                    );

                    drawPhotoCalibrationPoints();

                    return;
                }

                photoPixelsPerCm =
                    distance / HEIGHT_REFERENCE_CM;

                drawPhotoCalibrationPoints();

                setPhotoMessage(
                    "مقیاس اولیه عکس ثبت شد. در حال محاسبه برآورد...",
                    "success"
                );

                showPhotoHeightEstimate();
            }
        });
    }

    // ==========================================
    // 32. CLEAR PHOTO
    // ==========================================

    function clearUploadedPhoto() {

        photoSelectedFile = null;
        photoPoseLandmarks = null;

        photoCalibrationMode = false;
        photoCalibrationPoints = [];
        photoPixelsPerCm = null;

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
