// Configuration
const DURATIONS = {
    study: [25, 60, 180, 300], // 25m, 1h, 3h, 5h
    break: [5, 10, 20, 30]     // 5m, 10m, 20m, 30m
};

let STUDY_TIME = 25 * 60;
let BREAK_TIME = 5 * 60;

const STUDY_QUOTES = [
    "Focus mode on. Your future self will thank you.",
    "The secret of getting ahead is getting started.",
    "Academic weapon in the making...",
    "One page at a time, one problem at a time.",
    "Success is the sum of small efforts repeated daily.",
    "Don't wait for inspiration. Create it.",
    "Your brain is a muscle. Keep training it!"
];

const BREAK_QUOTES = [
    "Procrastinating efficiently? Nice job.",
    "Remember: Hydrate before you diedrate.",
    "Stretch those legs. Your spine isn't a shrimp.",
    "One more TikTok won't hurt... or will it?",
    "A recharge is just as important as the charge.",
    "Take a deep breath. You're doing great.",
    "SNACK TIME! You earned it."
];



// Session Configuration
let DAILY_GOAL = 8; // Now variable
const LONG_BREAK_THRESHOLD = 4;
const LONG_BREAK_TIME = 15 * 60; // 15 minutes

// State
let timeLeft = STUDY_TIME;
let timerId = null;
let currentMode = 'study'; // 'study' or 'break'
let completedSessions = 0;
let lastSessionDate = null;

// Gamification State
let currentXP = 0;
let currentStreak = 0;
let lastVisitDate = null;
let unlockedBadges = []; // Array of badge IDs

// Reflection State
let currentRating = 0;
let pendingTaskId = null; // ID of task being reflected on

// Phase 5 State
let dailyTaskGoal = 3;
let tasksCompletedToday = 0;
// We already track accumulated XP in currentXP for the session/day
let sessionXPStart = 0; // To track XP gained *during* session

// Phase 6 Content
const FRESH_THOUGHTS = [
    "Energy flows where intention goes.",
    "New session, fresh start.",
    "Focus is a muscle. Flex it.",
    "One step at a time.",
    "You are capable of difficult things.",
    "Clear mind, full heart, can't lose."
];

const WARM_THOUGHTS = [
    "Rest is not idleness.",
    "Let your mind wander.",
    "Unclench your jaw. Relax your shoulders.",
    "Silence is golden.",
    "You've done enough for now.",
    "Recharge to go further."
];

// Elements
const minutesDisplay = document.getElementById('minutes');
const secondsDisplay = document.getElementById('seconds');
const startBtn = document.getElementById('start-btn');
const startIcon = document.getElementById('start-icon');
const timerContainer = document.getElementById('timer-container');
const quoteText = document.getElementById('quote-text');
const studyModeBtn = document.getElementById('study-mode');
const breakModeBtn = document.getElementById('break-mode');
const presetsContainer = document.getElementById('duration-presets');

// Initialization
function init() {
    updateDisplay();
    updateTheme();
    updateQuote();
    renderPresets();

    // Theme initialization
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
        document.getElementById('theme-icon').textContent = '☀️';
    }
}

function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    minutesDisplay.textContent = String(minutes).padStart(2, '0');
    secondsDisplay.textContent = String(seconds).padStart(2, '0');

    // Update document title
    document.title = `${minutesDisplay.textContent}:${secondsDisplay.textContent} - Procrastination Timer`;
}

function updateTheme() {
    if (currentMode === 'study') {
        document.body.classList.add('study-mode-active');
        document.body.classList.remove('break-mode-active');
        timerContainer.classList.add('study-mode-active');
        timerContainer.classList.remove('break-mode-active');
        studyModeBtn.classList.add('active');
        breakModeBtn.classList.remove('active');
    } else {
        document.body.classList.add('break-mode-active');
        document.body.classList.remove('study-mode-active');
        timerContainer.classList.add('break-mode-active');
        timerContainer.classList.remove('study-mode-active');
        breakModeBtn.classList.add('active');
        studyModeBtn.classList.remove('active');
    }
}

function updateQuote() {
    const source = currentMode === 'study' ? STUDY_QUOTES : BREAK_QUOTES;
    const randomIndex = Math.floor(Math.random() * source.length);

    // Fade out effect
    quoteText.style.opacity = 0;
    setTimeout(() => {
        quoteText.textContent = `"${source[randomIndex]}"`;
        quoteText.style.opacity = 1;
    }, 300);
}

