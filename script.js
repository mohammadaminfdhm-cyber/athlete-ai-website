
/* =====================================================
   ATHLETE AI — SMART HEIGHT CAMERA
   مرحله اول: دوربین زنده و تشخیص کامل بودن بدن
   ===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const cameraVideo = document.getElementById("heightCamera");
    const cameraCanvas = document.getElementById("heightOverlay");

    const startCameraButton = document.getElementById("startHeightCamera");
    const stopCameraButton = document.getElementById("stopHeightCamera");

    const cameraPlaceholder = document.getElementById("heightCameraPlaceholder");
    const cameraState = document.getElementById("heightCameraState");
    const cameraStatus = document.getElementById("heightStatus");
    const poseResult = document.getElementById("heightPoseResult");

    if (
        !cameraVideo ||
        !cameraCanvas ||
        !startCameraButton ||
        !stopCameraButton
    ) {
        return;
    }

    const canvasContext = cameraCanvas.getContext("2d");

    let cameraStream = null;
    let poseLandmarker = null;
    let animationFrameId = null;
    let cameraRunning = false;
    let lastVideoTime = -1;
    let loadingModel = false;

    const MEDIAPIPE_VERSION = "0.10.14";

    const MEDIAPIPE_CDN =
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@" +
        MEDIAPIPE_VERSION;

    function updateStatus(message, type = "normal") {

        cameraStatus.textContent = message;

        const colors = {
            normal: {
                background: "rgba(98,201,255,.09)",
                color: "var(--text)"
            },
            success: {
                background: "rgba(90,240,187,.10)",
                color: "var(--green)"
            },
            warning: {
                background: "rgba(255,190,90,.10)",
                color: "#ffc46b"
            },
            error: {
                background: "rgba(255,113,136,.10)",
                color: "#ff7188"
            }
        };

        Object.assign(
            cameraStatus.style,
            colors[type] || colors.normal
        );
    }

    async function loadPoseModel() {

        if (poseLandmarker) {
            return poseLandmarker;
        }

        if (loadingModel) {
            throw new Error("مدل تشخیص بدن در حال بارگذاری است.");
        }

        loadingModel = true;

        updateStatus(
            "در حال بارگذاری مدل هوش مصنوعی تشخیص بدن..."
        );

        try {

            const visionModule = await import(
                MEDIAPIPE_CDN + "/vision_bundle.mjs"
            );

            const FilesetResolver = visionModule.FilesetResolver;
            const PoseLandmarker = visionModule.PoseLandmarker;

            const vision = await FilesetResolver.forVisionTasks(
                MEDIAPIPE_CDN + "/wasm"
            );

            poseLandmarker = await PoseLandmarker.createFromOptions(
                vision,
                {
                    baseOptions: {
                        modelAssetPath:
                            "https://storage.googleapis.com/mediapipe-models/" +
                            "pose_landmarker/pose_landmarker_lite/float16/1/" +
                            "pose_landmarker_lite.task",
                        delegate: "GPU"
                    },

                    runningMode: "VIDEO",
                    numPoses: 1,

                    minPoseDetectionConfidence: 0.5,
                    minPosePresenceConfidence: 0.5,
                    minTrackingConfidence: 0.5
                }
            );

            return poseLandmarker;

        } catch (error) {

            poseLandmarker = null;

            throw new Error(
                "بارگذاری مدل تشخیص بدن ناموفق بود. اتصال اینترنت را بررسی کن."
            );

        } finally {

            loadingModel = false;

        }
    }

    async function startCamera() {

        if (cameraRunning) {
            return;
        }

        startCameraButton.disabled = true;

        try {

            updateStatus(
                "در حال آماده‌سازی دوربین..."
            );

            if (!navigator.mediaDevices ||
                !navigator.mediaDevices.getUserMedia) {

                throw new Error(
                    "مرورگر اجازه دسترسی به دوربین را نمی‌دهد. سایت باید HTTPS یا localhost باشد."
                );

            }

            const modelPromise = loadPoseModel();

            cameraStream = await navigator.mediaDevices.getUserMedia({

                audio: false,

                video: {
                    facingMode: {
                        ideal: "environment"
                    },

                    width: {
                        ideal: 1280
                    },

                    height: {
                        ideal: 720
                    },

                    frameRate: {
                        ideal: 30,
                        max: 30
                    }
                }

            });

            cameraVideo.srcObject = cameraStream;

            await cameraVideo.play();

            await modelPromise;

            cameraRunning = true;

            cameraPlaceholder.hidden = true;

            cameraState.textContent = "دوربین فعال است";

            startCameraButton.disabled = true;
            stopCameraButton.disabled = false;

            updateStatus(
                "دوربین فعال شد. روبه‌روی دوربین بایست و تمام بدن را داخل کادر قرار بده.",
                "success"
            );

            resizeCanvas();

            detectPose();

        } catch (error) {

            stopCamera();

            cameraState.textContent = "خطا در دوربین";

            updateStatus(
                error.message || "فعال‌سازی دوربین ناموفق بود.",
                "error"
            );

        } finally {

            startCameraButton.disabled = false;

        }
    }

    function stopCamera() {

        cameraRunning = false;

        if (animationFrameId) {

            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;

        }

        if (cameraStream) {

            cameraStream.getTracks().forEach(track => {
                track.stop();
            });

            cameraStream = null;

        }

        cameraVideo.pause();
        cameraVideo.srcObject = null;

        canvasContext.clearRect(
            0,
            0,
            cameraCanvas.width,
            cameraCanvas.height
        );

        cameraPlaceholder.hidden = false;

        cameraState.textContent = "دوربین خاموش است";

        poseResult.textContent = "در انتظار دوربین";

        startCameraButton.disabled = false;
        stopCameraButton.disabled = true;

        updateStatus(
            "دوربین خاموش شد."
        );

    }

    function resizeCanvas() {

        if (!cameraVideo.videoWidth) {
            return;
        }

        cameraCanvas.width = cameraVideo.videoWidth;
        cameraCanvas.height = cameraVideo.videoHeight;

    }

    function drawPoint(x, y, color = "#5af0bb") {

        canvasContext.beginPath();

        canvasContext.arc(
            x * cameraCanvas.width,
            y * cameraCanvas.height,
            5,
            0,
            Math.PI * 2
        );

        canvasContext.fillStyle = color;
        canvasContext.fill();

        canvasContext.strokeStyle = "#07131d";
        canvasContext.lineWidth = 2;

        canvasContext.stroke();

    }

    function drawLine(first, second) {

        if (!first || !second) {
            return;
        }

        const visibilityA = first.visibility ?? 1;
        const visibilityB = second.visibility ?? 1;

        if (visibilityA < 0.5 || visibilityB < 0.5) {
            return;
        }

        canvasContext.beginPath();

        canvasContext.moveTo(
            first.x * cameraCanvas.width,
            first.y * cameraCanvas.height
        );

        canvasContext.lineTo(
            second.x * cameraCanvas.width,
            second.y * cameraCanvas.height
        );

        canvasContext.strokeStyle = "#5af0bb";
        canvasContext.lineWidth = 3;

        canvasContext.stroke();

    }

    function drawSkeleton(landmarks) {

        const connections = [

            [11, 12],
            [11, 13],
            [13, 15],
            [12, 14],
            [14, 16],

            [11, 23],
            [12, 24],
            [23, 24],

            [23, 25],
            [25, 27],

            [24, 26],
            [26, 28],

            [27, 29],
            [29, 31],

            [28, 30],
            [30, 32]

        ];

        canvasContext.clearRect(
            0,
            0,
            cameraCanvas.width,
            cameraCanvas.height
        );

        connections.forEach(([a, b]) => {
            drawLine(landmarks[a], landmarks[b]);
        });

        landmarks.forEach((point, index) => {

            if (
                index < 11 ||
                (point.visibility ?? 1) < 0.5
            ) {
                return;
            }

            drawPoint(
                point.x,
                point.y
            );

        });

    }

    function checkFullBody(landmarks) {

        const importantPoints = [

            landmarks[0],  // Nose
            landmarks[11], // Left shoulder
            landmarks[12], // Right shoulder

            landmarks[23], // Left hip
            landmarks[24], // Right hip

            landmarks[27], // Left ankle
            landmarks[28], // Right ankle

            landmarks[31], // Left foot
            landmarks[32]  // Right foot

        ];

        const visiblePoints = importantPoints.filter(point => {

            return point &&
                (point.visibility ?? 1) >= 0.5;

        });

        if (visiblePoints.length < 7) {

            return {
                complete: false,
                message: "بدن به‌طور کامل تشخیص داده نشد. روبه‌روی دوربین قرار بگیر."
            };

        }

        const head = landmarks[0];

        const leftAnkle = landmarks[27];
        const rightAnkle = landmarks[28];

        const leftFoot = landmarks[31];
        const rightFoot = landmarks[32];

        const feet = [leftAnkle, rightAnkle, leftFoot, rightFoot]
            .filter(point => point && (point.visibility ?? 1) >= 0.5);

        if (!head || feet.length === 0) {

            return {
                complete: false,
                message: "سر یا پاها به‌خوبی دیده نمی‌شوند."
            };

        }

        const lowestFoot = Math.max(
            ...feet.map(point => point.y)
        );

        const headInside =
            head.y > 0.02 &&
            head.y < 0.96;

        const feetInside =
            lowestFoot > 0 &&
            lowestFoot < 0.98;

        const bodyInside = importantPoints.every(point => {

            if (!point || (point.visibility ?? 1) < 0.5) {
                return true;
            }

            return (
                point.x >= 0.01 &&
                point.x <= 0.99 &&
                point.y >= 0.01 &&
                point.y <= 0.99
            );

        });

        if (!headInside || !feetInside || !bodyInside) {

            return {
                complete: false,
                message: "تمام بدن داخل تصویر نیست. کمی از دوربین فاصله بگیر یا کادر را تنظیم کن."
            };

        }

        return {
            complete: true,
            message: "بدن به‌طور کامل داخل کادر تشخیص داده شد."
        };

    }

    function detectPose() {

        if (!cameraRunning || !poseLandmarker) {
            return;
        }

        if (
            cameraVideo.readyState >= 2 &&
            cameraVideo.currentTime !== lastVideoTime
        ) {

            lastVideoTime = cameraVideo.currentTime;

            try {

                const result = poseLandmarker.detectForVideo(
                    cameraVideo,
                    performance.now()
                );

                if (
                    result.landmarks &&
                    result.landmarks.length > 0
                ) {

                    const landmarks = result.landmarks[0];

                    drawSkeleton(landmarks);

                    const bodyCheck = checkFullBody(landmarks);

                    if (bodyCheck.complete) {

                        poseResult.textContent = "بدن کامل تشخیص داده شد";

                        updateStatus(
                            bodyCheck.message,
                            "success"
                        );

                    } else {

                        poseResult.textContent = "نیاز به تنظیم موقعیت";

                        updateStatus(
                            bodyCheck.message,
                            "warning"
                        );

                    }

                } else {

                    canvasContext.clearRect(
                        0,
                        0,
                        cameraCanvas.width,
                        cameraCanvas.height
                    );

                    poseResult.textContent = "بدنی تشخیص داده نشد";

                    updateStatus(
                        "در تصویر بدن پیدا نشد. نور و فاصله دوربین را بررسی کن.",
                        "warning"
                    );

                }

            } catch (error) {

                updateStatus(
                    "خطا در پردازش تصویر دوربین.",
                    "error"
                );

            }

        }

        animationFrameId = requestAnimationFrame(detectPose);

    }

    startCameraButton.addEventListener(
        "click",
        startCamera
    );

    stopCameraButton.addEventListener(
        "click",
        stopCamera
    );

    window.addEventListener("beforeunload", function () {

        stopCamera();

    });

    window.addEventListener("resize", function () {

        if (cameraRunning) {
            resizeCanvas();
        }

    });

});
