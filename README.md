# RoyalFit 💪

A responsive fitness and workout tracking web application designed to help users manage workouts, fitness goals, schedules, nutrition information, and personal profiles.

## 📌 Project Overview

RoyalFit is a frontend-focused fitness web application developed to provide users with a centralized platform for managing their fitness activities.

The application includes workout tracking, a personalized dashboard, workout history, scheduling, nutrition information, profile management, and user authentication.

The project also integrates **Firebase Authentication** for user authentication and password recovery and is deployed as a web application using **Vercel**.

## ✨ Features

### 🏋️ Workout Tracker

- Add workout details
- Add exercises
- Record weight and repetitions
- Add multiple sets
- Add multiple exercises
- Save workout form
- Clear workout form

### 📊 Dashboard

The dashboard provides an overview of the user's fitness activity, including:

- Workouts
- Workout streaks
- Goal progress
- Recent workouts
- Progress overview
- Fitness goals
- Upcoming workouts

### 📜 Workout History

Provides an interface for viewing and managing previous workouts with:

- Workout search
- Date filtering
- Sorting
- Newest/oldest sorting
- Name-based sorting
- Duration-based sorting
- Pagination

### 📅 Workout Schedule

Users can organize planned workouts through a calendar-based interface.

Features include:

- Month view
- Week view
- Day view
- Workout title
- Date and time
- Duration
- Workout templates
- Notes
- Reminder settings

### 🥗 Nutrition

Provides fitness and nutrition-related information to support users in planning their fitness activities.

### 👤 Profile Management

The profile section provides options for managing:

- Personal information
- Fitness profile
- Fitness goals
- Fitness level
- Preferences
- Units
- Notifications
- Security settings

### 🔐 Authentication

RoyalFit uses **Firebase Authentication** for user authentication.

The application includes:

- User registration
- User sign in
- Password recovery
- Password reset through email

## 🔑 Password Recovery

RoyalFit provides a password recovery workflow for users who forget their password.

```text
User selects "Forgot Password"
          ↓
Enters registered email
          ↓
Firebase Authentication
          ↓
Password reset email
          ↓
User opens reset link
          ↓
Creates a new password
