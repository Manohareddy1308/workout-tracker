function showSuccessMessage(type) {
  // Create overlay and message elements
  const overlay = document.createElement('div');
  overlay.className = 'success-overlay';
  
  const message = document.createElement('div');
  message.className = 'success-message';
  
  // Set content based on type
  let title, text;
  if (type === 'tracker') {
    title = 'Workout Saved Successfully!';
    text = 'Your workout has been saved to your profile. Keep up the great work!';
  } else if (type === 'nutrition') {
    title = 'Meal Saved Successfully!';
    text = 'Your meal has been logged and added to your nutrition tracker.';
  }
  
  // Create message content
  message.innerHTML = `
    <div class="success-icon">
      <i class="fas fa-check"></i>
    </div>
    <h2 class="success-title">${title}</h2>
    <p class="success-text">${text}</p>
    <button class="success-button" onclick="closeSuccessMessage()">Continue</button>
  `;
  
  // Add elements to the page
  overlay.appendChild(message);
  document.body.appendChild(overlay);
  
  // Show the message with animation
  setTimeout(() => {
    overlay.classList.add('active');
  }, 100);
}

function closeSuccessMessage() {
  const overlay = document.querySelector('.success-overlay');
  if (overlay) {
    overlay.classList.remove('active');
    setTimeout(() => {
      overlay.remove();
    }, 300);
  }
}

// Close message when clicking outside
document.addEventListener('click', (e) => {
  const overlay = document.querySelector('.success-overlay');
  if (overlay && e.target === overlay) {
    closeSuccessMessage();
  }
}); 