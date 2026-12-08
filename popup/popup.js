const BREAK_ALARM = "break-timer";
const INTERVAL_MINUTES = 20;

const countdownEl = document.getElementById("countdown");
const labelEl = document.getElementById("label");
const toggleBtn = document.getElementById("toggle");

function formatRemaining(ms) {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

async function render() {
  const { paused } = await browser.storage.local.get("paused");
  toggleBtn.textContent = paused ? "Resume" : "Pause";

  if (paused) {
    labelEl.textContent = "Timer paused";
    countdownEl.textContent = "";
    return;
  }

  const alarm = await browser.alarms.get(BREAK_ALARM);
  if (alarm) {
    labelEl.textContent = "Next break in";
    countdownEl.textContent = formatRemaining(alarm.scheduledTime - Date.now());
  }
}

toggleBtn.addEventListener("click", async () => {
  const { paused } = await browser.storage.local.get("paused");
  if (paused) {
    await browser.storage.local.set({ paused: false });
    await browser.alarms.create(BREAK_ALARM, { periodInMinutes: INTERVAL_MINUTES });
  } else {
    await browser.storage.local.set({ paused: true });
    await browser.alarms.clear(BREAK_ALARM);
  }
  render();
});

render();
setInterval(render, 1000);
