// Import the Firebase SDK
import firebase from "firebase/app"
import "firebase/auth"
import "firebase/firestore"

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB0rEKEsCh3KDkJy8UTBek3WfBv_BKSYFk",
  authDomain: "royalfit-9e189.firebaseapp.com",
  projectId: "royalfit-9e189",
  storageBucket: "royalfit-9e189.firebasestorage.app",
  messagingSenderId: "193187780064",
  appId: "1:792337098703:web:73f093accdbed3f63914ba",
  measurementId: "G-G5PY8HLSG3",
}

// Initialize Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig)
}

// Initialize Firebase services
const auth = firebase.auth()
const db = firebase.firestore()

// Set persistence to LOCAL to keep user signed in
auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch((error) => {
  console.error("Error setting auth persistence:", error)
})

// Check authentication state
auth.onAuthStateChanged(async (user) => {
  const protectedPages = ["dashboard.html", "tracker.html", "nutrition.html", "profile.html"]
  const authPages = ["signin.html", "signup.html"]
  const currentPage = window.location.pathname.split("/").pop() || "index.html"

  // Update navigation menu based on auth state
  updateNavigationMenu(user)

  if (user) {
    // User is signed in
    console.log("User is signed in:", user.email)

    // Update last login time in Firestore
    try {
      await db.collection("users").doc(user.uid).update({
        lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
      })
    } catch (error) {
      console.error("Error updating last login time:", error)
    }

    // Update UI for authenticated user
    updateUIForAuthenticatedUser(user)

    // Redirect if on auth pages
    if (authPages.includes(currentPage)) {
      window.location.href = "dashboard.html"
    }
  } else {
    // User is signed out
    console.log("User is signed out")

    // Redirect to sign in if trying to access protected pages
    if (protectedPages.includes(currentPage)) {
      window.location.href = "signin.html?redirect=" + currentPage
    }
  }
})

// Update navigation menu based on authentication state
function updateNavigationMenu(user) {
  const navMenu = document.querySelector(".nav-menu")
  if (!navMenu) return

  const authButtons = navMenu.querySelectorAll(".auth-btn")
  const userMenuItems = navMenu.querySelectorAll(".user-menu-item")

  if (user) {
    // User is authenticated - hide auth buttons, show user menu
    authButtons.forEach((btn) => {
      btn.style.display = "none"
    })

    userMenuItems.forEach((item) => {
      item.style.display = "block"
    })

    // If user menu doesn't exist, create it
    if (userMenuItems.length === 0) {
      const userMenuLi = document.createElement("li")
      userMenuLi.className = "user-menu-item"
      userMenuLi.innerHTML = `
        <a href="#" id="sign-out-btn" class="user-menu">
          <div class="user-avatar">${
            user.displayName
              ? user.displayName
                  .split(" ")
                  .map((name) => name[0])
                  .join("")
              : user.email[0].toUpperCase()
          }</div>
          <span class="user-name">${user.displayName || user.email}</span>
          <i class="fas fa-sign-out-alt"></i>
        </a>
      `
      navMenu.appendChild(userMenuLi)

      // Add sign out event listener
      const signOutBtn = userMenuLi.querySelector("#sign-out-btn")
      if (signOutBtn) {
        signOutBtn.addEventListener("click", (e) => {
          e.preventDefault()
          signOutUser()
        })
      }
    }
  } else {
    // User is not authenticated - show auth buttons, hide user menu
    authButtons.forEach((btn) => {
      btn.style.display = "block"
    })

    userMenuItems.forEach((item) => {
      item.style.display = "none"
    })
  }
}

// Update UI for authenticated user
async function updateUIForAuthenticatedUser(user) {
  // Get user data from Firestore
  let userData = null
  try {
    const docSnap = await db.collection("users").doc(user.uid).get()
    if (docSnap.exists) {
      userData = docSnap.data()
    }
  } catch (error) {
    console.error("Error getting user data:", error)
  }

  // Update user greeting if on dashboard
  const userGreeting = document.getElementById("user-greeting")
  if (userGreeting) {
    const firstName = user.displayName ? user.displayName.split(" ")[0] : "there"
    userGreeting.textContent = firstName
  }

  // Update profile name if on profile page
  const profileName = document.getElementById("profile-name")
  if (profileName) {
    profileName.textContent = user.displayName || user.email
  }

  // Update user avatar and name in navigation
  const userMenus = document.querySelectorAll(".user-menu")
  userMenus.forEach((menu) => {
    const userAvatar = menu.querySelector(".user-avatar")
    const userName = menu.querySelector(".user-name")

    if (userAvatar) {
      if (user.displayName) {
        const initials = user.displayName
          .split(" ")
          .map((name) => name[0])
          .join("")
        userAvatar.textContent = initials
      } else {
        userAvatar.textContent = user.email[0].toUpperCase()
      }
    }

    if (userName) {
      userName.textContent = user.displayName || user.email
    }
  })

  // Add sign out functionality to all sign out buttons
  const signOutBtns = document.querySelectorAll("#sign-out-btn")
  signOutBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault()
      signOutUser()
    })
  })
}

