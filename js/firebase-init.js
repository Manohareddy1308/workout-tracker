// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB0rEKEsCh3KDkJy8UTBek3WfBv_BKSYFk",
  authDomain: "royalfit-9e189.firebaseapp.com",
  projectId: "royalfit-9e189",
  storageBucket: "royalfit-9e189.firebasestorage.app",
  messagingSenderId: "193187780064",
  appId: "1:792337098703:web:73f093accdbed3f63914ba",
  measurementId: "G-G5PY8HLSG3"
}

// Initialize Firebase
firebase.initializeApp(firebaseConfig)

// Get Firebase services
const auth = firebase.auth()
const db = firebase.firestore()

// Auth state observer
auth.onAuthStateChanged((user) => {
  if (user) {
    // User is signed in
    window.dispatchEvent(new Event("authStateChanged"))
  } else {
    // User is signed out
    window.dispatchEvent(new Event("authStateChanged"))
  }
})

// Authentication functions
window.signUp = async (email, password, fullname) => {
  try {
    const userCredential = await auth.createUserWithEmailAndPassword(email, password)
    const user = userCredential.user

    // Update user profile
    await user.updateProfile({
      displayName: fullname
    })

    // Create user document in Firestore
    await db.collection("users").doc(user.uid).set({
      email: email,
      fullName: fullname,
      firstName: fullname.split(' ')[0],
      lastName: fullname.split(' ').slice(1).join(' '),
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    })

    return user
  } catch (error) {
    throw error
  }
}

window.signIn = async (email, password) => {
  try {
    const userCredential = await auth.signInWithEmailAndPassword(email, password)
    return userCredential.user
  } catch (error) {
    throw error
  }
}

window.signOut = async () => {
  try {
    await auth.signOut()
  } catch (error) {
    throw error
  }
}

window.resetPassword = async (email) => {
  try {
    await auth.sendPasswordResetEmail(email)
  } catch (error) {
    throw error
  }
}

// User data functions
window.getCurrentUser = () => {
  return auth.currentUser
}

window.getUserData = async () => {
  const user = auth.currentUser
  if (!user) return null

  try {
    const doc = await db.collection("users").doc(user.uid).get()
    return doc.exists ? doc.data() : null
  } catch (error) {
    console.error("Error getting user data:", error)
    return null
  }
}

window.updateUserData = async (data) => {
  const user = auth.currentUser
  if (!user) return null

  try {
    await db.collection("users").doc(user.uid).update({
      ...data,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    })
    return true
  } catch (error) {
    console.error("Error updating user data:", error)
    return false
  }
}

// Workout data functions
window.saveWorkout = async (workoutData) => {
  const user = auth.currentUser
  if (!user) return null

  try {
    const docRef = await db.collection("users").doc(user.uid)
      .collection("workouts").add({
        ...workoutData,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      })
    return docRef.id
  } catch (error) {
    console.error("Error saving workout:", error)
    return null
  }
}

window.getWorkouts = async () => {
  const user = auth.currentUser
  if (!user) return []

  try {
    const snapshot = await db.collection("users").doc(user.uid)
      .collection("workouts")
      .orderBy("createdAt", "desc")
      .get()
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
  } catch (error) {
    console.error("Error getting workouts:", error)
    return []
  }
}

// Food log functions
window.saveFoodLog = async (foodData) => {
  const user = auth.currentUser
  if (!user) return null

  try {
    const docRef = await db.collection("users").doc(user.uid)
      .collection("foodLogs").add({
        ...foodData,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      })
    return docRef.id
  } catch (error) {
    console.error("Error saving food log:", error)
    return null
  }
}

window.getFoodLogs = async () => {
  const user = auth.currentUser
  if (!user) return []

  try {
    const snapshot = await db.collection("users").doc(user.uid)
      .collection("foodLogs")
      .orderBy("createdAt", "desc")
      .get()
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
  } catch (error) {
    console.error("Error getting food logs:", error)
    return []
  }
}

// Helper functions
window.isAuthenticated = () => {
  return auth.currentUser !== null
}

// Export functions to window object
window.auth = auth
window.db = db 