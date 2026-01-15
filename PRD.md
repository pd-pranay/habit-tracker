# Product Requirements Document (PRD): Habit Tracker App

## 1. Executive Summary
The Habit Tracker App is a mobile application built with React Native and Expo designed to help users build and maintain positive habits. It offers a seamless, aesthetically pleasing interface for tracking daily progress, visualizing consistency through a calendar view, and receiving timely reminders. All data is kept private and secure via local storage.

## 2. Technical Stack
- **Framework:** React Native (via Expo SDK)
- **Language:** JavaScript
- **Storage:** `@react-native-async-storage/async-storage` for local data persistence.
- **Navigation:** `expo-router` (File-based routing).
- **Notifications:** `expo-notifications` for scheduled local reminders.
- **Date Handling:** `date-fns` for robust calendar, leap year, and week logic.
- **Styling:** React Native `StyleSheet` with a custom design web-inspired aesthetic (Vibrant colors, Glassmorphism effects).

## 3. Core Features

### 3.1 Habit Management
- **Add Habit:** Users can create a new habit with a name, description, and an associated color or icon.
- **List View:** Dashboard displaying all active habits.
- **Edit/Delete:** Options to modify or remove existing habits.

### 3.2 Dynamic Calendar Tracker
- **Monthly/Weekly Grid:**
  - dynamic logic to render the correct number of days for any given month (e.g., 28/29 for Feb, 30/31 others).
  - "Mon-Sun" week layout.
- **Interaction:**
  - Tapping a specific date toggles the status (Done/Not Done).
  - Visual feedback checkmarks or color fills upon completion.
- **Visuals:** Clear distinction between past, current, and future dates.

### 3.3 Data Persistence
- All application state (habits, completion history, settings) must be saved to the device's local storage.
- Data must persist across app restarts and updates.

### 3.4 Smart Reminders
- **Custom Scheduling:** Users can set a specific time of day significantly for their daily check-in reminder.
- **Local Notifications:** The app will trigger a system notification at the user-defined time.

## 4. UI/UX & Design Requirements
- **Aesthetic:** "Brilliant" and premium feel.
  - **Palette:** High-saturation accent colors (Neon Purple, Electric Blue, Sunset Orange) against a sleek dark or clean light background.
  - **Animations:** Subtle micro-interactions when checking off a habit (bounce, confetti, or glow effects).
  - **Typography:** Modern sans-serif fonts (e.g., Inter or functional system defaults with custom weights).
- **Responsiveness:** Layouts must adapt gracefully to different screen sizes.

## 5. Implementation Roadmap
1.  **Project Initialization:** Setup Expo with JavaScript and necessary libraries.
2.  **Navigation & Layout Structure:** Basic app shell with routing.
3.  **Data Layer:** Implement storage hooks/context for Habits and History.
4.  **Habit Creation & Dashboard:** UI to add and view habits.
5.  **Calendar Component:** The core logic for rendering days/weeks and handling interactions.
6.  **Notifications Integration:** Permission handling and scheduling logic.
7.  **UI Polish:** Apply the "Brilliant" design system, animations, and final assets. a great color combination and great font
