
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

/* =========================================
   ATHLETE AI — 3D HUMAN ENGINE
========================================= */

const container = document.getElementById("human3D");

if (!container) {
    console.error("ATHLETE AI: human3D container not found.");
} else {
    startHumanEngine();
}

function startHumanEngine() {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#101827");

    const camera = new THREE.PerspectiveCamera(
        38,
        container.clientWidth / Math.max(container.clientHeight, 1),
        0.1,
        100
    );

    camera.position.set(0, 3.2, 10);

    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 3.15, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 5;
    controls.maxDistance = 18;
    controls.maxPolarAngle = Math.PI * 0.92;

    /* LIGHTING */

    scene.add(new THREE.HemisphereLight("#dcecff", "#253047", 2));

    const keyLight = new THREE.DirectionalLight("#ffffff", 3);
    keyLight.position.set(5, 9, 7);
    scene.add(keyLight);

    const fillLight = new THREE.PointLight("#00e5c0", 22, 18);
    fillLight.position.set(-5, 4, 3);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight("#6688ff", 18, 18);
    rimLight.position.set(4, 5, -5);
    scene.add(rimLight);

    /* MATERIALS */

    const skin = new THREE.MeshPhysicalMaterial({
        color: "#b7c3ce",
        roughness: 0.48,
        metalness: 0.08,
        clearcoat: 0.22
    });

    const darkMaterial = new THREE.MeshStandardMaterial({
        color: "#344352",
        roughness: 0.65,
        metalness: 0.15
    });

    const jointMaterial = new THREE.MeshStandardMaterial({
        color: "#00e5c0",
        emissive: "#007c69",
        emissiveIntensity: 0.8,
        roughness: 0.25
    });

    const body = new THREE.Group();
    const joints = new THREE.Group();
    const bones = new THREE.Group();

    scene.add(body);
    scene.add(joints);
    scene.add(bones);

    /* GEOMETRY HELPERS */

    function ellipsoid(parent, x, y, z, sx, sy, sz, material) {
        const mesh = new THREE.Mesh(
            new THREE.SphereGeometry(1, 32, 24),
            material
        );

        mesh.position.set(x, y, z);
        mesh.scale.set(sx, sy, sz);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);

        return mesh;
    }

    function segment(parent, a, b, radiusA, radiusB, material) {
        const start = new THREE.Vector3(...a);
        const end = new THREE.Vector3(...b);
        const direction = new THREE.Vector3().subVectors(end, start);

        const geometry = new THREE.CylinderGeometry(
            radiusB,
            radiusA,
            direction.length(),
            24,
            1
        );

        const mesh = new THREE.Mesh(geometry, material);

        mesh.position.copy(start).add(end).multiplyScalar(0.5);
        mesh.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            direction.normalize()
        );

        mesh.castShadow = true;
        parent.add(mesh);

        return mesh;
    }

    function joint(position, radius = 0.105) {
        const marker = new THREE.Mesh(
            new THREE.SphereGeometry(radius, 20, 16),
            jointMaterial
        );

        marker.position.set(...position);
        joints.add(marker);
    }

    function bone(a, b) {
        segment(
            bones,
            a,
            b,
            0.035,
            0.035,
            darkMaterial
        );
    }

    /* HUMAN BODY */

    // Head
    ellipsoid(body, 0, 5.85, 0, 0.39, 0.49, 0.34, skin);

    // Face and nose: front direction is +Z
    ellipsoid(body, 0, 5.79, 0.315, 0.095, 0.11, 0.10, skin);

    // Neck
    segment(body, [0, 5.45, 0], [0, 5.56, 0], 0.17, 0.18, skin);

    // Main torso
    ellipsoid(body, 0, 4.65, 0, 0.59, 0.86, 0.32, skin);

    // Chest
    ellipsoid(body, 0, 4.95, 0.025, 0.68, 0.49, 0.34, skin);

    // Abdomen
    ellipsoid(body, 0, 4.15, 0, 0.43, 0.55, 0.28, skin);

    // Pelvis
    ellipsoid(body, 0, 3.55, 0, 0.53, 0.35, 0.32, skin);

    // Shoulders
    ellipsoid(body, -0.65, 5.12, 0, 0.25, 0.27, 0.27, skin);
    ellipsoid(body, 0.65, 5.12, 0, 0.25, 0.27, 0.27, skin);

    /* ARMS */

    const armData = [
        {
            shoulder: [-0.70, 5.10, 0],
            elbow: [-0.88, 4.45, 0.02],
            wrist: [-0.91, 3.85, 0.08],
            hand: [-0.91, 3.62, 0.12]
        },
        {
            shoulder: [0.70, 5.10, 0],
            elbow: [0.88, 4.45, 0.02],
            wrist: [0.91, 3.85, 0.08],
            hand: [0.91, 3.62, 0.12]
        }
    ];

    armData.forEach(arm => {
        ellipsoid(body, ...arm.shoulder, 0.23, 0.23, 0.23, skin);

        segment(body, arm.shoulder, arm.elbow, 0.20, 0.145, skin);
        ellipsoid(body, ...arm.elbow, 0.15, 0.15, 0.15, skin);

        segment(body, arm.elbow, arm.wrist, 0.145, 0.095, skin);
        ellipsoid(body, ...arm.wrist, 0.10, 0.10, 0.10, skin);

        ellipsoid(body, ...arm.hand, 0.115, 0.19, 0.085, skin);

        // Fingers
        for (let i = 0; i < 4; i++) {
            const offset = (i - 1.5) * 0.045;
            segment(
                body,
                [arm.hand[0] + offset, 3.55, 0.14],
                [arm.hand[0] + offset, 3.43, 0.14],
                0.022,
                0.016,
                skin
            );
        }

        bone(arm.shoulder, arm.elbow);
        bone(arm.elbow, arm.wrist);

        joint(arm.shoulder);
        joint(arm.elbow);
        joint(arm.wrist);
    });

    /* LEGS */

    const legs = [
        {
            hip: [-0.29, 3.42, 0],
            knee: [-0.31, 1.95, 0.02],
            ankle: [-0.32, 0.45, 0.02],
            foot: [-0.32, 0.22, 0.23]
        },
        {
            hip: [0.29, 3.42, 0],
            knee: [0.31, 1.95, 0.02],
            ankle: [0.32, 0.45, 0.02],
            foot: [0.32, 0.22, 0.23]
        }
    ];

    legs.forEach(leg => {
        ellipsoid(body, ...leg.hip, 0.25, 0.25, 0.25, skin);

        segment(body, leg.hip, leg.knee, 0.26, 0.17, skin);
        ellipsoid(body, ...leg.knee, 0.17, 0.17, 0.17, skin);

        segment(body, leg.knee, leg.ankle, 0.17, 0.105, skin);
        ellipsoid(body, ...leg.ankle, 0.11, 0.11, 0.11, skin);

        ellipsoid(body, ...leg.foot, 0.16, 0.12, 0.32, skin);

        bone(leg.hip, leg.knee);
        bone(leg.knee, leg.ankle);

        joint(leg.hip);
        joint(leg.knee);
        joint(leg.ankle);
    });

    /* SPINE */

    const spinePoints = [
        [0, 3.65, -0.20],
        [0, 4.15, -0.25],
        [0, 4.65, -0.27],
        [0, 5.05, -0.15]
    ];

    for (let i = 0; i < spinePoints.length - 1; i++) {
        bone(spinePoints[i], spinePoints[i + 1]);
    }

    /* FLOOR AND GRID */

    const floor = new THREE.Mesh(
        new THREE.CircleGeometry(5, 64),
        new THREE.MeshStandardMaterial({
            color: "#182435",
            roughness: 0.9
        })
    );

    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.02;
    scene.add(floor);

    const grid = new THREE.GridHelper(10, 30, "#00a98e", "#30445a");
    grid.position.y = 0.04;
    scene.add(grid);

    /* CONTROL ELEMENTS */

    const $ = id => document.getElementById(id);

    function connectToggle(id, target) {
        const element = $(id);
        if (!element) return;

        target.visible = element.checked;

        element.addEventListener("change", () => {
            target.visible = element.checked;
        });
    }

    connectToggle("toggleBody", body);
    connectToggle("toggleJoints", joints);
    connectToggle("toggleBones", bones);
    connectToggle("toggleGrid", grid);

    const rotateInput = $("toggleRotate");
    let autoRotate = rotateInput ? rotateInput.checked : true;

    if (rotateInput) {
        rotateInput.addEventListener("change", () => {
            autoRotate = rotateInput.checked;
        });
    }

    const scaleInput = $("modelScale");
    const scaleValue = $("scaleValue");

    // The slider is in percent (75 to 125), the model scale is a factor.
    function applyScale(percent) {
        const scale = percent / 100;
        body.scale.setScalar(scale);
        joints.scale.setScalar(scale);
        bones.scale.setScalar(scale);
        if (scaleValue) scaleValue.textContent = percent + "%";
    }

    if (scaleInput) {
        scaleInput.addEventListener("input", () => {
            const percent = Number(scaleInput.value);
            if (Number.isFinite(percent)) applyScale(percent);
        });
    }

    const glowInput = $("glowLevel");
    const glowValue = $("glowValue");

    if (glowInput) {
        glowInput.addEventListener("input", () => {
            const glow = Number(glowInput.value) / 100;
            jointMaterial.emissiveIntensity = glow * 2;
            fillLight.intensity = 5 + glow * 30;
            if (glowValue) glowValue.textContent = glowInput.value + "%";
        });
    }

    /* CAMERA VIEWS */

    function setView(view) {
        const distance = 10;

        if (view === "front") {
            camera.position.set(0, 3.2, distance);
        } else if (view === "side") {
            camera.position.set(distance, 3.2, 0);
        } else if (view === "back") {
            camera.position.set(0, 3.2, -distance);
        }

        controls.target.set(0, 3.15, 0);
        controls.update();

        document.querySelectorAll("[data-view]").forEach(button => {
            button.classList.toggle("selected", button.dataset.view === view);
        });

        const viewNames = { front: "روبه‌رو", side: "پهلو", back: "پشت" };
        const mode = $("cameraMode");
        if (mode) mode.textContent = viewNames[view] || view;
    }

    document.querySelectorAll("[data-view]").forEach(button => {
        button.addEventListener("click", () => {
            setView(button.dataset.view);
        });
    });

    /* RESET */

    const resetButton = $("resetView");

    if (resetButton) {
        resetButton.addEventListener("click", () => {
            setView("front");

            applyScale(100);

            if (scaleInput) scaleInput.value = 100;

            if (glowInput) {
                glowInput.value = 70;
                glowInput.dispatchEvent(new Event("input"));
            }
        });
    }

    /* SCREENSHOT */

    const captureButton = $("captureModel");

    if (captureButton) {
        captureButton.addEventListener("click", () => {
            renderer.render(scene, camera);

            const link = document.createElement("a");
            link.download = "ATHLETE-AI-3D-MODEL.png";
            link.href = renderer.domElement.toDataURL("image/png");
            link.click();
        });
    }

    /* STATUS */

    const countElement = $("jointCount");
    const stateElement = $("renderState");

    if (countElement) {
        countElement.textContent = joints.children.length;
    }

    if (stateElement) {
        stateElement.textContent = "آماده";
    }

    const cameraMode = $("cameraMode");

    if (cameraMode) {
        cameraMode.textContent = "روبه‌رو";
    }

    /* RESPONSIVE SIZE */

    function resize() {
        const width = container.clientWidth;
        const height = container.clientHeight;

        if (!width || !height) return;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height);
    }

    if (window.ResizeObserver) {
        const observer = new ResizeObserver(resize);
        observer.observe(container);
    } else {
        window.addEventListener("resize", resize);
    }

    /* ANIMATION */

    function animate() {
        requestAnimationFrame(animate);

        if (autoRotate) {
            body.rotation.y += 0.003;
            joints.rotation.y = body.rotation.y;
            bones.rotation.y = body.rotation.y;
        }

        controls.update();
        renderer.render(scene, camera);
    }

    animate();

    console.log("ATHLETE AI 3D HUMAN ENGINE READY");
}
