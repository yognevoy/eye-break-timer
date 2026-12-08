const BREAK_ALARM = "break-timer";
const CLEAR_ALARM = "break-end";
const INTERVAL_MINUTES = 20;
const BREAK_SECONDS = 20;

async function ensureAlarm() {
  const { paused } = await browser.storage.local.get("paused");
  if (paused) return;
  const existing = await browser.alarms.get(BREAK_ALARM);
  if (!existing) {
    browser.alarms.create(BREAK_ALARM, { periodInMinutes: INTERVAL_MINUTES });
  }
}

browser.runtime.onInstalled.addListener(ensureAlarm);
browser.runtime.onStartup.addListener(ensureAlarm);

function triggerBreak() {
  browser.notifications.create({
    type: "basic",
    iconUrl: "icons/icon-96.png",
    title: "Eye break time",
    message: "Look at something 20 feet away for 20 seconds.",
  });
  browser.action.setIcon({
    path: { 48: "icons/icon-alert-full-48.png", 96: "icons/icon-alert-full-96.png" },
  });
  browser.alarms.create(CLEAR_ALARM, { delayInMinutes: BREAK_SECONDS / 60 });
}

browser.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === BREAK_ALARM) {
    triggerBreak();
  } else if (alarm.name === CLEAR_ALARM) {
    browser.action.setIcon({ path: null });
  }
});
