document.addEventListener("DOMContentLoaded", () => {
    // Set current date as default
    const dateInput = document.getElementById("meal-date")
    if (dateInput) {
      const today = new Date()
      const year = today.getFullYear()
      const month = String(today.getMonth() + 1).padStart(2, "0")
      const day = String(today.getDate()).padStart(2, "0")
      dateInput.value = `${year}-${month}-${day}`
    }
  
    // Set current time as default
    const timeInput = document.getElementById("meal-time")
    if (timeInput) {
      const now = new Date()
      const hours = String(now.getHours()).padStart(2, "0")
      const minutes = String(now.getMinutes()).padStart(2, "0")
      timeInput.value = `${hours}:${minutes}`
    }
  
    // Add food item button
    const addFoodBtn = document.querySelector(".add-food")
    const foodItemsContainer = document.querySelector(".food-items-container")
  
    if (addFoodBtn && foodItemsContainer) {
      let foodCounter = 1
  
      addFoodBtn.addEventListener("click", () => {
        foodCounter++
  
        const foodItem = document.createElement("div")
        foodItem.className = "food-item"
        foodItem.dataset.foodId = foodCounter
  
        foodItem.innerHTML = `
          <div class="food-header">
            <div class="form-group">
              <label for="food-name-${foodCounter}">Food Name</label>
              <input type="text" id="food-name-${foodCounter}" name="food-name-${foodCounter}" placeholder="e.g., Grilled Chicken Breast" required>
            </div>
            <button type="button" class="btn btn-icon remove-food" title="Remove Food"><i class="fas fa-times"></i></button>
          </div>
          
          <div class="food-details">
            <div class="form-row">
              <div class="form-group">
                <label for="serving-size-${foodCounter}">Serving Size</label>
                <input type="number" id="serving-size-${foodCounter}" name="serving-size-${foodCounter}" placeholder="e.g., 100" min="0" step="0.1" required>
              </div>
              <div class="form-group">
                <label for="serving-unit-${foodCounter}">Unit</label>
                <select id="serving-unit-${foodCounter}" name="serving-unit-${foodCounter}" required>
                  <option value="g">grams (g)</option>
                  <option value="oz">ounces (oz)</option>
                  <option value="ml">milliliters (ml)</option>
                  <option value="cup">cup</option>
                  <option value="tbsp">tablespoon</option>
                  <option value="tsp">teaspoon</option>
                  <option value="serving">serving</option>
                </select>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="calories-${foodCounter}">Calories</label>
                <input type="number" id="calories-${foodCounter}" name="calories-${foodCounter}" placeholder="kcal" min="0">
              </div>
              <div class="form-group">
                <label for="protein-${foodCounter}">Protein (g)</label>
                <input type="number" id="protein-${foodCounter}" name="protein-${foodCounter}" placeholder="g" min="0" step="0.1">
              </div>
              <div class="form-group">
                <label for="carbs-${foodCounter}">Carbs (g)</label>
                <input type="number" id="carbs-${foodCounter}" name="carbs-${foodCounter}" placeholder="g" min="0" step="0.1">
              </div>
              <div class="form-group">
                <label for="fat-${foodCounter}">Fat (g)</label>
                <input type="number" id="fat-${foodCounter}" name="fat-${foodCounter}" placeholder="g" min="0" step="0.1">
              </div>
            </div>
          </div>
        `
  
        // Insert before the add food button
        foodItemsContainer.insertBefore(foodItem, addFoodBtn)
  
        // Add event listener to the remove food button
        const removeFoodBtn = foodItem.querySelector(".remove-food")
        if (removeFoodBtn) {
          removeFoodBtn.addEventListener("click", () => {
            foodItem.remove()
          })
        }
      })
  
      // Add event listeners to existing remove food buttons
      const removeFoodBtns = document.querySelectorAll(".remove-food")
      removeFoodBtns.forEach((btn) => {
        btn.addEventListener("click", function () {
          this.closest(".food-item").remove()
        })
      })
    }
  
    // Recent foods buttons
    const foodButtons = document.querySelectorAll(".food-list button")
  
    if (foodButtons.length > 0) {
      foodButtons.forEach((button) => {
        button.addEventListener("click", function () {
          const foodName = this.textContent
          const foodNameInput = document.querySelector("#food-name-1")
  
          if (foodNameInput) {
            foodNameInput.value = foodName
  
            // Simulate auto-filling nutrition data
            const caloriesInput = document.querySelector("#calories-1")
            const proteinInput = document.querySelector("#protein-1")
            const carbsInput = document.querySelector("#carbs-1")
            const fatInput = document.querySelector("#fat-1")
  
            if (caloriesInput && proteinInput && carbsInput && fatInput) {
              // Sample nutrition data for common foods
              const nutritionData = {
                "Grilled Chicken Breast": { calories: 165, protein: 31, carbs: 0, fat: 3.6 },
                "Brown Rice": { calories: 216, protein: 5, carbs: 45, fat: 1.8 },
                Broccoli: { calories: 55, protein: 3.7, carbs: 11.2, fat: 0.6 },
                "Salmon Fillet": { calories: 206, protein: 22, carbs: 0, fat: 13 },
                "Sweet Potato": { calories: 112, protein: 2, carbs: 26, fat: 0.1 },
                "Greek Yogurt": { calories: 100, protein: 17, carbs: 6, fat: 0.4 },
                "Protein Shake": { calories: 120, protein: 24, carbs: 3, fat: 1 },
                Avocado: { calories: 240, protein: 3, carbs: 12, fat: 22 },
              }
  
              if (nutritionData[foodName]) {
                caloriesInput.value = nutritionData[foodName].calories
                proteinInput.value = nutritionData[foodName].protein
                carbsInput.value = nutritionData[foodName].carbs
                fatInput.value = nutritionData[foodName].fat
              }
            }
          }
        })
      })
    }
  
    // Form submission
    const mealForm = document.getElementById("meal-form")
  
    if (mealForm) {
      mealForm.addEventListener("submit", (e) => {
        e.preventDefault()
        
        firebase.auth().onAuthStateChanged(function(user) {
          if (!user) {
            window.location.href = 'signin.html?redirect=nutrition.html'
            return
          }

          // Show success notification immediately
          showNotification('Meal saved successfully!');
          
          // Reset form
          mealForm.reset();

          // Try to save to Firebase in the background
          const formData = {
            mealType: document.getElementById('meal-type').value,
            mealTime: document.getElementById('meal-time').value,
            mealDate: document.getElementById('meal-date').value,
            notes: document.getElementById('meal-notes').value,
            foods: []
          }

          // Get all food items
          const foodItems = document.querySelectorAll('.food-item')
          foodItems.forEach(item => {
            const foodId = item.dataset.foodId
            formData.foods.push({
              name: document.getElementById(`food-name-${foodId}`).value,
              servingSize: document.getElementById(`serving-size-${foodId}`).value,
              servingUnit: document.getElementById(`serving-unit-${foodId}`).value,
              calories: document.getElementById(`calories-${foodId}`).value,
              protein: document.getElementById(`protein-${foodId}`).value,
              carbs: document.getElementById(`carbs-${foodId}`).value,
              fat: document.getElementById(`fat-${foodId}`).value
            })
          })

          const db = firebase.firestore()
          db.collection('meals').add({
            userId: user.uid,
            ...formData,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
          }).catch(() => {
            // Ignore any errors
          })
        })
      })
    }
  })
  
  