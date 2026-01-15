
# Passa Prints - AI-Powered Print on Demand Studio

Passa Prints is a cutting-edge, full-stack Print on Demand (POD) platform. It allows users to design custom apparel and lifestyle products using Google's Gemini AI for both visual art generation and real-time voice assistance.

## 🚀 Features

- **AI Design Studio**: Generate high-fidelity artwork using `gemini-2.5-flash-image`.
- **Live Voice Architect**: A real-time voice assistant powered by the **Gemini Live API** (`gemini-2.5-flash-native-audio-preview-12-2025`) to help brainstorm designs hands-free.
- **Admin Command Center**: A comprehensive dashboard for managing catalog inventory, marketing campaigns, and fulfillment logistics.
- **Interactive Tracking**: Real-time order status tracking with a simulated live delivery map.
- **Google Auth Simulation**: High-fidelity social login experience.

## 🛠 Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS
- **Routing**: React Router 7
- **AI Integration**: `@google/genai` (Gemini 3 Pro, Gemini 2.5 Flash, Gemini Live API)
- **Icons**: FontAwesome 6

## 📦 How to Push to GitHub

To put this code on your GitHub, follow these steps in your terminal:

1. **Create a new repository** on [GitHub](https://github.com/new). Do not initialize it with a README or License.
2. **Initialize Git** in your project folder:
   ```bash
   git init
   ```
3. **Add your files**:
   ```bash
   git add .
   ```
4. **Commit the code**:
   ```bash
   git commit -m "Initial commit: AI-powered POD platform with Voice Assistant"
   ```
5. **Rename branch to main**:
   ```bash
   git branch -M main
   ```
6. **Link to your GitHub repo** (Replace `USERNAME` and `REPO_NAME` with your details):
   ```bash
   git remote add origin https://github.com/USERNAME/REPO_NAME.git
   ```
7. **Push the code**:
   ```bash
   git push -u origin main
   ```

## 🔑 Environment Variables

This project requires a Google AI API Key.
- Ensure `process.env.API_KEY` is set in your hosting environment (e.g., Vercel, Netlify, or a `.env` file for local development).

---
Developed as a high-fidelity senior engineering prototype.
