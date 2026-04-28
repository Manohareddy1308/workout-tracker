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
    // Initialize variables
    const workoutsContainer = document.getElementById('workouts-container');
    const searchInput = document.getElementById('search-workouts');
    const dateFromInput = document.getElementById('date-from');
    const dateToInput = document.getElementById('date-to');
    const applyFilterBtn = document.getElementById('apply-filter');
    const resetFilterBtn = document.getElementById('reset-filter');
    const sortSelect = document.getElementById('sort-by');

    let currentFilters = {
        search: '',
        dateFrom: null,
        dateTo: null,
        sortBy: 'date-desc'
    };

    // Load workouts
    loadWorkouts();

    // Event listeners
    searchInput.addEventListener('input', (e) => {
        currentFilters.search = e.target.value.toLowerCase();
        loadWorkouts();
    });

    applyFilterBtn.addEventListener('click', () => {
        currentFilters.dateFrom = dateFromInput.value ? new Date(dateFromInput.value) : null;
        currentFilters.dateTo = dateToInput.value ? new Date(dateToInput.value) : null;
        loadWorkouts();
    });

    resetFilterBtn.addEventListener('click', () => {
        currentFilters = {
            search: '',
            dateFrom: null,
            dateTo: null,
            sortBy: 'date-desc'
        };
        searchInput.value = '';
        dateFromInput.value = '';
        dateToInput.value = '';
        sortSelect.value = 'date-desc';
        loadWorkouts();
    });

    sortSelect.addEventListener('change', (e) => {
        currentFilters.sortBy = e.target.value;
        loadWorkouts();
    });

    // Function to load workouts
    async function loadWorkouts() {
        try {
            workoutsContainer.innerHTML = '<div class="loading-spinner"></div>';
            
            let query = db.collection('workouts')
                .where('userId', '==', auth.currentUser.uid);

            // Apply date filters
            if (currentFilters.dateFrom) {
                query = query.where('date', '>=', currentFilters.dateFrom);
            }
            if (currentFilters.dateTo) {
                query = query.where('date', '<=', currentFilters.dateTo);
            }

            // Apply sorting
            switch (currentFilters.sortBy) {
                case 'date-asc':
                    query = query.orderBy('date', 'asc');
                    break;
                case 'name-asc':
                    query = query.orderBy('name', 'asc');
                    break;
                case 'name-desc':
                    query = query.orderBy('name', 'desc');
                    break;
                case 'duration-desc':
                    query = query.orderBy('duration', 'desc');
                    break;
                case 'duration-asc':
                    query = query.orderBy('duration', 'asc');
                    break;
                default:
                    query = query.orderBy('date', 'desc');
            }

            const snapshot = await query.get();
            const workouts = [];

            snapshot.forEach(doc => {
                const workout = doc.data();
                // Apply search filter
                if (!currentFilters.search || 
                    workout.name.toLowerCase().includes(currentFilters.search) ||
                    workout.description.toLowerCase().includes(currentFilters.search)) {
                    workouts.push(workout);
                }
            });

            displayWorkouts(workouts);
        } catch (error) {
            console.error('Error loading workouts:', error);
            workoutsContainer.innerHTML = '<div class="error-message">Failed to load workouts. Please try again later.</div>';
        }
    }

    // Function to display workouts
    function displayWorkouts(workouts) {
        if (workouts.length === 0) {
            workoutsContainer.innerHTML = '<div class="no-workouts">No workouts found</div>';
            return;
        }

        workoutsContainer.innerHTML = workouts.map(workout => `
            <div class="workout-item">
                <div class="workout-info">
                    <h3>${workout.name}</h3>
                    <p class="workout-date">${formatDate(workout.date)}</p>
                    <p class="workout-duration">${workout.duration} minutes</p>
                </div>
                <div class="workout-details">
                    <div class="exercise-count">
                        <i class="fas fa-dumbbell"></i>
                        <span>${workout.exercises.length} exercises</span>
                    </div>
                    <button class="btn btn-outline view-details" data-workout-id="${workout.id}">
                        View Details
                    </button>
                </div>
            </div>
        `).join('');

        // Add event listeners to view details buttons
        document.querySelectorAll('.view-details').forEach(button => {
            button.addEventListener('click', (e) => {
                const workoutId = e.target.dataset.workoutId;
                viewWorkoutDetails(workoutId);
            });
        });
    }

    // Function to format date
    function formatDate(timestamp) {
        return new Date(timestamp).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    // Function to view workout details
    function viewWorkoutDetails(workoutId) {
        // Implement workout details view
        // This could open a modal or navigate to a details page
        console.log('Viewing workout:', workoutId);
    }
}); 