document.addEventListener("DOMContentLoaded", async () => {
  // Check if user is authenticated
  firebase.auth().onAuthStateChanged(async (user) => {
    if (!user) {
      window.location.href = "signin.html?redirect=profile.html";
      return;
    }

    // Load user data
    try {
      const userData = await getUserData(user.uid);
      
      // If user data is empty or doesn't have required fields, create default data
      if (!userData || !userData.fullName) {
        const defaultData = {
          email: user.email,
          fullName: user.displayName || user.email.split('@')[0],
          firstName: user.displayName ? user.displayName.split(' ')[0] : '',
          lastName: user.displayName ? user.displayName.split(' ').slice(1).join(' ') : '',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        
        await firebase.firestore().collection("users").doc(user.uid).set(defaultData);
        populateProfileData(defaultData);
        updateNavigationMenu(defaultData);
      } else {
        populateProfileData(userData);
        updateNavigationMenu(userData);
      }
    } catch (error) {
      console.error("Error loading profile data:", error);
      // Show error message to user
      const profileName = document.getElementById("profile-name");
      if (profileName) {
        profileName.textContent = "Error loading profile";
      }
    }
  });

  // Tab switching
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanes = document.querySelectorAll(".tab-pane");

  if (tabButtons.length > 0 && tabPanes.length > 0) {
    tabButtons.forEach((button) => {
      button.addEventListener("click", function () {
        // Remove active class from all buttons and panes
        tabButtons.forEach((btn) => btn.classList.remove("active"));
        tabPanes.forEach((pane) => pane.classList.remove("active"));

        // Add active class to clicked button
        this.classList.add("active");

        // Show corresponding tab pane
        const tabId = this.dataset.tab;
        const tabPane = document.getElementById(tabId);

        if (tabPane) {
          tabPane.classList.add("active");
        }
      });
    });
  }

  // Personal info form submission
  const personalForm = document.getElementById("personal-form");

  if (personalForm) {
    personalForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const firstName = document.getElementById("first-name").value;
      const lastName = document.getElementById("last-name").value;
      const phone = document.getElementById("phone").value;
      const birthdate = document.getElementById("birthdate").value;
      const bio = document.getElementById("bio").value;

      try {
        const user = firebase.auth().currentUser;
        if (!user) {
          throw new Error("User not authenticated");
        }

        const fullName = `${firstName} ${lastName}`;
        
        // Update user data in Firestore
        await updateUserData(user.uid, {
          firstName: firstName,
          lastName: lastName,
          fullName: fullName,
          phone: phone,
          birthdate: birthdate,
          bio: bio,
          updatedAt: new Date(),
        });

        // Update display name in Firebase Auth
        await user.updateProfile({
          displayName: fullName
        });
        
        // Update navigation menu
        updateNavigationMenu({
          fullName: fullName,
          firstName: firstName,
          lastName: lastName
        });
        
        // Update profile display
        const profileName = document.getElementById("profile-name");
        if (profileName) {
          profileName.textContent = fullName;
        }
        
        // Update avatar initials
        const avatarPlaceholder = document.querySelector(".avatar-placeholder");
        if (avatarPlaceholder) {
          const initials = fullName
            .split(" ")
            .map(n => n[0])
            .join("")
            .toUpperCase();
          avatarPlaceholder.textContent = initials;
        }

        alert("Personal information updated successfully!");
      } catch (error) {
        alert("Error updating profile: " + (error.message || "Please try again."));
      }
    });
  }

  // Fitness profile form submission
  const fitnessForm = document.getElementById("fitness-form");

  if (fitnessForm) {
    fitnessForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const height = document.getElementById("height").value;
      const weight = document.getElementById("weight").value;

      // Get selected fitness level
      let fitnessLevel = "beginner";
      const levelRadios = document.querySelectorAll('input[name="fitness-level"]');
      levelRadios.forEach((radio) => {
        if (radio.checked) {
          fitnessLevel = radio.value;
        }
      });

      // Get selected fitness goals
      const fitnessGoals = [];
      const goalCheckboxes = document.querySelectorAll('input[name="fitness-goals"]');
      goalCheckboxes.forEach((checkbox) => {
        if (checkbox.checked) {
          fitnessGoals.push(checkbox.value);
        }
      });

      try {
        const user = firebase.auth().currentUser;
        if (!user) {
          throw new Error("User not authenticated");
        }

        // Update user data in Firestore
        await updateUserData(user.uid, {
          height: parseFloat(height),
          weight: parseFloat(weight),
          fitnessLevel: fitnessLevel,
          fitnessGoals: fitnessGoals,
          updatedAt: new Date(),
        });

        alert("Fitness profile updated successfully!");
      } catch (error) {
        alert("Error updating fitness profile: " + (error.message || "Please try again."));
      }
    });
  }

  // Preferences form submission
  const preferencesForm = document.getElementById("preferences-form");

  if (preferencesForm) {
    preferencesForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const units = document.getElementById("units").value;
      const theme = document.getElementById("theme").value;

      // Get notification preferences
      const notifications = {
        workoutReminders: document.querySelector('input[name="workout-reminders"]').checked,
        goalAchievements: document.querySelector('input[name="goal-achievements"]').checked,
        weeklyReports: document.querySelector('input[name="weekly-reports"]').checked,
        newFeatures: document.querySelector('input[name="new-features"]').checked,
      };

      try {
        const user = firebase.auth().currentUser;
        if (!user) {
          throw new Error("User not authenticated");
        }

        // Update user data in Firestore
        await updateUserData(user.uid, {
          units: units,
          theme: theme,
          notifications: notifications,
          updatedAt: new Date(),
        });

        alert("Preferences updated successfully!");
      } catch (error) {
        alert("Error updating preferences: " + (error.message || "Please try again."));
      }
    });
  }

  // Security form submission
  const securityForm = document.getElementById("security-form");

  if (securityForm) {
    securityForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const currentPassword = document.getElementById("current-password").value;
      const newPassword = document.getElementById("new-password").value;
      const confirmPassword = document.getElementById("confirm-password").value;

      // Clear previous error messages
      const authError = document.getElementById("auth-error");
      if (authError) {
        authError.textContent = "";
      }

      // Validate passwords
      if (newPassword !== confirmPassword) {
        if (authError) {
          authError.textContent = "New passwords do not match.";
        }
        return;
      }

      try {
        const user = firebase.auth().currentUser;
        if (!user) {
          throw new Error("User not authenticated");
        }

        // Reauthenticate user before changing password
        const credential = firebase.auth.EmailAuthProvider.credential(
          user.email,
          currentPassword
        );
        await user.reauthenticateWithCredential(credential);

        // Update password
        await user.updatePassword(newPassword);

        // Clear form
        securityForm.reset();

        alert("Password updated successfully!");
      } catch (error) {
        if (authError) {
          authError.textContent = "Error: " + (error.message || "Please check your current password and try again.");
        }
      }
    });
  }

  // Delete account button
  const deleteAccountBtn = document.getElementById("delete-account-btn");

  if (deleteAccountBtn) {
    deleteAccountBtn.addEventListener("click", async () => {
      if (confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
        try {
          const user = firebase.auth().currentUser;
          if (!user) {
            throw new Error("User not authenticated");
          }

          // Delete user data from Firestore
          await firebase.firestore().collection("users").doc(user.uid).delete();

          // Delete user account
          await user.delete();

          // Redirect to home page
          window.location.href = "index.html";
        } catch (error) {
          alert("Error deleting account: " + (error.message || "Please try again."));
        }
      }
    });
  }
});

