let timerInterval;
let elapsedTime = 0;
let isRunning = false;

const display = document.getElementById('display');
const startStopBtn = document.getElementById('startStopBtn');
const resetBtn = document.getElementById('resetBtn');
const noteInput = document.getElementById('dailyNote');
const calendar = document.getElementById('calendarPicker');
const logList = document.getElementById('logList');
const dayTotal = document.getElementById('dayTotal');
const dateDisplay = document.getElementById('currentDateDisplay');

// Initialize
const getLocalDate = () => new Date().toLocaleDateString('en-CA'); 
calendar.value = getLocalDate();
dateDisplay.innerText = new Date().toDateString();

function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
}

startStopBtn.addEventListener('click', () => {
    if (!isRunning) {
        isRunning = true;
        startStopBtn.innerText = "Stop Session";
        startStopBtn.style.background = "#f43f5e"; // Red alert
        let startTime = Date.now() - elapsedTime;
        timerInterval = setInterval(() => {
            elapsedTime = Date.now() - startTime;
            display.innerText = formatTime(elapsedTime);
        }, 100);
    } else {
        isRunning = false;
        clearInterval(timerInterval);
        saveSession();
        elapsedTime = 0;
        display.innerText = "00:00:00";
        startStopBtn.innerText = "Start Session";
        startStopBtn.style.background = "#6366f1"; // Back to indigo
    }
});

resetBtn.addEventListener('click', () => {
    clearInterval(timerInterval);
    isRunning = false;
    elapsedTime = 0;
    display.innerText = "00:00:00";
    noteInput.value = "";
    startStopBtn.innerText = "Start Session";
    startStopBtn.style.background = "#6366f1";
});

function saveSession() {
    if (elapsedTime < 1000) return;
    const sessionData = {
        date: getLocalDate(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        duration: elapsedTime,
        note: noteInput.value || "Focus Session"
    };
    const history = JSON.parse(localStorage.getItem('pro_tracker_logs')) || [];
    history.push(sessionData);
    localStorage.setItem('pro_tracker_logs', JSON.stringify(history));
    noteInput.value = "";
    renderHistory();
}

function renderHistory() {
    const selectedDate = calendar.value;
    logList.innerHTML = "";
    let history = JSON.parse(localStorage.getItem('pro_tracker_logs')) || [];
    let filtered = history.filter(item => item.date === selectedDate);
    let totalMs = 0;
    filtered.reverse().forEach(item => {
        totalMs += item.duration;
        const li = document.createElement('li');
        li.innerHTML = `<strong>${item.timestamp}</strong> — ${formatTime(item.duration)}<br><i>${item.note}</i>`;
        logList.appendChild(li);
    });
    dayTotal.innerText = formatTime(totalMs);
}

calendar.addEventListener('change', renderHistory);
renderHistory();