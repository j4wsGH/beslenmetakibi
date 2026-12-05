
    const STORAGE_KEY = "su_takip_v5_data";
    const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
    const KEEP_DAYS = 90;

    const DEFAULT_REWARDS = [
      "🏆 Hidrasyon Ustası! Günlük su kotanı tamamladın.",
      "🌟 Altın Damla Rozeti! Vücudun bugün harika beslendi.",
      "⚡ Odak & Enerji Ödülü! Seri devam ediyor.",
      "🌊 Okyanus Ruhu! Hedefine ulaştın, kendine küçük bir mola ver."
    ];

    const DEFAULT_PRESETS = [
      { id: "p-1", tag: "Öğle", name: "200g Tavuk Göğsü + 150g Pirinç", kcal: 780, protein: 52, carb: 118, fat: 8 },
      { id: "p-2", tag: "Kahvaltı", name: "4 Yumurta + 80g Yulaf + Muz", kcal: 680, protein: 34, carb: 76, fat: 24 },
      { id: "p-3", tag: "Antrenman Sonrası", name: "1 Ölçek Whey + Muz + 30g Fıstık Ezmesi", kcal: 420, protein: 32, carb: 36, fat: 16 },
      { id: "p-4", tag: "Akşam", name: "200g Kırmızı Et / Köfte + Makarna", kcal: 820, protein: 48, carb: 88, fat: 28 }
    ];

    const DEFAULT_ROUTINES = [
      { id: "r-1", label: "5g Kreatin Monohidrat" },
      { id: "r-2", label: "Multivitamin / Omega-3" },
      { id: "r-3", label: "Antrenman Tamamlandı" },
      { id: "r-4", label: "7+ Saat Uyku" }
    ];

    const DEFAULT_ACT_CATEGORIES = [
      { id: "cat-gym", name: "Ağırlık Antrenmanı", icon: "🏋️", kcalPerMin: 7.5 },
      { id: "cat-walk", name: "Yürüyüş / Adım", icon: "🚶", kcalPerMin: 4.5 },
      { id: "cat-cardio", name: "Kardiyo / Koşu", icon: "🏃", kcalPerMin: 9.5 },
      { id: "cat-work", name: "İş / Ayakta Hareket", icon: "🛠️", kcalPerMin: 3.5 },
      { id: "cat-stretch", name: "Esnetme / Mobilite", icon: "🧘", kcalPerMin: 3.0 }
    ];

    const DEFAULT_ACT_PRESETS = [
      { id: "ap-1", category: "Ağırlık Antrenmanı", name: "Salon / Direnç Antrenmanı", minutes: 60, kcal: 450, intensity: "Yüksek" },
      { id: "ap-2", category: "Yürüyüş / Adım", name: "Tempolu Yürüyüş", minutes: 30, kcal: 140, intensity: "Orta" },
      { id: "ap-3", category: "Kardiyo / Koşu", name: "Hafif Koşu / Bisiklet", minutes: 25, kcal: 230, intensity: "Yüksek" },
      { id: "ap-4", category: "Esnetme / Mobilite", name: "Esnetme & Isınma", minutes: 15, kcal: 45, intensity: "Düşük" }
    ];

    function todayStr(offsetDays = 0) {
      const d = new Date();
      d.setDate(d.getDate() + offsetDays);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }

    function shortDayLabel(offsetDays, isoDate) {
      if (offsetDays === 0) return "Bugün";
      if (offsetDays === -1) return "Dün";
      const d = new Date(isoDate + "T00:00:00");
      return d.toLocaleDateString("tr-TR", { weekday: "short" });
    }

    function formatTime(ts) {
      if (!ts) return "Henüz kayıt yok";
      const d = new Date(ts);
      return d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    }

    function defaultNutritionGoals() {
      return {
        goalType: "Kas kazanmak",
        kcal: 3000,
        protein: 150,
        carb: 412,
        fat: 83
      };
    }

    function defaultData() {
      return {
        schemaVersion: 3,
        activeTab: "water",
        nutriChartMode: "kcal",
        goal: 2500,
        lastDrinkAt: null,
        lastNotifiedForDrinkAt: null,
        streak: 0,
        rewardsPool: [...DEFAULT_REWARDS],
        days: {},
        nutritionGoals: defaultNutritionGoals(),
        nutriStreak: 0,
        nutritionDays: {},
        customPresets: [...DEFAULT_PRESETS],
        routines: [...DEFAULT_ROUTINES],
        routineChecks: {},
        weightLogs: [],
        activityGoalMin: 60,
        activityCategories: [...DEFAULT_ACT_CATEGORIES],
        activityPresets: [...DEFAULT_ACT_PRESETS],
        activityDays: {},
        workoutChecks: {},
        workoutSelectedDay: "monday",
        lastBackupAt: Date.now(),
        workoutLogs: {},
        sleep: {}, measures: [], fast: { start: null, hours: 16 }, fastLog: [],
        profile: { height: "", age: "", sex: "m", activity: "300", workHours: 8, workType: "0", workHot: "0" }
      };
    }

    function recordGoalSnapshot() {
      state.goalSnapshots = state.goalSnapshots && typeof state.goalSnapshots === "object" ? state.goalSnapshots : {};
      // Bugünün hedefi değiştirildiğinde aynı günün snapshot'ı da güncellenir.
      // Önceki günlerin snapshot'ları korunur.
      state.goalSnapshots[todayStr(0)] = {
        water: Number(state.goal) || 2500,
        nutrition: { ...(state.nutritionGoals || defaultNutritionGoals()) },
        activityMin: Number(state.activityGoalMin) || 60
      };
      const keys = Object.keys(state.goalSnapshots).sort();
      keys.slice(0, Math.max(0, keys.length - 365)).forEach(k => delete state.goalSnapshots[k]);
    }
    function goalsForDate(key) {
      const snap = state.goalSnapshots && state.goalSnapshots[key];
      return snap || { water: Number(state.goal) || 2500, nutrition: state.nutritionGoals || defaultNutritionGoals(), activityMin: Number(state.activityGoalMin) || 60 };
    }

    function calcStreak(isDone) {
      let i = isDone(todayStr(0)) ? 0 : 1;
      let n = 0;
      while (i < KEEP_DAYS && isDone(todayStr(-i))) { n++; i++; }
      return n;
    }
    function waterStreak() {
      return calcStreak((k) => state.days[k] && state.days[k].ml >= goalsForDate(k).water);
    }
    function nutriStreakCalc() {
      return calcStreak((k) => state.nutritionDays[k] && isNutriGoalCompleted(state.nutritionDays[k], goalsForDate(k).nutrition));
    }

    function setSaveStatus(message, isError = false) {
      const el = document.getElementById("saveStatus");
      if (!el) return;
      el.textContent = message || (isError ? "⚠️ İşlem başarısız." : "💾 Kaydedildi.");
      el.style.color = isError ? "#fca5a5" : "#6ee7b7";
      el.style.textShadow = isError ? "none" : "0 0 8px rgba(110, 231, 183, 0.25)";
    }

    function loadData() {
      const fallback = defaultData();
      try {
        const rawText = AppStorage.read(STORAGE_KEY);
        if (!rawText) {
          setSaveStatus("💾 Kayıt alanı hazır. Su, beslenme ve aktivite verilerin bu tarayıcıda saklanacak.");
          return fallback;
        }
        const raw = AppStorage.migrate(JSON.parse(rawText), fallback);
        if (!raw || typeof raw !== "object") return fallback;

        const pool = Array.isArray(raw.rewardsPool) && raw.rewardsPool.length > 0 ? raw.rewardsPool : [...DEFAULT_REWARDS];
        const presets = Array.isArray(raw.customPresets) && raw.customPresets.length > 0 ? raw.customPresets : [...DEFAULT_PRESETS];
        const routines = Array.isArray(raw.routines) && raw.routines.length > 0 ? raw.routines : [...DEFAULT_ROUTINES];
        const actCats = Array.isArray(raw.activityCategories) && raw.activityCategories.length > 0 ? raw.activityCategories : [...DEFAULT_ACT_CATEGORIES];
        const actPresets = Array.isArray(raw.activityPresets) && raw.activityPresets.length > 0 ? raw.activityPresets : [...DEFAULT_ACT_PRESETS];

        setSaveStatus("💾 Kayıtlı veriler yüklendi.");
        return {
          ...fallback,
          ...raw,
          rewardsPool: pool,
          customPresets: presets,
          routines: routines,
          routineChecks: raw.routineChecks || {},
          weightLogs: Array.isArray(raw.weightLogs) ? raw.weightLogs : [],
          days: raw.days || {},
          nutritionGoals: { ...defaultNutritionGoals(), ...(raw.nutritionGoals || {}) },
          nutritionDays: raw.nutritionDays || {},
          activityGoalMin: raw.activityGoalMin || 60,
          activityCategories: actCats,
          activityPresets: actPresets,
          activityDays: raw.activityDays || {},
          workoutChecks: raw.workoutChecks || {},
          workoutSelectedDay: raw.workoutSelectedDay || "monday"
        };
      } catch (err) {
        setSaveStatus("⚠️ Bu cihazda kayıt yapılamıyor. Verilerin saklanmayabilir; sayfayı bir web adresinden açmayı dene ve düzenli yedek al.", true);
        return fallback;
      }
    }

    let state = loadData();

    try {
      const testKey = STORAGE_KEY + "_test";
      AppStorage.write(testKey, "ok");
      AppStorage.remove(testKey);
    } catch (err) {
      setSaveStatus("⚠️ Bu cihazda kayıt yapılamıyor. Verilerin saklanmayabilir; sayfayı bir web adresinden açmayı dene ve düzenli yedek al.", true);
    }

    function switchTab(tabName) {
      if (tabName === "workout") tabName = "activity";
      window.scrollTo(0, 0);
      state.activeTab = tabName;
      document.documentElement.dataset.tab = tabName;
      const tabs = [
        ["water", "panelWater", "tabBtnWater", "active-water"],
        ["nutrition", "panelNutrition", "tabBtnNutri", "active-nutri"],
        ["activity", "panelActivity", "tabBtnAct", "active-act"],
        ["health", "panelHealth", "tabBtnHealth", "active-health"],
        ["goals", "panelGoals", "tabBtnGoals", "active-goals"]
      ];
      tabs.forEach(([key, panelId, buttonId]) => {
        document.getElementById(panelId).classList.toggle("active", key === tabName);
        document.getElementById(buttonId).className = "tab-btn";
      });
      const active = tabs.find(x => x[0] === tabName) || tabs[0];
      document.getElementById(active[2]).className = `tab-btn ${active[3]}`;
      if (tabName === "workout") renderWorkout();
      const bgc = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
      if (bgc) document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", bgc));
      saveData();
    }

    function setNutriChartMode(mode) {
      state.nutriChartMode = mode;
      saveData();
      render();
    }

    function ensureDay(dateKey) {
      if (!state.days[dateKey]) {
        state.days[dateKey] = { ml: 0, reward: null, logs: [] };
      } else if (!Array.isArray(state.days[dateKey].logs)) {
        state.days[dateKey].logs = [];
      }
      return state.days[dateKey];
    }

    function ensureNutriDay(dateKey) {
      if (!state.nutritionDays[dateKey]) {
        state.nutritionDays[dateKey] = { kcal: 0, protein: 0, carb: 0, fat: 0, meals: [] };
      } else if (!Array.isArray(state.nutritionDays[dateKey].meals)) {
        state.nutritionDays[dateKey].meals = [];
      }
      return state.nutritionDays[dateKey];
    }

    function ensureActDay(dateKey) {
      if (!state.activityDays[dateKey]) {
        state.activityDays[dateKey] = { minutes: 0, kcal: 0, items: [] };
      } else if (!Array.isArray(state.activityDays[dateKey].items)) {
        state.activityDays[dateKey].items = [];
      }
      return state.activityDays[dateKey];
    }

    function pruneOldDays() {
      const keepSet = new Set();
      Object.keys(state.workoutLogs || {}).forEach((id) => { state.workoutLogs[id] = state.workoutLogs[id].slice(-30); });
      for (let i = 0; i < KEEP_DAYS; i++) keepSet.add(todayStr(-i));
      Object.keys(state.days).forEach((k) => {
        if (!keepSet.has(k)) delete state.days[k];
      });
      Object.keys(state.nutritionDays).forEach((k) => {
        if (!keepSet.has(k)) delete state.nutritionDays[k];
      });
      Object.keys(state.routineChecks).forEach((k) => {
        if (!keepSet.has(k)) delete state.routineChecks[k];
      });
      Object.keys(state.activityDays).forEach((k) => {
        if (!keepSet.has(k)) delete state.activityDays[k];
      });
      Object.keys(state.workoutChecks || {}).forEach((k) => {
        if (!keepSet.has(k)) delete state.workoutChecks[k];
      });
      Object.keys(state.sleep || {}).forEach((k) => { if (!keepSet.has(k)) delete state.sleep[k]; });
      if (state.measures && state.measures.length > 300) state.measures = state.measures.slice(-300);
    }

    function saveData() {
      state.schemaVersion = 3;
      pruneOldDays();
      try {
        AppStorage.write(STORAGE_KEY, JSON.stringify(state));
        setSaveStatus("💾 Değişiklikler bu cihazda kaydedildi.");
        return true;
      } catch (err) {
        setSaveStatus("⚠️ Kaydedilemedi! Verilerin bu cihazda saklanamıyor. Yedek indirmeyi unutma.", true);
        console.error("Kayıt hatası:", err);
        return false;
      }
    }

    /* ==================== YEDEK İNDİR & GERİ YÜKLE ==================== */
    function exportBackup() {
      try {
        const backupState = { ...state, schemaVersion: 3 };
        const blob = new Blob([JSON.stringify(backupState, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `su-beslenme-aktivite-yedek-${todayStr(0)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        state.lastBackupAt = Date.now();
        saveData();
        alert("Yedek dosyası indirme işlemi başlatıldı. Dosyanın cihazına kaydedildiğini kontrol et.");
      } catch (err) {
        setSaveStatus("⚠️ Yedek oluşturulamadı.", true);
        alert("Yedek oluşturulamadı.");
      }
    }

    function triggerImportBackup() {
      document.getElementById("importFileInput").click();
    }

    function importBackupFile(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function(e) {
        try {
          if (file.size > 10 * 1024 * 1024) throw new Error("Yedek dosyası 10 MB sınırını aşıyor.");
          const imported = AppStorage.migrate(JSON.parse(e.target.result), defaultData());
          const isRecord = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
          const validDayMap = (map, kind) => isRecord(map) && Object.entries(map).every(([date, day]) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isRecord(day)) return false;
            if (kind === "water") return Number.isFinite(Number(day.ml)) && Number(day.ml) >= 0 && Array.isArray(day.logs || []);
            if (kind === "nutrition") return ["kcal", "protein", "carb", "fat"].every(k => Number.isFinite(Number(day[k] || 0)) && Number(day[k] || 0) >= 0) && Array.isArray(day.meals || []);
            return Number.isFinite(Number(day.minutes || 0)) && Number(day.minutes || 0) >= 0 && Array.isArray(day.items || []);
          });
          if (!isRecord(imported) || ![imported.days, imported.nutritionDays, imported.activityDays].some(isRecord) ||
              (imported.days && !validDayMap(imported.days, "water")) ||
              (imported.nutritionDays && !validDayMap(imported.nutritionDays, "nutrition")) ||
              (imported.activityDays && !validDayMap(imported.activityDays, "activity")) ||
              (imported.weightLogs !== undefined && (!Array.isArray(imported.weightLogs) || !imported.weightLogs.every(x => isRecord(x) && Number.isFinite(Number(x.kg)) && Number(x.kg) > 0))) ||
              (imported.routines !== undefined && !Array.isArray(imported.routines)) ||
              (imported.customPresets !== undefined && !Array.isArray(imported.customPresets))) {
            alert("Yedek dosyası bozuk veya beklenen veri yapısında değil. Mevcut kayıtların korunması için içe aktarma iptal edildi.");
            return;
          }
          if (!confirm("Mevcut verilerin üzerine yedek dosyasındaki veriler yüklensin mi? Önce mevcut verilerinin ayrıca yedeğini almanı öneririm.")) return;
          const base = defaultData();
          state = {
            ...base,
            ...imported,
            rewardsPool: Array.isArray(imported.rewardsPool) && imported.rewardsPool.length > 0 ? imported.rewardsPool : base.rewardsPool,
            customPresets: Array.isArray(imported.customPresets) && imported.customPresets.length > 0 ? imported.customPresets : base.customPresets,
            routines: Array.isArray(imported.routines) && imported.routines.length > 0 ? imported.routines : base.routines,
            routineChecks: imported.routineChecks || {},
            weightLogs: Array.isArray(imported.weightLogs) ? imported.weightLogs : [],
            days: imported.days || {},
            nutritionGoals: { ...defaultNutritionGoals(), ...(imported.nutritionGoals || {}) },
            nutritionDays: imported.nutritionDays || {},
            activityGoalMin: imported.activityGoalMin || base.activityGoalMin,
            activityCategories: Array.isArray(imported.activityCategories) && imported.activityCategories.length > 0 ? imported.activityCategories : base.activityCategories,
            activityPresets: Array.isArray(imported.activityPresets) && imported.activityPresets.length > 0 ? imported.activityPresets : base.activityPresets,
            activityDays: imported.activityDays || {},
            workoutChecks: (imported.workoutChecks && typeof imported.workoutChecks === "object") ? imported.workoutChecks : {},
            workoutSelectedDay: ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"].includes(imported.workoutSelectedDay) ? imported.workoutSelectedDay : "monday",
            goal: Number(imported.goal) > 0 ? Number(imported.goal) : base.goal,
            lastBackupAt: Date.now(),
            workoutLogs: (imported.workoutLogs && typeof imported.workoutLogs === "object") ? imported.workoutLogs : {},
            profile: imported.profile || base.profile,
            sleep: imported.sleep && typeof imported.sleep === "object" ? imported.sleep : {},
            measures: Array.isArray(imported.measures) ? imported.measures : [],
            fast: imported.fast || { start: null, hours: 16 },
            fastLog: Array.isArray(imported.fastLog) ? imported.fastLog : [],
            programs: imported.programs && typeof imported.programs === "object" ? imported.programs : {},
            programId: imported.programId || "home"
          };
          saveData();
          recordGoalSnapshot();
    saveData();
    switchTab(["water", "nutrition", "activity", "health", "goals"].includes(state.activeTab) ? state.activeTab : "water");
          render();
          alert("Yedek başarıyla geri yüklendi!");
        } catch (err) {
          alert("Dosya okunurken hata oluştu.");
        } finally {
          event.target.value = "";
        }
      };
      reader.readAsText(file);
    }

    /* ==================== SU TAKİBİ FONKSİYONLARI ==================== */
    function nativeNotif() {
      return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
    }
    async function syncNativeReminder() {
      const LN = nativeNotif();
      if (!LN || !state.lastDrinkAt) return;
      const at = state.lastDrinkAt + TWO_HOURS_MS;
      if (window._remSched === at) return;
      window._remSched = at;
      try {
        await LN.cancel({ notifications: [{ id: 1 }] });
        const h = new Date(at).getHours();
        if (at > Date.now() && h < 23 && h >= 7) {
          await LN.schedule({ notifications: [{ id: 1, title: "Su İçme Hatırlatıcısı", body: "2 saattir su kaydı girmedin! Bir bardak su içip kotanı azalt.", schedule: { at: new Date(at) } }] });
        }
      } catch (e) {}
    }
    function requestNotifPermission() {
      const LN = nativeNotif();
      if (LN) {
        LN.requestPermissions().then((r) => alert(r.display === "granted" ? "Bildirim izni verildi! Uygulama kapalıyken de hatırlatır." : "Bildirim izni verilmedi."));
        return;
      }
      if (!("Notification" in window)) {
        alert("Bu tarayıcı sistem bildirimi desteklemiyor; uygulama içi uyarı aktif kalacak.");
        return;
      }
      Notification.requestPermission().then((perm) => {
        alert(perm === "granted" ? "Bildirim izni verildi! Not: Hatırlatıcı yalnızca uygulama açıkken çalışır." : "Bildirim izni verilmedi; uyarı ekranda görünecek.");
      });
    }

    function sendTwoHourNotification() {
      const msg = "2 saattir su kaydı girmedin! Bir bardak su içip kotanı azalt.";
      if ("Notification" in window && Notification.permission === "granted") {
        try {
          new Notification("💧 Su İçme Hatırlatıcısı", { body: msg });
        } catch (_) {}
      }
    }

    function pickReward() {
      const pool = state.rewardsPool.length > 0 ? state.rewardsPool : DEFAULT_REWARDS;
      return pool[Math.floor(Math.random() * pool.length)];
    }

    function addWater(amount) {
      if (!amount || amount <= 0) return;
      const tKey = todayStr(0);
      const day = ensureDay(tKey);
      const wasCompleted = day.ml >= state.goal;
      const now = Date.now();

      day.ml += amount;
      day.logs.push({
        id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
        ts: now,
        ml: amount
      });
      state.lastDrinkAt = now;
      state.lastNotifiedForDrinkAt = null;

      if (!wasCompleted && day.ml >= state.goal) {
        day.reward = pickReward();
        
      }

      saveData();
      render();
    }

    function deleteTodayLog(logId) {
      const day = ensureDay(todayStr(0));
      const target = day.logs.find((item) => item.id === logId);
      if (!target) return;

      day.logs = day.logs.filter((item) => item.id !== logId);
      day.ml = Math.max(0, day.ml - target.ml);
      if (day.ml < state.goal) {
        day.reward = null;
      }

      const latestLog = day.logs[day.logs.length - 1];
      state.lastDrinkAt = latestLog ? latestLog.ts : null;
      state.lastNotifiedForDrinkAt = null;

      saveData();
      render();
    }

    function renderTodayLogs() {
      const day = ensureDay(todayStr(0));
      const listEl = document.getElementById("todayLogsList");
      const countEl = document.getElementById("todayLogCount");
      listEl.innerHTML = "";
      countEl.textContent = `${day.logs.length} kayıt`;

      if (day.logs.length === 0) {
        const empty = document.createElement("p");
        empty.className = "sub";
        empty.textContent = "Bugün henüz su kaydı girilmedi.";
        listEl.appendChild(empty);
        return;
      }

      [...day.logs].reverse().forEach((entry) => {
        const row = document.createElement("div");
        row.className = "log-item";

        const meta = document.createElement("div");
        meta.className = "log-meta-inline";

        const timeSpan = document.createElement("span");
        timeSpan.className = "log-time";
        timeSpan.textContent = formatTime(entry.ts);

        const mlSpan = document.createElement("span");
        mlSpan.textContent = `+${entry.ml} ml`;

        meta.appendChild(timeSpan);
        meta.appendChild(mlSpan);

        const delBtn = document.createElement("button");
        delBtn.className = "danger sm";
        delBtn.textContent = "Sil";
        delBtn.onclick = () => deleteTodayLog(entry.id);

        row.appendChild(meta);
        row.appendChild(delBtn);
        listEl.appendChild(row);
      });
    }

    function addCustomWater() {
      const inp = document.getElementById("customMl");
      const val = parseInt(inp.value, 10);
      if (isNaN(val) || val <= 0) return;
      addWater(val);
      inp.value = "";
    }

    function updateGoal() {
      const inp = document.getElementById("goalInput");
      const val = parseInt(inp.value, 10);
      if (!Number.isInteger(val) || val < 500 || val > 10000) {
        alert("Günlük su hedefi 500–10.000 ml arasında tam sayı olmalıdır.");
        return;
      }
      state.goal = val;
      recordGoalSnapshot();
      state.goalHistory = Array.isArray(state.goalHistory) ? state.goalHistory : [];
      state.goalHistory.push({ at: Date.now(), water: state.goal, nutrition: { ...state.nutritionGoals }, activityMin: state.activityGoalMin });
      state.goalHistory = state.goalHistory.slice(-100);
      const day = ensureDay(todayStr(0));
      if (day.ml < state.goal) day.reward = null;
      saveData();
      render();
    }

    function resetTodayWater() {
      if (!confirm("Bugünkü su kaydını sıfırlamak istiyor musun?")) return;
      state.days[todayStr(0)] = { ml: 0, reward: null, logs: [] };
      state.lastDrinkAt = null;
      state.lastNotifiedForDrinkAt = null;
      saveData();
      render();
    }

    function addCustomReward() {
      const inp = document.getElementById("newRewardInput");
      const text = inp.value.trim();
      if (!text) return;
      state.rewardsPool.push(text);
      inp.value = "";
      saveData();
      renderRewardsPool();
    }

    function deleteReward(index) {
      if (state.rewardsPool.length <= 1) {
        alert("En az 1 ödül kalmalıdır.");
        return;
      }
      state.rewardsPool.splice(index, 1);
      saveData();
      renderRewardsPool();
    }

    function renderRewardsPool() {
      const list = document.getElementById("rewardsPoolList");
      list.innerHTML = "";
      state.rewardsPool.forEach((item, idx) => {
        const row = document.createElement("div");
        row.className = "reward-item";

        const span = document.createElement("span");
        span.textContent = item;

        const btn = document.createElement("button");
        btn.className = "danger sm";
        btn.textContent = "Sil";
        btn.onclick = () => deleteReward(idx);

        row.appendChild(span);
        row.appendChild(btn);
        list.appendChild(row);
      });
    }

    function checkTwoHourRule() {
      const alertEl = document.getElementById("twoHourAlert");
      if (!state.lastDrinkAt) {
        alertEl.className = "alert-box alert-warn";
        alertEl.textContent = "⏰ Henüz bugün su içilmemiş görünüyor. İlk bardağı ekleyerek başlat.";
        return;
      }

      const elapsed = Date.now() - state.lastDrinkAt;
      if (elapsed >= TWO_HOURS_MS) {
        alertEl.className = "alert-box alert-warn";
        alertEl.textContent = "🚨 2 saattir su içilmedi! Şimdi su içme zamanı.";
        if (state.lastNotifiedForDrinkAt !== state.lastDrinkAt) {
          state.lastNotifiedForDrinkAt = state.lastDrinkAt;
          saveData();
          sendTwoHourNotification();
        }
      } else {
        const minsLeft = Math.ceil((TWO_HOURS_MS - elapsed) / 60000);
        alertEl.className = "alert-box alert-ok";
        alertEl.textContent = `✅ Son içim güncel. 2 saat uyarısına ${minsLeft} dk kaldı.`;
      }
    }

    /* ==================== GÜNLÜK RUTİN & SUPPLEMENT ==================== */
    function toggleRoutine(routineId) {
      const tKey = todayStr(0);
      if (!state.routineChecks[tKey]) state.routineChecks[tKey] = {};
      state.routineChecks[tKey][routineId] = !state.routineChecks[tKey][routineId];
      saveData();
      renderRoutines();
    }

    function addCustomRoutine() {
      const label = prompt("Yeni günlük rutin veya takviye adı (örn: 10g Glutamin):");
      if (!label || !label.trim()) return;
      state.routines.push({
        id: `r-${Date.now()}`,
        label: label.trim()
      });
      saveData();
      renderRoutines();
    }

    function deleteRoutine(e, routineId) {
      e.stopPropagation();
      if (state.routines.length <= 1) {
        alert("En az 1 rutin kalmalıdır.");
        return;
      }
      state.routines = state.routines.filter((r) => r.id !== routineId);
      saveData();
      renderRoutines();
    }

    function renderRoutines() {
      const tKey = todayStr(0);
      const checks = state.routineChecks[tKey] || {};
      const container = document.getElementById("routineList");
      container.innerHTML = "";

      state.routines.forEach((item) => {
        const isDone = !!checks[item.id];
        const chip = document.createElement("div");
        chip.className = `routine-chip ${isDone ? "checked" : ""}`;
        chip.onclick = () => toggleRoutine(item.id);

        const left = document.createElement("span");
        left.className = "rc-label"; const bx = document.createElement("i"); bx.className = "rc-box"; left.appendChild(bx); left.appendChild(document.createTextNode(item.label));

        const del = document.createElement("button");
        del.className = "preset-del";
        del.textContent = "×";
        del.title = "Rutini sil";
        del.onclick = (e) => deleteRoutine(e, item.id);

        chip.appendChild(left);
        chip.appendChild(del);
        container.appendChild(chip);
      });
    }

    /* ==================== BESLENME & FAVORİ ÖĞÜN FONKSİYONLARI ==================== */
    function isNutriGoalCompleted(dayObj, goals) {
      return dayObj.kcal >= goals.kcal && dayObj.protein >= goals.protein;
    }

    function addMealData(tag, name, kcal, protein, carb, fat) {
      const tKey = todayStr(0);
      const day = ensureNutriDay(tKey);
      const goals = state.nutritionGoals;
      const wasCompleted = isNutriGoalCompleted(day, goals);
      const now = Date.now();

      day.kcal = Math.round((day.kcal + kcal) * 10) / 10;
      day.protein = Math.round((day.protein + protein) * 10) / 10;
      day.carb = Math.round((day.carb + carb) * 10) / 10;
      day.fat = Math.round((day.fat + fat) * 10) / 10;

      day.meals.push({
        id: `m-${now}-${Math.random().toString(36).slice(2, 7)}`,
        ts: now,
        tag: tag || "Öğün",
        name: name || "Öğün",
        kcal,
        protein,
        carb,
        fat
      });

      if (!wasCompleted && isNutriGoalCompleted(day, goals)) {

      }

      saveData();
      render();
    }

    function addMealEntry(saveAsPreset = false) {
      const tagSel = document.getElementById("mealTagSelect");
      const nameInp = document.getElementById("mealNameInput");
      const kcalInp = document.getElementById("mealKcalInput");
      const protInp = document.getElementById("mealProteinInput");
      const carbInp = document.getElementById("mealCarbInput");
      const fatInp = document.getElementById("mealFatInput");

      const tag = tagSel.value || "Öğün";
      const name = nameInp.value.trim() || "Özel Öğün";
      const rawValues = [kcalInp.value, protInp.value, carbInp.value, fatInp.value];
      const parsed = rawValues.map(v => v.trim() === "" ? 0 : Number(v));
      if (parsed.some(v => !Number.isFinite(v) || v < 0) || parsed[0] > 5000 || parsed[1] > 500 || parsed[2] > 1000 || parsed[3] > 300) {
        alert("Değerler geçersiz. Kalori 0–5000, protein 0–500 g, karbonhidrat 0–1000 g ve yağ 0–300 g aralığında olmalı.");
        return;
      }
      const [kcal, protein, carb, fat] = parsed;

      if (kcal <= 0 && protein <= 0 && carb <= 0 && fat <= 0) {
        alert("Lütfen en az kalori veya makro değerlerinden birini gir.");
        return;
      }

      const finalKcal = kcal > 0 ? Math.round(kcal) : Math.round(protein * 4 + carb * 4 + fat * 9);

      if (saveAsPreset) {
        state.customPresets.unshift({
          id: `p-${Date.now()}`,
          tag,
          name,
          kcal: finalKcal,
          protein,
          carb,
          fat
        });
      }

      addMealData(tag, name, finalKcal, protein, carb, fat);

      nameInp.value = "";
      kcalInp.value = "";
      protInp.value = "";
      carbInp.value = "";
      fatInp.value = "";
    }

    function deletePreset(e, presetId) {
      e.stopPropagation();
      if (state.customPresets.length <= 1) {
        alert("En az 1 hazır öğün kalmalıdır.");
        return;
      }
      state.customPresets = state.customPresets.filter((p) => p.id !== presetId);
      saveData();
      renderPresets();
    }

    function renderPresets() {
      const grid = document.getElementById("presetsGrid");
      grid.innerHTML = "";
      state.customPresets.forEach((p) => {
        const card = document.createElement("div");
        card.className = "preset-card";
        card.onclick = () => addMealData(p.tag || "Öğün", p.name, p.kcal, p.protein, p.carb, p.fat);

        const top = document.createElement("div");
        top.className = "preset-top";

        const title = document.createElement("span");
        title.className = "preset-title";
        title.textContent = `⭐ ${p.name}`;

        const del = document.createElement("button");
        del.className = "preset-del";
        del.textContent = "Sil";
        del.onclick = (e) => deletePreset(e, p.id);

        top.appendChild(title);
        top.appendChild(del);

        const meta = document.createElement("span");
        meta.className = "preset-meta";
        meta.textContent = `${p.kcal} kcal • ${p.protein}g P • ${p.carb}g K • ${p.fat}g Y`;

        card.appendChild(top);
        card.appendChild(meta);
        grid.appendChild(card);
      });
    }

    function copyYesterdayMeals() {
      const yDay = ensureNutriDay(todayStr(-1));
      if (!yDay.meals || yDay.meals.length === 0) {
        alert("Dün kayıtlı öğün bulunamadı.");
        return;
      }
      if (!confirm(`Dünkü ${yDay.meals.length} öğün bugüne eklensin mi?`)) return;
      yDay.meals.forEach((m) => {
        addMealData(m.tag || "Öğün", m.name, m.kcal, m.protein, m.carb, m.fat);
      });
    }

    function editTodayMeal(mealId) {
      const day = ensureNutriDay(todayStr(0));
      const meal = day.meals.find(m => m.id === mealId); if (!meal) return;
      const name = prompt("Öğün adı:", meal.name); if (name === null) return;
      const fields = [["Kalori (kcal)", "kcal"], ["Protein (g)", "protein"], ["Karbonhidrat (g)", "carb"], ["Yağ (g)", "fat"]];
      const next = {};
      for (const [label, key] of fields) {
        const raw = prompt(`${label}:`, String(meal[key] ?? 0)); if (raw === null) return;
        const val = Number(raw); if (!Number.isFinite(val) || val < 0 || val > ({kcal:5000,protein:500,carb:1000,fat:300}[key])) { alert(`${label} için geçerli bir değer gir.`); return; }
        next[key] = val;
      }
      if (!name.trim()) { alert("Öğün adı boş olamaz."); return; }
      Object.assign(meal, next, { name: name.trim() });
      day.kcal = day.meals.reduce((v,m)=>v+(Number(m.kcal)||0),0);
      day.protein = day.meals.reduce((v,m)=>v+(Number(m.protein)||0),0);
      day.carb = day.meals.reduce((v,m)=>v+(Number(m.carb)||0),0);
      day.fat = day.meals.reduce((v,m)=>v+(Number(m.fat)||0),0);
      saveData(); render();
    }

    function deleteTodayMeal(mealId) {
      const day = ensureNutriDay(todayStr(0));
      const target = day.meals.find((m) => m.id === mealId);
      if (!target) return;

      day.meals = day.meals.filter((m) => m.id !== mealId);
      day.kcal = Math.max(0, Math.round((day.kcal - target.kcal) * 10) / 10);
      day.protein = Math.max(0, Math.round((day.protein - target.protein) * 10) / 10);
      day.carb = Math.max(0, Math.round((day.carb - target.carb) * 10) / 10);
      day.fat = Math.max(0, Math.round((day.fat - target.fat) * 10) / 10);

      saveData();
      render();
    }

    function resetTodayNutrition() {
      if (!confirm("Bugünkü tüm öğün ve makro kayıtlarını sıfırlamak istiyor musun?")) return;
      state.nutritionDays[todayStr(0)] = { kcal: 0, protein: 0, carb: 0, fat: 0, meals: [] };
      saveData();
      render();
    }

    function exerciseAdd(v) {
      const x = parseFloat(v);
      return [0, 150, 300, 450].includes(x) ? x : 0;
    }
    function calcCompute(p) {
      return AppCalculations.calcCompute(p);
    }
    function calcSubmit() {
      const g = (id) => document.getElementById(id).value;
      const p = { height: parseFloat(g("calcHeight")), age: parseFloat(g("calcAge")), weight: parseFloat(g("calcWeight")), sex: g("calcSex"), activity: g("calcActivity"), type: g("calcType"), status: g("calcStatus"), diet: g("calcDiet"), workHours: ["work", "study"].includes(g("calcStatus")) ? parseFloat(g("calcWorkHours")) : 0, workType: g("calcWorkType"), workHot: g("calcWorkEnv") };
      if (!(p.workHours >= 0 && p.workHours <= 16)) { alert("Günlük çalışma süresi 0-16 saat arasında olmalı."); return; }
      if (!(p.height >= 120 && p.height <= 230 && p.age >= 18 && p.age <= 90 && p.weight >= 30 && p.weight <= 250)) {
        alert("Bu yetişkin hesaplayıcısı için boy 120-230 cm, yaş 18-90 ve kilo 30-250 kg aralığında olmalı.");
        return;
      }
      state.profile = p;
      saveData();
      renderCalcResults();
    }
    function applyCalcGoals() {
      const p = state.profile;
      if (!p || !p.weight) return;
      if (Number(p.age) < 18) { alert("Bu hesaplayıcı yetişkinler içindir (18+)."); return; }
      const r = calcCompute(p);
      state.goal = r.water;
      state.nutritionGoals = { goalType: p.type, kcal: r.kcal, protein: r.protein, carb: r.carb, fat: r.fat };
      recordGoalSnapshot();
      state.goalHistory = Array.isArray(state.goalHistory) ? state.goalHistory : [];
      state.goalHistory.push({ at: Date.now(), water: state.goal, nutrition: { ...state.nutritionGoals }, activityMin: state.activityGoalMin });
      state.goalHistory = state.goalHistory.slice(-100);
      saveData();
      render();
      alert(`Hedeflerin güncellendi: ${r.water} ml su, ${r.kcal} kcal, ${r.protein} g protein.`);
    }
    function renderCalcResults() {
      const p = state.profile, card = document.getElementById("calcOutCard");
      if (!p || !p.weight || !p.height || !p.age || Number(p.age) < 18) { card.style.display = "none"; return; }
      const r = calcCompute(p);
      const box = (t, v, s) => `<div class="cat-stat-card"><div class="cat-stat-top"><span>${t}</span></div><div style="font-size:1.15rem;font-weight:800">${v}</div><div class="cat-stat-sub">${s}</div></div>`;
      document.getElementById("calcOut").innerHTML =
        box("💧 Günlük su", r.water + " ml", "Kilo ve aktiviteye göre") +
        box("🔥 Hedef kalori", r.kcal + " kcal", p.type) +
        box("🥩 Protein", r.protein + " g", "Öğün başı ~" + r.perMealProt + " g (4 öğün)") +
        box("🍚 Karbonhidrat", r.carb + " g", "Öğün başı ~" + r.perMealCarb + " g") +
        box("🥑 Yağ", r.fat + " g", "Kalorinin %25'i") +
        box("🌾 Lif", r.fiber + " g", "Önerilen en az") +
        box("⚡ Bazal metabolizma", r.bmr + " kcal", "Dinlenirken harcanan") +
        box("🏃 Günlük harcama", r.tdee + " kcal", "Bazal + günlük hareket + tahmini egzersiz/iş") + box("🏋️ Egzersiz ortalaması", r.exerciseKcal + " kcal/gün", r.exerciseSessions + " seans/hafta varsayımı") + (r.workHours > 0 ? box("💼 İş / ders harcaması", r.workKcal + " kcal", r.workHours + " saat • yaklaşık") + box("🚰 Çalışırken su", r.hourlyWater + " ml/saat", "Ek: ~" + r.workWater + " ml/gün") : "") +
        box("⚖️ VKİ", r.bmi.toFixed(1), r.bmiCat) +
        box("🎯 İdeal kilo aralığı", r.idealMin + "–" + r.idealMax + " kg", "VKİ 18.5–24.9");
      document.getElementById("calcNote").textContent =
        `Diğer hedeflere göre kalori: yağ yakma ${r.kcalLose} • koruma ${r.kcalKeep} • kas kazanma ${r.kcalGain} kcal. Mifflin-St Jeor ve haftalık egzersiz varsayımıyla yaklaşık tahmindir; 2-3 haftalık kilo trendine göre değerlendir. ${r.lowTargetFloorApplied ? "Hesaplanan hedef 1200 kcal altına düştüğü için 1200 kcal teknik alt sınırı uygulandı; bu değer herkes için uygun veya güvenli anlamına gelmez." : ""} Su/kalori hedefleri tıbbi öneri değildir. Hamilelik, emzirme veya kronik hastalıkta uzman görüşü al.`;
      card.style.display = "block";
    }
    function syncCalcForm() {
      const pr = state.profile || {};
      const set = (id, v) => { const el = document.getElementById(id); if (el && document.activeElement !== el) el.value = v; };
      const wl = state.weightLogs[state.weightLogs.length - 1];
      set("calcType", pr.type || (state.nutritionGoals && state.nutritionGoals.goalType) || "Kas kazanmak");
      set("calcHeight", pr.height || ""); set("calcAge", pr.age || ""); set("calcSex", pr.sex || "m"); set("calcActivity", String(exerciseAdd(pr.activity === undefined ? 300 : pr.activity)));
      set("calcStatus", pr.status || (pr.workHours === 0 ? "home" : "work")); set("calcDiet", pr.diet || "all");
      set("calcWorkHours", pr.workHours ? pr.workHours : 8); calcStatusChange(); set("calcWorkType", pr.workType || "0"); set("calcWorkEnv", pr.workHot || "0");
      set("calcWeight", pr.weight || (wl ? wl.kg : ""));
    }
    function updateNutritionGoals() {
      const kcal = parseInt(document.getElementById("goalKcalInput").value, 10);
      const protein = parseInt(document.getElementById("goalProteinInput").value, 10);
      const carb = parseInt(document.getElementById("goalCarbInput").value, 10);
      const fat = parseInt(document.getElementById("goalFatInput").value, 10);

      if (!Number.isInteger(kcal) || kcal < 1000 || kcal > 10000 ||
          !Number.isInteger(protein) || protein < 30 || protein > 600 ||
          !Number.isInteger(carb) || carb < 0 || carb > 1500 ||
          !Number.isInteger(fat) || fat < 0 || fat > 500) {
        alert("Hedefleri kontrol et: 1000–10.000 kcal, 30–600 g protein, 0–1500 g karbonhidrat ve 0–500 g yağ.");
        return;
      }
      const macroCalories = protein * 4 + carb * 4 + fat * 9;
      const tolerance = Math.max(100, kcal * 0.1);
      if (Math.abs(macroCalories - kcal) > tolerance &&
          !confirm(`Makroların hesapladığı enerji ${macroCalories} kcal; kalori hedefin ${kcal} kcal. Aradaki fark yüksek. Yine de bu hedefleri kaydetmek istiyor musun?`)) return;

      state.nutritionGoals = {
        goalType: (state.nutritionGoals && state.nutritionGoals.goalType) || "Kas kazanmak",
        kcal,
        protein,
        carb: isNaN(carb) || carb < 0 ? 0 : carb,
        fat: isNaN(fat) || fat < 0 ? 0 : fat
      };
      recordGoalSnapshot();
      state.goalHistory = Array.isArray(state.goalHistory) ? state.goalHistory : [];
      state.goalHistory.push({ at: Date.now(), water: state.goal, nutrition: { ...state.nutritionGoals }, activityMin: state.activityGoalMin });
      state.goalHistory = state.goalHistory.slice(-100);

      saveData();
      render();
    }

    function renderTodayMeals() {
      const day = ensureNutriDay(todayStr(0));
      const listEl = document.getElementById("todayMealsList");
      const countEl = document.getElementById("todayMealCount");
      listEl.innerHTML = "";
      countEl.textContent = `${day.meals.length} öğün`;

      if (day.meals.length === 0) {
        const empty = document.createElement("p");
        empty.className = "sub";
        empty.textContent = "Bugün henüz öğün eklenmedi. Kas gelişimi için ilk öğününü gir!";
        listEl.appendChild(empty);
        return;
      }

      [...day.meals].reverse().forEach((meal) => {
        const row = document.createElement("div");
        row.className = "log-item";

        const meta = document.createElement("div");
        meta.className = "log-meta";

        const topLine = document.createElement("div");
        topLine.className = "log-meta-inline";

        const timeSpan = document.createElement("span");
        timeSpan.className = "log-time nutri-time";
        timeSpan.textContent = formatTime(meal.ts);

        const tagSpan = document.createElement("span");
        tagSpan.className = "meal-tag-pill";
        tagSpan.textContent = meal.tag || "Öğün";

        const titleSpan = document.createElement("strong");
        titleSpan.textContent = meal.name;

        topLine.appendChild(timeSpan);
        topLine.appendChild(tagSpan);
        topLine.appendChild(titleSpan);

        const macroLine = document.createElement("span");
        macroLine.className = "meal-macros-tag";
        macroLine.textContent = `${meal.kcal} kcal • ${meal.protein}g Protein • ${meal.carb}g Karb • ${meal.fat}g Yağ`;

        meta.appendChild(topLine);
        meta.appendChild(macroLine);

        const actions = document.createElement("div"); actions.className = "row"; actions.style.gap = "5px";
        const editBtn = document.createElement("button"); editBtn.className = "secondary sm"; editBtn.textContent = "Düzenle"; editBtn.onclick = () => editTodayMeal(meal.id);
        const delBtn = document.createElement("button"); delBtn.className = "danger sm"; delBtn.textContent = "Sil"; delBtn.onclick = () => deleteTodayMeal(meal.id);
        actions.append(editBtn, delBtn);
        row.appendChild(meta);
        row.appendChild(actions);
        listEl.appendChild(row);
      });
    }

    /* ==================== VÜCUT AĞIRLIĞI (BULK KİLO TAKİBİ) ==================== */
    function addWeightLog() {
      const inp = document.getElementById("weightInput");
      const val = parseFloat(inp.value);
      if (isNaN(val) || val < 30 || val > 250) {
        alert("Lütfen 30 ile 250 kg arasında geçerli bir kilo gir.");
        return;
      }
      const rounded = Math.round(val * 10) / 10;
      const tKey = todayStr(0);
      const existingIdx = state.weightLogs.findIndex((w) => w.date === tKey);
      if (existingIdx >= 0) {
        state.weightLogs[existingIdx].kg = rounded;
      } else {
        state.weightLogs.push({ date: tKey, kg: rounded });
      }
      state.weightLogs.sort((a, b) => a.date.localeCompare(b.date));
      if (state.weightLogs.length > 120) {
        state.weightLogs = state.weightLogs.slice(-120);
      }
      inp.value = "";
      saveData();
      renderWeightLogs();
    }

    function deleteWeightLog(dateStr) {
      state.weightLogs = state.weightLogs.filter((w) => w.date !== dateStr);
      saveData();
      renderWeightLogs();
    }

    function renderWeightLogs() {
      const listEl = document.getElementById("weightLogsList");
      const badgeEl = document.getElementById("weightDiffBadge");
      listEl.innerHTML = "";

      if (state.weightLogs.length === 0) {
        badgeEl.textContent = "Henüz kayıt yok";
        const empty = document.createElement("p");
        empty.className = "sub";
        empty.textContent = "Sabah aç karnına haftada 1-2 kez kilo girerek kas kazanım hızını izle.";
        listEl.appendChild(empty);
        return;
      }

      const latest = state.weightLogs[state.weightLogs.length - 1];
      if (state.weightLogs.length >= 2) {
        const prev = state.weightLogs[state.weightLogs.length - 2];
        const diff = Math.round((latest.kg - prev.kg) * 10) / 10;
        const sign = diff > 0 ? `+${diff}` : `${diff}`;
        badgeEl.textContent = `Son: ${latest.kg} kg (${sign} kg)`;
      } else {
        badgeEl.textContent = `Güncel: ${latest.kg} kg`;
      }

      [...state.weightLogs].reverse().slice(0, 6).forEach((entry) => {
        const row = document.createElement("div");
        row.className = "log-item";

        const info = document.createElement("span");
        info.innerHTML = `📅 <strong>${entry.date}</strong> — ${entry.kg} kg`;

        const delBtn = document.createElement("button");
        delBtn.className = "danger sm";
        delBtn.textContent = "Sil";
        delBtn.onclick = () => deleteWeightLog(entry.date);

        row.appendChild(info);
        row.appendChild(delBtn);
        listEl.appendChild(row);
      });
    }

    /* ==================== AKTİVİTE & KATEGORİ FONKSİYONLARI ==================== */
    function addWorkEntry() {
      const p = state.profile;
      if (!p || !p.weight || !p.height || !p.age) {
        alert("Önce Hedefler sekmesinde bilgilerini girip Hesapla'ya bas.");
        return;
      }
      const r = calcCompute(p);
      if (!(r.workHours > 0)) {
        alert("Hedefler sekmesinde günlük çalışma saatini gir.");
        return;
      }
      const day = ensureActDay(todayStr(0));
      if (day.items.some((x) => x.work) && !confirm("Bugün için iş kaydı zaten var. Bir tane daha eklensin mi?")) return;
      const types = ["Masa başı / ofis", "Ayakta hafif iş", "Orta fiziksel iş", "Ağır fiziksel iş"];
      const now = Date.now();
      day.items.push({
        id: `w-${now}-${Math.random().toString(36).slice(2, 7)}`,
        ts: now,
        category: "İş",
        icon: "💼",
        name: (p.status === "study" ? "Ders / çalışma" : "Çalışma") + ` (${r.workHours} saat)`,
        minutes: Math.round(r.workHours * 60),
        kcal: r.workKcal,
        intensity: `${types[parseInt(p.workType, 10) || 0]} • hedefe sayılmaz`,
        work: true
      });
      saveData();
      render();
    }
    function getCategoryMeta(catName) {
      if (catName === "İş") return { id: "cat-work", name: "İş", icon: "💼", kcalPerMin: 0 };
      return state.activityCategories.find((c) => c.name === catName) || {
        id: "cat-other",
        name: catName || "Diğer",
        icon: "⚡",
        kcalPerMin: 5.0
      };
    }

    function renderActivityCategorySelects() {
      const sel = document.getElementById("actCategorySelect");
      const filterSel = document.getElementById("actFilterSelect");
      const prevSel = sel.value;
      const prevFilter = filterSel.value;

      sel.innerHTML = "";
      state.activityCategories.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c.name;
        opt.textContent = `${c.icon} ${c.name}`;
        sel.appendChild(opt);
      });
      if (prevSel && [...sel.options].some((o) => o.value === prevSel)) {
        sel.value = prevSel;
      }

      filterSel.innerHTML = `<option value="ALL">Tüm Kategoriler</option>`;
      state.activityCategories.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c.name;
        opt.textContent = `${c.icon} ${c.name}`;
        filterSel.appendChild(opt);
      });
      if (prevFilter && [...filterSel.options].some((o) => o.value === prevFilter)) {
        filterSel.value = prevFilter;
      }
    }

    function addCustomActivityCategory() {
      const name = prompt("Yeni aktivite kategorisi adı (örn: Yüzme, Bisiklet, İş):");
      if (!name || !name.trim()) return;
      const cleanName = name.trim();
      if (state.activityCategories.some((c) => c.name.toLowerCase() === cleanName.toLowerCase())) {
        alert("Bu kategori zaten mevcut.");
        return;
      }
      const icon = (prompt("Kategori simgesi (emoji, boş bırakılırsa ⚡):", "⚡") || "⚡").trim();
      const rateRaw = parseFloat(prompt("Dakika başına tahmini kalori (örn: 6):", "5.5"));
      const kcalPerMin = !isNaN(rateRaw) && rateRaw > 0 ? rateRaw : 5.5;

      state.activityCategories.push({
        id: `cat-${Date.now()}`,
        name: cleanName,
        icon,
        kcalPerMin
      });
      saveData();
      render();
    }

    function addActivityData(categoryName, name, minutes, kcal, intensity) {
      minutes = Number(minutes); kcal = Number(kcal) || 0;
      if (!Number.isFinite(minutes) || minutes <= 0 || minutes > 1440 || !Number.isFinite(kcal) || kcal < 0 || kcal > 5000) {
        alert("Aktivite süresi 1–1440 dakika, kalori ise 0–5000 kcal aralığında olmalı."); return false;
      }
      const tKey = todayStr(0);
      const day = ensureActDay(tKey);
      const now = Date.now();
      const catMeta = getCategoryMeta(categoryName);

      const mult = intensity === "Yüksek" ? 1.2 : intensity === "Düşük" ? 0.8 : 1.0;
      const finalKcal = kcal > 0 ? Math.round(kcal) : Math.round(minutes * (catMeta.kcalPerMin || 5) * mult);

      day.minutes += minutes;
      day.kcal += finalKcal;

      day.items.push({
        id: `a-${now}-${Math.random().toString(36).slice(2, 7)}`,
        ts: now,
        category: catMeta.name,
        icon: catMeta.icon,
        name: name || catMeta.name,
        minutes,
        kcal: finalKcal,
        intensity: intensity || "Orta"
      });

      saveData();
      render();
      return true;
    }

    function addActivityEntry() {
      const cat = document.getElementById("actCategorySelect").value;
      const nameInp = document.getElementById("actNameInput");
      const durInp = document.getElementById("actDurationInput");
      const burnInp = document.getElementById("actBurnInput");
      const intSel = document.getElementById("actIntensitySelect");

      const minutes = parseInt(durInp.value, 10);
      if (isNaN(minutes) || minutes <= 0) {
        alert("Lütfen geçerli bir süre (dakika) gir.");
        return;
      }
      const kcal = parseInt(burnInp.value, 10) || 0;
      const name = nameInp.value.trim() || cat;

      addActivityData(cat, name, minutes, kcal, intSel.value);

      nameInp.value = "";
      durInp.value = "";
      burnInp.value = "";
    }

    function editTodayActivity(itemId) {
      const day = ensureActDay(todayStr(0)); const item = day.items.find(x => x.id === itemId); if (!item) return;
      const name = prompt("Aktivite adı:", item.name); if (name === null) return;
      const minutesRaw = prompt("Süre (dakika):", String(item.minutes)); if (minutesRaw === null) return;
      const kcalRaw = prompt("Yakılan kalori (tahmini):", String(item.kcal)); if (kcalRaw === null) return;
      const minutes = Number(minutesRaw), kcal = Number(kcalRaw);
      if (!name.trim() || !Number.isInteger(minutes) || minutes < 1 || minutes > 1440 || !Number.isFinite(kcal) || kcal < 0 || kcal > 5000) { alert("Geçerli bir ad, 1–1440 dakika ve 0–5000 kcal gir."); return; }
      item.name = name.trim(); item.minutes = minutes; item.kcal = Math.round(kcal);
      day.minutes = day.items.reduce((v,x)=>v+(Number(x.minutes)||0),0);
      day.kcal = day.items.reduce((v,x)=>v+(Number(x.kcal)||0),0);
      saveData(); render();
    }

    function deleteTodayActivity(itemId) {
      const day = ensureActDay(todayStr(0));
      const target = day.items.find((x) => x.id === itemId);
      if (!target) return;

      day.items = day.items.filter((x) => x.id !== itemId);
      day.minutes = day.items.reduce((sum, x) => sum + (Number(x.minutes) || 0), 0);
      day.kcal = day.items.reduce((sum, x) => sum + (Number(x.kcal) || 0), 0);

      saveData();
      render();
    }

    function resetTodayActivity() {
      if (!confirm("Bugünkü tüm aktivite kayıtlarını sıfırlamak istiyor musun?")) return;
      state.activityDays[todayStr(0)] = { minutes: 0, kcal: 0, items: [] };
      saveData();
      render();
    }

    function updateActGoal() {
      const val = parseInt(document.getElementById("actGoalInput").value, 10);
      if (!Number.isInteger(val) || val < 10 || val > 1440) {
        alert("Günlük aktivite hedefi 10–1440 dakika arasında tam sayı olmalıdır.");
        return;
      }
      state.activityGoalMin = val;
      recordGoalSnapshot();
      saveData();
      render();
    }

    function renderActivityPresets() {
      const grid = document.getElementById("actPresetsGrid");
      grid.innerHTML = "";
      state.activityPresets.forEach((p) => {
        const catMeta = getCategoryMeta(p.category);
        const card = document.createElement("div");
        card.className = "preset-card act-preset";
        card.onclick = () => addActivityData(p.category, p.name, p.minutes, p.kcal, p.intensity);

        const title = document.createElement("span");
        title.className = "preset-title";
        title.textContent = `${catMeta.icon} ${p.name}`;

        const meta = document.createElement("span");
        meta.className = "preset-meta";
        meta.textContent = `${p.category} • ${p.minutes} dk • ~${p.kcal} kcal`;

        card.appendChild(title);
        card.appendChild(meta);
        grid.appendChild(card);
      });
    }

    function renderCategorySummary() {
      const day = ensureActDay(todayStr(0));
      const grid = document.getElementById("actCategorySummary");
      grid.replaceChildren();
      const totalsByCat = {};
      day.items.forEach((item) => {
        const key = String(item.category || "Diğer");
        if (!totalsByCat[key]) totalsByCat[key] = { minutes: 0, kcal: 0, count: 0 };
        totalsByCat[key].minutes += Math.max(0, Number(item.minutes) || 0);
        totalsByCat[key].kcal += Math.max(0, Number(item.kcal) || 0);
        totalsByCat[key].count += 1;
      });
      state.activityCategories.forEach((cat) => {
        const stat = totalsByCat[cat.name] || { minutes: 0, kcal: 0, count: 0 };
        const box = document.createElement("div");
        box.className = "cat-stat-card";
        const top = document.createElement("div"); top.className = "cat-stat-top";
        const name = document.createElement("span"); name.textContent = `${String(cat.icon || "•")} ${String(cat.name || "Kategori")}`;
        const mins = document.createElement("span"); mins.style.color = "#c4b5fd"; mins.textContent = `${stat.minutes} dk`;
        top.append(name, mins);
        const sub = document.createElement("span"); sub.className = "cat-stat-sub"; sub.textContent = `${stat.count} kayıt • ~${stat.kcal} kcal`;
        box.append(top, sub); grid.appendChild(box);
      });
    }

    function renderTodayActivities() {
      const day = ensureActDay(todayStr(0));
      const filterVal = document.getElementById("actFilterSelect").value || "ALL";
      const listEl = document.getElementById("todayActivitiesList");
      listEl.innerHTML = "";

      const filtered = filterVal === "ALL"
        ? day.items
        : day.items.filter((x) => x.category === filterVal);

      if (filtered.length === 0) {
        const empty = document.createElement("p");
        empty.className = "sub";
        empty.textContent = filterVal === "ALL"
          ? "Bugün henüz aktivite kaydı girilmedi."
          : `"${filterVal}" kategorisinde bugün kayıt yok.`;
        listEl.appendChild(empty);
        return;
      }

      [...filtered].reverse().forEach((item) => {
        const catMeta = getCategoryMeta(item.category);
        const row = document.createElement("div");
        row.className = "log-item";

        const meta = document.createElement("div");
        meta.className = "log-meta";

        const topLine = document.createElement("div");
        topLine.className = "log-meta-inline";

        const timeSpan = document.createElement("span");
        timeSpan.className = "log-time act-time";
        timeSpan.textContent = formatTime(item.ts);

        const catSpan = document.createElement("span");
        catSpan.className = "cat-pill";
        catSpan.textContent = `${catMeta.icon} ${item.category}`;

        const titleSpan = document.createElement("strong");
        titleSpan.textContent = item.name;

        topLine.appendChild(timeSpan);
        topLine.appendChild(catSpan);
        topLine.appendChild(titleSpan);

        const subLine = document.createElement("span");
        subLine.className = "meal-macros-tag";
        subLine.textContent = `${item.minutes} dk • ~${item.kcal} kcal • Yoğunluk: ${item.intensity || "Orta"}`;

        meta.appendChild(topLine);
        meta.appendChild(subLine);

        const actions = document.createElement("div"); actions.className = "row"; actions.style.gap = "5px";
        const editBtn = document.createElement("button"); editBtn.className = "secondary sm"; editBtn.textContent = "Düzenle"; editBtn.onclick = () => editTodayActivity(item.id);
        const delBtn = document.createElement("button"); delBtn.className = "danger sm"; delBtn.textContent = "Sil"; delBtn.onclick = () => deleteTodayActivity(item.id);
        actions.append(editBtn, delBtn);
        row.appendChild(meta);
        row.appendChild(actions);
        listEl.appendChild(row);
      });
    }

    /* ==================== AKILLI KALAN MAKRO ÖNERİSİ ==================== */
    function buildSmartSuggestion(remKcal, remProt, todayActKcal) {
      const dd = (state.profile && state.profile.diet) || "all";
      const gt = (state.nutritionGoals && state.nutritionGoals.goalType) || "Kas kazanmak";
      const gtNote = gt === "Yağ yakmak" ? "yağ yakımı için açığı aşırı büyütme, proteini yüksek tut." : gt === "Kilo korumak" ? "dengeyi korumak için hedef kaloriye yakın kal." : "kas kazanımı için kalori fazlasını korumaya dikkat et.";
      const actNote = todayActKcal > 0 ? ` (Bugün aktivitede ~${todayActKcal} kcal yaktın; ${gtNote})` : "";
      if (remKcal <= 0 && remProt <= 0) {
        return `🎉 Günlük kalori ve protein hedefine ulaştın.${actNote}`;
      }
      if (remProt >= 35 && remKcal >= 600) {
        return `💡 Öneri: Kalan ${remProt}g protein ve ${remKcal} kcal için ${dd === "vegan" ? "200g mercimek/nohut yemeği + bulgur pilavı + bir avuç fındık-ceviz" : dd === "veg" ? "200g mercimek/nohut yemeği + yumurta ya da yoğurt + pilav" : "180-200g tavuk/et + 150g pirinç/makarna"} tam denk gelir.${actNote}`;
      }
      if (remProt >= 25 && remKcal < 600) {
        return `💡 Öneri: Kalori az ama ${remProt}g protein açığın var; ${dd === "vegan" ? "bir kase mercimek çorbası ya da haşlanmış nohut" : dd === "veg" ? "150g süzme yoğurt, lor peyniri ya da 2 haşlanmış yumurta" : "1 ölçek whey veya 150g yağsız tavuk/lor peyniri"} ideal olur.${actNote}`;
      }
      if (remProt < 20 && remKcal >= 350) {
        return `💡 Öneri: Proteinin neredeyse tamam! Kalan ${remKcal} kcal için muzlu yulaf, pirinç patlağı + fıstık ezmesi veya makarna ekleyebilirsin.${actNote}`;
      }
      return `💡 Öneri: Hedefe çok az kaldı (${remKcal} kcal, ${remProt}g protein). Günü şöyle kapatabilirsin: ${dd === "vegan" ? "bir avuç kuruyemiş + 1 muz ya da kuru meyve" : "1 bardak süt/kefir + 1 muz veya bir avuç kuruyemiş"}.${actNote}`;
    }

    /* ==================== ANTRENMAN PROGRAMI ==================== */
    const WORKOUT_PROGRAM = {
      monday: {
        title: "Pazartesi • Göğüs, omuz ve arka kol",
        note: "Üst vücut itiş günü. Setleri kontrollü yap; her sette 1–2 tekrar yedekte bırak.",
        exercises: [
          ["decline", "Ayak yükselterek şınav", "3 × 8–12", "Üst göğüs"],
          ["diamond", "Elmas şınav", "2 × 8–12", "Arka kol ve göğüs"],
          ["pike", "Pike şınav", "3 × 6–10", "Omuz"],
          ["plank", "Plank", "2 × 40–60 sn", "Karın ve gövde"]
        ]
      },
      tuesday: {
        title: "Salı • Bacak ve kalça",
        note: "Dizlerini kontrol ederek çalış. İşte çok yorulduysan setleri azalt veya hareketleri hafiflet.",
        exercises: [
          ["bulgarian", "Bulgarian split squat", "3 × 8–12 / bacak", "Ön bacak ve kalça"],
          ["bridge", "Tek bacak glute bridge", "3 × 10–12 / bacak", "Kalça"],
          ["squat", "Yavaş tempo squat", "2 × 12–15", "Bacak"],
          ["calf", "Tek bacak calf raise", "3 × 12–15 / bacak", "Baldır"]
        ]
      },
      wednesday: {
        title: "Çarşamba • Aktif toparlanma ve karın",
        note: "Bugün hafif gün. Amaç yorulmak değil; hareket kabiliyetini korumak ve toparlanmak.",
        exercises: [
          ["walk", "Rahat tempolu yürüyüş", "15–25 dk", "Hafif kardiyo"],
          ["catcow", "Kedi-deve esnetmesi", "2 × 10", "Omurga hareketliliği"],
          ["bird-dog", "Bird-dog", "2 × 10 / taraf", "Gövde kontrolü"],
          ["deadbug", "Dead bug", "2 × 10 / taraf", "Karın ve bel kontrolü"],
          ["hipmob", "Kalça fleksörü esnetme", "2 × 30 sn / taraf", "Kalça hareketliliği"]
        ]
      },
      thursday: {
        title: "Perşembe • Üst vücut ve sırt desteği",
        note: "Ekipmansız sırt çekişi sınırlıdır. Hareketleri kontrollü yap; kapıya veya sağlam olmayan mobilyaya asılma.",
        exercises: [
          ["pushup", "Normal şınav", "3 × 10–15", "Göğüs ve arka kol"],
          ["snowangel", "Yüzüstü reverse snow angel", "3 × 12–15", "Üst sırt ve arka omuz"],
          ["superman", "Superman", "2 × 10–12", "Sırt ekstansörleri"],
          ["proneytw", "Yüzüstü Y-T-W kaldırış", "2 × 8 her pozisyon", "Kürek kemiği kontrolü"],
          ["sideplank", "Side plank", "2 × 25–40 sn / taraf", "Yan karın"]
        ]
      },
      friday: {
        title: "Cuma • Göğüs, omuz ve kol",
        note: "Pazartesiye göre biraz daha hafif tut. Form bozulursa tekrar sayısını azalt.",
        exercises: [
          ["archer", "Archer şınav", "2 × 5–8 / taraf", "Göğüs ve kol"],
          ["pike2", "Pike şınav", "2 × 6–10", "Omuz"],
          ["wide", "Geniş şınav", "2 × 10–15", "Göğüs"],
          ["hollow", "Hollow body hold", "2 × 20–35 sn", "Karın ve gövde"]
        ]
      },
      saturday: {
        title: "Cumartesi • Bacak, kalça ve kondisyon",
        note: "Orta-hafif yoğunlukta tut. Zıplama şart değil; eklemlerin rahatsız olursa normal squat yap.",
        exercises: [
          ["reverse", "Geri lunge", "2 × 10 / bacak", "Bacak ve denge"],
          ["glutebridge", "Glute bridge", "3 × 15", "Kalça"],
          ["jumpsquat", "Squat veya jump squat", "2 × 8–10", "Bacak kuvveti"],
          ["march", "Yerinde tempolu yürüme", "5–8 dk", "Hafif kondisyon"],
          ["legraise", "Leg raise", "2 × 10–12", "Karın"]
        ]
      },
      sunday: {
        title: "Pazar • Esneme ve toparlanma",
        note: "Bu bir toparlanma antrenmanı. Ağrıya girmeden, rahat aralıkta uygula.",
        exercises: [
          ["easywalk", "Rahat yürüyüş", "15–20 dk", "Aktif toparlanma"],
          ["childpose", "Çocuk pozu", "2 × 30 sn", "Sırt ve omuz rahatlatma"],
          ["hamstring", "Arka bacak esnetme", "2 × 30 sn / taraf", "Hamstring esnekliği"],
          ["cheststretch", "Göğüs esnetme", "2 × 30 sn", "Göğüs ve omuz"],
          ["breathing", "Yavaş nefes egzersizi", "3–5 dk", "Rahatlama"]
        ]
      }
    };

    function workoutDateKey() { return todayStr(0); }
    function selectWorkoutDay(day) {
      state.workoutSelectedDay = day;
      renderWorkout();
      saveData();
    }
    function logWorkoutSet(id, name) {
      const txt = prompt(`${name}\nAğırlık x tekrar yaz (örn: 20x10). Sadece tekrar için: 15`);
      if (!txt) return;
      const m = txt.toLowerCase().replace(",", ".").match(/^\s*(?:(\d+(?:\.\d+)?)\s*(?:kg)?\s*[x×*]\s*)?(\d+)\s*$/);
      if (!m) { alert("Biçim anlaşılamadı. Örnek: 20x10 ya da 15"); return; }
      if (!state.workoutLogs) state.workoutLogs = {};
      if (!state.workoutLogs[id]) state.workoutLogs[id] = [];
      state.workoutLogs[id].push({ date: todayStr(0), kg: m[1] ? parseFloat(m[1]) : 0, reps: parseInt(m[2], 10) });
      saveData();
      renderWorkout();
    }
    function toggleWorkoutExercise(day, exerciseId) {
      const dateKey = workoutDateKey();
      if (!state.workoutChecks[dateKey]) state.workoutChecks[dateKey] = {};
      if (!state.workoutChecks[dateKey][day]) state.workoutChecks[dateKey][day] = {};
      const checks = state.workoutChecks[dateKey][day];
      checks[exerciseId] = !checks[exerciseId];
      renderWorkout();
      saveData();
    }
    function renderWorkout() {
      const day = state.workoutSelectedDay || "monday";
      const session = activeProgram().days[day] || { title: "Dinlenme günü", note: "Programında bugün dinlenme var. Kaslar dinlenirken güçlenir; hafif bir yürüyüş yeterli.", exercises: [] };
      const dateKey = workoutDateKey();
      const checks = (state.workoutChecks[dateKey] && state.workoutChecks[dateKey][day]) || {};
      const dayButtonIds = {
        monday: "workoutDayMon", tuesday: "workoutDayTue", wednesday: "workoutDayWed",
        thursday: "workoutDayThu", friday: "workoutDayFri", saturday: "workoutDaySat",
        sunday: "workoutDaySun"
      };
      Object.entries(dayButtonIds).forEach(([key, id]) => {
        document.getElementById(id).className = key === day ? "act-btn" : "secondary";
      });
      document.getElementById("workoutSessionTitle").textContent = session.title;
      document.getElementById("workoutSessionNote").textContent = session.note;
      const list = document.getElementById("workoutExerciseList");
      list.innerHTML = "";
      session.exercises.forEach(([id, name, sets, focus]) => {
        const row = document.createElement("label");
        row.className = "day-row";
        row.style.cursor = "pointer";
        const left = document.createElement("span");
        left.style.display = "flex";
        left.style.flexDirection = "column";
        left.style.gap = "4px";
        const title = document.createElement("strong");
        title.textContent = name;
        const detail = document.createElement("span");
        detail.className = "sub";
        detail.textContent = `${sets} • ${focus}`;
        const logs = (state.workoutLogs && state.workoutLogs[id]) || [];
        const last = logs[logs.length - 1];
        const lastTxt = document.createElement("span");
        lastTxt.className = "sub";
        lastTxt.textContent = last ? `Son: ${last.kg > 0 ? last.kg + " kg × " : ""}${last.reps} tekrar (${last.date.slice(5)})` : "Henüz kayıt yok";
        const logBtn = document.createElement("button");
        logBtn.type = "button";
        logBtn.className = "secondary sm";
        logBtn.textContent = "📝 Ağırlık/tekrar kaydet";
        logBtn.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); logWorkoutSet(id, name); });
        left.append(title, detail, lastTxt, logBtn);
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = !!checks[id];
        checkbox.style.width = "22px";
        checkbox.style.height = "22px";
        checkbox.addEventListener("change", () => toggleWorkoutExercise(day, id));
        row.append(left, checkbox);
        list.appendChild(row);
      });
      const done = session.exercises.filter(x => checks[x[0]]).length;
      const completed = !!(state.workoutChecks[dateKey] && state.workoutChecks[dateKey][day] && state.workoutChecks[dateKey][day]._completed);
      document.getElementById("workoutCompletionStatus").textContent = `${done}/${session.exercises.length} hareket işaretlendi.${completed ? " 🎉 Bu antrenmanı tamamlandı olarak kaydettin." : " Tüm hareketleri bitirince tamamlandı olarak kaydedebilirsin."}`;
    }
    function completeWorkoutSession() {
      const day = state.workoutSelectedDay || "monday";
      const dateKey = workoutDateKey();
      const session = activeProgram().days[day];
      if (!session || !Array.isArray(session.exercises) || !session.exercises.length) {
        alert("Bu gün için kayıtlı bir antrenman bulunmuyor."); return;
      }
      if (!state.workoutChecks[dateKey]) state.workoutChecks[dateKey] = {};
      if (!state.workoutChecks[dateKey][day]) state.workoutChecks[dateKey][day] = {};
      const checks = state.workoutChecks[dateKey][day];
      const done = session.exercises.filter(x => checks[x[0]]).length;
      if (done === 0) { alert("Antrenmanı tamamlandı olarak kaydetmeden önce en az bir hareketi işaretle."); return; }
      if (done < session.exercises.length && !confirm(`${done}/${session.exercises.length} hareket işaretli. Eksik hareketlerle tamamlandı olarak kaydetmek istiyor musun?`)) return;
      if (checks._completed) { alert("Bu antrenman zaten tamamlandı olarak kaydedilmiş."); return; }
      const pg = activeProgram();
      const before = ensureActDay(todayStr(0)).items.length;
      addActivityData(pg.cat || "Ağırlık Antrenmanı", session.title.split(/\s[—–•-]\s/).pop() + " antrenmanı", pg.min || 45, 0, pg.int || "Yüksek");
      const items = ensureActDay(todayStr(0)).items;
      if (items.length > before) items[items.length - 1].workoutRef = `${dateKey}:${day}`;
      checks._completed = true;
      saveData(); renderWorkout();
    }
    function resetWorkoutDay() {
      const day = state.workoutSelectedDay || "monday";
      const dateKey = workoutDateKey();
      const ref = `${dateKey}:${day}`;
      const actDay = ensureActDay(todayStr(0));
      const linked = actDay.items.filter(x => x.workoutRef === ref);
      if (linked.length && !confirm("Antrenman kontrolünü sıfırlamak, bu antrenmana bağlı aktivite kaydını da silecek. Devam edilsin mi?")) return;
      if (linked.length) {
        actDay.items = actDay.items.filter(x => x.workoutRef !== ref);
        actDay.minutes = actDay.items.reduce((sum, x) => sum + (Number(x.minutes) || 0), 0);
        actDay.kcal = actDay.items.reduce((sum, x) => sum + (Number(x.kcal) || 0), 0);
      }
      if (state.workoutChecks[dateKey]) delete state.workoutChecks[dateKey][day];
      renderWorkout(); saveData(); render();
    }

    /* ==================== ANA RENDER ==================== */
    function render() {
      const todayKey = todayStr(0);
      const yKey = todayStr(-1);

      /* --- 1. Su Render --- */
      const todayData = ensureDay(todayKey);
      const yData = ensureDay(yKey);

      const remain = Math.max(0, state.goal - todayData.ml);
      const pct = Math.min(100, Math.round((todayData.ml / state.goal) * 100));

      document.getElementById("tabBtnWater").textContent = `💧 ${todayData.ml}/${state.goal} ml`;
      document.getElementById("goalInput").value = state.goal;
      document.getElementById("chartGoalNote").textContent = `Kota: ${state.goal} ml`;
      document.getElementById("lastDrinkText").textContent = `Son su içimi: ${formatTime(state.lastDrinkAt)}`;
      document.getElementById("remainText").textContent =
        remain === 0 ? "Kota Tamamlandı! 🎉" : `${remain} ml kaldı`;
      document.getElementById("progressText").textContent =
        `Bugün: ${todayData.ml} / ${state.goal} ml (%${pct})`;
      document.getElementById("progressBar").style.width = `${pct}%`;
      document.getElementById("streakBadge").textContent = `🔥 ${waterStreak()} Gün Seri`;

      const rewardBox = document.getElementById("rewardBox");
      if (todayData.reward) {
        rewardBox.style.display = "block";
        rewardBox.textContent = `🎁 Bugünkü Ödülün: ${todayData.reward}`;
      } else {
        rewardBox.style.display = "none";
      }

      const diff = todayData.ml - yData.ml;
      const diffSign = diff > 0 ? `+${diff}` : `${diff}`;
      document.getElementById("vsYesterday").textContent = `${diffSign} ml (Dün: ${yData.ml} ml)`;

      const sevenDaysChrono = [];
      let sum7 = 0;
      for (let offset = -6; offset <= 0; offset++) {
        const dKey = todayStr(offset);
        const dObj = ensureDay(dKey);
        sum7 += dObj.ml;
        sevenDaysChrono.push({
          offset,
          dKey,
          ml: dObj.ml,
          done: dObj.ml >= state.goal,
          shortLabel: shortDayLabel(offset, dKey)
        });
      }

      const maxScale = Math.max(state.goal, ...sevenDaysChrono.map((x) => x.ml), 500);
      const goalRatio = Math.min(1, state.goal / maxScale);
      const goalLineEl = document.getElementById("goalReferenceLine");
      const bottomPx = Math.round(24 + goalRatio * 110);
      goalLineEl.style.bottom = `${bottomPx}px`;
      goalLineEl.querySelector("span").textContent = `Kota ${state.goal} ml`;

      const chartEl = document.getElementById("sevenDaysChart");
      chartEl.innerHTML = "";
      sevenDaysChrono.forEach((item) => {
        const heightPct = Math.min(100, Math.round((item.ml / maxScale) * 100));
        const col = document.createElement("div");
        col.className = "bar-col";
        col.innerHTML = `
          <span class="bar-val">${item.ml}</span>
          <div class="bar-track" title="${item.dKey}: ${item.ml} ml">
            <div class="bar-column ${item.done ? "done" : ""}" style="height: ${heightPct}%;"></div>
          </div>
          <span class="bar-day">${item.shortLabel}</span>
        `;
        chartEl.appendChild(col);
      });

      const listEl = document.getElementById("sevenDaysList");
      listEl.innerHTML = "";
      [...sevenDaysChrono].reverse().forEach((item) => {
        const doneMark = item.done ? "🏅" : "•";
        const rowLabel = item.offset === 0 ? "Bugün" : item.offset === -1 ? "Dün" : item.dKey;
        const row = document.createElement("div");
        row.className = "day-row";
        row.innerHTML = `<span>${doneMark} <strong>${rowLabel}</strong></span><span>${item.ml} / ${state.goal} ml</span>`;
        listEl.appendChild(row);
      });

      const avg7 = Math.round(sum7 / 7);
      const avgDiff = todayData.ml - avg7;
      document.getElementById("weeklyAvg").textContent =
        `${avg7} ml/gün (${avgDiff >= 0 ? "+" : ""}${avgDiff} ml)`;

      renderTodayLogs();
      renderRewardsPool();
      checkTwoHourRule();

      /* --- 2. Beslenme Render --- */
      const nGoals = state.nutritionGoals;
      const nToday = ensureNutriDay(todayKey);
      const actToday = ensureActDay(todayKey);

      document.getElementById("goalKcalInput").value = nGoals.kcal;
      document.getElementById("goalProteinInput").value = nGoals.protein;
      document.getElementById("goalCarbInput").value = nGoals.carb;
      document.getElementById("goalFatInput").value = nGoals.fat;

      document.getElementById("tabBtnNutri").textContent = `💪 ${Math.round(nToday.kcal)}/${nGoals.kcal}`;
      document.getElementById("nutriStreakBadge").textContent = `🏋️ ${nutriStreakCalc()} Gün Seri`;

      const kcalRemain = Math.max(0, Math.round(nGoals.kcal - nToday.kcal));
      const kcalPct = Math.min(100, Math.round((nToday.kcal / nGoals.kcal) * 100));

      document.getElementById("kcalRemainText").textContent =
        kcalRemain === 0 ? "Kalori Hedefi Tamam! 💪" : `${kcalRemain} kcal kaldı`;
      document.getElementById("kcalProgressText").textContent =
        `Bugün: ${Math.round(nToday.kcal)} / ${nGoals.kcal} kcal (%${kcalPct})`;
      document.getElementById("kcalProgressBar").style.width = `${kcalPct}%`;

      const protPct = nGoals.protein > 0 ? Math.min(100, Math.round((nToday.protein / nGoals.protein) * 100)) : 0;
      const carbPct = nGoals.carb > 0 ? Math.min(100, Math.round((nToday.carb / nGoals.carb) * 100)) : 0;
      const fatPct = nGoals.fat > 0 ? Math.min(100, Math.round((nToday.fat / nGoals.fat) * 100)) : 0;

      document.getElementById("proteinPctText").textContent = `%${protPct}`;
      document.getElementById("proteinValText").textContent = `${nToday.protein} / ${nGoals.protein} g`;
      document.getElementById("proteinBar").style.width = `${protPct}%`;

      document.getElementById("carbPctText").textContent = `%${carbPct}`;
      document.getElementById("carbValText").textContent = `${nToday.carb} / ${nGoals.carb} g`;
      document.getElementById("carbBar").style.width = `${carbPct}%`;

      document.getElementById("fatPctText").textContent = `%${fatPct}`;
      document.getElementById("fatValText").textContent = `${nToday.fat} / ${nGoals.fat} g`;
      document.getElementById("fatBar").style.width = `${fatPct}%`;

      const nutriAlert = document.getElementById("nutriStatusAlert");
      const remProt = Math.max(0, Math.round((nGoals.protein - nToday.protein) * 10) / 10);

      if (nToday.kcal >= nGoals.kcal && nToday.protein >= nGoals.protein) {
        nutriAlert.className = "alert-box alert-ok";
        nutriAlert.textContent = `🔥 Harika! Hem ${nGoals.kcal} kcal hem ${nGoals.protein} g protein hedefini tamamladın. Kas onarımı ve büyümesi için ideal gün!`;
      } else if (nToday.protein >= nGoals.protein && kcalRemain > 0) {
        nutriAlert.className = "alert-box alert-warn";
        nutriAlert.textContent = `✅ Protein hedefin (${nGoals.protein} g) tamam! Kalori fazlası için ${kcalRemain} kcal daha eklemelisin.`;
      } else {
        nutriAlert.className = "alert-box alert-warn";
        nutriAlert.textContent = `🎯 Kas kazanımı için kalan: ${kcalRemain} kcal ve ${remProt} g protein.`;
      }

      document.getElementById("smartMealSuggestion").textContent = buildSmartSuggestion(kcalRemain, remProt, actToday.kcal);

      const sevenNutriChrono = [];
      let sumKcal7 = 0;
      let sumProt7 = 0;
      for (let offset = -6; offset <= 0; offset++) {
        const dKey = todayStr(offset);
        const dObj = ensureNutriDay(dKey);
        sumKcal7 += dObj.kcal;
        sumProt7 += dObj.protein;
        sevenNutriChrono.push({
          offset,
          dKey,
          kcal: Math.round(dObj.kcal),
          protein: Math.round(dObj.protein),
          doneKcal: dObj.kcal >= nGoals.kcal,
          doneProt: dObj.protein >= nGoals.protein,
          doneBoth: isNutriGoalCompleted(dObj, nGoals),
          shortLabel: shortDayLabel(offset, dKey)
        });
      }

      document.getElementById("weeklyAvgKcal").textContent = `${Math.round(sumKcal7 / 7)} kcal/gün`;
      document.getElementById("weeklyAvgProtein").textContent = `${Math.round(sumProt7 / 7)} g/gün`;

      const mode = state.nutriChartMode || "kcal";
      document.getElementById("chartModeKcalBtn").className = mode === "kcal" ? "active" : "";
      document.getElementById("chartModeProtBtn").className = mode === "protein" ? "active" : "";

      const targetVal = mode === "protein" ? nGoals.protein : nGoals.kcal;
      const unitLabel = mode === "protein" ? "g" : "kcal";
      document.getElementById("nutriChartGoalNote").textContent = `Hedef: ${targetVal} ${unitLabel}`;

      const maxNutriScale = Math.max(
        targetVal,
        ...sevenNutriChrono.map((x) => (mode === "protein" ? x.protein : x.kcal)),
        mode === "protein" ? 50 : 1000
      );
      const nutriGoalRatio = Math.min(1, targetVal / maxNutriScale);
      const nutriGoalLineEl = document.getElementById("nutriGoalReferenceLine");
      const nutriBottomPx = Math.round(24 + nutriGoalRatio * 110);
      nutriGoalLineEl.style.bottom = `${nutriBottomPx}px`;
      nutriGoalLineEl.querySelector("span").textContent = `${targetVal} ${unitLabel}`;

      const nutriChartEl = document.getElementById("sevenDaysKcalChart");
      nutriChartEl.innerHTML = "";
      sevenNutriChrono.forEach((item) => {
        const val = mode === "protein" ? item.protein : item.kcal;
        const isDone = mode === "protein" ? item.doneProt : item.doneKcal;
        const heightPct = Math.min(100, Math.round((val / maxNutriScale) * 100));
        const barBaseClass = mode === "protein" ? "prot-bar" : "nutri-bar";
        const col = document.createElement("div");
        col.className = "bar-col";
        col.innerHTML = `
          <span class="bar-val">${val}</span>
          <div class="bar-track" title="${item.dKey}: ${item.kcal} kcal | ${item.protein}g Protein">
            <div class="bar-column ${barBaseClass} ${isDone ? "done" : ""}" style="height: ${heightPct}%;"></div>
          </div>
          <span class="bar-day">${item.shortLabel}</span>
        `;
        nutriChartEl.appendChild(col);
      });

      const nutriListEl = document.getElementById("sevenDaysNutriList");
      nutriListEl.innerHTML = "";
      [...sevenNutriChrono].reverse().forEach((item) => {
        const doneMark = item.doneBoth ? "💪" : "•";
        const rowLabel = item.offset === 0 ? "Bugün" : item.offset === -1 ? "Dün" : item.dKey;
        const row = document.createElement("div");
        row.className = "day-row";
        row.innerHTML = `<span>${doneMark} <strong>${rowLabel}</strong></span><span>${item.kcal}/${nGoals.kcal} kcal • <strong>${item.protein}g P</strong></span>`;
        nutriListEl.appendChild(row);
      });

      renderRoutines();
      renderPresets();
      renderTodayMeals();
      renderWeightLogs();

      /* --- 3. Aktivite & Kategori Render --- */
      const actGoal = state.activityGoalMin || 60;
      const actPct = Math.min(100, Math.round((actToday.minutes / actGoal) * 100));

      document.getElementById("actGoalInput").value = actGoal;
      document.getElementById("tabBtnAct").textContent = `🏃 ${actToday.minutes} dk`;
      document.getElementById("actTotalMinBadge").textContent = `⏱️ ${actToday.minutes} dk`;
      document.getElementById("actHeroText").textContent = `${actToday.minutes} dk hareket`;
      document.getElementById("actProgressText").textContent =
        `Bugün: ${actToday.minutes} / ${actGoal} dk (%${actPct}) • Yakılan: ~${actToday.kcal} kcal`;
      document.getElementById("actProgressBar").style.width = `${actPct}%`;
      document.getElementById("actChartGoalNote").textContent = `Hedef: ${actGoal} dk`;

      const sevenActChrono = [];
      let sumActMin7 = 0;
      let sumActKcal7 = 0;
      for (let offset = -6; offset <= 0; offset++) {
        const dKey = todayStr(offset);
        const dObj = ensureActDay(dKey);
        sumActMin7 += dObj.minutes;
        sumActKcal7 += dObj.kcal;
        sevenActChrono.push({
          offset,
          dKey,
          minutes: dObj.minutes,
          kcal: dObj.kcal,
          done: dObj.minutes >= actGoal,
          shortLabel: shortDayLabel(offset, dKey)
        });
      }

      document.getElementById("weeklyAvgActMin").textContent = `${Math.round(sumActMin7 / 7)} dk/gün`;
      document.getElementById("weeklyTotalActKcal").textContent = `~${sumActKcal7} kcal`;

      const maxActScale = Math.max(actGoal, ...sevenActChrono.map((x) => x.minutes), 30);
      const actGoalRatio = Math.min(1, actGoal / maxActScale);
      const actGoalLineEl = document.getElementById("actGoalReferenceLine");
      const actBottomPx = Math.round(24 + actGoalRatio * 110);
      actGoalLineEl.style.bottom = `${actBottomPx}px`;
      actGoalLineEl.querySelector("span").textContent = `${actGoal} dk`;

      const actChartEl = document.getElementById("sevenDaysActChart");
      actChartEl.innerHTML = "";
      sevenActChrono.forEach((item) => {
        const heightPct = Math.min(100, Math.round((item.minutes / maxActScale) * 100));
        const col = document.createElement("div");
        col.className = "bar-col";
        col.innerHTML = `
          <span class="bar-val">${item.minutes}</span>
          <div class="bar-track" title="${item.dKey}: ${item.minutes} dk | ~${item.kcal} kcal">
            <div class="bar-column act-bar ${item.done ? "done" : ""}" style="height: ${heightPct}%;"></div>
          </div>
          <span class="bar-day">${item.shortLabel}</span>
        `;
        actChartEl.appendChild(col);
      });

      const actListEl = document.getElementById("sevenDaysActList");
      actListEl.innerHTML = "";
      [...sevenActChrono].reverse().forEach((item) => {
        const doneMark = item.done ? "⚡" : "•";
        const rowLabel = item.offset === 0 ? "Bugün" : item.offset === -1 ? "Dün" : item.dKey;
        const row = document.createElement("div");
        row.className = "day-row";
        row.innerHTML = `<span>${doneMark} <strong>${rowLabel}</strong></span><span>${item.minutes} dk • ~${item.kcal} kcal</span>`;
        actListEl.appendChild(row);
      });

      renderActivityCategorySelects();
      renderCategorySummary();
      renderActivityPresets();
      renderTodayActivities();
      renderWorkout();
    }

    const QUOTES = ["Bugün attığın küçük bir adım, yarının büyük farkıdır.", "Mükemmel olmak zorunda değilsin; sadece vazgeçmemelisin.", "Bedenin ona nasıl davrandığını hatırlar. Bugün ona iyi davran.", "Her bardak su, hedefine yaklaştıran bir yudumdur.", "Disiplin, motivasyonun bittiği yerde başlar.", "Bugün dünden bir adım daha iyi olmak yeter.", "Sağlık bir varış noktası değil, her gün sürdürdüğün bir alışkanlıktır.", "Yavaş ilerlemek, hiç ilerlememekten çok daha iyidir.", "Tabağındaki seçimler, yarınki enerjini belirler.", "Başlamak için doğru zamanı bekleme; başladığın an doğru zaman olur.", "Kendine verdiğin sözleri tutmak, en güçlü özgüven kaynağıdır.", "Küçük alışkanlıklar, zamanla büyük dönüşümlere sebep olur.", "Dinlenmek de antrenmanın bir parçasıdır.", "Bugün yaptığın hareket, yarın sana teşekkür edecek.", "Kendini başkalarıyla değil, dünkü haline göre kıyasla.", "Güçlü bir beden, sakin bir zihinle başlar.", "Zor günler de seni güçlendirir; sadece devam et.", "Bir öğün aksadı diye gün bitmez; sıradaki seçim yine senin.", "Bir bardak su iç, derin bir nefes al, yeniden başla.", "Hedefin büyükse, adımların düzenli olsun.", "Her sabah yeni bir sayfa; bugün onu sen yazıyorsun.", "Bedenine yatırım yapmak, hayatın en kârlı yatırımıdır.", "Bugün yorulduysan, doğru yolda olduğunun işaretidir.", "Düzenli uyku, en ucuz ve en etkili desteğindir.", "Alışkanlıklar büyük kararlarla değil, tekrarlarla oluşur.", "Kendine nazik ol; ilerleme çoğu zaman sessizce olur.", "Bugünün hedefi: dünden biraz daha dengeli olmak.", "Bir yürüyüş, kafandaki birçok düğümü çözer.", "İstikrar, yoğunluktan daha çok kazandırır."];
    const QUOTES_X = [["m", "Güne bir bardak suyla başla; bedenin sana teşekkür edecek."], ["m", "Sabahın ilk kararı, günün geri kalanını şekillendirir."], ["m", "Bugün için küçük bir hedef seç ve onu tamamla."], ["m", "Yeni gün, yeni bir fırsat; bugünü hafife alma."], ["m", "Kahvaltıda yaptığın seçim, öğlenki enerjini belirler."], ["m", "Derin bir nefes al; bugün yapabileceklerin seni şaşırtacak."], ["m", "Sabah yürüyüşü, günün en ucuz enerji kaynağıdır."], ["e", "Gün bitti; elinden geleni yaptın. Şimdi dinlen."], ["e", "İyi bir uyku, yarının en güçlü antrenmanıdır."], ["e", "Bugünü sakince kapat; yarın yeniden başlamak için yeterli gücün var."], ["e", "Akşam hafif bir yemek, sabaha daha dinç uyandırır."], ["e", "Ekranı bırak, derin bir nefes al, günü teşekkürle bitir."], ["e", "Dinlenmek vazgeçmek değildir; yarına hazırlanmaktır."], ["g", "Damlaya damlaya göl olur."], ["g", "Sağlık, en büyük servettir."], ["g", "Sabreden derviş muradına ermiş."], ["g", "Sağlam kafa sağlam vücutta bulunur."], ["g", "Ne ekersen onu biçersin."], ["g", "On beş dakikalık bir yürüyüş, kafandaki düğümleri çözmeye yeter."], ["g", "Sürdürülebilir olan, mükemmel olandan daha değerlidir."], ["g", "Seni taşıyan şey sert kurallar değil, kolayca sürdürdüğün küçük alışkanlıklardır."], ["g", "Aşırıya kaçmadan düzenli devam etmek en sağlam yoldur."], ["g", "Bilgi yetmez; bugün küçük bir adımı gerçekten atmak gerekir."], ["g", "Rutinin, motivasyonun yorulduğu günlerde bile seni taşır."], ["g", "Bir kase çorba, bir bardak su, kısa bir yürüyüş: güzel bir gün."], ["g", "Mola vermek yolu uzatmaz; yolu sürdürülebilir yapar."], ["g", "Her sağlıklı seçim, kendine verdiğin küçük bir hediyedir."]];
    const PAL = { m: [["#fb923c", "#e11d48", "#701a75"], ["#fcd34d", "#d97706", "#78350f"], ["#fda4af", "#f43f5e", "#881337"], ["#5eead4", "#0d9488", "#134e4a"]], d: [["#38bdf8", "#2563eb", "#1e3a8a"], ["#5eead4", "#0d9488", "#134e4a"], ["#4ade80", "#059669", "#064e3b"], ["#c4b5fd", "#7c3aed", "#4c1d95"]], e: [["#f9a8d4", "#8b5cf6", "#312e81"], ["#fda4af", "#f43f5e", "#881337"], ["#c4b5fd", "#7c3aed", "#4c1d95"], ["#fb923c", "#e11d48", "#701a75"]], n: [["#818cf8", "#4338ca", "#0f172a"], ["#a78bfa", "#5b21b6", "#1e1b4b"], ["#38bdf8", "#1d4ed8", "#172554"], ["#f9a8d4", "#8b5cf6", "#312e81"]] };
    function dayPart() {
      const h = new Date().getHours(), k = h >= 5 && h < 11 ? "m" : h >= 11 && h < 17 ? "d" : h >= 17 && h < 21 ? "e" : "n";
      return [{ m: "Günaydın", d: "İyi günler", e: "İyi akşamlar", n: "İyi geceler" }[k], PAL[k][((state.wlCount || 0) + 1) % 4], k === "m" ? "m" : k === "e" || k === "n" ? "e" : ""];
    }
    function welcomeOpen() {
      if (document.getElementById("wzOverlay") || document.getElementById("introOverlay") || document.getElementById("wlOverlay")) return;
      render();
      const [greet, c, tag] = dayPart(), day = Math.floor(new Date(todayStr(0) + "T12:00:00") / 86400000), cnt = state.wlCount = (state.wlCount || 0) + 1, pool = QUOTES.map((t) => ["g", t]).concat(QUOTES_X).filter((q) => q[0] === "g" || q[0] === tag), qi = (day * 3 + cnt) % pool.length;
      window._wlPal = c; saveData();
      const words = pool[qi][1].split(" ").map((w, i) => `<span class="w" style="animation-delay:${0.5 + i * 0.09}s">${w}</span>`).join(" ");
      const o = document.createElement("div"); o.id = "wlOverlay"; o.className = "wl-overlay";
      o.innerHTML = `<div class="card hero welcome-card" style="--h1:${c[0]};--h2:${c[1]};--h3:${c[2]}">
        <div class="wl-top"><small>${new Date().toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })}</small><b>${greet}</b></div>
        <div class="wl-mid"><div class="wl-glyph">“</div><div class="wl-quote">${words}</div><div class="wl-by">created by. 2B-J4</div></div>
        <button class="ok" onclick="briefOpen()">Devam</button></div>`;
      document.body.appendChild(o);
    }
    function briefOpen() {
      const o = document.getElementById("wlOverlay"); if (!o) return;
      const greet = dayPart()[0], c = window._wlPal || dayPart()[1], y = todayStr(-1), d = ensureDay(y), n = ensureNutriDay(y), a = ensureActDay(y), g = state.nutritionGoals;
      const diet = (state.profile && state.profile.diet) || "all", had = d.ml > 0 || n.kcal > 0 || a.minutes > 0, sl = state.sleep[todayStr(0)];
      const pct = (v, goal) => Math.min(100, Math.round(v / Math.max(1, goal) * 100));
      const tiles = [["Su", d.ml + " ml", pct(d.ml, state.goal)], ["Kalori", Math.round(n.kcal) + " kcal", pct(n.kcal, g.kcal)], ["Protein", Math.round(n.protein) + " g", pct(n.protein, g.protein)], ["Aktivite", a.minutes + " dk", pct(a.minutes, state.activityGoalMin || 60)]];
      const cands = [
        [pct(d.ml, state.goal), "Dün su hedefinin altında kaldın. Güne iki bardak suyla başla."],
        n.meals.length ? [pct(n.protein, g.protein), diet === "vegan" ? "Dün protein düşüktü. Bugün mercimek, nohut ya da yulaf ekle." : "Dün protein düşüktü. İlk öğününe yumurta, yoğurt ya da mercimek ekle."] : [0, "Dün öğün kaydın yoktu. Bugün yediklerini Beslenme sekmesinden kaydet."],
        [pct(a.minutes, state.activityGoalMin || 60), a.minutes === 0 ? "Dün hareket kaydın yoktu. Bugün 20 dakikalık bir yürüyüş planla." : "Dün hareketin hedefinin altında kaldı. Bugün 20 dakikalık tempolu bir yürüyüş ekle."]
      ].filter((x) => x[0] < 75).sort((x, y) => x[0] - y[0]);
      const ses = state.programId !== "none" ? todaySession() : null;
      /* Bugün için tek öneri: dünün en zayıf alanı; hepsi iyiyse bugünkü antrenman. */
      const plan = [!had ? "Dün için kayıt yok. Bugün yeni bir başlangıç; ilk adımı bir bardak suyla at." : cands.length ? cands[0][1] : ses && ses.exercises.length ? "Dün hedeflerine yakındın. Bugünkü antrenmanın: " + ses.title.split(/\s[—–•-]\s/).pop() + "." : "Dün hedeflerine yakındın. Aynı tempoyu koru."];
      o.innerHTML = `<div class="card hero welcome-card brief-card" style="--h1:${c[0]};--h2:${c[1]};--h3:${c[2]}">
        <div class="wl-top"><small>${greet}</small><b>Dünün özeti</b></div>
        <div class="bt-grid">${tiles.map((t, i) => `<div class="bt" style="animation-delay:${i * 0.08}s"><span>${t[0]}</span><b>${t[1]}</b><div class="sbt"><i data-w="${t[2]}" style="width:0"></i></div><small>%${t[2]} hedef</small></div>`).join("")}</div>
        <p class="sub">${had ? `Dün skorun ${healthScore(y).score}/100` : "Dün için kayıt bulunamadı"}${sl ? ` • Dün gece ${sl.h} saat uyudun` : ""}</p>
        <div class="wl-top" style="margin-top:6px"><b style="font-size:1.4rem">Bugün için</b></div>
        <div class="plan" id="planList"></div>
        <button class="ok" onclick="welcomeClose()">Uygulamaya geç</button></div>`;
      const pl = document.getElementById("planList");
      plan.forEach((t, i) => { const e = document.createElement("div"); e.textContent = t; e.style.animationDelay = 0.35 + i * 0.1 + "s"; pl.appendChild(e); });
      setTimeout(() => o.querySelectorAll("[data-w]").forEach((i) => { i.style.width = i.dataset.w + "%"; }), 300);
      o.scrollTop = 0;
    }
    function welcomeClose() { const o = document.getElementById("wlOverlay"); if (o) o.remove(); switchTab("water"); window.scrollTo(0, 0); }
    function initFeel() {
      document.addEventListener("pointerdown", (e) => {
        const b = e.target.closest("button"); if (!b || b.disabled) return;
        const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 1.6, sp = document.createElement("span");
        sp.className = "ripple";
        sp.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
        b.appendChild(sp); setTimeout(() => sp.remove(), 650);
      }, true);
      let hid = 0;
      document.addEventListener("visibilitychange", () => { if (document.hidden) hid = Date.now(); else if (hid && Date.now() - hid > 30 * 60 * 1000) welcomeOpen(); });
    }
    const X = (p, rows) => rows.split(";").map((r, i) => { const a = r.split("|"); return [p + i, a[0], a[1], a[2] || ""]; });
    const D = (title, note, p, rows) => ({ title, note, exercises: X(p, rows) });
    const PRESET_PROGRAMS = {
      home: { name: "Evde Ekipmansız · Kas Geliştirme", desc: "Ekipman gerekmez. Haftada 5 antrenman, 2 hafif gün.", cat: "Ağırlık Antrenmanı", min: 45, int: "Yüksek", rest: "90–120 sn", get days() { return WORKOUT_PROGRAM; } },
      gym: { name: "Spor Salonu · Tüm Vücut (3 gün)", desc: "Haftada 3 gün, her seansta tüm vücut. Başlangıç ve orta seviye için uygun.", cat: "Ağırlık Antrenmanı", min: 60, int: "Yüksek", rest: "90–120 sn", days: {
        monday: D("Pazartesi — Tüm vücut A", "Ağır bileşik hareketlerle başla; formu bozma.", "gA", "Squat|4 × 8|Bacak;Bench press|4 × 8|Göğüs;Lat pulldown|3 × 10|Sırt;Omuz press|3 × 10|Omuz;Plank|3 × 45 sn|Karın"),
        tuesday: null,
        wednesday: D("Çarşamba — Tüm vücut B", "Bugün çekiş ve arka bacak ağırlıklı.", "gB", "Romanya deadlift|4 × 8|Arka bacak;Incline dumbbell press|3 × 10|Üst göğüs;Seated row|3 × 10|Sırt;Lunge|3 × 10 / bacak|Bacak;Biceps curl|3 × 12|Kol"),
        thursday: null,
        friday: D("Cuma — Tüm vücut C", "Hafif-orta yoğunluk; teknik odaklı.", "gC", "Leg press|4 × 10|Bacak;Dumbbell press|3 × 10|Göğüs;Tek kol row|3 × 10 / kol|Sırt;Yan omuz kaldırma|3 × 12|Omuz;Triceps pushdown|3 × 12|Arka kol"),
        saturday: null, sunday: null } },
      cardio: { name: "Yürüyüş & Kardiyo (4 gün)", desc: "Kalp sağlığı ve kalori yakımı için ekipmansız kardiyo programı.", cat: "Kardiyo / Koşu", min: 40, int: "Orta", rest: "—", days: {
        monday: D("Pazartesi — Tempolu yürüyüş", "Konuşabildiğin ama hafif nefeslendiğin tempoda yürü.", "cA", "Isınma yürüyüşü|5 dk|Isınma;Tempolu yürüyüş|30–40 dk|Kardiyo;Soğuma ve esneme|5 dk|Toparlanma"),
        tuesday: null,
        wednesday: D("Çarşamba — Bisiklet / hafif koşu", "Sabit tempoda devam et.", "cB", "Isınma|5 dk|Isınma;Sürekli tempo|25–30 dk|Kardiyo;Soğuma|5 dk|Toparlanma"),
        thursday: null,
        friday: D("Cuma — Interval", "Hızlı bölümde zorlan, yavaş bölümde toparlan.", "cC", "Isınma|5 dk|Isınma;1 dk hızlı + 2 dk yavaş|8 tur|Interval;Soğuma ve esneme|5 dk|Toparlanma"),
        saturday: D("Cumartesi — Uzun yürüyüş", "Rahat tempoda, keyifli bir rota seç.", "cD", "Uzun yürüyüş|45–60 dk|Dayanıklılık;Esneme|5 dk|Toparlanma"),
        sunday: null } },
      mobility: { name: "Yoga & Esneme (4 gün)", desc: "Esneklik, duruş ve stres azaltma için sakin bir program.", cat: "Esnetme / Mobilite", min: 25, int: "Düşük", rest: "—", days: {
        monday: D("Pazartesi — Sabah akışı", "Yavaş ve nefesinle uyumlu yap.", "mA", "Çocuk pozu|1 dk|Sırt ve kalça;Kedi-inek|10 tekrar|Omurga;Aşağı bakan köpek|5 nefes|Tüm vücut;Kobra pozu|5 nefes|Bel"),
        tuesday: null,
        wednesday: D("Çarşamba — Kalça ve bacak", "Ağrı değil, hafif gerilme hissetmelisin.", "mB", "Güvercin pozu|45 sn / taraf|Kalça;Ön bacak esnetme|30 sn / bacak|Uyluk;Arka bacak esnetme|30 sn / bacak|Hamstring;Derin squat bekleme|1 dk|Kalça ve ayak bileği"),
        thursday: null,
        friday: D("Cuma — Sırt ve omuz", "Masa başı gerginliğini at.", "mC", "Boyun esnetme|30 sn / yan|Boyun;Kapı eşiğinde göğüs açma|45 sn|Göğüs;Omuz çemberleri|10 tekrar|Omuz;Oturarak omurga bükme|30 sn / yan|Sırt"),
        saturday: D("Cumartesi — Nefes ve denge", "Sakin bir zihin için.", "mD", "Karın nefesi|3 dk|Nefes;Tek ayak denge|30 sn / ayak|Denge;Savaşçı pozu|5 nefes / taraf|Bacak"),
        sunday: null } }
    };
    const DAYS = [["monday", "Pzt"], ["tuesday", "Sal"], ["wednesday", "Çar"], ["thursday", "Per"], ["friday", "Cum"], ["saturday", "Cmt"], ["sunday", "Paz"]];
    const ED = { day: "monday" };
    const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    function activeProgram() {
      const id = state.programId || "home";
      if (id === "none") return { name: "Antrenman yok", days: {}, cat: "Ağırlık Antrenmanı", min: 45 };
      return (state.programs && state.programs[id]) || PRESET_PROGRAMS[id] || PRESET_PROGRAMS.home;
    }
    function todaySession() { return activeProgram().days[DAYS[(new Date().getDay() + 6) % 7][0]] || null; }
    function workoutPlanLine(plan) {
      if (state.programId === "none") return;
      const t = todaySession();
      plan.push(t ? `Bugünkü antrenman: ${t.title.split(/\s[—–•-]\s/).pop()} (${t.exercises.length} hareket).` : "Bugün programında dinlenme günü var. Hafif bir yürüyüş yeterli.");
    }
    function syncProgramUI() {
      const card = document.querySelector("#panelWorkout > .card"); if (!card) return;
      const p = activeProgram(), none = state.programId === "none", days = Object.values(p.days).filter(Boolean).length;
      let row = document.getElementById("progRow");
      if (!row) { row = document.createElement("div"); row.id = "progRow"; row.className = "row"; row.style.marginTop = "10px"; row.innerHTML = '<select id="progSelect" onchange="selectProgram(this.value)"></select><button class="secondary" id="progEditBtn" onclick="progEditOpen()">Düzenle</button><button class="secondary" onclick="progNew()">+ Yeni</button>'; card.querySelector(".top-bar").after(row); }
      const sel = document.getElementById("progSelect"), ids = Object.keys(PRESET_PROGRAMS).concat(Object.keys(state.programs || {}).filter((k) => !PRESET_PROGRAMS[k]));
      sel.innerHTML = ids.map((k) => `<option value="${k}">${esc(((state.programs && state.programs[k]) || PRESET_PROGRAMS[k]).name)}${state.programs && state.programs[k] && PRESET_PROGRAMS[k] ? " ✎" : ""}</option>`).join("") + '<option value="none">Antrenman yapmıyorum</option>';
      sel.value = state.programId || "home";
      document.getElementById("progEditBtn").style.display = none ? "none" : "";
      const h = card.querySelector("h1"); if (h) h.textContent = p.name;
      const b = card.querySelector(".badge"); if (b) b.textContent = none ? "Kapalı" : days + " gün / hafta";
      const sub = card.querySelector("p.sub"); if (sub) sub.textContent = none ? "Antrenman programı kapalı. Dilediğin zaman yukarıdan bir program seçebilirsin." : (p.desc || "Kendi programın. Günleri ve hareketleri düzenleyebilirsin.");
      const sv = card.querySelectorAll(".stat-val"); if (sv.length > 1) { sv[0].textContent = none ? "—" : days + " antrenman günü"; sv[1].textContent = p.rest || "60–90 sn"; }
      document.querySelectorAll("#panelWorkout > .card:not(:first-child)").forEach((c) => { c.style.display = none ? "none" : ""; });
    }
    function selectProgram(id) { state.programId = id; saveData(); render(); }
    function progNew() {
      const id = "c" + Date.now(), days = {};
      DAYS.forEach(([k], i) => { days[k] = i % 2 === 0 && i < 5 ? { title: "Antrenman", note: "", exercises: [] } : null; });
      state.programs = state.programs || {};
      state.programs[id] = { name: "Yeni Program", desc: "Kendi programım.", cat: "Ağırlık Antrenmanı", min: 45, int: "Orta", days };
      state.programId = id; saveData(); ED.day = "monday"; edRender(); render();
    }
    function edProg() { const id = state.programId; state.programs = state.programs || {}; if (!state.programs[id] && PRESET_PROGRAMS[id]) state.programs[id] = JSON.parse(JSON.stringify(PRESET_PROGRAMS[id])); return state.programs[id]; }
    function progEditOpen() { if (state.programId === "none") return; ED.day = state.workoutSelectedDay || "monday"; edRender(); }
    function edClose() { const o = document.getElementById("edOverlay"); if (o) o.remove(); saveData(); render(); }
    function edSetP(k, v) { edProg()[k] = v; saveData(); }
    function edDay(k) { ED.day = k; edRender(); }
    function edRest(on) { edProg().days[ED.day] = on ? null : { title: "Antrenman", note: "", exercises: [] }; saveData(); edRender(); }
    function edSetD(k, v) { edProg().days[ED.day][k] = v; saveData(); }
    function edEx(i, f, v) { edProg().days[ED.day].exercises[i][f] = v; saveData(); }
    function edAdd() { edProg().days[ED.day].exercises.push(["x" + Date.now() + Math.floor(Math.random() * 999), "Yeni hareket", "3 × 10", ""]); saveData(); edRender(); }
    function edDel(i) { edProg().days[ED.day].exercises.splice(i, 1); saveData(); edRender(); }
    function edReset() { delete state.programs[state.programId]; edClose(); }
    function edDelProg() { if (!confirm("Bu program silinsin mi?")) return; delete state.programs[state.programId]; state.programId = "home"; edClose(); }
    function edRender() {
      const p = edProg(); if (!p) return;
      let o = document.getElementById("edOverlay"); if (!o) { o = document.createElement("div"); o.id = "edOverlay"; o.className = "wz-overlay"; document.body.appendChild(o); }
      const d = p.days[ED.day], isPreset = !!PRESET_PROGRAMS[state.programId];
      o.innerHTML = `<div class="wz-card ed-card"><h2>Programı düzenle</h2>
        <label for="edName">Program adı</label><input id="edName" value="${esc(p.name)}" oninput="edSetP('name', this.value)" />
        <div class="ed-days">${DAYS.map(([k, l]) => `<button class="${k === ED.day ? "act-btn" : "secondary"}" onclick="edDay('${k}')">${l}</button>`).join("")}</div>
        <label class="ed-rest"><input type="checkbox" ${d ? "" : "checked"} onchange="edRest(this.checked)" /> Bu gün dinlenme günü</label>
        ${d ? `<label for="edTitle">Gün başlığı</label><input id="edTitle" value="${esc(d.title)}" oninput="edSetD('title', this.value)" />
        <label for="edNote">Not</label><input id="edNote" value="${esc(d.note)}" oninput="edSetD('note', this.value)" />
        ${d.exercises.map((x, i) => `<div class="ed-ex"><input value="${esc(x[1])}" placeholder="Hareket" oninput="edEx(${i}, 1, this.value)" /><input value="${esc(x[2])}" placeholder="3 × 10" oninput="edEx(${i}, 2, this.value)" /><button class="danger" onclick="edDel(${i})">Sil</button></div>`).join("")}
        <button class="secondary" style="width:100%;margin-top:8px" onclick="edAdd()">+ Hareket ekle</button>` : ""}
        <div class="wz-actions"><button class="secondary" onclick="${isPreset ? "edReset()" : "edDelProg()"}">${isPreset ? "Varsayılana dön" : "Programı sil"}</button><button onclick="edClose()">Bitti</button></div></div>`;
    }
    const _rw = renderWorkout;
    renderWorkout = function () {
      syncProgramUI(); _rw();
      const day = state.workoutSelectedDay || "monday", s = activeProgram().days[day];
      if (!s && state.programId !== "none") document.getElementById("workoutCompletionStatus").textContent = "Bugün dinlenme günü. Kayıt gerekmiyor.";
    };
    const ANALOGY = [[0, "🐨", "bir koala", "Günün büyük kısmını dinlenerek geçirdiniz; şimdi biraz su ve hareket zamanı!"], [10, "🐢", "bir kaplumbağa", "Yavaş ama sağlam ilerliyorsunuz; her adım sayılır."], [25, "🐱", "bir kedi", "Esneyip kendinize geldiniz; biraz daha tempo yeter."], [40, "🐬", "bir yunus", "Dengeli ve neşelisiniz; ritminizi buluyorsunuz."], [55, "🐎", "bir at", "Güçlü bir tempo yakaladınız, böyle devam!"], [70, "🐘", "bir fil", "Sağlam, güçlü ve dengelisiniz."], [85, "🦁", "bir aslan", "Zirveye yaklaştınız; bugün harika gidiyorsunuz!"], [95, "🦅", "bir kartal", "Tam puana çok yakınsınız; bugün uçuyorsunuz!"]];
    function renderScoreExtras() {
      const el = document.getElementById("anText"); if (!el) return;
      const hs = healthScore(), a = ANALOGY.slice().reverse().find((x) => hs.score >= x[0]);
      document.getElementById("anEmoji").textContent = a[1];
      el.innerHTML = `Şu an <b>${a[2]}</b> kadar sağlıklısınız.<br><small>${a[3]}</small>`;
      const k = todayStr(0), d = ensureDay(k), n = ensureNutriDay(k), g = state.nutritionGoals, ac = ensureActDay(k), sl = state.sleep[k];
      const W = hs.parts.reduce((x, p) => x + p[1], 0), tips = [];
      hs.parts.forEach(([name, w, sc]) => {
        const gain = Math.round(w * (100 - sc) / W); if (gain < 1) return;
        let t = "";
        if (name === "Su") { const r = Math.max(0, state.goal - d.ml); t = `${r} ml daha su iç (yaklaşık ${Math.ceil(r / 250)} bardak).`; }
        else if (name === "Beslenme") t = !n.meals.length ? "Yediklerini Beslenme sekmesinden kaydet; kalori ve protein hedefine yaklaş." : n.protein < g.protein * 0.9 ? `${Math.round(g.protein - n.protein)} g daha protein al.` : n.kcal < g.kcal * 0.9 ? `Hedefe ${Math.round(g.kcal - n.kcal)} kcal kaldı; dengeli bir öğün ekle.` : "Kalori hedefini aşmamaya dikkat et.";
        else if (name === "Aktivite") t = `${Math.max(0, (state.activityGoalMin || 60) - ac.minutes)} dk daha hareket et; tempolu yürüyüş de sayılır.`;
        else t = sl && sl.h < 7 ? "Bu gece 7-9 saat uyumayı hedefle; yatış saatini 30 dk öne al." : "Uyku süreni dengede tut.";
        tips.push([gain, name, t]);
      });
      if (!sl) tips.push([0, "Uyku", "Uyku süreni ve kaliteni kaydet; eksik veri puana dahil edilmez ve uyku puanı 0 kabul edilir."]);
      tips.sort((x, y) => y[0] - x[0]);
      document.getElementById("scoreTips").innerHTML = tips.map((t) => `<div class="coach-tip">${t[0] ? `<b>+${t[0]} puan</b> · ` : ""}<b>${t[1]}:</b> ${t[2]}</div>`).join("") || '<div class="coach-tip">Bugün tüm hedefleri tamamladın. Tebrikler!</div>';
    }
    const _rh = renderHealth;
    renderHealth = function () { _rh(); renderScoreExtras(); };
    const INTRO = [
      { h: ["#fda4af", "#e11d48", "#881337"], kind: "score", t: "Hoş geldin", d: "Su, yemek, hareket ve uyku tek yerde. Günlük sağlık skoruyla nasıl gittiğini bir bakışta gör.", num: 82, unit: "/ 100" },
      { h: ["#38bdf8", "#2563eb", "#1e3a8a"], kind: "waterRing", t: "Suyunu takip et", d: "Damla dolarken hedefine yaklaşırsın. Son içimden bu yana geçen süreyi de takip eder.", num: 1750, unit: "/ 2500 ml", p: 70 },
      { h: ["#fdba74", "#f97316", "#be123c"], kind: "nutriRing", t: "Ne yediğini bil", d: "Türk mutfağından 120'den fazla yemek kalori ve makrolarıyla hazır. Vejetaryen ya da vegan olabilirsin, öneriler sana göre değişir.", num: 1850, unit: "/ 3000 kcal", p: 62 },
      { h: ["#c084fc", "#7c3aed", "#3b0764"], kind: "actRing", t: "Senin hayatına göre", d: "Çalışıyor, okuyor ya da evde olabilirsin. Hedeflerini kendi günlük rutinine göre kuralım.", num: 45, unit: "/ 60 dk", p: 75 }
    ];
    let introStep = 0;
    function introOpen() { introStep = 0; introRender(); }
    function introNext() { introStep++; introRender(); }
    function introClose() { const o = document.getElementById("introOverlay"); if (o) o.remove(); state.introSeen = true; saveData(); if (!state.onboarded) wzOpen(); }
    function introRender() {
      let o = document.getElementById("introOverlay");
      if (!o) { o = document.createElement("div"); o.id = "introOverlay"; o.className = "intro-overlay"; document.body.appendChild(o); }
      const sl = INTRO[introStep], last = introStep === INTRO.length - 1;
      const art = sl.kind === "score"
        ? `<div class="score-ring" id="introArt"><svg viewBox="0 0 140 140"><circle cx="70" cy="70" r="58" class="sr-trk"/><circle cx="70" cy="70" r="58" class="sr-arc"/></svg><div class="score-in"><b id="introNum">0</b><small>${sl.unit}</small></div></div>`
        : `<div class="ring ${sl.kind === "nutriRing" ? "nutri" : sl.kind === "actRing" ? "act" : ""}" id="introArt"><svg class="shape-svg" viewBox="0 0 200 240">${SHAPES[sl.kind].replace(/id="(\w+)"/g, 'id="$1I"').replace(/url\(#(\w+)\)/g, "url(#$1I)")}</svg><div class="ring-in ${sl.kind === "waterRing" ? "ri-drop" : "ri-low"}"><b id="introNum">0</b><small>${sl.unit}</small></div></div>`;
      o.innerHTML = `<div class="card hero intro-card" style="--h1:${sl.h[0]};--h2:${sl.h[1]};--h3:${sl.h[2]}">
        <button class="intro-skip" onclick="introClose()">Geç</button>
        <div class="intro-art">${art}</div>
        <div class="intro-text"><h2>${sl.t}</h2><p>${sl.d}</p></div>
        <div class="intro-foot"><div class="intro-dots">${INTRO.map((_, i) => `<i class="${i === introStep ? "on" : ""}"></i>`).join("")}</div>
        <button class="ok" onclick="${last ? "introClose()" : "introNext()"}">${last ? "Kuruluma geç" : "Devam"}</button></div></div>`;
      setTimeout(() => { const a = document.getElementById("introArt"); if (a) { a.style.setProperty("--p", sl.p || sl.num); animNum("introNum", sl.num); } }, 250);
    }
    function calcStatusChange() {
      const v = document.getElementById("calcStatus").value, on = v === "work" || v === "study";
      ["calcWorkHours", "calcWorkType", "calcWorkEnv"].forEach((id) => { document.getElementById(id).parentElement.style.display = on ? "" : "none"; });
      document.querySelector('label[for="calcWorkHours"]').textContent = v === "study" ? "Günlük ders/çalışma (saat)" : "Günlük çalışma (saat)";
    }
    function wzStatusChange() {
      const v = document.getElementById("wzStatus").value, on = v === "work" || v === "study";
      ["wzWorkType", "wzWorkHours"].forEach((id) => { document.getElementById(id).parentElement.style.display = on ? "" : "none"; });
      document.querySelector('label[for="wzWorkHours"]').textContent = v === "study" ? "Günlük ders/çalışma (saat)" : "Günlük çalışma (saat)";
    }
    function syncWorkCard() {
      const c = document.getElementById("workCard"); if (!c) return;
      const p = state.profile, st = p && (p.status || (parseFloat(p.workHours) > 0 ? "work" : "home"));
      c.style.display = p && p.weight && (st === "work" || st === "study") && parseFloat(p.workHours) > 0 ? "" : "none";
      const h = c.querySelector("h2"), b = c.querySelector("button");
      if (h) h.textContent = st === "study" ? "Bugünkü Ders / Çalışma" : "Bugünkü İş";
      if (b) b.textContent = st === "study" ? "Bugünkü dersi ekle" : "Bugünkü işi ekle";
    }
    const WZ = { step: 1, type: "Kas kazanmak", p: null };
    const GOAL_TEXT = {
      "Kas kazanmak": ["Kas Kazanmak (hafif kalori fazlası)", "Kas kazanımında haftalık ortalama 0.25 – 0.5 kg artış idealdir."],
      "Kilo korumak": ["Kilo Korumak (denge)", "Kilonu korurken haftalık değişimin ±0.3 kg içinde kalması idealdir."],
      "Yağ yakmak": ["Yağ Yakmak (kalori açığı)", "Yağ yakımında haftalık ortalama 0.25 – 0.75 kg kayıp güvenli bir hızdır."]
    };
    function applyGoalTexts() {
      const gt = (state.nutritionGoals && state.nutritionGoals.goalType) || "Kas kazanmak";
      const t = GOAL_TEXT[gt] || GOAL_TEXT["Kas kazanmak"];
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set("goalLabelStrong", t[0]);
      set("weightGoalNote", t[1]);
      set("goalDefaultNote", `Hedef türün: ${gt}. Değerleri Hedefler sekmesindeki hesaplayıcıdan güncelleyebilirsin.`);
    }
    function hasMeaningfulData() {
      return Object.values(state.days).some((d) => d && d.ml > 0) ||
        Object.values(state.nutritionDays).some((d) => d && d.kcal > 0) ||
        Object.values(state.activityDays).some((d) => d && d.items && d.items.length > 0) ||
        state.weightLogs.length > 0 || !!(state.profile && state.profile.weight);
    }
    function wzInit() {
      if (state.onboarded) { welcomeOpen(); return; }
      if (hasMeaningfulData()) { state.onboarded = true; saveData(); welcomeOpen(); return; }
      if (!state.introSeen) introOpen(); else wzOpen();
    }
    function wzOpen() { WZ.step = 1; wzRender(); }
    function wzClose() { const o = document.getElementById("wzOverlay"); if (o) o.remove(); }
    function wzSkip() { state.onboarded = true; saveData(); wzClose(); }
    function wzPick(t) { WZ.type = t; WZ.step = 2; wzRender(); }
    function wzBack() { WZ.step = Math.max(1, WZ.step - 1); wzRender(); }
    function wzNext() {
      const g = (id) => document.getElementById(id).value;
      const p = { type: WZ.type, sex: g("wzSex"), age: parseFloat(g("wzAge")), height: parseFloat(g("wzHeight")), weight: parseFloat(g("wzWeight")),
        status: g("wzStatus"), diet: g("wzDiet"), prog: g("wzProg"), workHours: ["work", "study"].includes(g("wzStatus")) ? parseFloat(g("wzWorkHours")) : 0, workType: g("wzWorkType"), workHot: "0", activity: g("wzEx") };
      if (!(p.age >= 14 && p.age <= 90 && p.height >= 120 && p.height <= 230 && p.weight >= 30 && p.weight <= 250 && p.workHours >= 0 && p.workHours <= 16)) {
        alert("Lütfen geçerli değerler gir: yaş 14-90, boy 120-230 cm, kilo 30-250 kg, çalışma 0-16 saat.");
        return;
      }
      WZ.p = p; WZ.step = 3; wzRender();
    }
    function wzFinish() {
      const p = WZ.p, r = calcCompute(p);
      state.profile = p; state.programId = p.prog || "home";
      state.goal = r.water;
      state.nutritionGoals = { goalType: p.type, kcal: r.kcal, protein: r.protein, carb: r.carb, fat: r.fat };
      const tKey = todayStr(0), kg = Math.round(p.weight * 10) / 10;
      const idx = state.weightLogs.findIndex((w) => w.date === tKey);
      if (idx >= 0) state.weightLogs[idx].kg = kg; else state.weightLogs.push({ date: tKey, kg });
      state.onboarded = true;
      saveData(); wzClose(); render(); switchTab("water");
    }
    function wzRender() {
      let o = document.getElementById("wzOverlay");
      if (!o) { o = document.createElement("div"); o.id = "wzOverlay"; o.className = "wz-overlay"; document.body.appendChild(o); }
      const bar = `<div class="wz-progress">${[1, 2, 3].map((i) => `<span class="${i <= WZ.step ? "on" : ""}"></span>`).join("")}</div>`;
      let body = "";
      if (WZ.step === 1) {
        body = `<h2>Hoş geldin 👋</h2><p class="sub">Sana özel su, kalori ve protein hedefleri hazırlayalım. Önce amacın ne?</p>
          <button class="secondary wz-opt" onclick="wzPick('Kas kazanmak')">💪 Kas kazanmak<small>Hafif kalori fazlası, yüksek protein</small></button>
          <button class="secondary wz-opt" onclick="wzPick('Yağ yakmak')">🔥 Yağ yakmak<small>Kontrollü kalori açığı, yüksek protein</small></button>
          <button class="secondary wz-opt" onclick="wzPick('Kilo korumak')">⚖️ Kilomu korumak<small>Dengeli kalori ve düzenli takip</small></button>
          <button class="wz-skip" onclick="wzSkip()">Şimdilik atla</button>`;
      } else if (WZ.step === 2) {
        body = `<h2>Seni tanıyalım</h2><p class="sub">Bu bilgiler sadece bu cihazda saklanır ve hedeflerini hesaplamak için kullanılır.</p>
          <div class="wz-fields">
            <div><label for="wzSex">Cinsiyet</label><select id="wzSex"><option value="m">Erkek</option><option value="f">Kadın</option><option value="o">Belirtmek istemiyorum</option></select></div>
            <div><label for="wzAge">Yaş</label><input type="number" id="wzAge" inputmode="numeric" /></div>
            <div><label for="wzHeight">Boy (cm)</label><input type="number" id="wzHeight" inputmode="numeric" /></div>
            <div><label for="wzWeight">Kilo (kg)</label><input type="number" id="wzWeight" inputmode="decimal" step="0.1" /></div>
            <div class="wide"><label for="wzStatus">Günlük rutinin</label><select id="wzStatus" onchange="wzStatusChange()"><option value="work">Çalışıyorum</option><option value="study">Öğrenciyim</option><option value="home">Evdeyim / çalışmıyorum</option><option value="retired">Emekliyim</option></select></div>
            <div class="wide"><label for="wzDiet">Beslenme tarzın</label><select id="wzDiet"><option value="all">Her şeyi yerim</option><option value="veg">Vejetaryen</option><option value="vegan">Vegan</option></select></div>
            <div class="wide"><label for="wzProg">Antrenman tercihin</label><select id="wzProg"><option value="home">Evde ekipmansız</option><option value="gym">Spor salonu</option><option value="cardio">Yürüyüş / kardiyo</option><option value="mobility">Yoga / esneme</option><option value="none">Antrenman yapmayacağım</option></select></div>
            <div class="wide"><label for="wzWorkType">İşin türü</label><select id="wzWorkType"><option value="0">Masa başı / ofis</option><option value="1">Ayakta, hafif hareket</option><option value="2">Orta fiziksel</option><option value="3">Ağır fiziksel</option></select></div>
            <div><label for="wzWorkHours">Günlük çalışma (saat)</label><input type="number" id="wzWorkHours" inputmode="decimal" step="0.5" value="8" /></div>
            <div><label for="wzEx">Egzersiz</label><select id="wzEx"><option value="0">Hiç / nadiren</option><option value="150">Haftada 1-3 gün</option><option value="300" selected>Haftada 3-5 gün</option><option value="450">Haftada 6-7 gün</option></select></div>
          </div>
          <div class="wz-actions"><button class="secondary" onclick="wzBack()">Geri</button><button onclick="wzNext()">Devam</button></div>`;
      } else {
        const r = calcCompute(WZ.p);
        body = `<h2>Hedeflerin hazır</h2><p class="sub">${WZ.type} için günlük önerilerin:</p>
          <div class="wz-sum">
            <div><b>${r.water} ml</b><small>Su</small></div><div><b>${r.kcal} kcal</b><small>Kalori</small></div>
            <div><b>${r.protein} g</b><small>Protein</small></div><div><b>${r.carb} g</b><small>Karbonhidrat</small></div>
          </div>
          <p class="sub" style="margin-top:12px">Bunlar tahmindir. İlk 2-3 hafta kilonu takip edip gerekirse Hedefler sekmesinden ayarlayabilirsin.</p>
          <div class="wz-actions"><button class="secondary" onclick="wzBack()">Geri</button><button onclick="wzFinish()">Başla</button></div>`;
      }
      o.innerHTML = `<div class="wz-card" role="dialog" aria-modal="true">${bar}${body}</div>`;
      if (WZ.step === 2 && WZ.p) {
        const set = (id, v) => { document.getElementById(id).value = v; };
        set("wzSex", WZ.p.sex); set("wzAge", WZ.p.age); set("wzHeight", WZ.p.height); set("wzWeight", WZ.p.weight);
        set("wzWorkType", WZ.p.workType); set("wzWorkHours", WZ.p.workHours || 8); set("wzEx", WZ.p.activity); set("wzStatus", WZ.p.status || "work"); set("wzDiet", WZ.p.diet || "all"); set("wzProg", WZ.p.prog || "home");
      }
      if (WZ.step === 2) wzStatusChange();
    }
    let WAVE = "M0 0q25-9 50 0" + "t50 0".repeat(7) + "V480H0Z";
    const DROP = "M100 10C100 10 30 98 30 156a70 70 0 0 0 140 0C170 98 100 10 100 10Z";
    const APPLE = "M100 72C84 52 40 52 30 104C22 150 48 212 78 226C92 232 100 226 100 226C100 226 108 232 122 226C152 212 178 150 170 104C160 52 116 52 100 72Z";
    const liquid = () => `<g class="liq"><path class="w1 sh-fill" d="${WAVE}"/><path class="w2 sh-fill" d="${WAVE.replace("M0 0", "M0 7")}"/></g>`;
    const SHAPES = {
      waterRing: `<defs><clipPath id="clipDrop"><path d="${DROP}"/></clipPath></defs><path d="${DROP}" class="sh-bg"/><g clip-path="url(#clipDrop)">${liquid()}</g><path d="${DROP}" class="sh-line"/>`,
      nutriRing: `<defs><mask id="mApple"><rect width="200" height="240" fill="#fff"/><circle cx="176" cy="106" r="26" fill="#000"/></mask><clipPath id="clipApple"><path d="M100 80C92 62 66 56 46 70C20 88 16 128 30 164C44 200 66 226 86 226C94 226 98 222 100 222C102 222 106 226 114 226C134 226 156 200 170 164C184 128 180 88 154 70C134 56 108 62 100 80Z"/></clipPath></defs><g transform="translate(26 2) scale(.74)"><g mask="url(#mApple)"><path d="M100 80C92 62 66 56 46 70C20 88 16 128 30 164C44 200 66 226 86 226C94 226 98 222 100 222C102 222 106 226 114 226C134 226 156 200 170 164C184 128 180 88 154 70C134 56 108 62 100 80Z" class="sh-bg"/><g clip-path="url(#clipApple)">${liquid()}</g><path d="M100 80C92 62 66 56 46 70C20 88 16 128 30 164C44 200 66 226 86 226C94 226 98 222 100 222C102 222 106 226 114 226C134 226 156 200 170 164C184 128 180 88 154 70C134 56 108 62 100 80Z" class="sh-line"/></g><circle cx="176" cy="106" r="26" class="sh-line" clip-path="url(#clipApple)"/><path d="M100 80C100 64 104 50 112 40" fill="none" stroke="rgba(255,255,255,.95)" stroke-width="7" stroke-linecap="round"/><path d="M112 44C120 22 142 18 156 26C152 46 132 56 112 44Z" fill="#bbf7d0"/></g>`,
      actRing: `<circle cx="100" cy="92" r="64" fill="rgba(255,255,255,.1)"/><circle cx="100" cy="92" r="76" class="trk"/><circle cx="100" cy="92" r="76" class="arc"/><g class="runner"><g transform="translate(68 60) scale(2.667)"><path fill="#fff" d="M13.49 5.48c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm-3.6 13.9l1-4.4 2.1 2v6h2v-7.5l-2.1-2 .6-3c1.3 1.5 3.3 2.5 5.5 2.5v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1l-5.2 2.2v4.7h2v-3.4l1.8-.7-1.6 8.1-4.9-1-.4 2 7 1.4z"/></g></g>`
    };
    function buildShapes() {
      Object.keys(SHAPES).forEach((id) => {
        const r = document.getElementById(id);
        if (r && !r.querySelector(".shape-svg")) r.insertAdjacentHTML("afterbegin", `<svg class="shape-svg" viewBox="0 0 200 240" aria-hidden="true">${SHAPES[id]}</svg>`);
      });
      document.addEventListener("click", (e) => { if (e.target.closest("button") && navigator.vibrate) navigator.vibrate(8); }, true);
    }
    function animNum(id, to) {
      const el = document.getElementById(id); if (!el) return;
      const from = +el.dataset.v || 0; el.dataset.v = to;
      if (from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = to; return; }
      const t0 = performance.now();
      const step = (t) => { const k = Math.min(1, (t - t0) / 600); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    function floatText(el, txt) { const f = document.createElement("span"); f.className = "float"; f.textContent = txt; el.appendChild(f); setTimeout(() => f.remove(), 1000); }
    function confetti(el) {
      const r = el.getBoundingClientRect(), cols = ["#4da3ff", "#5bd16b", "#f59e0b", "#a98bff", "#fb7185"];
      for (let i = 0; i < 24; i++) {
        const d = document.createElement("i"), a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 100;
        d.className = "cf";
        d.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${cols[i % 5]};--dx:${Math.cos(a) * v}px;--dy:${Math.sin(a) * v - 50}px`;
        document.body.appendChild(d); setTimeout(() => d.remove(), 1100);
      }
      if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
    }
    const TAB_ICONS = {
      tabBtnWater: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
      tabBtnNutri: '<path d="M6 3v7a2 2 0 0 0 2 2v9M10 3v7a2 2 0 0 1-2 2M17 3c-2 2-3 4.5-3 8h3v10"/>',
      tabBtnAct: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
      tabBtnGoals: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/>',
      tabBtnHealth: '<path d="M12 20s-7.5-4.6-9.2-9.3A4.9 4.9 0 0 1 12 8a4.9 4.9 0 0 1 9.2 2.7C19.5 15.4 12 20 12 20z"/>'
    };
    function decorateUI() {
      Object.keys(TAB_ICONS).forEach((id) => {
        const b = document.getElementById(id);
        if (!b) return;
        if (b.dataset.decorated === b.textContent) return;
        const label = b.textContent.replace(/^[^\p{L}\p{N}]+/u, "").replace(/ ml$/, "").trim();
        b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${TAB_ICONS[id]}</svg><span>${label}</span>`;
        b.dataset.decorated = b.textContent;
      });
            const setRing = (rid, vid, gid, val, goal, unit) => {
        const r = document.getElementById(rid); if (!r) return;
        r.style.setProperty("--p", Math.min(100, (val / Math.max(1, goal)) * 100).toFixed(1));
        const done = val >= goal, prev = r._v;
        if (prev !== undefined && val > prev) { floatText(r, `+${Math.round(val - prev)} ${unit}`); if (done && !r.classList.contains("done")) confetti(r); }
        r._v = val;
        r.classList.toggle("done", done);
        animNum(vid, Math.round(val));
        document.getElementById(gid).textContent = `/ ${goal} ${unit}`;
      };
      setRing("waterRing", "ringMl", "ringGoal", ensureDay(todayStr(0)).ml, state.goal, "ml");
      setRing("nutriRing", "ringKcal", "ringKcalGoal", ensureNutriDay(todayStr(0)).kcal, state.nutritionGoals.kcal, "kcal");
      setRing("actRing", "ringAct", "ringActGoal", ensureActDay(todayStr(0)).minutes, state.activityGoalMin || 60, "dk");
      const lb = document.getElementById("lastBackupText");
      if (lb) {
        const d = Math.floor((Date.now() - (state.lastBackupAt || Date.now())) / 86400000);
        lb.textContent = d <= 0 ? "Son yedek: bugün" : `Son yedek: ${d} gün önce`;
      }
      const head = document.getElementById("appHead");
      if (head) document.getElementById("headDate").textContent = new Date().toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" });
    }
    function setupUI() {
      const app = document.querySelector(".app");
      const head = document.createElement("div");
      head.className = "app-head"; head.id = "appHead";
      head.innerHTML = '<small id="headDate"></small><b>Bugün</b>';
      app.insertBefore(head, app.firstChild);
      ["progressBar", "kcalProgressBar", "actProgressBar"].forEach((id) => { const e = document.getElementById(id); if (e) e.parentElement.style.display = "none"; });
      document.querySelectorAll("h1, h2, .macro-head span:first-child").forEach((h) => { if (!h.children.length) h.textContent = h.textContent.replace(/^[^\p{L}\p{N}]+/u, ""); });
      ["panelWater", "panelNutrition", "panelActivity", "panelHealth", "panelGoals"].forEach((id) => { const c = document.querySelector("#" + id + " > .card:not(#weeklyCard)"); if (c) c.classList.add("hero"); });
      const goalsPanel = document.getElementById("panelGoals"), bar = document.querySelector(".backup-bar");
      if (goalsPanel && bar) {
        const bc = document.createElement("div");
        bc.className = "card";
        bc.innerHTML = '<h2>Veri & Yedek</h2><p class="sub" style="margin-top:6px">Verilerin yalnızca bu cihazda saklanır. Telefon değiştirirsen ya da tarayıcı verisini silersen kaybolur. Düzenli yedek al; yedeği başka bir cihazda yükleyebilirsin. Son 90 günün tutulur.</p><p class="sub" id="lastBackupText" style="margin-top:6px"></p>';
        bc.appendChild(bar);
        goalsPanel.appendChild(bc);
      }
      document.getElementById("panelWater").appendChild(document.getElementById("weeklyCard"));
      ["panelWater", "panelNutrition", "panelActivity", "panelHealth", "panelGoals"].forEach((id) => {
        document.querySelectorAll("#" + id + " .card").forEach((c, i) => { c.classList.add("hero"); if (i > 0) c.classList.add("hero-2"); });
      });
    }
    const FOODS = `Mercimek çorbası|55|3.2|8|1.2|250|1 kase
Ezogelin çorbası|60|2.6|9.5|1.5|250|1 kase
Domates çorbası|45|1.2|7|1.5|250|1 kase
Tarhana çorbası|60|2.5|9|1.5|250|1 kase
Yayla çorbası|55|2.2|6|2.5|250|1 kase
İşkembe çorbası|60|5|3|3|250|1 kase
Kuru fasulye (etli)|110|6.5|12|4|250|1 porsiyon
Nohut yemeği (etli)|125|7|13|5|250|1 porsiyon
Taze fasulye (zeytinyağlı)|75|2|6|5|200|1 porsiyon
Zeytinyağlı yaprak sarma|165|3|20|8|100|5 adet
Biber dolması (etli)|120|5|12|6|200|2 adet
İmam bayıldı|100|1.8|8|7|180|1 adet
Karnıyarık|135|6|7|9|250|1 porsiyon
Musakka|130|6|8|8|250|1 porsiyon
Ispanak yemeği (kıymalı)|70|5|4|4|250|1 porsiyon
Etli türlü|70|4|7|3|250|1 porsiyon
Etli bamya|70|3|7|3.5|250|1 porsiyon
Tas kebabı|130|11|6|7|250|1 porsiyon
Hünkar beğendi|160|8|8|11|250|1 porsiyon
Etli güveç|110|9|7|5|300|1 porsiyon
Tavuk sote|140|16|4|6.5|200|1 porsiyon
Izgara köfte|230|18|6|15|100|4 adet
İçli köfte (kızarmış)|230|9|22|12|80|1 adet
Adana kebap|250|17|3|19|150|1 porsiyon
Tavuk şiş|165|25|2|6|150|1 porsiyon
Kuzu şiş|220|23|1|14|150|1 porsiyon
Et döner|215|22|2|13|150|1 porsiyon
Tavuk döner|190|23|1.5|10|150|1 porsiyon
İskender kebap|180|10|13|9|400|1 porsiyon
Tantuni dürüm|230|12|28|8|200|1 dürüm
Tavuk dürüm|200|13|25|6|220|1 dürüm
Balık ekmek|220|12|22|9|250|1 adet
Kumpir|140|3|20|5|400|1 adet
Lahmacun|245|11|32|8|110|1 adet
Kıymalı pide|260|12|32|9|250|1 pide
Kaşarlı pide|285|13|31|12|250|1 pide
Peynirli gözleme|230|8|28|9|150|1 adet
Su böreği|255|9|28|12|150|1 dilim
Sigara böreği|330|10|25|21|80|2 adet
Poğaça (peynirli)|360|9|40|18|80|1 adet
Simit|300|9|52|6|110|1 adet
Mantı (yoğurtlu)|165|8|18|7|250|1 porsiyon
Makarna (haşlanmış)|160|5.5|31|1|200|1 porsiyon
Pirinç pilavı|180|3.2|32|4.5|180|1 porsiyon
Bulgur pilavı|150|4|27|3|180|1 porsiyon
Tavuklu pilav|180|9|24|5|250|1 porsiyon
Menemen|120|6|4|9|200|1 porsiyon
Sucuklu yumurta|240|15|1.5|19|150|1 porsiyon
Haşlanmış yumurta|155|13|1.1|11|50|1 adet
Sahanda yumurta|196|13.6|0.8|15|55|1 adet
Omlet (sade)|185|12|1|14.5|110|2 yumurtalık
Çılbır|130|8|3|9|200|1 porsiyon
Mücver|170|5.5|12|11|100|3 adet
Kısır|165|3.5|28|4.5|150|1 porsiyon
Mercimek köftesi|160|6|25|4|100|4 adet
Midye dolma|120|6|16|4.5|100|4 adet
Beyaz peynir|265|17|1.5|21|30|1 dilim
Kaşar peyniri|345|25|1.5|27|30|1 dilim
Lor peyniri|110|12|3|5|50|2 yemek kaşığı
Tulum peyniri|330|22|1|26|30|1 dilim
Yoğurt (tam yağlı)|65|3.6|4.7|3.5|150|1 kase
Süzme yoğurt|110|9|4|6|150|1 kase
Cacık|55|2.5|3.5|3|150|1 kase
Ayran|36|1.8|2.8|1.8|200|1 bardak
Süt (tam yağlı)|61|3.2|4.8|3.3|200|1 bardak
Siyah zeytin|290|2|4|30|30|8 adet
Yeşil zeytin|145|1|3.8|15|30|6 adet
Tahin|595|17|21|54|15|1 yemek kaşığı
Pekmez|290|1|72|0|20|1 yemek kaşığı
Bal|304|0.3|82|0|20|1 yemek kaşığı
Reçel|250|0.3|63|0|20|1 yemek kaşığı
Tereyağı|717|0.9|0.1|81|10|1 tatlı kaşığı
Zeytinyağı|884|0|0|100|10|1 yemek kaşığı
Beyaz ekmek|265|8|50|3|50|1 dilim
Tam buğday ekmeği|250|9|45|3.5|50|1 dilim
Yulaf ezmesi (kuru)|370|13|60|7|40|5 yemek kaşığı
Tavuk göğsü (ızgara)|165|31|0|3.6|150|1 porsiyon
Dana bonfile (ızgara)|200|28|0|9|150|1 porsiyon
Dana kıyma (pişmiş)|250|25|0|17|100|1 porsiyon
Kuzu pirzola|290|25|0|21|120|3 adet
Hindi füme|110|18|1.5|3.5|30|2 dilim
Sucuk|440|22|2|38|30|4 dilim
Pastırma|240|30|2|12|30|3 dilim
Ton balığı (suda)|110|25|0|1|80|1/2 kutu
Somon (ızgara)|205|22|0|13|150|1 porsiyon
Hamsi (tava)|230|20|5|14|150|1 porsiyon
Levrek / çipura (ızgara)|130|22|0|4.5|150|1 porsiyon
Mercimek (haşlanmış)|116|9|20|0.4|150|1 kase
Nohut (haşlanmış)|165|9|27|2.6|150|1 kase
Humus|190|7|14|12|50|3 yemek kaşığı
Domates|18|0.9|3.9|0.2|120|1 orta
Salatalık|15|0.7|3.6|0.1|100|1 adet
Çoban salatası|55|1.2|6|3|200|1 porsiyon
Patates (haşlanmış)|87|1.9|20|0.1|150|1 orta
Patates kızartması|312|3.4|41|15|120|1 porsiyon
Muz|89|1.1|23|0.3|120|1 orta
Elma|52|0.3|14|0.2|180|1 orta
Portakal|47|0.9|12|0.1|180|1 orta
Mandalina|53|0.8|13|0.3|80|1 adet
Üzüm|69|0.7|18|0.2|150|1 avuç
Karpuz|30|0.6|7.6|0.2|300|1 dilim
Kavun|34|0.8|8|0.2|250|1 dilim
Çilek|32|0.7|7.7|0.3|150|1 kase
Kuru kayısı|240|3.4|63|0.5|30|5 adet
Kuru incir|250|3.3|64|0.9|40|2 adet
Hurma|280|2.5|75|0.4|30|3 adet
Fındık|628|15|17|61|30|1 avuç
Ceviz|654|15|14|65|30|1 avuç
Badem|579|21|22|50|30|1 avuç
Antep fıstığı|560|20|28|45|30|1 avuç
Leblebi|364|19|61|6|30|1 avuç
Baklava|430|6|50|23|60|1 dilim
Sütlaç|130|3.5|22|3|150|1 kase
Kazandibi|150|4|25|4|150|1 porsiyon
Künefe|330|8|35|18|150|1 porsiyon
Revani|340|4.5|52|13|80|1 dilim
Lokum|360|0.1|85|0.4|20|2 adet
Aşure|110|2|22|2|200|1 kase
Tahin helvası|520|12|50|30|30|1 dilim
Sütlü çikolata|535|7.5|58|30|25|1 küçük bar
Türk çayı (1 küp şekerli)|13|0|3.2|0|100|1 bardak
Türk kahvesi (orta şekerli)|35|0.3|8|0|60|1 fincan
Kola|42|0|10.6|0|330|1 kutu
Portakal suyu|45|0.7|10|0.2|200|1 bardak
Salep|85|2.5|16|1.5|200|1 fincan
Boza|80|1|18|0.2|200|1 bardak
Şalgam suyu|8|0.2|1.5|0|200|1 bardak`.split("\n").map((l) => { const a = l.split("|"); return { n: a[0], k: +a[1], p: +a[2], c: +a[3], f: +a[4], g: +a[5], lb: a[6] }; });
    const MEAT_RE = /(^|[\s(\/])(et|etli|tavuk|kuzu|dana|sucuk|pastirma|hindi|balik|somon|levrek|cipura|hamsi|ton|kofte|doner|keba|tantuni|midye|kiyma|kiymali|iskembe|sis|bonfile|pirzola|iskender|sote|guvec|manti|lahmacun|hunkar|karniyarik|musakka)/;
    const ANIMAL_RE = /(^|[\s(\/])(yumurta|omlet|menemen|cilbir|mucver|peynir|yogurt|suzme|cacik|ayran|sut|sutlu|sutlac|kazandibi|kunefe|revani|baklava|tereyag|bal|kasar|lor|tulum|pogaca|bore|gozleme|kumpir|kefir)/;
    const FOOD_POPULAR = ["Simit", "Türk çayı (1 küp şekerli)", "Mercimek çorbası", "Haşlanmış yumurta", "Beyaz peynir", "Tavuk göğsü (ızgara)", "Pirinç pilavı", "Lahmacun", "Mercimek (haşlanmış)", "Nohut (haşlanmış)", "Yulaf ezmesi (kuru)", "Muz", "Badem", "Humus"];
    function foodNorm(t) { return t.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ö/g, "o").replace(/ü/g, "u"); }
    function foodPortion(f, g) { const r = g / 100; return { kcal: Math.round(f.k * r), p: Math.round(f.p * r * 10) / 10, c: Math.round(f.c * r * 10) / 10, f: Math.round(f.f * r * 10) / 10 }; }
    function foodOk(f) {
      const d = (state.profile && state.profile.diet) || "all"; if (d === "all") return true;
      const n = foodNorm(f.n);
      if (MEAT_RE.test(n) && !/mercimek/.test(n)) return false;
      return !(d === "vegan" && ANIMAL_RE.test(n));
    }
    function foodInit() {
      foodSearchRender();
    }
    function foodSearchRender() {
      const q = foodNorm((document.getElementById("foodSearch").value || "").trim()).split(/\s+/).filter(Boolean);
      let list = q.length ? FOODS.filter((f) => { const n = foodNorm(f.n); return q.every((t) => n.includes(t)); }) : FOODS.filter((f) => FOOD_POPULAR.includes(f.n));
      list = list.filter(foodOk).slice(0, 8);
      const box = document.getElementById("foodResults");
      box.innerHTML = "";
      if (!list.length) { box.innerHTML = '<p class="sub">Sonuç yok. Aşağıdaki formdan kendi yemeğini ekleyebilirsin.</p>'; return; }
      list.forEach((f) => {
        const pt = foodPortion(f, f.g), b = document.createElement("button");
        b.type = "button"; b.className = "food-item";
        b.innerHTML = `<span></span><small>${f.lb} · ${pt.kcal} kcal</small>`;
        b.firstChild.textContent = f.n;
        b.addEventListener("click", () => foodPick(FOODS.indexOf(f)));
        box.appendChild(b);
      });
    }
    function foodPick(i) {
      const f = FOODS[i], pick = document.getElementById("foodPick");
      const h = new Date().getHours(), opts = document.getElementById("mealTagSelect").innerHTML;
      pick.style.display = "block";
      pick.innerHTML = `<b id="fpName" style="font-size:1rem"></b>
        <div class="food-chips">${[0.5, 1, 1.5, 2].map((m) => `<button type="button" class="secondary xs" data-m="${m}">${m === 1 ? "1 " + f.lb.replace(/^[\d\/.]+\s*/, "") : m + "×"}</button>`).join("")}</div>
        <div class="row"><label class="sub" for="fpGram">Miktar (g)</label><input type="number" id="fpGram" class="inline-num" min="1" max="2000" value="${f.g}" inputmode="numeric" /><select id="fpTag">${opts}</select></div>
        <p class="sub" id="fpSum" style="margin:10px 0; line-height:1.6"></p>
        <button class="ok" style="width:100%" id="fpAdd">Öğüne ekle</button>`;
      document.getElementById("fpName").textContent = f.n;
      const tag = document.getElementById("fpTag"); tag.selectedIndex = Math.min(tag.options.length - 1, h < 11 ? 0 : h < 16 ? 1 : h < 21 ? 2 : 3);
      const gram = document.getElementById("fpGram");
      const upd = () => { const pt = foodPortion(f, Math.max(0, +gram.value || 0)); document.getElementById("fpSum").textContent = `${pt.kcal} kcal · Protein ${pt.p} g · Karbonhidrat ${pt.c} g · Yağ ${pt.f} g`; };
      gram.addEventListener("input", upd); upd();
      pick.querySelectorAll("[data-m]").forEach((b) => b.addEventListener("click", () => { gram.value = Math.round(f.g * +b.dataset.m); upd(); }));
      document.getElementById("fpAdd").addEventListener("click", () => {
        const g = +gram.value; if (!(g > 0)) return;
        const pt = foodPortion(f, g);
        addMealData(tag.value, `${f.n} (${g} g)`, pt.kcal, pt.p, pt.c, pt.f);
        pick.style.display = "none"; document.getElementById("foodSearch").value = ""; foodSearchRender();
      });
    }
    function coachFoods(remP, remK) {
      const c = FOODS.filter((f) => { const pt = foodPortion(f, f.g); return foodOk(f) && pt.p >= 10 && pt.kcal <= Math.max(200, remK) && f.p * 4 / f.k >= (state.profile && state.profile.diet && state.profile.diet !== "all" ? 0.14 : 0.25); })
        .sort((a, b) => foodPortion(b, b.g).p - foodPortion(a, a.g).p).slice(0, 8);
      const off = new Date().getDate() % 5;
      return c.slice(off).concat(c).slice(0, 3).map((f) => { const pt = foodPortion(f, f.g); return `${f.n} (${f.lb}: ${pt.p} g protein, ${pt.kcal} kcal)`; });
    }
    function renderCoach() {
      const box = document.getElementById("coachList"); if (!box) return;
      const tips = [], g = state.nutritionGoals, d = ensureNutriDay(todayStr(0)), h = new Date().getHours(), diet = (state.profile && state.profile.diet) || "all";
      const remK = Math.round(g.kcal - d.kcal), remP = Math.round(g.protein - d.protein), type = g.goalType || "Kas kazanmak";
      const water = ensureDay(todayStr(0)).ml, act = ensureActDay(todayStr(0)).minutes;
      if (d.meals.length === 0) tips.push(h < 10 ? (diet === "vegan" ? "Güne protein ağırlıklı başla: yulaf, fındık-ceviz ve baklagil iyi seçeneklerdir." : "Güne protein ağırlıklı başla: yumurta, peynir ve tam buğday ekmeği iyi bir kahvaltıdır.") : "Bugün henüz öğün kaydı yok. Yediklerini 'Besin Ara'dan ekleyerek günü takip et.");
      if (d.kcal > g.kcal * 1.1) tips.push(`Kalori hedefini ${Math.round(d.kcal - g.kcal)} kcal aştın. Günün kalanında ızgara, haşlama, çorba ve salata tercih et.`);
      else if (remP > 15 && d.meals.length > 0) tips.push(`Protein hedefine ${remP} g kaldı. Şunlardan biri yardımcı olur: ${coachFoods(remP, remK).join("; ")}.`);
      if (h >= 20 && d.meals.length > 0 && d.kcal < g.kcal * 0.6 && type !== "Yağ yakmak") tips.push(`Günü ${remK} kcal eksik kapatıyorsun. ${diet === "vegan" ? "Fındık-ceviz, kuru meyve ya da humus gibi" : "Yoğurt, fındık-ceviz ya da süt gibi"} bir ara öğün hedefe yaklaştırır.`);
      const frac = Math.min(1, Math.max(0, (h - 8) / 14));
      if (h >= 12 && water < state.goal * frac * 0.75) tips.push(`Su geride: ${water} ml içtin, günün bu saatinde ~${Math.round(state.goal * frac / 50) * 50} ml olmalıydı. Büyük bir bardakla başla.`);
      const wl = state.weightLogs.filter((x) => x.date >= todayStr(-14));
      if (wl.length >= 2) {
        const a = wl[0], b = wl[wl.length - 1], days = (new Date(b.date) - new Date(a.date)) / 86400000;
        if (days >= 7) {
          const rate = (b.kg - a.kg) / days * 7;
          if (type === "Kas kazanmak" && rate < 0.1) tips.push(`Kilon son 2 haftada haftalık ${rate.toFixed(2)} kg değişti. Kas kazanımı için günlük hedefe ~150 kcal eklemeyi dene.`);
          else if (type === "Yağ yakmak" && rate > -0.1) tips.push("Kilon son 2 haftadır düşmüyor. Porsiyonları kontrol et ya da günlük yürüyüşü artır; kaloriyi çok düşürme.");
          else if (type === "Yağ yakmak" && rate < -1) tips.push(`Haftada ${Math.abs(rate).toFixed(1)} kg veriyorsun; bu hızlı. Kas kaybını önlemek için kaloriyi biraz artır.`);
          else if (type === "Kilo korumak" && Math.abs(rate) > 0.5) tips.push(`Kilon haftada ${rate.toFixed(1)} kg değişiyor. Kaloriyi ${rate > 0 ? "azaltmayı" : "artırmayı"} düşün.`);
        }
      }
      if (d.fat > g.fat * 1.2) tips.push("Yağ hedefini aştın. Kızartma ve börek yerine ızgara ve fırın seç.");
      if (act === 0 && h >= 17) tips.push("Bugün hareket kaydın yok. 20 dakikalık tempolu yürüyüş bile fark yaratır.");
      const ses = state.programId !== "none" ? todaySession() : null, dk = todayStr(0), dn = (state.workoutChecks[dk] || {})[DAYS[(new Date().getDay() + 6) % 7][0]];
      if (ses && ses.exercises.length && !(dn && dn._completed) && h >= 16) tips.push(`Bugünkü antrenmanın seni bekliyor: ${ses.title.split(/\s[—–•-]\s/).pop()}.`);
      const slp = state.sleep[todayStr(0)];
      if (slp && slp.h < 6.5) tips.push(`Dün gece ${slp.h} saat uyudun. Uykusuzlukta iştah artar; bugün protein ve lifli besinlerle doy, şekerli atıştırmalıkları azalt.`);
      const lastBp = [...state.measures].reverse().find((m) => m.type === "bp");
      if (lastBp && measStatus(lastBp)[1] === "hi") tips.push("Son tansiyon ölçümün yüksek aralıkta. Tuzu azalt, düzenli ölçüp doktoruna danış.");
      if (!tips.length) tips.push("Hedeflerin yolunda görünüyor. Böyle devam et.");
      box.innerHTML = "";
      tips.slice(0, 4).forEach((t) => { const e = document.createElement("div"); e.className = "coach-tip"; e.textContent = t; box.appendChild(e); });
    }
    const MEAS = { bp: "Tansiyon", glu: "Kan şekeri", hr: "Nabız", waist: "Bel çevresi" };
    function measStatus(m) {
      if (m.type === "bp") return m.a < 120 && m.b < 80 ? ["Normal", "ok"] : m.a < 140 && m.b < 90 ? ["Sınırda", "mid"] : ["Yüksek", "hi"];
      if (m.type === "glu") { const f = m.ctx === "f"; return m.a < (f ? 100 : 140) ? ["Normal", "ok"] : m.a < (f ? 126 : 200) ? ["Sınırda", "mid"] : ["Yüksek", "hi"]; }
      if (m.type === "hr") return m.a < 60 ? ["Düşük", "mid"] : m.a <= 100 ? ["Normal", "ok"] : ["Yüksek", "hi"];
      const sx = (state.profile && state.profile.sex) || "m", lo = sx === "m" ? 94 : sx === "f" ? 80 : 87, hi = sx === "m" ? 102 : sx === "f" ? 88 : 95;
      return m.a < lo ? ["Düşük risk", "ok"] : m.a < hi ? ["Artmış risk", "mid"] : ["Yüksek risk", "hi"];
    }
    function measText(m) { return m.type === "bp" ? `${m.a}/${m.b} mmHg` : m.type === "glu" ? `${m.a} mg/dL (${m.ctx === "f" ? "açlık" : "tokluk"})` : m.type === "hr" ? `${m.a} atım/dk` : `${m.a} cm`; }
    function measTypeChange() {
      const t = document.getElementById("mType").value;
      document.getElementById("mBBox").style.display = t === "bp" ? "" : "none";
      document.getElementById("mCtxBox").style.display = t === "glu" ? "" : "none";
      document.getElementById("mA").placeholder = t === "bp" ? "Büyük (sistolik)" : t === "glu" ? "mg/dL" : t === "hr" ? "atım/dk" : "cm";
    }
    function addMeasure() {
      const type = document.getElementById("mType").value, a = parseFloat(document.getElementById("mA").value), b = parseFloat(document.getElementById("mB").value);
      const lim = { bp: [70, 250], glu: [30, 600], hr: [30, 220], waist: [40, 200] }[type];
      if (!(a >= lim[0] && a <= lim[1]) || (type === "bp" && !(b >= 40 && b <= 150))) { alert("Lütfen geçerli bir değer gir."); return; }
      const m = { id: Date.now(), date: todayStr(0), type, a };
      if (type === "bp") m.b = b;
      if (type === "glu") m.ctx = document.getElementById("mCtx").value;
      state.measures.push(m); saveData();
      document.getElementById("mA").value = ""; document.getElementById("mB").value = "";
      renderHealth();
    }
    function delMeasure(id) { state.measures = state.measures.filter((m) => m.id !== id); saveData(); renderHealth(); }
    function saveSleep() {
      const h = parseFloat(document.getElementById("sleepH").value);
      if (!(h > 0 && h <= 16)) { alert("Uyku süresini 1-16 saat arasında gir."); return; }
      state.sleep[todayStr(0)] = { h, q: +document.getElementById("sleepQ").value };
      saveData(); renderHealth(); render();
    }
    function fastToggle() {
      const f = state.fast;
      if (f.start) { state.fastLog.push({ start: f.start, end: Date.now() }); state.fastLog = state.fastLog.slice(-30); f.start = null; }
      else { f.start = Date.now(); f.hours = +document.getElementById("fastHours").value; }
      saveData(); renderHealth();
    }
    function healthScore(k0) {
      const k = k0 || todayStr(0), d = ensureDay(k), n = ensureNutriDay(k), snap = goalsForDate(k), a = ensureActDay(k), sl = state.sleep[k];
      return AppCalculations.healthScore({ water: d, nutrition: n, activity: a, sleep: sl, goals: snap });
    }

    function renderHealth() {
      if (!document.getElementById("scoreNum")) return;
      const k = todayStr(0), hs = healthScore(), sl = state.sleep[k];
      document.getElementById("scoreRing").style.setProperty("--p", hs.score);
      animNum("scoreNum", hs.score);
      document.getElementById("scoreLabel").textContent = hs.score >= 80 ? "Harika gün" : hs.score >= 60 ? "İyi gidiyor" : hs.score >= 35 ? "Devam et" : "Güne başla";
      document.getElementById("scoreBars").innerHTML = hs.parts.map((p) => `<div class="sb"><span>${p[0]}</span><div class="sbt"><i style="width:${Math.round(p[2])}%"></i></div><em>${Math.round(p[2])}</em></div>`).join("");
      document.getElementById("scoreHint").textContent = `Veri kapsamı: %${hs.coverage}. ${sl ? "Uyku kaydı dahil." : "Uyku kaydı eksik; mevcut kayıtlar üzerinden hesaplandı."} Bu puan günlük alışkanlık takibidir, tıbbi değerlendirme değildir.`;
      const names = ["Pz", "Pt", "Sa", "Ça", "Pe", "Cu", "Ct"], logged = [];
      let bars = "";
      for (let i = 6; i >= 0; i--) {
        const key = todayStr(-i), h = (state.sleep[key] || {}).h || 0;
        if (h) logged.push(h);
        bars += `<div class="mb"><small>${h || "–"}</small><i style="height:${Math.min(100, h / 10 * 100)}%"></i><span>${names[new Date(key + "T12:00:00").getDay()]}</span></div>`;
      }
      document.getElementById("sleepBars").innerHTML = bars;
      const avg = logged.length ? logged.reduce((x, y) => x + y, 0) / logged.length : 0;
      document.getElementById("sleepNote").textContent = !logged.length ? "Henüz uyku kaydı yok." : `7 gün ortalaması ${avg.toFixed(1)} saat. ` + (avg < 7 ? "Hedefin altındasın; yatış saatini 30 dakika öne çekmeyi dene." : avg > 9 ? "Biraz fazla; düzenli bir uyanış saati yardımcı olabilir." : "İdeal aralıktasın.");
      const sh = document.getElementById("sleepH");
      if (sl && document.activeElement !== sh) { sh.value = sl.h; document.getElementById("sleepQ").value = sl.q; }
      const f = state.fast, now = Date.now(), run = !!f.start;
      const el = run ? (now - f.start) / 3600000 : 0, tg = f.hours || 16;
      document.getElementById("fastBar").style.width = Math.min(100, el / tg * 100) + "%";
      document.getElementById("fastText").textContent = run ? (el >= tg ? `Hedefe ulaştın: ${Math.floor(el)} saat ${Math.floor(el % 1 * 60)} dk geçti.` : `${Math.floor(el)} sa ${Math.floor(el % 1 * 60)} dk geçti, hedefe ${Math.floor(tg - el)} sa ${Math.ceil((tg - el) % 1 * 60) % 60} dk kaldı.`) : "Oruç başlatılmadı.";
      document.getElementById("fastBtn").textContent = run ? "Orucu bitir" : "Orucu başlat";
      document.getElementById("fastLogText").textContent = state.fastLog.length ? "Son oruçlar: " + state.fastLog.slice(-3).reverse().map((x) => { const h = (x.end - x.start) / 3600000; return `${Math.floor(h)} sa ${Math.floor(h % 1 * 60)} dk`; }).join(" • ") : "";
      document.getElementById("measList").innerHTML = [...state.measures].reverse().slice(0, 8).map((m) => { const st = measStatus(m); return `<div class="mrow"><span><b>${MEAS[m.type]}</b> · ${measText(m)}<br><small>${m.date.slice(5)}</small></span><span><i class="st ${st[1]}">${st[0]}</i> <button class="danger" onclick="delMeasure(${m.id})">Sil</button></span></div>`; }).join("");
    }
    function renderRecentMeals() {
      const grid = document.getElementById("recentGrid");
      if (!grid) return;
      const map = {};
      for (let i = 0; i < 14; i++) {
        const d = state.nutritionDays[todayStr(-i)];
        if (!d) continue;
        d.meals.forEach((m) => {
          const key = (m.name || "").trim().toLowerCase();
          if (!key) return;
          if (!map[key]) map[key] = { n: 0, m };
          map[key].n++;
        });
      }
      const top = Object.values(map).sort((x, y) => y.n - x.n).slice(0, 6);
      grid.innerHTML = "";
      if (!top.length) { grid.innerHTML = '<p class="sub">Henüz yeterli öğün geçmişi yok.</p>'; return; }
      top.forEach(({ n, m }) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "secondary sm";
        b.textContent = `${m.name} • ${Math.round(m.kcal)} kcal (${n}×)`;
        b.addEventListener("click", () => addMealData(m.tag, m.name, m.kcal, m.protein, m.carb, m.fat));
        grid.appendChild(b);
      });
    }

    function renderWeekly() {
      let w = 0, k = 0, p = 0, a = 0, wd = 0, nd = 0, ad = 0, ws = 0;
      for (let i = 0; i < 7; i++) {
        const key = todayStr(-i);
        const d = state.days[key], n = state.nutritionDays[key], t = state.activityDays[key];
        if (d && d.ml > 0) { w += d.ml; wd++; }
        if (n && n.kcal > 0) { k += n.kcal; p += n.protein; nd++; }
        if (t && t.minutes > 0) { a += t.minutes; ad++; }
        const wc = state.workoutChecks[key];
        if (wc && Object.values(wc).some((x) => x && x._completed)) ws++;
      }
      const avg = (s, c) => (c ? Math.round(s / c) : 0);
      const wl = state.weightLogs.filter((x) => x.date >= todayStr(-6));
      const wp = state.weightLogs.filter((x) => x.date >= todayStr(-13) && x.date < todayStr(-6));
      const mean = (arr) => arr.reduce((s, x) => s + x.kg, 0) / arr.length;
      let kiloTxt = "Yeterli kilo kaydı yok";
      if (wl.length) {
        kiloTxt = `7 gün ort. ${mean(wl).toFixed(1)} kg`;
        if (wp.length) {
          const diff = mean(wl) - mean(wp);
          kiloTxt += ` (${diff > 0 ? "+" : ""}${diff.toFixed(1)} kg önceki haftaya göre)`;
        }
      }
      const kgMain = wl.length ? mean(wl).toFixed(1) + " kg" : "—";
      const kgSub = wl.length && wp.length ? ((mean(wl) - mean(wp)) > 0 ? "+" : "") + (mean(wl) - mean(wp)).toFixed(1) + " kg geçen haftaya göre" : (wl.length ? "Geçen hafta verisi yok" : "Kilo kaydı ekle");
      const hit = [0, 1, 2, 3, 4, 5, 6].filter((i) => (state.days[todayStr(-i)] || { ml: 0 }).ml >= goalsForDate(todayStr(-i)).water).length;
      const tile = (t1, t2, label, main, sub) => `<div class="wk" style="--t1:${t1};--t2:${t2}"><span>${label}</span><b>${main}</b><small>${sub}</small></div>`;
      document.getElementById("weeklyBody").innerHTML =
        tile("#38bdf8", "#2563eb", "Ortalama su", avg(w, wd) + " ml", "Hedef: " + hit + "/7 gün") +
        tile("#fdba74", "#ea580c", "Ortalama kalori", avg(k, nd) + " kcal", "Protein " + avg(p, nd) + " g") +
        tile("#c084fc", "#6d28d9", "Aktivite", a + " dk", ad + " gün · " + ws + " antrenman") +
        tile("#5eead4", "#0f766e", "7 gün ort. kilo", kgMain, kgSub);
    }

    function renderBackupReminder() {
      const el = document.getElementById("backupReminder");
      const days = (Date.now() - (state.lastBackupAt || Date.now())) / 86400000;
      if (days >= 7) {
        el.style.display = "block";
        el.textContent = `💾 Son yedekten ${Math.floor(days)} gün geçti. Hedefler sekmesindeki "Yedek İndir" ile verini güvene al.`;
      } else {
        el.style.display = "none";
      }
    }

    function waterPaceText() {
      const h = new Date().getHours() + new Date().getMinutes() / 60;
      const frac = Math.min(1, Math.max(0, (h - 8) / 14));
      const expected = Math.round(state.goal * frac / 50) * 50;
      const cur = ensureDay(todayStr(0)).ml;
      if (frac === 0 || cur >= state.goal) return "";
      return cur >= expected ? " • ✅ Tempon iyi" : ` • ⏱️ Şu an ~${expected} ml'de olmalıydın`;
    }

    const _renderV5 = render;
    render = function () {
      _renderV5();
      document.getElementById("progressText").textContent += waterPaceText();
      renderWeekly();
      renderBackupReminder();
      renderRecentMeals();
      syncCalcForm();
      renderCalcResults();
      applyGoalTexts();
      decorateUI();
      syncNativeReminder();
      renderCoach();
      renderHealth();
      syncWorkCard();
    };

    (function () {
      const rl = document.getElementById("rewardsPoolList");
      if (rl && rl.closest(".card")) rl.closest(".card").style.display = "none";
      const w = document.getElementById("panelWorkout");
      const act = document.getElementById("panelActivity");
      w.className = "tab-panel active";
      act.appendChild(w);
    })();
    if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
      const hadController = !!navigator.serviceWorker.controller; let reloading = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadController && !reloading) { reloading = true; location.reload(); } });
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => reg.update()).catch(() => {});
    }
    recordGoalSnapshot();
    saveData();
    switchTab(["water", "nutrition", "activity", "health", "goals"].includes(state.activeTab) ? state.activeTab : (state.activeTab === "workout" ? "activity" : "water"));
    buildShapes();
    initFeel();
    setupUI();
    foodInit();
    render();
    wzInit();
    setInterval(renderHealth, 30000);
    setInterval(checkTwoHourRule, 30000);
  