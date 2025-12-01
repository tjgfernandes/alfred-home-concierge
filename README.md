# Alfred - Your Intelligent Home Concierge

## Agents Intensive - Capstone Project
**Track**: Concierge Agents

## Overview
Alfred is a holistic home management agent designed to bring joy, health, and organization to daily life. It acts as a single point of contact for meal planning, grocery management, and task organization, keeping context of your habits and preferences to provide personalized assistance.

## Problem Statement
Managing a household involves juggling multiple apps for calendars, to-do lists, and recipes. Decision fatigue sets in when planning meals every week, often leading to unhealthy choices or wasted food. Existing tools lack "memory" of what you ate yesterday or what you specifically like, making them feel impersonal and disconnected from your actual lifestyle.

## The Solution
Alfred solves this by integrating these domains into one conversational interface with long-term memory.
- **Smart Meal Planning**: Remembers past meals to ensure variety and balance (e.g., ensuring you don't eat chicken 5 days in a row).
- **Contextual Awareness**: Knows if you have too many pending tasks and might suggest a quick meal or takeout.
- **Actionable Outcomes**: Instantly converts meal plans into grocery lists.
- **Real-World Connection**: Helps you find restaurants using Google Maps when you want to dine out.

## Key Features (Course Concepts Applied)
1.  **Agent Powered by LLM**: Built on `gemini-2.5-flash` for fast, empathetic, and reasoning-capable responses.
2.  **Tools & Function Calling**:
    - `addMeal`: Schedules meals with metadata (tags, descriptions).
    - `addGrocery`: Automatically updates shopping lists based on recipes.
    - `addTask`: Manages daily objectives and to-do items.
    - `updateMemory`: Persists user preferences to long-term storage.
3.  **Sessions & Memory**:
    - **Short-term**: Maintains conversational context within the session.
    - **Long-term**: Utilizes a "Memory Bank" pattern where user preferences and past meals are injected into the system instruction, allowing Alfred to "remember" dietary restrictions and tastes across sessions.
4.  **Grounding**: Uses Google Maps grounding to provide accurate, real-world restaurant locations and reviews.

## Architecture
- **Frontend**: React 19, TypeScript, Tailwind CSS.
- **AI Integration**: Google GenAI SDK (`@google/genai`) running client-side.
- **State Management**: React Context API + LocalStorage for data persistence.
- **Deployment**: Static Web App (e.g., GitHub Pages / Vercel).

## Setup & Usage

### Prerequisites
- Node.js & npm
- A valid Google Gemini API Key

### Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set your API Key:
   Ensure `process.env.API_KEY` is available in your build environment.
4. Start the application:
   ```bash
   npm start
   ```

### How to Use
1. **Chat**: Open the chat and introduce yourself. Tell Alfred what you like to eat (e.g., "I love Italian food but want to cut down on carbs").
2. **Plan**: Ask "Plan a healthy dinner for me next Tuesday" or "Create a full week meal plan."
3. **Groceries**: After planning, check the Grocery tab. Items are added automatically via the agent or manually.
4. **Tasks**: Tell Alfred "Remind me to call the dentist tomorrow" to add to your task list.
5. **Memory**: View the "Memory & Profile" tab to see what Alfred has learned about you over time.

## License
MIT
