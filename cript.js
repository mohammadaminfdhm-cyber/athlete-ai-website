[1mdiff --cc script.js[m
[1mindex 8eb90b5,c3296e7..0000000[m
[1m--- a/script.js[m
[1m+++ b/script.js[m
[36m@@@ -37,22 -38,15 +38,31 @@@[m [mdocument.addEventListener("DOMContentLo[m
                  navigation.classList.contains("active");[m
  [m
              menuButton.textContent = isOpen ? "×" : "☰";[m
[32m +            menuButton.setAttribute("aria-expanded", String(isOpen));[m
          });[m
[32m +    }[m
[32m +[m
[32m +    function closeMenu() {[m
[32m +        if (!menuButton || !navigation) {[m
[32m +            return;[m
[32m +        }[m
[32m +        navigation.classList.remove("open", "active");[m
[32m +        menuButton.textContent = "☰";[m
[32m +        menuButton.setAttribute("aria-expanded", "false");[m
[32m +    }[m
  [m
[32m +    if (navigation) {[m
          navigation.querySelectorAll("a").forEach(link => {[m
[32m++<<<<<<< Updated upstream[m
[32m +            link.addEventListener("click", closeMenu);[m
[32m++=======[m
[32m+ [m
[32m+             link.addEventListener("click", function () {[m
[32m+ [m
[32m+                 navigation.classList.remove("open", "active");[m
[32m+                 menuButton.textContent = "☰";[m
[32m+             });[m
[32m++>>>>>>> Stashed changes[m
          });[m
      }[m
  [m
[36m@@@ -74,9 -72,8 +88,10 @@@[m
  [m
              body.classList.toggle("light-theme");[m
  [m
[32m +            applyChartTheme();[m
[32m +[m
              try {[m
[32m+ [m
                  localStorage.setItem([m
                      "athleteTheme",[m
                      body.classList.contains("light-theme")[m
[36m@@@ -216,7 -179,15 +234,19 @@@[m
              type: "line",[m
  [m
              data: {[m
[32m++<<<<<<< Updated upstream[m
[32m +                labels: [],[m
[32m++=======[m
[32m+ [m
[32m+                 labels: [[m
[32m+                     "شروع",[m
[32m+                     "مرحله ۱",[m
[32m+                     "مرحله ۲",[m
[32m+                     "مرحله ۳",[m
[32m+                     "مرحله ۴",[m
[32m+                     "پایان"[m
[32m+                 ],[m
[32m++>>>>>>> Stashed changes[m
  [m
                  datasets: [{[m
                      label: "زاویه زانو",[m
[36m@@@ -349,15 -295,7 +380,19 @@@[m
  [m
          try {[m
  [m
[32m++<<<<<<< Updated upstream[m
[32m +            const controller = new AbortController();[m
[32m +            const timer = setTimeout(() => controller.abort(), 60000);[m
[32m +[m
[32m +            const response = await fetch([m
[32m +                API_URL + "/api/status",[m
[32m +                { signal: controller.signal }[m
[32m +            );[m
[32m +[m
[32m +            clearTimeout(timer);[m
[32m++=======[m
[32m+             const response = await fetch(apiUrl + "/api/status");[m
[32m++>>>>>>> Stashed changes[m
  [m
              if (!response.ok) {[m
                  throw new Error("سرور پاسخ مناسب نداد.");[m
[36m@@@ -365,9 -303,11 +400,17 @@@[m
  [m
              const data = await response.json();[m
  [m
[32m++<<<<<<< Updated upstream[m
[32m +            const online = data.success === true || data.status === "online";[m
[32m +[m
[32m +            if (online && data.engine && data.model) {[m
[32m++=======[m
[32m+             if ([m
[32m+                 data.status === "online" &&[m
[32m+                 data.engine === true &&[m
[32m+                 data.model === true[m
[32m+             ) {[m
[32m++>>>>>>> Stashed changes[m
  [m
                  analysisStatus.textContent =[m
                      "اتصال به Python برقرار است. موتور و مدل آماده‌اند.";[m
[36m@@@ -381,17 -320,19 +424,24 @@@[m
                  analysisStatus.textContent =[m
                      "سرور روشن است، اما موتور یا مدل آماده نیست.";[m
  [m
[32m++<<<<<<< Updated upstream[m
[32m +                setApiPill("offline", "مدل سرور آماده نیست");[m
[32m++=======[m
[32m+                 analysisStatus.style.background = "#fff0cc";[m
[32m+                 analysisStatus.style.color = "#805900";[m
[32m++>>>>>>> Stashed changes[m
              }[m
  [m
          } catch (error) {[m
  [m
[32m+             console.error("Server connection error:", error);[m
[32m+ [m
              analysisStatus.textContent =[m
[31m -                "اتصال به Python برقرار نیست. سرور را بررسی کن.";[m
[32m +                "اتصال به سرور تحلیل برقرار نیست. تحلیل ویدئو فعلاً در دسترس نیست؛ بخش اندازه‌گیری قد بدون سرور کار می‌کند.";[m
[32m +[m
[32m +            setApiPill("offline", "سرور تحلیل در دسترس نیست");[m
  [m
[31m -            analysisStatus.style.background = "#ffe4e4";[m
[31m -            analysisStatus.style.color = "#a32020";[m
[32m +            analysisStatus.className = "status-error";[m
          }[m
      }[m
  [m
[36m@@@ -469,20 -446,17 +555,31 @@@[m
              }[m
  [m
              if (selectedVideo.size > 200 * 1024 * 1024) {[m
[32m+ [m
                  analysisStatus.textContent =[m
[32m++<<<<<<< Updated upstream[m
[32m +                    "حجم ویدئو نباید بیشتر از 200 مگابایت باشد.";[m
[32m++=======[m
[32m+                     "حجم ویدئو نباید بیشتر از ۲۰۰ مگابایت باشد.";[m
[32m+ [m
[32m++>>>>>>> Stashed changes[m
                  return;[m
              }[m
  [m
              const formData = new FormData();[m
  [m
[32m++<<<<<<< Updated upstream[m
[32m +            // The server expects the upload in a field named "file".[m
[32m +            formData.append("file", selectedVideo);[m
[32m +[m
[32m +            formData.append([m
[32m +                "movement_label",[m
[32m +                movementSelect ? movementSelect.value : "نامشخص"[m
[32m +            );[m
[32m++=======[m
[32m+             // Backend requires the multipart field name "file".[m
[32m+             formData.append("file", selectedVideo);[m
[32m++>>>>>>> Stashed changes[m
  [m
              analysisButton.disabled = true;[m
              analysisButton.textContent = "در حال تحلیل ویدئو...";[m
[36m@@@ -502,31 -479,34 +602,62 @@@[m
                      }[m
                  );[m
  [m
[32m++<<<<<<< Updated upstream[m
[32m +                let data = {};[m
[32m +[m
[32m +                try {[m
[32m +                    data = await response.json();[m
[32m +                } catch (parseError) {[m
[32m +                    data = {};[m
[32m +                }[m
[32m +[m
[32m +                if (!response.ok) {[m
[32m +[m
[32m +                    let detail = data.detail;[m
[32m +[m
[32m +                    if (Array.isArray(detail)) {[m
[32m +                        detail = detail.map(item => item.msg || "").join(" ");[m
[32m +                    }[m
[32m +[m
[32m +                    throw new Error([m
[32m +                        typeof detail === "string" && detail[m
[32m +                            ? detail[m
[32m +                            : "تحلیل ویدئو ناموفق بود (کد " + response.status + ")."[m
[32m +                    );[m
[32m +                }[m
[32m +[m
[32m +                if (data.success === false) {[m
[32m +                    throw new Error("تحلیل با موفقیت انجام نشد.");[m
[32m++=======[m
[32m+                 const responseText = await response.text();[m
[32m+ [m
[32m+                 let data;[m
[32m+ [m
[32m+                 try {[m
[32m+                     data = JSON.parse(responseText);[m
[32m+                 } catch (parseError) {[m
[32m+                     throw new Error([m
[32m+                         "پاسخ سرور قابل خواندن نیست. وضعیت HTTP: " +[m
[32m+                