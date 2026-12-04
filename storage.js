/* V27 merkezi depolama katmanı. Tarayıcı localStorage kullanır; veriyi sunucuya göndermez. */
(function (global) {
  "use strict";
  const CURRENT_SCHEMA = 3;
  function isRecord(v) { return !!v && typeof v === "object" && !Array.isArray(v); }
  function migrate(input, defaults) {
    if (!isRecord(input)) throw new Error("Yedek verisi bir JSON nesnesi olmalı.");
    const data = { ...defaults, ...input };
    const version = Number(input.schemaVersion) || 1;
    if (version > CURRENT_SCHEMA) throw new Error("Bu yedek daha yeni bir uygulama sürümünden oluşturulmuş. Daha eski sürümle açılmadı.");
    if (!isRecord(data.goalSnapshots)) data.goalSnapshots = {};
    if (!isRecord(data.days)) data.days = {};
    if (!isRecord(data.nutritionDays)) data.nutritionDays = {};
    if (!isRecord(data.activityDays)) data.activityDays = {};
    if (!isRecord(data.sleep)) data.sleep = {};
    if (!isRecord(data.workoutChecks)) data.workoutChecks = {};
    if (!isRecord(data.workoutLogs)) data.workoutLogs = {};
    if (!Array.isArray(data.weightLogs)) data.weightLogs = [];
    if (!Array.isArray(data.measures)) data.measures = [];
    data.schemaVersion = CURRENT_SCHEMA;
    return data;
  }
  function read(key) {
    try { return global.localStorage.getItem(key); }
    catch (error) { throw new Error("Tarayıcı depolamasına erişilemiyor: " + error.message); }
  }
  function write(key, value) {
    try { global.localStorage.setItem(key, value); return true; }
    catch (error) { throw new Error("Kayıt alanı dolu veya erişilemiyor: " + error.message); }
  }
  function remove(key) { try { global.localStorage.removeItem(key); return true; } catch (error) { return false; } }
  global.AppStorage = Object.freeze({ read, write, remove, migrate, CURRENT_SCHEMA });
})(window);
