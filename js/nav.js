// Navigation menu update based on authentication state
document.addEventListener('DOMContentLoaded', () => {
  // Get navigation elements
  const authButtons = document.querySelectorAll('.auth-btn');
  const userMenuItem = document.querySelector('.user-menu-item');
  const userAvatar = document.querySelector('.user-avatar');
  const userName = document.querySelector('.user-name');
  const userDropdown = document.querySelector('.user-dropdown');
  const signOutBtn = document.getElementById('sign-out-btn');
  const settingsLink = document.querySelector('.user-dropdown a[href="settings.html"]');

  // Function to update navigation based on auth state
  function updateNavigation(user) {
    if (user) {
      // User is signed in
      authButtons.forEach(btn => btn.style.display = 'none');
      userMenuItem.style.display = 'block';
      
      // Update user profile information
      const displayName = user.displayName || user.email.split('@')[0];
      const initials = displayName.split(' ').map(n => n[0]).join('').toUpperCase();
      
      if (userAvatar) userAvatar.textContent = initials;
      if (userName) userName.textContent = displayName;
      
      // Try to get additional user data from Firestore
      try {
        firebase.firestore().collection("users").doc(user.uid).get()
          .then(doc => {
            if (doc.exists) {
              const userData = doc.data();
              // Handle both 'fullname' and 'fullName' field names
              const fullName = userData.fullName || userData.fullname;
              
              if (fullName) {
                if (userName) userName.textContent = fullName;
                if (userAvatar) {
                  const userInitials = fullName
                    .split(" ")
                    .map(n => n[0])
                    .join("")
                    .toUpperCase();
                  userAvatar.textContent = userInitials;
                }
              }
            }
          })
          .catch(error => {
            console.error("Error getting user data:", error);
          });
      } catch (error) {
        console.error("Error accessing Firestore:", error);
      }
    } else {
      // User is signed out
      authButtons.forEach(btn => btn.style.display = 'block');
      userMenuItem.style.display = 'none';
    }
  }

  // Toggle dropdown menu
  if (userMenuItem) {
    userMenuItem.addEventListener('click', (e) => {
      // Only toggle if clicking on the user profile area, not on dropdown links
      if (!e.target.closest('.user-dropdown')) {
        userDropdown.classList.toggle('show');
      }
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (!userMenuItem.contains(e.target)) {
        userDropdown.classList.remove('show');
      }
    });
  }

  // Handle settings link click
  if (settingsLink) {
    settingsLink.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = 'profile.html';
    });
  }

  // Listen for auth state changes
  firebase.auth().onAuthStateChanged((user) => {
    updateNavigation(user);
  });

  // Handle sign out
  if (signOutBtn) {
    signOutBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      try {
        await firebase.auth().signOut();
        window.location.href = 'index.html';
      } catch (error) {
        console.error('Error signing out:', error);
      }
    });
  }
}); 