// Function to get user data from Firestore
async function getUserData(userId) {
  try {
    const userDoc = await firebase.firestore().collection("users").doc(userId).get();
    
    if (userDoc.exists) {
      const userData = userDoc.data();
      
      // Handle both 'fullname' and 'fullName' field names for backward compatibility
      if (userData.fullname && !userData.fullName) {
        userData.fullName = userData.fullname;
        
        // Update the document to use the correct field name
        await firebase.firestore().collection("users").doc(userId).update({
          fullName: userData.fullname
        });
      }
      
      return userData;
    } else {
      // If user document doesn't exist, return null
      // The calling function will handle creating the document
      return null;
    }
  } catch (error) {
    console.error("Error getting user data:", error);
    return null;
  }
}

// Function to update user data in Firestore
async function updateUserData(userId, data) {
  await firebase.firestore().collection("users").doc(userId).update(data);
}

// Function to update navigation menu with user data
function updateNavigationMenu(userData) {
  const userAvatar = document.querySelector('.user-avatar');
  const userName = document.querySelector('.user-name');
  
  if (userData.fullName) {
    // Update user name in navigation
    if (userName) {
      userName.textContent = userData.fullName;
    }
    
    // Update avatar initials
    if (userAvatar) {
      const initials = userData.fullName
        .split(" ")
        .map(n => n[0])
        .join("")
        .toUpperCase();
      userAvatar.textContent = initials;
    }
  }
}

