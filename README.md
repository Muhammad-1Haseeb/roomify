# Roomify - AI Architectural Visualization Platform

> **Status:** Production-Ready MVP
> **Stack:** React 19, TypeScript, Tailwind, Framer Motion, Puter.js (Serverless)

## 🚀 Overview
Roomify is a professional-grade architectural visualization tool that transforms users' floor plans and sketches into photorealistic 3D renders using Generative AI. 

Ideally positioned as a **premium portfolio piece**, this project demonstrates "Senior Level" frontend architecture, focusing on **Resilience**, **Observability**, and **User Experience** rather than just feature bloat.

## 🛠 Technical Architecture

### 1. The "Obsidian Glass" Design System
-   **Philosophy:** Premium, dark-mode aesthetic designed to build trust.
-   **Implementation:** 
    -   **Glassmorphism:** Multi-layered backdrops (`backdrop-blur-xl`) with noise textures.
    -   **Fluid Physics:** `framer-motion` handles drag, layout transitions, and scroll warping.
    -   **Micro-interactions:** "Spotlight" effects on cards that track cursor movement.

### 2. Resilience Engineering (The "Senior" Features)
Unlike typical portfolio apps, Roomify is built to survive real-world traffic.
-   **Client-Side Rate Limiting (Abuse Protection):** Custom `useRateLimit` hook implements a "Token Bucket" algorithm in the browser. Limits users to 5 generations/hour to prevent API cost explosions. *Note: For enterprise scale, this logic would move to server-side middleware (e.g., Redis).*
-   **AI Timeout:** A 60-second "race condition" kill-switch prevents the UI from hanging if the AI API stalls.
-   **Error Boundaries:** Global error handling wraps the application. If a crash occurs, the stack trace is captured and logged to the analytics layer (simulating Sentry).

### 3. Observability & Analytics
-   **Architecture:** A lightweight `analytics.ts` utility instruments key user flows.
-   **Events Tracked:** 
    -   `upload_started` vs `upload_completed` (Conversion rate)
    -   `render_started` (AI Usage)
    -   `share_clicked` (Viral coefficient)
    -   `app_crashed` (Stability)

## 🎤 Interview "Elevator Pitch"
*Use this exact script when asked about the project:*

> "Roomify is an AI design platform I built to solve the problem of slow architectural iteration. 
>
> While the UI is premium 'Obsidian Glass', my main focus was **Resilience**. I implemented a client-side **Token Bucket Rate Limiter** to control AI costs, added strict **Timeouts** to prevent zombie requests, and instrumented the code with **Structured Analytics** to track usage patterns.
>
> It's currently an MVP, but I designed the architecture to be migration-ready for a Node.js/Redis backed infrastructure at scale."

## 📦 Key Features
-   **Smart Uploads:** Client-side validation for file size (50MB cap) and type. *Note: Server-side re-validation is recommended for production security.*
-   **Live Comparison:** `ReactCompareSlider` for Before/After analysis.
-   **Deep Zoom:** Custom Pan/Zoom viewer for inspecting 4K renders.
-   **Instant Undo:** Optimistic UI updates with "Undo" toast notifications for accidental deletions.

## 🔮 Future Roadmap (Enterprise Upgrade Path)
-   [ ] **Backend Middleware:** Move rate limiting to Redis/Node.js.
-   [ ] **Payments:** Integrate Stripe for "Pro" tier (unlimited renders).
-   [ ] **Auth Quotas:** Link usage limits to specific User IDs in a Postgres DB.

---
*Built with ❤️ by [Your Name]*
