// Initialize Firebase
const firebaseConfig = {
    apiKey: "AIzaSyB0rEKEsCh3KDkJy8UTBek3WfBv_BKSYFk",
    authDomain: "royalfit-9e189.firebaseapp.com",
    projectId: "royalfit-9e189",
    storageBucket: "royalfit-9e189.firebasestorage.app",
    messagingSenderId: "193187780064",
    appId: "1:792337098703:web:73f093accdbed3f63914ba",
    measurementId: "G-G5PY8HLSG3"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

document.addEventListener('DOMContentLoaded', () => {
    const addGoalForm = document.getElementById('add-goal-form');
    const goalCategory = document.getElementById('goal-category');
    const goalUnit = document.getElementById('goal-unit');
    const goalTarget = document.getElementById('goal-target');
    const goalStart = document.getElementById('goal-start');
    const goalCurrent = document.getElementById('goal-current');

    // Update unit placeholder based on category
    goalCategory.addEventListener('change', () => {
        const category = goalCategory.value;
        switch (category) {
            case 'strength':
                goalUnit.value = 'lbs';
                break;
            case 'cardio':
                goalUnit.value = 'minutes';
                break;
            case 'flexibility':
                goalUnit.value = 'inches';
                break;
            case 'weight':
                goalUnit.value = 'lbs';
                break;
            case 'habit':
                goalUnit.value = 'days/week';
                break;
            default:
                goalUnit.value = '';
        }
    });

    // Handle form submission
    if (addGoalForm) {
        addGoalForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            try {
                // Show loading state
                const submitButton = addGoalForm.querySelector('button[type="submit"]');
                const originalText = submitButton.textContent;
                submitButton.textContent = 'Creating Goal...';
                submitButton.disabled = true;

                // Get form data
                const goalData = {
                    title: document.getElementById('goal-title').value,
                    category: goalCategory.value,
                    target: parseFloat(goalTarget.value),
                    unit: goalUnit.value,
                    startValue: parseFloat(goalStart.value),
                    currentValue: parseFloat(goalCurrent.value),
                    description: document.getElementById('goal-description').value,
                    deadline: document.getElementById('goal-deadline').value,
                    userId: auth.currentUser.uid,
                    createdAt: new Date().toISOString(),
                    progress: calculateProgress(
                        parseFloat(goalStart.value),
                        parseFloat(goalCurrent.value),
                        parseFloat(goalTarget.value)
                    )
                };

                // Save goal to Firestore
                await db.collection('goals').add(goalData);

                // Show success message
                showNotification('Goal created successfully!', 'success');

                // Redirect to dashboard after a short delay
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1500);
            } catch (error) {
                console.error('Error creating goal:', error);
                showNotification('Failed to create goal. Please try again.', 'error');
            } finally {
                // Reset button state
                submitButton.textContent = originalText;
                submitButton.disabled = false;
            }
        });
    }

    // Calculate progress percentage
    function calculateProgress(start, current, target) {
        const total = target - start;
        const progress = current - start;
        return Math.min(Math.round((progress / total) * 100), 100);
    }

    // Show notification
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        document.body.appendChild(notification);

        // Remove notification after 5 seconds
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    // Initialize goal list if on dashboard
    const goalsList = document.querySelector('.goals-list');
    if (goalsList) {
        loadGoals();
    }
});

// Function to load goals
async function loadGoals() {
    try {
        const goalsList = document.querySelector('.goals-list');
        if (!goalsList) return;

        const snapshot = await db.collection('goals')
            .where('userId', '==', auth.currentUser.uid)
            .orderBy('createdAt', 'desc')
            .get();

        if (snapshot.empty) {
            goalsList.innerHTML = '<div class="no-goals">No goals set yet</div>';
            return;
        }

        goalsList.innerHTML = snapshot.docs.map(doc => {
            const goal = doc.data();
            return `
                <div class="goal-item">
                    <div class="goal-info">
                        <h3>${goal.title}</h3>
                        <p>${goal.description}</p>
                        <div class="goal-meta">
                            <span class="goal-category">${goal.category}</span>
                            <span class="goal-deadline">Due: ${formatDate(goal.deadline)}</span>
                        </div>
                    </div>
                    <div class="goal-progress">
                        <div class="progress-bar">
                            <div class="progress" style="width: ${goal.progress}%"></div>
                        </div>
                        <span class="progress-text">${goal.progress}%</span>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading goals:', error);
        goalsList.innerHTML = '<div class="error-message">Failed to load goals</div>';
    }
}

// Format date
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}
  
  