// Function to populate profile data
function populateProfileData(userData) {
  if (!userData) {
    console.error("No user data provided to populateProfileData");
    return;
  }

  // Update profile header
  const profileName = document.getElementById("profile-name");
  if (profileName) {
    profileName.textContent = userData.fullName || "User";
  }

  // Update member since date
  const memberSince = document.getElementById("member-since");
  if (memberSince && userData.createdAt) {
    const date = userData.createdAt.toDate ? userData.createdAt.toDate() : new Date(userData.createdAt);
    const options = { year: 'numeric', month: 'long' };
    memberSince.textContent = date.toLocaleDateString(undefined, options);
  } else if (memberSince) {
    memberSince.textContent = "Recently";
  }

  // Update avatar
  const avatarPlaceholder = document.querySelector(".avatar-placeholder");
  if (avatarPlaceholder && userData.fullName) {
    const initials = userData.fullName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
    avatarPlaceholder.textContent = initials;
  } else if (avatarPlaceholder) {
    avatarPlaceholder.textContent = "U";
  }

  // Update personal info form
  if (userData.firstName) {
    document.getElementById("first-name").value = userData.firstName;
  }
  if (userData.lastName) {
    document.getElementById("last-name").value = userData.lastName;
  }
  if (userData.email) {
    document.getElementById("email").value = userData.email;
  }
  if (userData.phone) {
    document.getElementById("phone").value = userData.phone;
  }
  if (userData.birthdate) {
    document.getElementById("birthdate").value = userData.birthdate;
  }
  if (userData.bio) {
    document.getElementById("bio").value = userData.bio;
  }

  // Update fitness profile form
  if (userData.height) {
    document.getElementById("height").value = userData.height;
  }
  if (userData.weight) {
    document.getElementById("weight").value = userData.weight;
  }
  if (userData.fitnessLevel) {
    const levelRadios = document.querySelectorAll('input[name="fitness-level"]');
    levelRadios.forEach((radio) => {
      if (radio.value === userData.fitnessLevel) {
        radio.checked = true;
      }
    });
  }
  if (userData.fitnessGoals && userData.fitnessGoals.length > 0) {
    const goalCheckboxes = document.querySelectorAll('input[name="fitness-goals"]');
    goalCheckboxes.forEach((checkbox) => {
      if (userData.fitnessGoals.includes(checkbox.value)) {
        checkbox.checked = true;
      }
    });
  }

  // Update preferences form
  if (userData.units) {
    document.getElementById("units").value = userData.units;
  }
  if (userData.theme) {
    document.getElementById("theme").value = userData.theme;
  }
  if (userData.notifications) {
    if (userData.notifications.workoutReminders !== undefined) {
      document.querySelector('input[name="workout-reminders"]').checked = userData.notifications.workoutReminders;
    }
    if (userData.notifications.goalAchievements !== undefined) {
      document.querySelector('input[name="goal-achievements"]').checked = userData.notifications.goalAchievements;
    }
    if (userData.notifications.weeklyReports !== undefined) {
      document.querySelector('input[name="weekly-reports"]').checked = userData.notifications.weeklyReports;
    }
    if (userData.notifications.newFeatures !== undefined) {
      document.querySelector('input[name="new-features"]').checked = userData.notifications.newFeatures;
    }
  }
}