// Sign up with email and password
function signUp(email, password, fullName) {
  return new Promise((resolve, reject) => {
    // Create user with email and password
    auth
      .createUserWithEmailAndPassword(email, password)
      .then((userCredential) => {
        const user = userCredential.user

        // Split full name into first and last name
        const nameParts = fullName.split(" ")
        const firstName = nameParts[0]
        const lastName = nameParts.slice(1).join(" ")

        // Update profile with display name
        return user
          .updateProfile({
            displayName: fullName,
          })
          .then(() => {
            // Create user document in Firestore
            return db
              .collection("users")
              .doc(user.uid)
              .set({
                firstName: firstName,
                lastName: lastName,
                fullName: fullName,
                email: email,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
                fitnessProfile: {
                  height: null,
                  weight: null,
                  level: "beginner",
                  goals: ["health"],
                },
                preferences: {
                  units: "metric",
                  theme: "system",
                  notifications: {
                    workoutReminders: true,
                    goalAchievements: true,
                    weeklyReports: true,
                    newFeatures: false,
                  },
                },
              })
              .then(() => {
                resolve(user)
              })
          })
      })
      .catch((error) => {
        console.error("Error during sign up:", error)
        reject(error)
      })
  })
}

// Sign in with email and password
function signIn(email, password) {
  return new Promise((resolve, reject) => {
    auth
      .signInWithEmailAndPassword(email, password)
      .then((userCredential) => {
        resolve(userCredential.user)
      })
      .catch((error) => {
        console.error("Error during sign in:", error)
        reject(error)
      })
  })
}

// Sign out
function signOutUser() {
  return new Promise((resolve, reject) => {
    auth
      .signOut()
      .then(() => {
        window.location.href = "index.html"
        resolve()
      })
      .catch((error) => {
        console.error("Error signing out:", error)
        reject(error)
      })
  })
}

// Update password
function updatePassword(currentPassword, newPassword) {
  return new Promise((resolve, reject) => {
    const user = auth.currentUser
    if (!user) {
      reject(new Error("No user signed in"))
      return
    }

    // Re-authenticate user before updating password
    const credential = firebase.auth.EmailAuthProvider.credential(user.email, currentPassword)

    user
      .reauthenticateWithCredential(credential)
      .then(() => {
        return user.updatePassword(newPassword)
      })
      .then(() => {
        resolve(true)
      })
      .catch((error) => {
        console.error("Error updating password:", error)
        reject(error)
      })
  })
}

// Delete account
function deleteAccount(currentPassword) {
  return new Promise((resolve, reject) => {
    const user = auth.currentUser
    if (!user) {
      reject(new Error("No user signed in"))
      return
    }

    // Re-authenticate user before deleting account
    const credential = firebase.auth.EmailAuthProvider.credential(user.email, currentPassword)

    user
      .reauthenticateWithCredential(credential)
      .then(() => {
        // Delete user data from Firestore
        return db.collection("users").doc(user.uid).delete()
      })
      .then(() => {
        // Delete user account
        return user.delete()
      })
      .then(() => {
        resolve(true)
      })
      .catch((error) => {
        console.error("Error deleting account:", error)
        reject(error)
      })
  })
}

// Reset password
function resetPassword(email) {
  return new Promise((resolve, reject) => {
    auth
      .sendPasswordResetEmail(email)
      .then(() => {
        resolve(true)
      })
      .catch((error) => {
        console.error("Error sending password reset email:", error)
        reject(error)
      })
  })
}

// Get current user
function getCurrentUser() {
  return auth.currentUser
}

// Check if user is authenticated
function isAuthenticated() {
  return !!auth.currentUser
}

// Get user data from Firestore
function getUserData() {
  return new Promise((resolve, reject) => {
    const user = auth.currentUser
    if (!user) {
      reject(new Error("No user signed in"))
      return
    }

    db.collection("users")
      .doc(user.uid)
      .get()
      .then((docSnap) => {
        if (docSnap.exists) {
          resolve(docSnap.data())
        } else {
          resolve(null)
        }
      })
      .catch((error) => {
        console.error("Error getting user data:", error)
        reject(error)
      })
  })
}

