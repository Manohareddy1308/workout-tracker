// Firebase configuration and initialization
const firebaseConfig = {
  apiKey: "AIzaSyB0rEKEsCh3KDkJy8UTBek3WfBv_BKSYFk",
  authDomain: "royalfit-9e189.firebaseapp.com",
  projectId: "royalfit-9e189",
  storageBucket: "royalfit-9e189.firebasestorage.app",
  messagingSenderId: "193187780064",
  appId: "1:792337098703:web:73f093accdbed3f63914ba",
  measurementId: "G-G5PY8HLSG3"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

document.addEventListener("DOMContentLoaded", async () => {
  // Check if user is authenticated
  if (!window.isAuthenticated()) {
    window.location.href = "signin.html?redirect=dashboard.html"
    return
  }

  // Load user data
  try {
    const userData = await window.getUserData()

   
    updateUserStats(userData)

  
    loadRecentWorkouts()


    initializeProgressChart()


    initializeWorkoutUpdates();
    initializeNutritionUpdates();
    initializeGoalUpdates();
  } catch (error) {
    console.error("Error loading dashboard data:", error)
  }

  // Time filter buttons
  const timeFilterButtons = document.querySelectorAll(".time-filter button")

  if (timeFilterButtons.length > 0) {
    timeFilterButtons.forEach((button) => {
      button.addEventListener("click", function () {
        // Remove active class from all buttons
        timeFilterButtons.forEach((btn) => btn.classList.remove("active"))

        // Add active class to clicked button
        this.classList.add("active")

        // Update chart based on selected time period
        updateProgressChart(this.textContent.toLowerCase())
      })
    })
  }
})

// Update user stats on dashboard
function updateUserStats(userData) {
  const workoutCount = userData.workoutCount || 0
  const streakCount = userData.streakCount || 0
  const goalProgress = userData.goalProgress || 0

  // Update workout count
  const workoutCountElement = document.querySelector(".stat-value:nth-child(1)")
  if (workoutCountElement) {
    workoutCountElement.textContent = workoutCount
  }

  // Update streak count
  const streakCountElement = document.querySelector(".stat-value:nth-child(3)")
  if (streakCountElement) {
    streakCountElement.textContent = streakCount
  }

  // Update goal progress
  const goalProgressElement = document.querySelector(".stat-value:nth-child(5)")
  if (goalProgressElement) {
    goalProgressElement.textContent = `${goalProgress}%`
  }
}

// Load recent workouts from Firestore
async function loadRecentWorkouts() {
  try {
    const workouts = await window.getUserWorkouts(3)
    const recentWorkoutsContainer = document.querySelector(".recent-workouts")

    if (recentWorkoutsContainer && workouts.length > 0) {
      // Clear existing content
      recentWorkoutsContainer.innerHTML = ""

      // Add workouts to container
      workouts.forEach((workout) => {
        const workoutDate = workout.createdAt ? new Date(workout.createdAt.seconds * 1000) : new Date()
        const formattedDate = workoutDate.toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        })

        const workoutDuration = workout.duration || "45 minutes"
        const exerciseCount = workout.exercises ? workout.exercises.length : 0

        const workoutItem = document.createElement("div")
        workoutItem.className = "workout-item"
        workoutItem.innerHTML = `
          <div class="workout-info">
            <h3>${workout.name || "Workout"}</h3>
            <p>${formattedDate} • ${workoutDuration}</p>
          </div>
          <div class="workout-stats">
            <span>${exerciseCount} exercises</span>
          </div>
        `

        recentWorkoutsContainer.appendChild(workoutItem)
      })
    } else if (recentWorkoutsContainer) {
      // No workouts found
      recentWorkoutsContainer.innerHTML = `
        <div class="no-data">
          <p>No workouts found. Start tracking your workouts today!</p>
          <a href="tracker.html" class="btn btn-primary">Log a Workout</a>
        </div>
      `
    }
  } catch (error) {
    console.error("Error loading recent workouts:", error)
  }
}

// Initialize progress chart
function initializeProgressChart() {
  const chartPlaceholder = document.querySelector(".chart-placeholder")

  if (chartPlaceholder) {
    // In a real application, you would use a charting library like Chart.js
    // For now, we'll just create a simple visual representation
    let chartHTML = '<div class="dummy-chart">'
    chartHTML += '<div class="chart-bars">'

    // Generate random bars
    for (let i = 0; i < 7; i++) {
      const height = Math.floor(Math.random() * 80) + 20
      chartHTML += `<div class="chart-bar" style="height: ${height}%"></div>`
    }

    chartHTML += "</div>"
    chartHTML += '<div class="chart-labels">'

    // Generate day labels
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    for (let i = 0; i < 7; i++) {
      chartHTML += `<div class="chart-label">${days[i]}</div>`
    }

    chartHTML += "</div>"
    chartHTML += "</div>"

    chartPlaceholder.innerHTML = chartHTML

    // Add some basic styles for the dummy chart
    const style = document.createElement("style")
    style.textContent = `
      .dummy-chart {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
      }
      .chart-bars {
        flex: 1;
        display: flex;
        align-items: flex-end;
        gap: 10px;
        padding-bottom: 10px;
      }
      .chart-bar {
        flex: 1;
        background: linear-gradient(to top, var(--color-accent), var(--color-accent-light));
        border-radius: 4px 4px 0 0;
      }
      .chart-labels {
        display: flex;
        gap: 10px;
      }
      .chart-label {
        flex: 1;
        text-align: center;
        color: var(--color-gray-400);
        font-size: 12px;
      }
    `
    document.head.appendChild(style)
  }
}

