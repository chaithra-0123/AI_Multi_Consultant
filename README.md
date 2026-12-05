# Consultly | AI Multi-Consultant Platform

**A single platform for accessing AI-powered assistance across different areas of everyday life.**

Consultly is a full-stack web application that brings multiple specialized AI consultants together in one interface. Instead of using separate tools for different questions, users can select a consultant, start a conversation, communicate in their preferred language, and upload images for AI-powered analysis.

The application uses Google's Gemini AI for its consultant responses and image understanding, with a React frontend and a Node.js and Express backend.

---

## Table of Contents

- [Project Overview](#project-overview)
- [The Problem](#the-problem)
- [Key Features](#key-features)
- [Meet the Consultants](#meet-the-consultants)
- [How Consultly Works](#how-consultly-works)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Screenshots](#screenshots)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [Environment Configuration](#environment-configuration)
- [Security](#security)
- [Future Improvements](#future-improvements)

---

## Project Overview

Consultly was developed to make AI assistance more organized and accessible.

The application provides five consultant categories, each designed around a different type of user query:

1. Financial Consultant
2. Nutrition Consultant
3. Career Coach
4. English Tutor
5. General AI Assistant

Users can switch between consultants, maintain separate conversations, communicate in English, Kannada or Hindi, and interact through text, voice and image uploads.

The goal is to provide a simple interface where users can get different types of AI assistance without having to move between multiple applications.

## The Problem

People often use different platforms for financial questions, nutrition-related information, career guidance and language learning.

Switching between different applications can make the experience inconvenient and fragmented.

Consultly addresses this by bringing these categories into one application and organizing the interaction around specialized consultant profiles.

## Key Features

### 1. Multiple AI Consultants

The dashboard provides five consultant options. Each consultant is intended for a different category of questions, making it easier to start a relevant conversation.

### 2. Multilingual Conversations

Consultly supports three languages:

- English
- Kannada
- Hindi

Users can select their preferred language and communicate with the AI in that language.

This helps make the application more accessible to users who are more comfortable communicating in their regional language.

### 3. Image Upload and AI Analysis

Users can attach an image to a conversation instead of explaining everything through text.

The uploaded image is sent to the Gemini-powered AI service along with the user's message. Gemini can analyze the image and generate a response based on the available visual information.

Example use cases include asking questions about an uploaded image or requesting an explanation of something visible in it.

### 4. Voice Input and Audio Responses

The application includes voice-related controls to make interaction easier.

- Speech-to-text allows users to provide input through speech.
- Text-to-speech allows responses to be heard instead of only read.

### 5. Conversation Management

The chat interface includes conversation management features:

- Start a new conversation.
- Search previous conversations.
- Open an existing conversation.
- Rename conversations.
- Delete conversations.

The current frontend maintains conversation history using browser local storage.

### 6. User Authentication

The backend provides registration and login functionality.

JWT (JSON Web Token) is used for authentication, while bcryptjs is used to hash passwords before storing them.

### 7. Light and Dark Themes

Users can switch between light and dark appearance modes for a more comfortable interface.

### 8. Chat Interface

The application provides a chat-based interface with:

- Message input
- Send controls
- Image attachment
- Microphone control
- Consultant-specific conversations
- Message and response display

---

## Meet the Consultants

### Financial Consultant

Designed for questions about personal finance, budgeting, saving and general financial concepts.

The consultant provides AI-generated explanations to help users understand financial topics.

### Nutrition Consultant

Designed for general nutrition and food-related questions.

Users can ask about food choices, nutrition concepts and healthy eating information.

### Career Coach

Designed to support users with career-related questions, professional development, interview preparation and career planning.

### English Tutor

Designed to help users practise English, understand grammar, improve vocabulary and learn through conversational interaction.

### General AI Assistant

Provides general-purpose assistance for questions that do not belong to the other consultant categories.

It also supports image-based questions through the image upload feature.

*Note: These consultants provide AI-generated information and should not replace qualified financial, medical or other professional advice.*

---

## How Consultly Works

The application follows a frontend-backend architecture.

### Step 1: User Interaction

The user opens the React application and selects a consultant.

They can enter a text message, use voice input or attach an image.

### Step 2: Frontend Processing

The React frontend collects the selected consultant, message, language and any attached image.

Axios is used to communicate with backend API endpoints.

### Step 3: Backend Processing

The Node.js and Express backend receives the request.

The backend handles the relevant request processing, authentication and consultant-related logic.

### Step 4: Gemini AI Processing

The backend uses Google's Gemini SDK (`@google/genai`) to communicate with the Gemini model.

The AI service processes the user's prompt and, when supplied, the image.

### Step 5: Response to the User

The backend returns the generated result to the frontend.

React updates the chat interface and displays the response to the user.

### Application Flow

```text
              USER
                |
                v
       React Frontend (Vite)
                |
                v
        Axios API Request
                |
                v
       Node.js + Express
                |
                v
        Backend Processing
                |
                v
          Gemini AI API
                |
                v
       AI-Generated Response
                |
                v
       Express API Response
                |
                v
        React Chat Interface
                |
                v
              USER
```

For image-based conversations, the uploaded image is also included in the AI request.

---

## Technology Stack

The project uses JavaScript across both frontend and backend, with separate responsibilities for the user interface, API, database and AI integration.

### Frontend Technologies

| Technology | How it is used |
|---|---|
| React 19 | Builds the interactive user interface using reusable components. |
| Vite 8 | Provides the frontend development server and production build process. |
| JavaScript (ES Modules) | Implements frontend application logic. |
| React Router DOM 7 | Handles navigation between application views. |
| Axios | Sends HTTP requests from the frontend to the backend. |
| Tailwind CSS 4 | Provides utility-based styling support. |
| Lucide React | Provides icons used in the interface. |

### Backend Technologies

| Technology | How it is used |
|---|---|
| Node.js | Runs the backend JavaScript application. |
| Express.js 5 | Handles HTTP requests, routes and API responses. |
| MongoDB | Provides database storage for application data. |
| Mongoose 9 | Provides schema-based modelling and interaction with MongoDB. |
| Socket.io 4 | Provides real-time, event-based communication capabilities. |
| dotenv | Loads configuration from environment variables. |

### AI and Security Technologies

| Technology | How it is used |
|---|---|
| Google Gemini (`@google/genai`) | Connects the backend to Gemini for AI responses and image analysis. |
| JSON Web Token (JWT) | Supports authenticated user sessions and protected API access. |
| bcryptjs | Hashes passwords for secure password storage. |
| Helmet | Adds security-related HTTP headers. |
| CORS | Controls cross-origin requests between frontend and backend. |
| express-rate-limit | Limits repeated API requests. |
| Nodemon | Automatically restarts the backend during development. |

### Why These Technologies?

**React:** Makes it easier to build a responsive and interactive chat interface.

**Vite:** Provides a fast development environment and optimized frontend builds.

**Node.js and Express:** Allow the backend and API logic to be written in JavaScript.

**MongoDB and Mongoose:** Provide a flexible way to store and manage application data.

**Gemini AI:** Powers the consultant responses and image-understanding functionality.

**JWT and bcryptjs:** Help implement authentication and protect user credentials.

**Axios:** Connects the frontend to the backend through HTTP requests.

---

## Application Architecture

Consultly separates the frontend and backend so that interface development and server-side processing can be maintained independently.

```text
AI_Multi_Consultant/
|
|-- frontend/
|   |-- React application
|   |-- Vite configuration
|   |-- UI components
|   |-- Chat interface
|   |-- Consultant dashboard
|   |-- API communication
|   |
|   |-- package.json
|
|-- backend/
|   |-- Express server
|   |-- API routes
|   |-- Controllers
|   |-- Models
|   |-- AI integration
|   |-- Authentication
|   |
|   |-- package.json
|
|-- screenshots/
|   |-- Application screenshots
|
|-- .gitignore
```

This is a high-level representation of the project. Individual source files are organized within the frontend and backend folders.

---

## Screenshots

The following screenshots demonstrate the application's interface and major features.

### Authentication and Dashboard

**Registration**

![Registration Page](screenshots/06-registration-page.png)

**Login**

![Login Page](screenshots/07-login-page.png)

**Consultant Dashboard**

![Dashboard](screenshots/08-main-dashboard-five-consultants.png)

### Consultant Conversations

**Financial Consultant – Welcome**

![Financial Consultant Welcome](screenshots/09-financial-consultant-welcome.png)

**Financial Consultant – Chat**

![Financial Consultant Chat](screenshots/10-financial-consultant-chat.png)

**Nutrition Consultant**

![Nutrition Consultant](screenshots/11-nutrition-consultant-chat.png)

**Career Coach**

![Career Coach](screenshots/12-career-coach-chat.png)

**English Tutor**

![English Tutor](screenshots/13-english-tutor-chat.png)

### Multilingual Support

**Language Selection and Image Upload**

![Language Selector](screenshots/01-language-selector-and-image-upload.png)

**Kannada Conversation**

![Kannada Chat](screenshots/02-kannada-chat-interface.png)

**Hindi Conversation**

![Hindi Chat](screenshots/03-hindi-chat-interface.png)

### Chat and Image Features

**Chat Composer Controls**

![Chat Controls](screenshots/04-chat-composer-controls.png)

**Conversation Search**

![Conversation Search](screenshots/05-conversation-search.png)

**General Assistant – Image Upload**

![Image Upload](screenshots/14-general-assistant-image-upload.png)

**Gemini Image Analysis Response**

![Image Analysis](screenshots/15-gemini-image-analysis-response.png)

---

## Installation and Setup

Follow these steps to run Consultly on your local machine.

### Prerequisites

Install the following before starting:

- Node.js and npm
- MongoDB (local installation or a MongoDB deployment)
- Google Gemini API key
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/chaithra-0123/AI_Multi_Consultant.git
```

### 2. Open the Project

```bash
cd AI_Multi_Consultant
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Configure Backend Environment

Create the backend `.env` file and configure the required database, authentication, frontend-origin and Gemini settings.

See the Environment Configuration section below. Use the exact variable names expected by the backend source code.

### 5. Start the Backend

For development:

```bash
npm run dev
```

The backend runs using the configured server port.

### 6. Install Frontend Dependencies

Open a second terminal in the project root:

```bash
cd frontend
npm install
```

### 7. Start the Frontend

```bash
npm run dev
```

Vite will display the local frontend URL in the terminal. Open that URL in your browser.

---

## Environment Configuration

Sensitive configuration should be stored in environment variables rather than hardcoded into source files.

The backend configuration includes settings for:

- Gemini API access
- Gemini model selection
- MongoDB connection
- JWT authentication
- Frontend origin / CORS
- Server configuration

Use the exact environment variable names defined in the backend configuration.

**Never upload your actual `.env` file, API keys, database passwords or JWT secrets to GitHub.**

---

## Security

Security-related measures included in the backend:

- Password hashing using bcryptjs.
- JWT-based authentication.
- Helmet security headers.
- CORS configuration.
- API rate limiting.
- Environment-based configuration for sensitive values.

These measures help reduce common application security risks.

---

## Future Improvements

Some areas that can be expanded in future versions include:

- Persistent conversation history across devices.
- More consultant categories.
- Improved voice interaction.
- Additional regional languages.
- Deployment and production monitoring.
- Expanded automated testing.
- Further improvements to accessibility and mobile responsiveness.

---

## Author

**Chaithra**

Full-stack development project built using React, Node.js, MongoDB and Google Gemini AI.

**GitHub Repository:**  
[AI Multi Consultant](https://github.com/chaithra-0123/AI_Multi_Consultant)

---

*Consultly brings multiple AI-powered assistance experiences together in one application.*