// Update user data in Firestore
function updateUserData(data) {
  return new Promise((resolve, reject) => {
    const user = auth.currentUser
    if (!user) {
      reject(new Error("No user signed in"))
      return
    }

    db.collection("users")
      .doc(user.uid)
      .update(data)
      .then(() => {
        // If fullName is being updated, also update the displayName in Auth
        if (data.fullName) {
          return user
            .updateProfile({
              displayName: data.fullName,
            })
            .then(() => {
              resolve(true)
            })
        } else {
          resolve(true)
        }
      })
      .catch((error) => {
        console.error("Error updating user data:", error)
        reject(error)
      })
  })
}

// Save workout data
function saveWorkout(workoutData) {
  return new Promise((resolve, reject) => {
    const user = auth.currentUser
    if (!user) {
      reject(new Error("No user signed in"))
      return
    }

    // Add user ID and timestamp to workout data
    workoutData.userId = user.uid
    workoutData.createdAt = firebase.firestore.FieldValue.serverTimestamp()

    // Add workout to Firestore
    db.collection("workouts")
      .add(workoutData)
      .then((docRef) => {
        // Update user's workout count
        return db
          .collection("users")
          .doc(user.uid)
          .get()
          .then((userDoc) => {
            if (userDoc.exists) {
              const userData = userDoc.data()
              const workoutCount = userData.workoutCount || 0

              return db
                .collection("users")
                .doc(user.uid)
                .update({
                  workoutCount: workoutCount + 1,
                  lastWorkout: firebase.firestore.FieldValue.serverTimestamp(),
                })
                .then(() => {
                  resolve(docRef.id)
                })
            } else {
              resolve(docRef.id)
            }
          })
      })
      .catch((error) => {
        console.error("Error saving workout:", error)
        reject(error)
      })
  })
}

// Get user workouts
function getUserWorkouts(limit = 10) {
  return new Promise((resolve, reject) => {
    const user = auth.currentUser
    if (!user) {
      reject(new Error("No user signed in"))
      return
    }

    db.collection("workouts")
      .where("userId", "==", user.uid)
      .orderBy("createdAt", "desc")
      .limit(limit)
      .get()
      .then((querySnapshot) => {
        const workouts = []

        querySnapshot.forEach((doc) => {
          workouts.push({
            id: doc.id,
            ...doc.data(),
          })
        })

        resolve(workouts)
      })
      .catch((error) => {
        console.error("Error getting workouts:", error)
        reject(error)
      })
  })
}

// Save nutrition data
function saveNutrition(nutritionData) {
  return new Promise((resolve, reject) => {
    const user = auth.currentUser
    if (!user) {
      reject(new Error("No user signed in"))
      return
    }

    // Add user ID and timestamp to nutrition data
    nutritionData.userId = user.uid
    nutritionData.createdAt = firebase.firestore.FieldValue.serverTimestamp()

    // Add nutrition entry to Firestore
    db.collection("nutrition")
      .add(nutritionData)
      .then((docRef) => {
        resolve(docRef.id)
      })
      .catch((error) => {
        console.error("Error saving nutrition data:", error)
        reject(error)
      })
  })
}

// Get user nutrition data
function getUserNutrition(limit = 10) {
  return new Promise((resolve, reject) => {
    const user = auth.currentUser
    if (!user) {
      reject(new Error("No user signed in"))
      return
    }

    db.collection("nutrition")
      .where("userId", "==", user.uid)
      .orderBy("createdAt", "desc")
      .limit(limit)
      .get()
      .then((querySnapshot) => {
        const nutritionEntries = []

        querySnapshot.forEach((doc) => {
          nutritionEntries.push({
            id: doc.id,
            ...doc.data(),
          })
        })

        resolve(nutritionEntries)
      })
      .catch((error) => {
        console.error("Error getting nutrition data:", error)
        reject(error)
      })
  })
}

// Export functions for use in other files
window.signUp = signUp
window.signIn = signIn
window.signOutUser = signOutUser
window.getCurrentUser = getCurrentUser
window.isAuthenticated = isAuthenticated
window.getUserData = getUserData
window.updateUserData = updateUserData
window.saveWorkout = saveWorkout
window.getUserWorkouts = getUserWorkouts
window.saveNutrition = saveNutrition
window.getUserNutrition = getUserNutrition

