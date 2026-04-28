document.addEventListener("DOMContentLoaded", () => {
  // Get URL parameters for redirect after login
  const urlParams = new URLSearchParams(window.location.search)
  const redirectPage = urlParams.get("redirect")

  // Check if user is already authenticated
  if (window.isAuthenticated()) {
    window.location.href = redirectPage || "dashboard.html"
    return
  }

  // Password strength meter
  const passwordInput = document.getElementById("signup-password")
  const strengthMeter = document.querySelector(".strength-meter span")
  const strengthText = document.querySelector(".strength-text span")

  if (passwordInput && strengthMeter && strengthText) {
    passwordInput.addEventListener("input", function () {
      const password = this.value
      let strength = 0
      let status = ""

      if (password.length >= 8) strength += 1
      if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength += 1
      if (password.match(/\d/)) strength += 1
      if (password.match(/[^a-zA-Z\d]/)) strength += 1

      switch (strength) {
        case 0:
          strengthMeter.style.width = "20%"
          strengthMeter.style.backgroundColor = "var(--color-danger)"
          status = "Weak"
          break
        case 1:
          strengthMeter.style.width = "40%"
          strengthMeter.style.backgroundColor = "var(--color-warning)"
          status = "Fair"
          break
        case 2:
          strengthMeter.style.width = "60%"
          strengthMeter.style.backgroundColor = "var(--color-warning)"
          status = "Good"
          break
        case 3:
          strengthMeter.style.width = "80%"
          strengthMeter.style.backgroundColor = "var(--color-success)"
          status = "Strong"
          break
        case 4:
          strengthMeter.style.width = "100%"
          strengthMeter.style.backgroundColor = "var(--color-success)"
          status = "Very Strong"
          break
      }

      strengthText.textContent = status
    })
  }

  // Form validation for signup
  const signupForm = document.getElementById("signup-form")
  if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault()

      const fullname = document.getElementById("signup-name").value
      const email = document.getElementById("signup-email").value
      const password = document.getElementById("signup-password").value
      const confirmPassword = document.getElementById("signup-confirm-password").value
      const termsCheckbox = document.getElementById("terms")
      const authError = document.getElementById("auth-error")
      const authSuccess = document.getElementById("auth-success")

      // Clear previous messages
      if (authError) {
        authError.textContent = ""
        authError.classList.remove("show")
      }
      if (authSuccess) {
        authSuccess.textContent = ""
        authSuccess.classList.remove("show")
      }

      // Validate form
      if (!fullname || !email || !password || !confirmPassword) {
        if (authError) {
          authError.textContent = "All fields are required."
          authError.classList.add("show")
        }
        return
      }

      if (password !== confirmPassword) {
        if (authError) {
          authError.textContent = "Passwords do not match!"
          authError.classList.add("show")
        }
        return
      }

      if (password.length < 8) {
        if (authError) {
          authError.textContent = "Password must be at least 8 characters long."
          authError.classList.add("show")
        }
        return
      }

      if (termsCheckbox && !termsCheckbox.checked) {
        if (authError) {
          authError.textContent = "You must agree to the Terms of Service and Privacy Policy."
          authError.classList.add("show")
        }
        return
      }

      // Show loading state
      const submitBtn = signupForm.querySelector('button[type="submit"]')
      const originalBtnText = submitBtn.innerHTML
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...'
      submitBtn.disabled = true

      try {
        // Sign up with Firebase
        await window.signUp(email, password, fullname)
        
        // Show success message
        if (authSuccess) {
          authSuccess.textContent = "Account created successfully! Redirecting to dashboard..."
          authSuccess.classList.add("show")
        }

        // Redirect to dashboard after a short delay
        setTimeout(() => {
          window.location.href = "dashboard.html"
        }, 1500)
      } catch (error) {
        // Display error message
        let errorMessage = "An error occurred during sign up. Please try again."

        if (error.code === "auth/email-already-in-use") {
          errorMessage = "This email is already in use. Please use a different email or sign in."
        } else if (error.code === "auth/invalid-email") {
          errorMessage = "Please enter a valid email address."
        } else if (error.code === "auth/weak-password") {
          errorMessage = "Password is too weak. Please choose a stronger password."
        } else if (error.message) {
          errorMessage = error.message
        }

        if (authError) {
          authError.textContent = errorMessage
          authError.classList.add("show")
        }

        // Reset button
        submitBtn.innerHTML = originalBtnText
        submitBtn.disabled = false
      }
    })
  }

  // Form validation for signin
  const signinForm = document.getElementById("signin-form")
  if (signinForm) {
    signinForm.addEventListener("submit", async (e) => {
      e.preventDefault()

      const email = document.getElementById("signin-email").value
      const password = document.getElementById("signin-password").value
      const authError = document.getElementById("auth-error")
      const authSuccess = document.getElementById("auth-success")

      // Clear previous messages
      if (authError) {
        authError.textContent = ""
        authError.classList.remove("show")
      }
      if (authSuccess) {
        authSuccess.textContent = ""
        authSuccess.classList.remove("show")
      }

      // Validate form
      if (!email || !password) {
        if (authError) {
          authError.textContent = "Email and password are required."
          authError.classList.add("show")
        }
        return
      }

      // Show loading state
      const submitBtn = signinForm.querySelector('button[type="submit"]')
      const originalBtnText = submitBtn.innerHTML
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing In...'
      submitBtn.disabled = true

      try {
        // Sign in with Firebase
        await window.signIn(email, password)
        
        // Show success message
        if (authSuccess) {
          authSuccess.textContent = "Sign in successful! Redirecting..."
          authSuccess.classList.add("show")
        }

        // Redirect to dashboard or the page they were trying to access
        setTimeout(() => {
          if (redirectPage) {
            window.location.href = redirectPage
          } else {
            window.location.href = "dashboard.html"
          }
        }, 1000)
      } catch (error) {
        // Display error message
        let errorMessage = "An error occurred during sign in. Please try again."

        if (error.code === "auth/user-not-found" || error.code === "auth/wrong-password") {
          errorMessage = "Invalid email or password. Please try again."
        } else if (error.code === "auth/invalid-email") {
          errorMessage = "Please enter a valid email address."
        } else if (error.code === "auth/too-many-requests") {
          errorMessage = "Too many unsuccessful login attempts. Please try again later or reset your password."
        } else if (error.message) {
          errorMessage = error.message
        }

        if (authError) {
          authError.textContent = errorMessage
          authError.classList.add("show")
        }

        // Reset button
        submitBtn.innerHTML = originalBtnText
        submitBtn.disabled = false
      }
    })
  }

  // Forgot password functionality
  const forgotPasswordLink = document.getElementById("forgot-password")
  if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener("click", async (e) => {
      e.preventDefault()

      const email = document.getElementById("signin-email").value
      const authError = document.getElementById("auth-error")
      const authSuccess = document.getElementById("auth-success")

      if (!email) {
        if (authError) {
          authError.textContent = "Please enter your email address."
          authError.classList.add("show")
        }
        return
      }

      try {
        await window.resetPassword(email)
        if (authSuccess) {
          authSuccess.textContent = "Password reset email sent. Please check your inbox."
          authSuccess.classList.add("show")
        }
      } catch (error) {
        if (authError) {
          authError.textContent = "Error sending password reset email. Please try again."
          authError.classList.add("show")
        }
      }
    })
  }
})

