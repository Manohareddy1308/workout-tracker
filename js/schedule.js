document.addEventListener("DOMContentLoaded", async () => {
    // Check if user is authenticated
    if (!window.isAuthenticated()) {
      window.location.href = "signin.html?redirect=schedule.html"
      return
    }
  
    // Initialize variables
    const currentDate = new Date()
    let currentView = "month"
    let scheduledWorkouts = []
  
    // DOM elements
    const calendarGrid = document.getElementById("calendar-grid")
    const currentMonthElement = document.getElementById("current-month")
    const prevMonthButton = document.getElementById("prev-month")
    const nextMonthButton = document.getElementById("next-month")
    const monthViewButton = document.getElementById("month-view")
    const weekViewButton = document.getElementById("week-view")
    const dayViewButton = document.getElementById("day-view")
    const addWorkoutButton = document.getElementById("add-scheduled-workout")
    const scheduleModal = document.getElementById("schedule-modal")
    const closeModalButtons = document.querySelectorAll(".close-modal, .cancel-modal")
    const scheduleWorkoutForm = document.getElementById("schedule-workout-form")
  
    // Load scheduled workouts
    await loadScheduledWorkouts()
  
    // Render initial calendar
    renderCalendar()
  
    // Add event listeners
    prevMonthButton.addEventListener("click", () => {
      currentDate.setMonth(currentDate.getMonth() - 1)
      renderCalendar()
    })
  
    nextMonthButton.addEventListener("click", () => {
      currentDate.setMonth(currentDate.getMonth() + 1)
      renderCalendar()
    })
  
    monthViewButton.addEventListener("click", () => {
      setActiveView("month")
    })
  
    weekViewButton.addEventListener("click", () => {
      setActiveView("week")
    })
  
    dayViewButton.addEventListener("click", () => {
      setActiveView("day")
    })
  
    addWorkoutButton.addEventListener("click", () => {
      openScheduleModal()
    })
  
    closeModalButtons.forEach((button) => {
      button.addEventListener("click", () => {
        closeScheduleModal()
      })
    })
  
    // Close modal when clicking outside
    window.addEventListener("click", (e) => {
      if (e.target === scheduleModal) {
        closeScheduleModal()
      }
    })
  
    // Schedule workout form submission
    if (scheduleWorkoutForm) {
      scheduleWorkoutForm.addEventListener("submit", async (e) => {
        e.preventDefault()
  
        const workoutDate = document.getElementById("workout-date").value
        const workoutTime = document.getElementById("workout-time").value
        const workoutDuration = document.getElementById("workout-duration").value
        const workoutTitle = document.getElementById("workout-title").value
        const workoutTemplate = document.getElementById("workout-template").value
        const workoutNotes = document.getElementById("workout-notes").value
        const workoutReminder = document.getElementById("workout-reminder").checked
        const reminderTime = document.getElementById("reminder-time").value
  
        // Validate form
        const errorElement = document.getElementById("schedule-error")
  
        // Clear previous error
        errorElement.textContent = ""
        errorElement.classList.remove("show")
  
        // Basic validation
        if (!workoutDate || !workoutTime || !workoutTitle) {
          errorElement.textContent = "Please fill in all required fields."
          errorElement.classList.add("show")
          return
        }
  
        // Create workout datetime
        const [year, month, day] = workoutDate.split("-")
        const [hours, minutes] = workoutTime.split(":")
        const workoutDateTime = new Date(year, month - 1, day, hours, minutes)
  
        // Validate date is not in the past
        if (workoutDateTime < new Date()) {
          errorElement.textContent = "Workout date and time cannot be in the past."
          errorElement.classList.add("show")
          return
        }
  
        // Create workout object
        const workoutData = {
          title: workoutTitle,
          date: workoutDateTime,
          duration: Number.parseInt(workoutDuration),
          template: workoutTemplate || null,
          notes: workoutNotes || null,
          reminder: workoutReminder,
          reminderTime: Number.parseInt(reminderTime),
          completed: false,
          category: getCategoryFromTemplate(workoutTemplate),
        }
  
        try {
          // Show loading state
          const submitBtn = scheduleWorkoutForm.querySelector('button[type="submit"]')
          const originalBtnText = submitBtn.innerHTML
          submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...'
          submitBtn.disabled = true
  
          // Save workout to Firestore
          await saveScheduledWorkout(workoutData)
  
          // Close modal
          closeScheduleModal()
  
          // Reload workouts and render calendar
          await loadScheduledWorkouts()
          renderCalendar()
  
          // Reset button
          submitBtn.innerHTML = originalBtnText
          submitBtn.disabled = false
        } catch (error) {
          console.error("Error scheduling workout:", error)
  
          // Show error message
          errorElement.textContent = "Error scheduling workout. Please try again."
          errorElement.classList.add("show")
  
          // Reset button
          const submitBtn = scheduleWorkoutForm.querySelector('button[type="submit"]')
          submitBtn.innerHTML = "Save Workout"
          submitBtn.disabled = false
        }
      })
    }
  
    // Load scheduled workouts from Firestore
    async function loadScheduledWorkouts() {
      try {
        const user = window.getCurrentUser()
        if (!user) throw new Error("No user signed in")
  
        // Get workouts from Firestore
        const querySnapshot = await firebase
          .firestore()
          .collection("scheduledWorkouts")
          .where("userId", "==", user.uid)
          .get()
  
        scheduledWorkouts = []
  
        querySnapshot.forEach((doc) => {
          const workout = {
            id: doc.id,
            ...doc.data(),
            date: doc.data().date.toDate(), // Convert Firestore timestamp to JS Date
          }
          scheduledWorkouts.push(workout)
        })
      } catch (error) {
        console.error("Error loading scheduled workouts:", error)
        scheduledWorkouts = []
      }
    }
  
    // Save scheduled workout to Firestore
    async function saveScheduledWorkout(workoutData) {
      return new Promise((resolve, reject) => {
        const user = window.getCurrentUser()
        if (!user) {
          reject(new Error("No user signed in"))
          return
        }
  
        // Add user ID to workout data
        workoutData.userId = user.uid
  
        // Add workout to Firestore
        firebase
          .firestore()
          .collection("scheduledWorkouts")
          .add(workoutData)
          .then((docRef) => {
            resolve(docRef.id)
          })
          .catch((error) => {
            console.error("Error saving scheduled workout:", error)
            reject(error)
          })
      })
    }
  
    // Render calendar based on current view
    function renderCalendar() {
      updateCurrentMonthDisplay()
  
      switch (currentView) {
        case "month":
          renderMonthView()
          break
        case "week":
          renderWeekView()
          break
        case "day":
          renderDayView()
          break
        default:
          renderMonthView()
      }
    }
  
    // Update current month display
    function updateCurrentMonthDisplay() {
      const options = { month: "long", year: "numeric" }
      currentMonthElement.textContent = currentDate.toLocaleDateString("en-US", options)
    }
  
    // Set active view
    function setActiveView(view) {
      currentView = view
  
      // Update active button
      monthViewButton.classList.toggle("active", view === "month")
      monthViewButton.classList.toggle("btn-primary", view === "month")
      monthViewButton.classList.toggle("btn-outline", view !== "month")
  
      weekViewButton.classList.toggle("active", view === "week")
      weekViewButton.classList.toggle("btn-primary", view === "week")
      weekViewButton.classList.toggle("btn-outline", view !== "week")
  
      dayViewButton.classList.toggle("active", view === "day")
      dayViewButton.classList.toggle("btn-primary", view === "day")
      dayViewButton.classList.toggle("btn-outline", view !== "day")
  
      // Render calendar with new view
      renderCalendar()
    }
  
    // Render month view
    function renderMonthView() {
      calendarGrid.innerHTML = ""
  
      const year = currentDate.getFullYear()
      const month = currentDate.getMonth()
  
      // Get first day of month and last day of month
      const firstDay = new Date(year, month, 1)
      const lastDay = new Date(year, month + 1, 0)
  
      // Get day of week for first day (0 = Sunday, 6 = Saturday)
      const firstDayOfWeek = firstDay.getDay()
  
      // Get total days in month
      const totalDays = lastDay.getDate()
  
      // Get total days from previous month to show
      const prevMonthDays = firstDayOfWeek
  
      // Get last day of previous month
      const prevMonthLastDay = new Date(year, month, 0).getDate()
  
      // Get total days from next month to show
      const nextMonthDays = 42 - (prevMonthDays + totalDays) // 42 = 6 rows * 7 days
  
      // Current date for highlighting today
      const today = new Date()
      const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month
  
      // Render previous month days
      for (let i = 0; i < prevMonthDays; i++) {
        const day = prevMonthLastDay - prevMonthDays + i + 1
        const date = new Date(year, month - 1, day)
  
        const dayElement = createDayElement(date, "other-month")
        calendarGrid.appendChild(dayElement)
      }
  
      // Render current month days
      for (let i = 1; i <= totalDays; i++) {
        const date = new Date(year, month, i)
        const isToday = isCurrentMonth && today.getDate() === i
  
        const dayElement = createDayElement(date, isToday ? "today" : "")
        calendarGrid.appendChild(dayElement)
      }
  
      // Render next month days
      for (let i = 1; i <= nextMonthDays; i++) {
        const date = new Date(year, month + 1, i)
  
        const dayElement = createDayElement(date, "other-month")
        calendarGrid.appendChild(dayElement)
      }
    }
  
    // Render week view
    function renderWeekView() {
      calendarGrid.innerHTML = ""
  
      // Get current week's Sunday
      const currentDay = currentDate.getDay() // 0 = Sunday, 6 = Saturday
      const sunday = new Date(currentDate)
      sunday.setDate(currentDate.getDate() - currentDay)
  
      // Current date for highlighting today
      const today = new Date()
  
      // Render week days
      for (let i = 0; i < 7; i++) {
        const date = new Date(sunday)
        date.setDate(sunday.getDate() + i)
  
        const isToday =
          date.getFullYear() === today.getFullYear() &&
          date.getMonth() === today.getMonth() &&
          date.getDate() === today.getDate()
  
        const dayElement = createDayElement(date, isToday ? "today" : "")
        calendarGrid.appendChild(dayElement)
      }
    }
  
    // Render day view
    function renderDayView() {
      calendarGrid.innerHTML = ""
  
      // Current date for highlighting today
      const today = new Date()
      const isToday =
        currentDate.getFullYear() === today.getFullYear() &&
        currentDate.getMonth() === today.getMonth() &&
        currentDate.getDate() === today.getDate()
  
      const dayElement = createDayElement(currentDate, isToday ? "today" : "")
      dayElement.style.minHeight = "400px" // Make day view taller
      calendarGrid.appendChild(dayElement)
    }
  
    // Create day element
    function createDayElement(date, className) {
      const dayElement = document.createElement("div")
      dayElement.className = `calendar-day ${className}`
      dayElement.dataset.date = formatDate(date)
  
      const dayNumber = document.createElement("div")
      dayNumber.className = "day-number"
      dayNumber.textContent = date.getDate()
      dayElement.appendChild(dayNumber)
  
      const dayEvents = document.createElement("div")
      dayEvents.className = "day-events"
  
      // Add scheduled workouts for this day
      const dayWorkouts = scheduledWorkouts.filter((workout) => {
        return (
          workout.date.getFullYear() === date.getFullYear() &&
          workout.date.getMonth() === date.getMonth() &&
          workout.date.getDate() === date.getDate()
        )
      })
  
      dayWorkouts.forEach((workout) => {
        const event = document.createElement("div")
        event.className = `event ${workout.category || ""}`
        event.textContent = `${formatTime(workout.date)} ${workout.title}`
        event.dataset.id = workout.id
        event.addEventListener("click", () => viewWorkoutDetails(workout))
        dayEvents.appendChild(event)
      })
  
      dayElement.appendChild(dayEvents)
  
      // Add click event to schedule workout on this day
      dayElement.addEventListener("click", (e) => {
        // Only trigger if clicking on the day itself, not on an event
        if (!e.target.closest(".event")) {
          openScheduleModal(date)
        }
      })
  
      return dayElement
    }
  
    // Open schedule modal
    function openScheduleModal(date) {
      // Reset form
      scheduleWorkoutForm.reset()
  
      // Set default date and time
      const dateInput = document.getElementById("workout-date")
      const timeInput = document.getElementById("workout-time")
  
      if (date) {
        dateInput.value = formatDate(date)
      } else {
        // Default to tomorrow
        const tomorrow = new Date()
        tomorrow.setDate(tomorrow.getDate() + 1)
        dateInput.value = formatDate(tomorrow)
      }
  
      // Default time to 9:00 AM
      timeInput.value = "09:00"
  
      // Clear error message
      const errorElement = document.getElementById("schedule-error")
      errorElement.textContent = ""
      errorElement.classList.remove("show")
  
      // Show modal
      scheduleModal.classList.add("show")
    }
  
    // Close schedule modal
    function closeScheduleModal() {
      scheduleModal.classList.remove("show")
    }
  
    // View workout details
    function viewWorkoutDetails(workout) {
      // In a real app, this would open a modal with workout details
      alert(`Workout: ${workout.title}\nDate: ${workout.date.toLocaleString()}\nDuration: ${workout.duration} minutes`)
  
      // For now, we'll just log the workout details to the console
      console.log("Workout details:", workout)
    }
  
    // Helper function to format date for input fields
    function formatDate(date) {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, "0")
      const day = String(date.getDate()).padStart(2, "0")
      return `${year}-${month}-${day}`
    }
  
    // Helper function to format time
    function formatTime(date) {
      const hours = date.getHours()
      const minutes = String(date.getMinutes()).padStart(2, "0")
      const ampm = hours >= 12 ? "PM" : "AM"
      const formattedHours = hours % 12 || 12
      return `${formattedHours}:${minutes} ${ampm}`
    }
  
    // Helper function to get category from template
    function getCategoryFromTemplate(template) {
      switch (template) {
        case "upper-body":
        case "push-day":
        case "pull-day":
          return "strength"
        case "lower-body":
          return "strength"
        case "full-body":
          return "strength"
        default:
          return ""
      }
    }
  })
  
  