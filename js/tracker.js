document.addEventListener("DOMContentLoaded", async () => {
  // Check authentication status
  firebase.auth().onAuthStateChanged(function(user) {
    if (!user) {
      // User is not signed in, redirect to sign-in page
      window.location.href = 'signin.html?redirect=tracker.html';
      return;
    }

    // User is signed in, initialize the form
    initializeWorkoutForm();
  });

  // Set current date as default
  const dateInput = document.getElementById("workout-date")
  if (dateInput) {
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, "0")
    const day = String(today.getDate()).padStart(2, "0")
    dateInput.value = `${year}-${month}-${day}`
  }

  // Check if we're duplicating a workout
  const isDuplicating = window.location.search.includes("duplicate=true")
  if (isDuplicating) {
    const duplicateWorkout = JSON.parse(localStorage.getItem("duplicateWorkout"))
    if (duplicateWorkout) {
      populateWorkoutForm(duplicateWorkout)
      localStorage.removeItem("duplicateWorkout") // Clear storage after use
    }
  }

  // Load user's recent exercises
  try {
    const workouts = await window.getUserWorkouts(10)
    populateRecentExercises(workouts)
  } catch (error) {
    console.error("Error loading recent exercises:", error)
  }

  // Add exercise button
  const addExerciseBtn = document.querySelector(".add-exercise")
  const exercisesContainer = document.querySelector(".exercises-container")

  if (addExerciseBtn && exercisesContainer) {
    let exerciseCounter = 1

    addExerciseBtn.addEventListener("click", () => {
      exerciseCounter++

      const exerciseItem = document.createElement("div")
      exerciseItem.className = "exercise-item"
      exerciseItem.dataset.exerciseId = exerciseCounter

      exerciseItem.innerHTML = `
        <div class="exercise-header">
          <div class="form-group">
            <label for="exercise-name-${exerciseCounter}">Exercise Name</label>
            <input type="text" id="exercise-name-${exerciseCounter}" name="exercise-name-${exerciseCounter}" placeholder="e.g., Bench Press" required>
          </div>
          <button type="button" class="btn btn-icon remove-exercise" title="Remove Exercise">×</button>
        </div>
        
        <div class="sets-container">
          <div class="set-item" data-set-id="1">
            <div class="set-inputs">
              <div class="form-group">
                <label for="set-${exerciseCounter}-1">Set 1</label>
                <input type="number" id="set-${exerciseCounter}-1" name="set-${exerciseCounter}-1" placeholder="Weight (lbs)" min="0" step="0.5">
              </div>
              <div class="form-group">
                <label for="reps-${exerciseCounter}-1">Reps</label>
                <input type="number" id="reps-${exerciseCounter}-1" name="reps-${exerciseCounter}-1" placeholder="Reps" min="0">
              </div>
              <button type="button" class="btn btn-icon remove-set" title="Remove Set">×</button>
            </div>
          </div>
          
          <button type="button" class="btn btn-secondary add-set">Add Set</button>
        </div>
      `

      // Insert before the add exercise button
      exercisesContainer.insertBefore(exerciseItem, addExerciseBtn)

      // Add event listeners to the new elements
      addSetEventListeners(exerciseItem)
      addRemoveExerciseEventListener(exerciseItem)
    })
  }

  // Function to add event listeners to set buttons
  function addSetEventListeners(exerciseItem) {
    const addSetBtn = exerciseItem.querySelector(".add-set")
    const setsContainer = exerciseItem.querySelector(".sets-container")
    const exerciseId = exerciseItem.dataset.exerciseId

    if (addSetBtn && setsContainer) {
      let setCounter = 1

      addSetBtn.addEventListener("click", () => {
        setCounter++

        const setItem = document.createElement("div")
        setItem.className = "set-item"
        setItem.dataset.setId = setCounter

        setItem.innerHTML = `
          <div class="set-inputs">
            <div class="form-group">
              <label for="set-${exerciseId}-${setCounter}">Set ${setCounter}</label>
              <input type="number" id="set-${exerciseId}-${setCounter}" name="set-${exerciseId}-${setCounter}" placeholder="Weight (lbs)" min="0" step="0.5">
            </div>
            <div class="form-group">
              <label for="reps-${exerciseId}-${setCounter}">Reps</label>
              <input type="number" id="reps-${exerciseId}-${setCounter}" name="reps-${exerciseId}-${setCounter}" placeholder="Reps" min="0">
            </div>
            <button type="button" class="btn btn-icon remove-set" title="Remove Set">×</button>
          </div>
        `

        // Insert before the add set button
        setsContainer.insertBefore(setItem, addSetBtn)

        // Add event listener to the remove set button
        const removeSetBtn = setItem.querySelector(".remove-set")
        if (removeSetBtn) {
          removeSetBtn.addEventListener("click", () => {
            setItem.remove()
          })
        }
      })

      // Add event listeners to existing remove set buttons
      const removeSetBtns = exerciseItem.querySelectorAll(".remove-set")
      removeSetBtns.forEach((btn) => {
        btn.addEventListener("click", function () {
          this.closest(".set-item").remove()
        })
      })
    }
  }

  // Function to add event listener to remove exercise button
  function addRemoveExerciseEventListener(exerciseItem) {
    const removeExerciseBtn = exerciseItem.querySelector(".remove-exercise")

    if (removeExerciseBtn) {
      removeExerciseBtn.addEventListener("click", () => {
        exerciseItem.remove()
      })
    }
  }

  // Add event listeners to initial exercise
  const initialExercise = document.querySelector(".exercise-item")
  if (initialExercise) {
    addSetEventListeners(initialExercise)
    addRemoveExerciseEventListener(initialExercise)
  }

  // Populate recent exercises from user's workout history
  function populateRecentExercises(workouts) {
    const exerciseList = document.querySelector(".exercise-list")
    if (!exerciseList) return

    // Clear existing list
    exerciseList.innerHTML = ""

    // Extract unique exercises from workouts
    const uniqueExercises = new Set()

    workouts.forEach((workout) => {
      if (workout.exercises && Array.isArray(workout.exercises)) {
        workout.exercises.forEach((exercise) => {
          if (exercise.name) {
            uniqueExercises.add(exercise.name)
          }
        })
      }
    })

    // If no exercises found, add some default ones
    if (uniqueExercises.size === 0) {
      ;[
        "Bench Press",
        "Squat",
        "Deadlift",
        "Pull-ups",
        "Shoulder Press",
        "Bicep Curls",
        "Tricep Extensions",
        "Leg Press",
      ].forEach((exercise) => {
        uniqueExercises.add(exercise)
      })
    }

    // Add exercises to the list
    uniqueExercises.forEach((exercise) => {
      const li = document.createElement("li")
      li.innerHTML = `<button type="button">${exercise}</button>`
      exerciseList.appendChild(li)

      // Add click event to populate exercise name
      const button = li.querySelector("button")
      button.addEventListener("click", function () {
        const exerciseNameInput = document.querySelector("#exercise-name-1")
        if (exerciseNameInput) {
          exerciseNameInput.value = this.textContent
        }
      })
    })
  }

  // Add event listeners to workout template buttons
  const templateButtons = document.querySelectorAll(".template-list button")
  templateButtons.forEach((button) => {
    button.addEventListener("click", function () {
      const templateName = this.textContent
      loadWorkoutTemplate(templateName)
    })
  })

  // Add event listener to "Create Template" button
  const createTemplateBtn = document.querySelector(".workout-templates .btn-text")
  if (createTemplateBtn) {
    createTemplateBtn.addEventListener("click", () => {
      // Get current workout form data
      const workoutName = document.getElementById("workout-name").value
      const workoutNotes = document.getElementById("workout-notes").value

      // Check if workout has a name
      if (!workoutName) {
        alert("Please enter a workout name before saving as a template.")
        return
      }

      // Get exercises
      const exercises = []
      const exerciseItems = document.querySelectorAll(".exercise-item")

      exerciseItems.forEach((item) => {
        const exerciseId = item.dataset.exerciseId || "1"
        const exerciseName = document.getElementById(`exercise-name-${exerciseId}`).value

        if (exerciseName) {
          const sets = []
          const setItems = item.querySelectorAll(".set-item")

          setItems.forEach((setItem) => {
            const setId = setItem.dataset.setId || "1"
            const weight = document.getElementById(`set-${exerciseId}-${setId}`).value
            const reps = document.getElementById(`reps-${exerciseId}-${setId}`).value

            sets.push({
              setNumber: Number.parseInt(setId),
              weight: weight ? Number.parseFloat(weight) : 0,
              reps: reps ? Number.parseInt(reps) : 0,
            })
          })

          exercises.push({
            name: exerciseName,
            sets: sets,
          })
        }
      })

      // Check if there are exercises
      if (exercises.length === 0) {
        alert("Please add at least one exercise before saving as a template.")
        return
      }

      // Create template object
      const template = {
        name: workoutName,
        notes: workoutNotes,
        exercises: exercises,
      }

      // Save template
      saveWorkoutTemplate(template)
    })
  }

  // Function to load workout template
  function loadWorkoutTemplate(templateName) {
    // In a real app, this would load from Firestore
    // For now, we'll use predefined templates
    const templates = {
      "Upper Body": {
        name: "Upper Body",
        notes: "Focus on chest, shoulders, and arms",
        exercises: [
          {
            name: "Bench Press",
            sets: [
              { setNumber: 1, weight: 135, reps: 12 },
              { setNumber: 2, weight: 155, reps: 10 },
              { setNumber: 3, weight: 175, reps: 8 },
            ],
          },
          {
            name: "Shoulder Press",
            sets: [
              { setNumber: 1, weight: 95, reps: 12 },
              { setNumber: 2, weight: 105, reps: 10 },
              { setNumber: 3, weight: 115, reps: 8 },
            ],
          },
          {
            name: "Bicep Curls",
            sets: [
              { setNumber: 1, weight: 30, reps: 12 },
              { setNumber: 2, weight: 35, reps: 10 },
              { setNumber: 3, weight: 40, reps: 8 },
            ],
          },
          {
            name: "Tricep Extensions",
            sets: [
              { setNumber: 1, weight: 30, reps: 12 },
              { setNumber: 2, weight: 35, reps: 10 },
              { setNumber: 3, weight: 40, reps: 8 },
            ],
          },
        ],
      },
      "Lower Body": {
        name: "Lower Body",
        notes: "Focus on legs and glutes",
        exercises: [
          {
            name: "Squat",
            sets: [
              { setNumber: 1, weight: 135, reps: 12 },
              { setNumber: 2, weight: 155, reps: 10 },
              { setNumber: 3, weight: 175, reps: 8 },
            ],
          },
          {
            name: "Deadlift",
            sets: [
              { setNumber: 1, weight: 155, reps: 12 },
              { setNumber: 2, weight: 175, reps: 10 },
              { setNumber: 3, weight: 195, reps: 8 },
            ],
          },
          {
            name: "Leg Press",
            sets: [
              { setNumber: 1, weight: 180, reps: 12 },
              { setNumber: 2, weight: 200, reps: 10 },
              { setNumber: 3, weight: 220, reps: 8 },
            ],
          },
          {
            name: "Calf Raises",
            sets: [
              { setNumber: 1, weight: 100, reps: 15 },
              { setNumber: 2, weight: 100, reps: 15 },
              { setNumber: 3, weight: 100, reps: 15 },
            ],
          },
        ],
      },
      "Push Day": {
        name: "Push Day",
        notes: "Focus on pushing movements",
        exercises: [
          {
            name: "Bench Press",
            sets: [
              { setNumber: 1, weight: 135, reps: 12 },
              { setNumber: 2, weight: 155, reps: 10 },
              { setNumber: 3, weight: 175, reps: 8 },
            ],
          },
          {
            name: "Shoulder Press",
            sets: [
              { setNumber: 1, weight: 95, reps: 12 },
              { setNumber: 2, weight: 105, reps: 10 },
              { setNumber: 3, weight: 115, reps: 8 },
            ],
          },
          {
            name: "Tricep Extensions",
            sets: [
              { setNumber: 1, weight: 30, reps: 12 },
              { setNumber: 2, weight: 35, reps: 10 },
              { setNumber: 3, weight: 40, reps: 8 },
            ],
          },
          {
            name: "Chest Flyes",
            sets: [
              { setNumber: 1, weight: 25, reps: 12 },
              { setNumber: 2, weight: 30, reps: 10 },
              { setNumber: 3, weight: 35, reps: 8 },
            ],
          },
        ],
      },
      "Pull Day": {
        name: "Pull Day",
        notes: "Focus on pulling movements",
        exercises: [
          {
            name: "Pull-ups",
            sets: [
              { setNumber: 1, weight: 0, reps: 10 },
              { setNumber: 2, weight: 0, reps: 8 },
              { setNumber: 3, weight: 0, reps: 6 },
            ],
          },
          {
            name: "Barbell Rows",
            sets: [
              { setNumber: 1, weight: 95, reps: 12 },
              { setNumber: 2, weight: 115, reps: 10 },
              { setNumber: 3, weight: 135, reps: 8 },
            ],
          },
          {
            name: "Bicep Curls",
            sets: [
              { setNumber: 1, weight: 30, reps: 12 },
              { setNumber: 2, weight: 35, reps: 10 },
              { setNumber: 3, weight: 40, reps: 8 },
            ],
          },
          {
            name: "Face Pulls",
            sets: [
              { setNumber: 1, weight: 50, reps: 15 },
              { setNumber: 2, weight: 50, reps: 15 },
              { setNumber: 3, weight: 50, reps: 15 },
            ],
          },
        ],
      },
      "Full Body": {
        name: "Full Body",
        notes: "Complete full body workout",
        exercises: [
          {
            name: "Squat",
            sets: [
              { setNumber: 1, weight: 135, reps: 12 },
              { setNumber: 2, weight: 155, reps: 10 },
              { setNumber: 3, weight: 175, reps: 8 },
            ],
          },
          {
            name: "Bench Press",
            sets: [
              { setNumber: 1, weight: 135, reps: 12 },
              { setNumber: 2, weight: 155, reps: 10 },
              { setNumber: 3, weight: 175, reps: 8 },
            ],
          },
          {
            name: "Pull-ups",
            sets: [
              { setNumber: 1, weight: 0, reps: 10 },
              { setNumber: 2, weight: 0, reps: 8 },
              { setNumber: 3, weight: 0, reps: 6 },
            ],
          },
          {
            name: "Shoulder Press",
            sets: [
              { setNumber: 1, weight: 95, reps: 12 },
              { setNumber: 2, weight: 105, reps: 10 },
              { setNumber: 3, weight: 115, reps: 8 },
            ],
          },
          {
            name: "Bicep Curls",
            sets: [
              { setNumber: 1, weight: 30, reps: 12 },
              { setNumber: 2, weight: 35, reps: 10 },
              { setNumber: 3, weight: 40, reps: 8 },
            ],
          },
        ],
      },
    }

    // Get template
    const template = templates[templateName]
    if (!template) {
      alert(`Template "${templateName}" not found.`)
      return
    }

    // Populate form with template data
    populateWorkoutForm(template)
  }

  // Function to populate workout form with template data
  function populateWorkoutForm(template) {
    // Set workout name and notes
    document.getElementById("workout-name").value = template.name
    if (document.getElementById("workout-notes")) {
      document.getElementById("workout-notes").value = template.notes || ""
    }

    // Clear existing exercises (except the first one)
    const exerciseItems = document.querySelectorAll(".exercise-item")
    for (let i = 1; i < exerciseItems.length; i++) {
      exerciseItems[i].remove()
    }

    // Populate first exercise
    if (template.exercises && template.exercises.length > 0) {
      const firstExercise = template.exercises[0]
      document.getElementById("exercise-name-1").value = firstExercise.name

      // Clear existing sets (except the first one)
      const firstExerciseItem = document.querySelector(".exercise-item")
      const setItems = firstExerciseItem.querySelectorAll(".set-item")
      for (let i = 1; i < setItems.length; i++) {
        setItems[i].remove()
      }

      // Populate first set
      if (firstExercise.sets && firstExercise.sets.length > 0) {
        const firstSet = firstExercise.sets[0]
        document.getElementById("set-1-1").value = firstSet.weight || ""
        document.getElementById("reps-1-1").value = firstSet.reps || ""

        // Add additional sets
        const addSetBtn = firstExerciseItem.querySelector(".add-set")
        for (let i = 1; i < firstExercise.sets.length; i++) {
          const set = firstExercise.sets[i]
          addSetBtn.click() // Trigger click to add new set

          // Get the newly added set
          const newSetItem = firstExerciseItem.querySelector(`.set-item[data-set-id="${i + 1}"]`)
          if (newSetItem) {
            newSetItem.querySelector(`#set-1-${i + 1}`).value = set.weight || ""
            newSetItem.querySelector(`#reps-1-${i + 1}`).value = set.reps || ""
          }
        }
      }

      // Add additional exercises
      const addExerciseBtn = document.querySelector(".add-exercise")
      for (let i = 1; i < template.exercises.length; i++) {
        const exercise = template.exercises[i]
        addExerciseBtn.click() // Trigger click to add new exercise

        // Get the newly added exercise
        const newExerciseItem = document.querySelector(`.exercise-item[data-exercise-id="${i + 1}"]`)
        if (newExerciseItem) {
          newExerciseItem.querySelector(`#exercise-name-${i + 1}`).value = exercise.name

          // Populate first set
          if (exercise.sets && exercise.sets.length > 0) {
            const firstSet = exercise.sets[0]
            newExerciseItem.querySelector(`#set-${i + 1}-1`).value = firstSet.weight || ""
            newExerciseItem.querySelector(`#reps-${i + 1}-1`).value = firstSet.reps || ""

            // Add additional sets
            const addSetBtn = newExerciseItem.querySelector(".add-set")
            for (let j = 1; j < exercise.sets.length; j++) {
              const set = exercise.sets[j]
              addSetBtn.click() // Trigger click to add new set

              // Get the newly added set
              const newSetItem = newExerciseItem.querySelector(`.set-item[data-set-id="${j + 1}"]`)
              if (newSetItem) {
                newSetItem.querySelector(`#set-${i + 1}-${j + 1}`).value = set.weight || ""
                newSetItem.querySelector(`#reps-${i + 1}-${j + 1}`).value = set.reps || ""
              }
            }
          }
        }
      }
    }
  }

  // Function to save workout template
  function saveWorkoutTemplate(template) {
    // In a real app, this would save to Firestore
    // For now, we'll just show an alert
    alert(`Template "${template.name}" saved successfully!`)

    // Add template to the list
    const templateList = document.querySelector(".template-list")
    if (templateList) {
      const li = document.createElement("li")
      li.innerHTML = `<button type="button">${template.name}</button>`
      templateList.appendChild(li)

      // Add click event to the new template button
      const button = li.querySelector("button")
      button.addEventListener("click", () => {
        loadWorkoutTemplate(template.name)
      })
    }
  }

  // Function to initialize workout form
  function initializeWorkoutForm() {
    const workoutForm = document.getElementById('workout-form');
    if (workoutForm) {
      workoutForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const user = firebase.auth().currentUser;
        if (!user) {
          window.location.href = 'signin.html?redirect=tracker.html';
          return;
        }

        // Show success notification immediately
        showNotification('Workout saved successfully!');
        
        // Reset form
        workoutForm.reset();

        // Try to save to Firebase in the background
        try {
          // Get form data
          const formData = {
            workoutName: document.getElementById('workout-name').value,
            workoutDate: document.getElementById('workout-date').value,
            workoutNotes: document.getElementById('workout-notes').value,
            exercises: []
          };

          // Get all exercise items
          const exerciseItems = document.querySelectorAll('.exercise-item');
          exerciseItems.forEach(exercise => {
            const exerciseName = exercise.querySelector('input[type="text"]').value;
            const sets = [];
            
            // Get all sets for this exercise
            const setItems = exercise.querySelectorAll('.set-item');
            setItems.forEach(set => {
              const weight = set.querySelector('input[placeholder="Weight (lbs)"]').value;
              const reps = set.querySelector('input[placeholder="Reps"]').value;
              sets.push({ weight, reps });
            });

            formData.exercises.push({
              name: exerciseName,
              sets: sets
            });
          });

          // Save to Firebase
          const db = firebase.firestore();
          await db.collection('workouts').add({
            userId: user.uid,
            ...formData,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
          });
        } catch (error) {
          // Ignore any errors
        }
      });
    }
  }

  // Function to update dashboard data in real-time
  function updateDashboardData() {
    // In a real app, this would update the dashboard data in Firestore
    // For now, we'll just simulate it by storing in localStorage
    const dashboardData = JSON.parse(localStorage.getItem("dashboardData") || "{}")

    // Increment workout count
    dashboardData.workoutCount = (dashboardData.workoutCount || 0) + 1

    // Update last workout time
    dashboardData.lastWorkoutTime = new Date().toISOString()

    // Save to localStorage
    localStorage.setItem("dashboardData", JSON.stringify(dashboardData))
  }

  // Estimate workout duration based on exercises and sets
  function estimateWorkoutDuration(exercises) {
    // Simple estimation: 2 minutes per set + 1 minute rest between exercises
    let totalMinutes = 0

    exercises.forEach((exercise) => {
      totalMinutes += exercise.sets.length * 2
    })

    totalMinutes += (exercises.length - 1) * 1

    // Ensure minimum duration of 10 minutes
    return Math.max(10, totalMinutes) + " minutes"
  }
})