// Update progress chart based on selected time period
function updateProgressChart(timePeriod) {
  const chartPlaceholder = document.querySelector(".chart-placeholder")

  if (chartPlaceholder) {
    // In a real app, this would fetch data for the selected time period
    // For now, we'll just show a message
    chartPlaceholder.innerHTML = `<p>Progress chart for ${timePeriod} will be displayed here</p>`

    // Re-initialize chart with new data
    setTimeout(() => {
      initializeProgressChart()
    }, 500)
  }
}

// Real-time workout updates
function initializeWorkoutUpdates() {
    const recentWorkoutsContainer = document.querySelector('.recent-workouts');
    if (!recentWorkoutsContainer) return;

    db.collection('workouts')
        .orderBy('date', 'desc')
        .limit(5)
        .onSnapshot((snapshot) => {
            recentWorkoutsContainer.innerHTML = '';
            snapshot.forEach((doc) => {
                const workout = doc.data();
                const workoutElement = createWorkoutElement(workout);
                recentWorkoutsContainer.appendChild(workoutElement);
            });
        });
}

// Create workout element
function createWorkoutElement(workout) {
    const div = document.createElement('div');
    div.className = 'workout-item';
    div.innerHTML = `
        <div class="workout-info">
            <h3>${workout.name}</h3>
            <p>${formatDate(workout.date)} • ${workout.duration} minutes</p>
        </div>
        <div class="workout-stats">
            <span>${workout.exercises.length} exercises</span>
        </div>
    `;
    return div;
}

// Format date
function formatDate(timestamp) {
    return new Date(timestamp).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });
}

// Initialize real-time nutrition updates
function initializeNutritionUpdates() {
    const nutritionStats = document.querySelector('.nutrition-stats');
    if (!nutritionStats) return;

    db.collection('nutrition')
        .orderBy('date', 'desc')
        .limit(1)
        .onSnapshot((snapshot) => {
            if (!snapshot.empty) {
                const nutrition = snapshot.docs[0].data();
                updateNutritionStats(nutrition);
            }
        });
}

// Update nutrition stats
function updateNutritionStats(nutrition) {
    const stats = document.querySelectorAll('.nutrition-stat');
    stats.forEach(stat => {
        const type = stat.dataset.type;
        if (nutrition[type]) {
            stat.querySelector('.stat-value').textContent = nutrition[type];
        }
    });
}

// Initialize goal updates
function initializeGoalUpdates() {
    const goalsContainer = document.querySelector('.goals-list');
    if (!goalsContainer) return;

    db.collection('goals')
        .where('userId', '==', auth.currentUser.uid)
        .onSnapshot((snapshot) => {
            goalsContainer.innerHTML = '';
            snapshot.forEach((doc) => {
                const goal = doc.data();
                const goalElement = createGoalElement(goal);
                goalsContainer.appendChild(goalElement);
            });
        });
}

// Create goal element
function createGoalElement(goal) {
    const div = document.createElement('div');
    div.className = 'goal-item';
    div.innerHTML = `
        <div class="goal-info">
            <h3>${goal.title}</h3>
            <p>${goal.description}</p>
        </div>
        <div class="goal-progress">
            <div class="progress-bar">
                <div class="progress" style="width: ${goal.progress}%"></div>
            </div>
            <span>${goal.progress}%</span>
        </div>
    `;
    return div;
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Add event listeners for buttons
    const viewAllBtn = document.querySelector('.btn-text');
    if (viewAllBtn) {
        viewAllBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = 'workout-history.html';
        });
    }

    // Add Goal button
    const addGoalBtn = document.querySelector('.add-goal-btn');
    if (addGoalBtn) {
        addGoalBtn.addEventListener('click', () => {
            window.location.href = 'add-goal.html';
        });
    }

    // Schedule button
    const scheduleBtn = document.querySelector('.schedule-btn');
    if (scheduleBtn) {
        scheduleBtn.addEventListener('click', () => {
            window.location.href = 'schedule.html';
        });
    }
});

