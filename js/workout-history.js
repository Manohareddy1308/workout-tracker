document.addEventListener("DOMContentLoaded", async () => {
    // Check if user is authenticated
    if (!window.isAuthenticated()) {
      window.location.href = "signin.html?redirect=workout-history.html"
      return
    }
  
    // Initialize variables
    let currentPage = 1
    const pageSize = 10
    let totalWorkouts = 0
    let totalPages = 1
    let workouts = []
    let filteredWorkouts = []
  
    // Set default date range (last 3 months)
    const today = new Date()
    const threeMonthsAgo = new Date()
    threeMonthsAgo.setMonth(today.getMonth() - 3)
  
    const dateFromInput = document.getElementById("date-from")
    const dateToInput = document.getElementById("date-to")
  
    dateFromInput.value = formatDate(threeMonthsAgo)
    dateToInput.value = formatDate(today)
  
    // Load workouts
    await loadWorkouts()
  
    // Add event listeners
    document.getElementById("search-workouts").addEventListener("input", filterWorkouts)
    document.getElementById("sort-by").addEventListener("change", sortWorkouts)
    document.getElementById("apply-filter").addEventListener("click", applyDateFilter)
    document.getElementById("reset-filter").addEventListener("click", resetFilters)
    document.getElementById("prev-page").addEventListener("click", () => changePage(currentPage - 1))
    document.getElementById("next-page").addEventListener("click", () => changePage(currentPage + 1))
  
    // Load all workouts from Firestore
    async function loadWorkouts() {
      try {
        const workoutsContainer = document.getElementById("workouts-container")
        workoutsContainer.innerHTML = `
          <div class="loading-spinner">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Loading your workouts...</p>
          </div>
        `
  
        // Get all workouts (no limit)
        workouts = await window.getUserWorkouts(100)
  
        // Apply initial date filter
        applyDateFilter()
      } catch (error) {
        console.error("Error loading workouts:", error)
        const workoutsContainer = document.getElementById("workouts-container")
        workoutsContainer.innerHTML = `
          <div class="no-workouts">
            <i class="fas fa-exclamation-circle"></i>
            <p>Error loading workouts. Please try again later.</p>
            <button class="btn btn-primary" onclick="location.reload()">Retry</button>
          </div>
        `
      }
    }
  
    // Filter workouts based on search input
    function filterWorkouts() {
      const searchTerm = document.getElementById("search-workouts").value.toLowerCase()
  
      if (searchTerm.trim() === "") {
        // If search is empty, just apply date filter
        applyDateFilter()
        return
      }
  
      // Filter by search term within date range
      const dateFrom = new Date(dateFromInput.value)
      const dateTo = new Date(dateToInput.value)
      dateTo.setHours(23, 59, 59, 999) // End of the day
  
      filteredWorkouts = workouts.filter((workout) => {
        // Check date range
        const workoutDate = workout.createdAt ? new Date(workout.createdAt.seconds * 1000) : new Date()
        const isInDateRange = workoutDate >= dateFrom && workoutDate <= dateTo
  
        // Check search term
        const matchesSearch =
          (workout.name && workout.name.toLowerCase().includes(searchTerm)) ||
          (workout.notes && workout.notes.toLowerCase().includes(searchTerm))
  
        return isInDateRange && matchesSearch
      })
  
      // Update pagination
      totalWorkouts = filteredWorkouts.length
      totalPages = Math.ceil(totalWorkouts / pageSize)
      currentPage = 1
  
      // Display workouts
      displayWorkouts()
      updatePagination()
    }
  
    // Apply date filter
    function applyDateFilter() {
      const dateFrom = new Date(dateFromInput.value)
      const dateTo = new Date(dateToInput.value)
      dateTo.setHours(23, 59, 59, 999) // End of the day
  
      filteredWorkouts = workouts.filter((workout) => {
        const workoutDate = workout.createdAt ? new Date(workout.createdAt.seconds * 1000) : new Date()
        return workoutDate >= dateFrom && workoutDate <= dateTo
      })
  
      // Apply search filter if exists
      const searchTerm = document.getElementById("search-workouts").value.toLowerCase()
      if (searchTerm.trim() !== "") {
        filteredWorkouts = filteredWorkouts.filter((workout) => {
          return (
            (workout.name && workout.name.toLowerCase().includes(searchTerm)) ||
            (workout.notes && workout.notes.toLowerCase().includes(searchTerm))
          )
        })
      }
  
      // Apply current sort
      sortWorkouts()
  
      // Update pagination
      totalWorkouts = filteredWorkouts.length
      totalPages = Math.ceil(totalWorkouts / pageSize)
      currentPage = 1
  
      // Display workouts
      displayWorkouts()
      updatePagination()
    }
  
    // Reset all filters
    function resetFilters() {
      // Reset search
      document.getElementById("search-workouts").value = ""
  
      // Reset date range (last 3 months)
      const today = new Date()
      const threeMonthsAgo = new Date()
      threeMonthsAgo.setMonth(today.getMonth() - 3)
  
      dateFromInput.value = formatDate(threeMonthsAgo)
      dateToInput.value = formatDate(today)
  
      // Reset sort
      document.getElementById("sort-by").value = "date-desc"
  
      // Apply filters
      applyDateFilter()
    }
  
    // Sort workouts
    function sortWorkouts() {
      const sortBy = document.getElementById("sort-by").value
  
      filteredWorkouts.sort((a, b) => {
        switch (sortBy) {
          case "date-desc":
            return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
          case "date-asc":
            return (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0)
          case "name-asc":
            return (a.name || "").localeCompare(b.name || "")
          case "name-desc":
            return (b.name || "").localeCompare(a.name || "")
          case "duration-desc":
            const durationA = parseDuration(a.duration || "0 minutes")
            const durationB = parseDuration(b.duration || "0 minutes")
            return durationB - durationA
          case "duration-asc":
            const durationC = parseDuration(a.duration || "0 minutes")
            const durationD = parseDuration(b.duration || "0 minutes")
            return durationC - durationD
          default:
            return 0
        }
      })
  
      // Display workouts
      displayWorkouts()
    }
  
    // Display workouts with pagination
    function displayWorkouts() {
      const workoutsContainer = document.getElementById("workouts-container")
  
      if (filteredWorkouts.length === 0) {
        workoutsContainer.innerHTML = `
          <div class="no-workouts">
            <i class="fas fa-dumbbell"></i>
            <p>No workouts found matching your criteria.</p>
            <button class="btn btn-primary" onclick="window.location.href='tracker.html'">Log a Workout</button>
          </div>
        `
        return
      }
  
      // Calculate pagination
      const startIndex = (currentPage - 1) * pageSize
      const endIndex = Math.min(startIndex + pageSize, filteredWorkouts.length)
      const currentWorkouts = filteredWorkouts.slice(startIndex, endIndex)
  
      // Generate HTML
      let html = ""
  
      currentWorkouts.forEach((workout) => {
        const workoutDate = workout.createdAt ? new Date(workout.createdAt.seconds * 1000) : new Date()
        const formattedDate = workoutDate.toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        })
  
        const exerciseCount = workout.exercises ? workout.exercises.length : 0
  
        html += `
          <div class="workout-item" data-id="${workout.id}">
            <div class="workout-info">
              <h3>${workout.name || "Unnamed Workout"}</h3>
              <p>${formattedDate} • ${workout.duration || "Unknown duration"}</p>
            </div>
            <div class="workout-stats">
              <span>${exerciseCount} exercises</span>
            </div>
            <div class="workout-actions">
              <button class="btn btn-outline btn-sm view-workout" data-id="${workout.id}">
                <i class="fas fa-eye"></i> View
              </button>
              <button class="btn btn-outline btn-sm duplicate-workout" data-id="${workout.id}">
                <i class="fas fa-copy"></i> Duplicate
              </button>
            </div>
          </div>
        `
      })
  
      workoutsContainer.innerHTML = html
  
      // Add event listeners to buttons
      document.querySelectorAll(".view-workout").forEach((button) => {
        button.addEventListener("click", function () {
          const workoutId = this.getAttribute("data-id")
          viewWorkout(workoutId)
        })
      })
  
      document.querySelectorAll(".duplicate-workout").forEach((button) => {
        button.addEventListener("click", function () {
          const workoutId = this.getAttribute("data-id")
          duplicateWorkout(workoutId)
        })
      })
    }
  
    // Update pagination controls
    function updatePagination() {
      const prevButton = document.getElementById("prev-page")
      const nextButton = document.getElementById("next-page")
      const pageInfo = document.getElementById("page-info")
  
      prevButton.disabled = currentPage <= 1
      nextButton.disabled = currentPage >= totalPages
  
      pageInfo.textContent = `Page ${currentPage} of ${totalPages || 1}`
    }
  
    // Change page
    function changePage(page) {
      if (page < 1 || page > totalPages) return
  
      currentPage = page
      displayWorkouts()
      updatePagination()
  
      // Scroll to top of workouts container
      document.querySelector(".history-list").scrollIntoView({ behavior: "smooth" })
    }
  
    // View workout details
    function viewWorkout(workoutId) {
      // Find the workout
      const workout = workouts.find((w) => w.id === workoutId)
      if (!workout) return
  
      // In a real app, this would open a modal or navigate to a workout detail page
      alert(
        `Viewing workout: ${workout.name || "Unnamed Workout"}\n\nThis would open a detailed view in a real application.`,
      )
  
      // For now, we'll just log the workout details to the console
      console.log("Workout details:", workout)
    }
  
    // Duplicate workout
    function duplicateWorkout(workoutId) {
      // Find the workout
      const workout = workouts.find((w) => w.id === workoutId)
      if (!workout) return
  
      // Create a copy of the workout data (excluding id and timestamps)
      const { id, createdAt, userId, ...workoutData } = workout
  
      // Redirect to tracker with workout data
      // In a real app, you would pass this data to the tracker page
      localStorage.setItem("duplicateWorkout", JSON.stringify(workoutData))
      window.location.href = "tracker.html?duplicate=true"
    }
  
    // Helper function to format date for input fields
    function formatDate(date) {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, "0")
      const day = String(date.getDate()).padStart(2, "0")
      return `${year}-${month}-${day}`
    }
  
    // Helper function to parse duration string to minutes
    function parseDuration(durationStr) {
      const match = durationStr.match(/(\d+)/)
      return match ? Number.parseInt(match[1]) : 0
    }
  })
  
  