function toggleTimer() {
    if (timerId) {
        pauseTimer();
    } else {
        startTimer();
    }
}

function startTimer() {
    if (timerId) return;

    startIcon.textContent = 'Pause';
    startBtn.classList.add('running');

    timerId = setInterval(() => {
        timeLeft--;
        updateDisplay();

        if (timeLeft <= 0) {
            clearInterval(timerId);
            timerId = null;
            handleTimerComplete();
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timerId);
    timerId = null;
    startIcon.textContent = 'Start';
}

function resetTimer() {
    pauseTimer();
    timeLeft = currentMode === 'study' ? STUDY_TIME : BREAK_TIME;
    updateDisplay();
    updateQuote();
}

function setMode(mode) {
    if (currentMode === mode) return;

    currentMode = mode;
    timeLeft = mode === 'study' ? STUDY_TIME : BREAK_TIME;

    updateDisplay();
    updateTheme();
    updateQuote();
    renderPresets();
    pauseTimer();
}

function setDuration(mins) {
    const seconds = mins * 60;
    if (currentMode === 'study') {
        STUDY_TIME = seconds;
    } else {
        BREAK_TIME = seconds;
    }
    timeLeft = seconds;
    updateDisplay();
    renderPresets();
    pauseTimer();
}

function renderPresets() {
    const options = DURATIONS[currentMode];
    presetsContainer.innerHTML = '';

    options.forEach(mins => {
        const btn = document.createElement('button');
        btn.className = 'preset-btn';
        if (timeLeft === mins * 60) btn.classList.add('active');

        const label = mins >= 60 ? `${mins / 60}h` : `${mins}m`;
        btn.textContent = label;
        btn.onclick = () => setDuration(mins);
        presetsContainer.appendChild(btn);
    });
}

// Pre-load sounds
// Gentle Bell for Study End
const studyEndSound = new Audio('https://assets.mixkit.co/active_storage/sfx/1566/1566-preview.mp3');
// Wind Chimes for Break End
const breakEndSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3');

studyEndSound.loop = false; // Bells shouldn't loop infinitely usually, or maybe once/twice
breakEndSound.loop = false;

studyEndSound.load();
breakEndSound.load();

function handleTimerComplete() {
    // Choose sound
    const activeSound = currentMode === 'study' ? studyEndSound : breakEndSound;

    // Reset before playing
    activeSound.currentTime = 0;
    const playPromise = activeSound.play();

    // Safety timeout to stop sound after 10 seconds (shorter for gentle sounds)
    const autoStopTimeout = setTimeout(() => {
        activeSound.pause();
        activeSound.currentTime = 0;
    }, 10000);

    if (playPromise !== undefined) {
        playPromise.then(() => {
            console.log('Sound playing successfully');
        }).catch(error => {
            console.error('Playback failed:', error);
        });
    }

    setTimeout(() => {
        if (currentMode === 'study') {
            // Increment session count
            completedSessions++;
            saveSessions();
            renderSessionStats();

            // Check for long break
            if (completedSessions % LONG_BREAK_THRESHOLD === 0) {
                // Determine Break Type
                BREAK_TIME = LONG_BREAK_TIME;
                openSessionSummary(true); // true = long break earned
            } else {
                // Reset break time to default short break just in case
                BREAK_TIME = DURATIONS.break[0] * 60;
                openSessionSummary(false);
            }
        } else {
            // Break is over -> Fresh Start Modal (don't auto-switch yet)
            openFreshStartModal();
        }



        // Stop sound immediately
        activeSound.pause();
        activeSound.currentTime = 0;

        // Note: Mode switch handled by modal actions now
    }, 500);
}

function saveSessions() {
    const today = new Date().toDateString();
    const data = {
        count: completedSessions,
        date: today,
        goal: DAILY_GOAL
    };
    localStorage.setItem('study-sessions', JSON.stringify(data));
}

function loadSessions() {
    const saved = localStorage.getItem('study-sessions');
    if (saved) {
        const data = JSON.parse(saved);
        const today = new Date().toDateString();

        if (data.date === today) {
            completedSessions = data.count || 0;
        } else {
            // New day, reset count
            completedSessions = 0;
            saveSessions(); // Save the reset
        }

        // Load goal if exists
        if (data.goal) {
            DAILY_GOAL = parseInt(data.goal);
        }
    }
    renderSessionStats();
}

function updateSessionGoal() {
    const select = document.getElementById('daily-session-goal-select');
    if (select) {
        DAILY_GOAL = parseInt(select.value);
        saveSessions(); // Save the new goal preference
    }
}

function renderSessionStats() {
    // Update count text
    const countEl = document.getElementById('session-count');
    const goalSelect = document.getElementById('daily-session-goal-select');

    if (countEl) countEl.textContent = completedSessions;
    if (goalSelect) goalSelect.value = DAILY_GOAL;

    // Update visual history
    const historyEl = document.getElementById('session-history');
    if (historyEl) {
        historyEl.innerHTML = '';
        for (let i = 0; i < completedSessions; i++) {
            const dot = document.createElement('div');
            dot.className = 'session-dot';
            dot.title = `Session ${i + 1}`;
            historyEl.appendChild(dot);
        }
    }
}


function toggleTheme() {
    const isLight = document.body.classList.toggle('light-theme');
    const themeIcon = document.getElementById('theme-icon');

    if (isLight) {
        themeIcon.textContent = '☀️';
        localStorage.setItem('theme', 'light');
    } else {
        themeIcon.textContent = '🌙';
        localStorage.setItem('theme', 'dark');
    }
}

function testAlarm() {
    console.log('Testing alarm...');
    // Test the gentle bell
    studyEndSound.currentTime = 0;
    studyEndSound.play()
        .then(() => {
            setTimeout(() => {
                studyEndSound.pause();
                studyEndSound.currentTime = 0;
                alert('Sound is working! 🔔\n\nEnjoy the gentle chime.');
            }, 2000); // Play for 2 seconds
        })
        .catch(err => {
            console.error('Test failed:', err);
            alert('Sound is blocked by your browser! ❌\n\nPlease check the site settings instructions I provided.');
        });
}

// Checklist Logic
let tasks = [];

function addTask() {
    const input = document.getElementById('task-input');
    const text = input.value.trim();

    if (text) {
        const task = {
            id: Date.now(),
            text: text,
            completed: false
        };
        tasks.push(task);
        input.value = '';
        renderTasks();
        saveTasks();
    }
}

function handleTaskKey(e) {
    if (e.key === 'Enter') {
        addTask();
    }
}

function toggleTask(id) {
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex !== -1) {
        const wasCompleted = tasks[taskIndex].completed;

        if (!wasCompleted) {
            // Marking as complete -> Open Reflection Modal
            openReflectionModal(id);
            // We do NOT toggle completed yet; wait for modal save/skip
        } else {
            // Unmarking -> Just toggle off
            tasks[taskIndex].completed = false;
            updateXP(-10);
            checkBadges();
            saveGameData();
            renderTasks();
            saveTasks();
        }
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    renderTasks();
    saveTasks();
}

function clearCompletedTasks() {
    if (confirm('Are you sure you want to remove all completed tasks?')) {
        tasks = tasks.filter(t => !t.completed);
        renderTasks();
        saveTasks();
    }
}

function updateProgress() {
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');

    if (tasks.length === 0) {
        progressBar.style.width = '0%';
        progressText.textContent = '0%';
        return;
    }

    const completedCount = tasks.filter(t => t.completed).length;
    const percentage = Math.round((completedCount / tasks.length) * 100);

    progressBar.style.width = `${percentage}%`;
    progressText.textContent = `${percentage}%`;
}

function renderTasks() {
    const list = document.getElementById('task-list');
    list.innerHTML = '';

    if (tasks.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">📝</span>
                <p>No tasks yet. Add one above!</p>
            </div>
        `;
        // Ensure progress is 0%
        updateProgress();
        return;
    }

    tasks.forEach(task => {
        const li = document.createElement('li');
        // Add low-confidence class if applicable
        const isLowConfidence = task.reflection && task.reflection.confidence > 0 && task.reflection.confidence < 3;

        li.className = `task-item ${task.completed ? 'completed' : ''} ${isLowConfidence ? 'low-confidence' : ''}`;

        // Tooltip for notes if they exist?
        const notesTitle = task.reflection && task.reflection.notes ? `Notes: ${task.reflection.notes}` : '';

        li.innerHTML = `
            <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="toggleTask(${task.id})"></div>
            <span class="task-text" title="${notesTitle}">${task.text}</span>
            <span class="delete-task" onclick="deleteTask(${task.id})">×</span>
        `;
        list.appendChild(li);
    });

    updateProgress();
}

function saveTasks() {
    localStorage.setItem('study-tasks', JSON.stringify(tasks));
}

function loadTasks() {
    const saved = localStorage.getItem('study-tasks');
    if (saved) {
        tasks = JSON.parse(saved);
        renderTasks();
    }
}

// Cursor Follower & Trail Logic
const cursor = document.getElementById('cursor-follower');
const trailCount = 8;
const trailDots = [];
const coords = { x: 0, y: 0 };
const prevCoords = { x: 0, y: 0 };
const trailPositions = Array(trailCount).fill({ x: 0, y: 0 });

// Create trail dots
for (let i = 0; i < trailCount; i++) {
    const dot = document.createElement('div');
    dot.className = 'cursor-trail-dot';
    document.body.appendChild(dot);
    trailDots.push(dot);
}

document.addEventListener('mousemove', (e) => {
    prevCoords.x = coords.x;
    prevCoords.y = coords.y;
    coords.x = e.clientX;
    coords.y = e.clientY;

    // Main cursor rotation logic
    const dx = coords.x - prevCoords.x;
    const dy = coords.y - prevCoords.y;

    // Only rotate if there's significant movement
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        cursor.dataset.angle = angle;
        cursor.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
    } else {
        const angle = cursor.dataset.angle || 0;
        cursor.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
    }

    cursor.style.left = coords.x + 'px';
    cursor.style.top = coords.y + 'px';
});

// Animate the trail
function animateTrail() {
    let x = coords.x;
    let y = coords.y;

    trailDots.forEach((dot, index) => {
        const nextX = trailPositions[index].x + (x - trailPositions[index].x) * (0.3 - index * 0.02);
        const nextY = trailPositions[index].y + (y - trailPositions[index].y) * (0.3 - index * 0.02);

        dot.style.left = nextX + 'px';
        dot.style.top = nextY + 'px';

        const scale = 1 - (index / trailCount) * 0.6;
        dot.style.transform = `scale(${scale})`;
        dot.style.opacity = 1 - (index / trailCount);

        trailPositions[index] = { x: nextX, y: nextY };

        x = nextX;
        y = nextY;
    });

    requestAnimationFrame(animateTrail);
}

// Start animation loop
animateTrail();

document.addEventListener('mousedown', () => {
    const transform = cursor.style.transform;
    cursor.style.transform = transform + ' scale(0.8)';
});
document.addEventListener('mouseup', () => {
    const transform = cursor.style.transform;
    cursor.style.transform = transform.replace(' scale(0.8)', '') + ' scale(1)';
});

// Helper to update cursor color
function updateCursorColor() {
    const color = currentMode === 'study' ? 'var(--study-color)' : 'var(--break-color)';
    cursor.style.background = color;
    cursor.style.filter = `drop-shadow(0 0 10px ${currentMode === 'study' ? 'var(--study-glow)' : 'var(--break-glow)'})`;
    trailDots.forEach(dot => dot.style.background = color);
}

// Synchronization
const originalUpdateTheme = updateTheme;
updateTheme = function () {
    originalUpdateTheme();
    updateCursorColor();
};

const originalToggleTheme = toggleTheme;
toggleTheme = function () {
    originalToggleTheme();
    updateCursorColor();
};

const originalInit = init;
init = function () {
    originalInit();
    updateCursorColor();
    loadTasks();
    loadSessions();
    loadGameData();
    checkStreak(); // Check streak on init
};

// Reflection Logic
function openReflectionModal(taskId) {
    pendingTaskId = taskId;
    currentRating = 0;
    document.getElementById('reflection-notes').value = '';

    // Reset buttons
    document.querySelectorAll('.rating-btn').forEach(btn => btn.classList.remove('selected'));

    const modal = document.getElementById('reflection-modal');
    modal.classList.remove('hidden'); // Ensure it's displayable? (using active class primarily)
    // Small delay to allow transition
    requestAnimationFrame(() => modal.classList.add('active'));
}

function setRating(rating) {
    currentRating = rating;
    document.querySelectorAll('.rating-btn').forEach((btn, index) => {
        if (index + 1 === rating) btn.classList.add('selected');
        else btn.classList.remove('selected');
    });
}

function saveReflection() {
    if (!pendingTaskId) return;

    const notes = document.getElementById('reflection-notes').value;
    const taskIndex = tasks.findIndex(t => t.id === pendingTaskId);

    if (taskIndex !== -1) {
        tasks[taskIndex].completed = true;
        tasks[taskIndex].reflection = {
            confidence: currentRating,
            notes: notes
        };

        // Award XP
        updateXP(10);
        checkBadges();
        saveGameData();
        renderTasks();
        saveTasks();
    }

    closeReflectionModal();
}

function skipReflection() {
    if (!pendingTaskId) return;

    const taskIndex = tasks.findIndex(t => t.id === pendingTaskId);
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = true;
        // No reflection data

        updateXP(10);
        checkBadges();
        saveGameData();
        renderTasks();
        saveTasks();
    }

    closeReflectionModal();
}

function closeReflectionModal() {
    const modal = document.getElementById('reflection-modal');
    modal.classList.remove('active');
    pendingTaskId = null;
}

// Gamification Logic
function updateXP(amount) {
    currentXP += amount;
    if (currentXP < 0) currentXP = 0;

    const xpDisplay = document.getElementById('xp-display');
    if (xpDisplay) {
        xpDisplay.textContent = `${currentXP} XP`;
        // Simple animation
        xpDisplay.style.transform = 'scale(1.2)';
        setTimeout(() => xpDisplay.style.transform = 'scale(1)', 200);
    }
}

function checkStreak() {
    const today = new Date().toDateString();

    if (lastVisitDate !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        if (lastVisitDate === yesterday.toDateString()) {
            currentStreak++; // Continued streak
        } else {
            currentStreak = 1; // Reset or start new streak
        }
        lastVisitDate = today;
        saveGameData();
    }

    const streakDisplay = document.getElementById('streak-display');
    if (streakDisplay) streakDisplay.textContent = `${currentStreak} Day Streak`;
}

function checkBadges() {
    const badgeContainer = document.getElementById('badge-container');
    const hasTaskMaster = unlockedBadges.includes('task-master');

    // "Task Master": All tasks completed (min 1 task)
    const allCompleted = tasks.length > 0 && tasks.every(t => t.completed);

    if (allCompleted && !hasTaskMaster) {
        unlockedBadges.push('task-master');
        alert('🏆 BADGE UNLOCKED: "Task Master"\n\nYou completed all your tasks! +50 XP Bonus!');
        updateXP(50);
        saveGameData();
        renderBadges();

        // Trigger Confetti
        if (window.fireConfetti) window.fireConfetti();
    } else if (!allCompleted && hasTaskMaster) {
        // Optional: Remove badge if they uncheck tasks? 
        // For now, let's keep it creating a "permanent" unlock feeling or logic can be strict.
        // Let's be strict: Lose badge if you uncheck
        unlockedBadges = unlockedBadges.filter(b => b !== 'task-master');
        saveGameData();
        renderBadges();
    }
}

function renderBadges() {
    const container = document.getElementById('badge-container');
    if (!container) return;
    container.innerHTML = '';

    unlockedBadges.forEach(badgeId => {
        if (badgeId === 'task-master') {
            const badge = document.createElement('span');
            badge.className = 'badge-icon';
            badge.textContent = '🏆';
            badge.title = 'Task Master: All tasks completed!';
            container.appendChild(badge);
        }
    });
}

function saveGameData() {
    const data = {
        xp: currentXP,
        streak: currentStreak,
        lastVisit: lastVisitDate,
        badges: unlockedBadges,
        dailyGoal: dailyTaskGoal
    };
    localStorage.setItem('study-gamification', JSON.stringify(data));
}

// Phase 5 Logic
function updateDailyGoal() {
    const input = document.getElementById('daily-task-goal-input');
    if (input) {
        dailyTaskGoal = parseInt(input.value) || 3;
        renderDailyGoal();
        saveGameData(); // Save goal in game data
    }
}

function renderDailyGoal() {
    // Calculate actual completed in list
    const currentCompleted = tasks.filter(t => t.completed).length;
    tasksCompletedToday = currentCompleted;

    const progressEl = document.getElementById('daily-goal-progress');
    if (progressEl) {
        progressEl.textContent = `${tasksCompletedToday}/${dailyTaskGoal} Completed`;

        if (tasksCompletedToday >= dailyTaskGoal) {
            progressEl.style.color = '#00ff00';
            progressEl.textContent = `${tasksCompletedToday}/${dailyTaskGoal} Completed 🎉`;
        } else {
            progressEl.style.color = 'var(--study-color)';
        }
    }
}

function suggestTask() {
    const incompleteTasks = tasks.filter(t => !t.completed);
    if (incompleteTasks.length === 0) {
        alert("You've finished everything! Go relax! 😎");
        return;
    }

    const random = incompleteTasks[Math.floor(Math.random() * incompleteTasks.length)];
    alert(`🎲 The Orb of Destiny chooses:\n\n"${random.text}"\n\nGo do it now!`);
}

function loadGameData() {
    const saved = localStorage.getItem('study-gamification');
    if (saved) {
        const data = JSON.parse(saved);
        currentXP = data.xp || 0;
        currentStreak = data.streak || 0;
        lastVisitDate = data.lastVisit || null;
        unlockedBadges = data.badges || [];
    }

    // Initial Render
    const xpDisplay = document.getElementById('xp-display');
    const streakDisplay = document.getElementById('streak-display');
    if (xpDisplay) xpDisplay.textContent = `${currentXP} XP`;
    if (streakDisplay) streakDisplay.textContent = `${currentStreak} Day Streak`;
    renderBadges();
}

// Global scope binding
window.setMode = setMode;
window.toggleTimer = toggleTimer;
window.resetTimer = resetTimer;
window.toggleTheme = toggleTheme;
window.setDuration = setDuration;
window.testAlarm = testAlarm;
window.addTask = addTask;
window.handleTaskKey = handleTaskKey;
window.toggleTask = toggleTask;
window.deleteTask = deleteTask;
window.clearCompletedTasks = clearCompletedTasks;
window.setRating = setRating;
window.saveReflection = saveReflection;
window.skipReflection = skipReflection;
window.updateDailyGoal = updateDailyGoal;
window.suggestTask = suggestTask;
window.closeSessionSummary = closeSessionSummary;
// Phase 6 Functions
function openSessionSummary(longBreak) {
    const modal = document.getElementById('session-summary-modal');
    const statsContainer = document.getElementById('summary-stats');
    const quoteEl = document.getElementById('warm-thought');

    // Pick specific warm quote
    if (quoteEl) {
        quoteEl.textContent = `"${WARM_THOUGHTS[Math.floor(Math.random() * WARM_THOUGHTS.length)]}"`;
        quoteEl.style.borderLeftColor = 'var(--break-color)'; // Orange hint
    }

    const nextBreak = longBreak ? "15 min Long Break" : "Short Break";

    const currentCompleted = tasks.filter(t => t.completed).length;

    statsContainer.innerHTML = `
        <p>You've completed <strong>Session #${completedSessions}</strong>!</p>
        <p>Daily Progress: <strong>${currentCompleted}/${dailyTaskGoal} Tasks</strong></p>
        <div style="margin: 1.5rem 0; font-size: 1.2rem;">
            Next up: <span style="color: var(--break-color); font-weight: bold;">${nextBreak}</span>
        </div>
    `;

    modal.classList.remove('hidden');
    requestAnimationFrame(() => modal.classList.add('active'));

    // Trigger Confetti for Long Break
    if (longBreak && window.fireConfetti) {
        window.fireConfetti();
    }
}

function closeSessionSummary() {
    const modal = document.getElementById('session-summary-modal');
    modal.classList.remove('active');

    setMode('break');
    // Auto-start break? User preference usually. Let's start it for flow.
    // However, setMode('break') stops timer. We need to start it.
    setTimeout(() => toggleTimer(), 500);
}

function openFreshStartModal() {
    const modal = document.getElementById('fresh-start-modal');
    const quoteEl = document.getElementById('fresh-thought');

    if (quoteEl) {
        quoteEl.textContent = `"${FRESH_THOUGHTS[Math.floor(Math.random() * FRESH_THOUGHTS.length)]}"`;
        quoteEl.style.borderLeftColor = 'var(--study-color)';
    }

    modal.classList.remove('hidden');
    requestAnimationFrame(() => modal.classList.add('active'));
}

function startNextSession() {
    const modal = document.getElementById('fresh-start-modal');
    modal.classList.remove('active');

    setMode('study');
    setTimeout(() => toggleTimer(), 500);
}

window.updateSessionGoal = updateSessionGoal;
window.startNextSession = startNextSession;
window.closeSessionSummary = closeSessionSummary; // Ensure exposed

// Run init
init();
