function showNotification(message, type = 'success') {
  // Create overlay
  const overlay = document.createElement('div');
  overlay.className = 'notification-overlay';
  
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  
  // Create icon based on type
  const icon = document.createElement('i');
  icon.className = `notification-icon fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`;
  
  // Create message element
  const messageElement = document.createElement('p');
  messageElement.className = 'notification-message';
  messageElement.textContent = message;
  
  // Append elements
  notification.appendChild(icon);
  notification.appendChild(messageElement);
  
  // Add to document
  document.body.appendChild(overlay);
  document.body.appendChild(notification);
  
  // Remove notification after 2 seconds
  setTimeout(() => {
    notification.classList.add('hide');
    overlay.classList.add('hide');
    setTimeout(() => {
      notification.remove();
      overlay.remove();
    }, 300);
  }, 2000);
} 