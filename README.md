# 🌿 AgriIoT - Smart Agriculture Solution

**AgriIoT** is a premium, AI-powered IoT platform designed for modern farmers. It provides real-time monitoring, intelligent crop disease detection, and localized weather insights tailored for the agricultural landscape of **Karnataka, India**.

---

## 🚀 Project Overview

AgriIoT transforms traditional farming into a data-driven operation. By utilizing IoT sensors and Google DeepMind's Gemini AI, it helps farmers optimize resource usage and maximize crop yields.

### 🌟 Key Features

- **Smart Dashboard**: Real-time visualization of soil moisture, temperature, and humidity.
- **AI Crop Health Analysis**: Uses **Gemini 1.5 Flash** to identify pests/diseases from photos.
- **Automated Irrigation**: Intelligent scheduling based on live sensor data and weather forecasts.
- **Livestock Tracking**: Monitor the health and location of farm animals.
- **Localized Weather**: High-precision weather monitoring focused on Karnataka, India.
- **Premium Branding**: Custom-designed tech-themed logo and high-end UI/UX.

---

## 🛠 Tech Stack

- **Frontend**: Vite + React + TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Backend/DB**: Supabase (PostgreSQL + Real-time)
- **AI Engine**: Google Gemini 1.5 Flash (via Supabase Edge Functions)
- **Icons**: Lucide React
- **Deployments**: Supabase CLI / Vercel

---

## 📋 Complete Setup Process

Follow these steps to set up the project on your own machine and cloud infrastructure.

### 1. Local Environment Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd Agriculture

# Install dependencies
npm install

# Start the development server
npm run dev
```

### 2. Supabase Cloud Configuration

1.  **Create a Project**: Create a new project on [Supabase.com](https://supabase.com).
2.  **Update .env**: Copy your `Project URL` and `Anon Key` into the `.env` file in the root directory:
    ```env
    VITE_SUPABASE_URL=your_project_url
    VITE_SUPABASE_PUBLISHABLE_KEY=your_project_key
    ```
3.  **Run Migrations**: Open the **SQL Editor** in your Supabase dashboard and run the scripts found in:
    - `supabase/migrations/20260104155704_...sql`
    - `supabase/migrations/20260104163742_...sql`
      This creates the tables like `sensors`, `farms`, and `profiles`.

### 3. AI Setup (Edge Functions)

AgriIoT uses "Edge Functions" to process images and data using AI.

1.  **Get AI API Key**: Go to [Google AI Studio](https://aistudio.google.com/app/apikey) and create a free Gemini API key.
2.  **Save Secret**: In your Supabase Dashboard, go to **Settings > Edge Functions** and add a secret:
    - **Name**: `AI_API_KEY`
    - **Value**: `(Your Gemini Key)`
3.  **Deploy Functions**: Open your terminal and run:
    ```bash
    npx supabase login
    npx supabase link --project-ref your_project_id
    npx supabase functions deploy analyze-crop
    npx supabase functions deploy ai-recommendations
    ```

---

## 🏗 Architecture

- **`/src`**: React application and UI components.
- **`/supabase/functions`**: Serverless AI logic (Deno).
- **`/supabase/migrations`**: PostgreSQL database schema and RLS security rules.
- **`/server`**: Optional Node.js/Express & MongoDB integration starter.

---

## 🎨 Branding & Customization

- **Logo**: Managed via `src/components/layout/Logo.tsx`.
- **Location**: Default localization is set to **Karnataka, India** across the weather and contact pages.
- **Security**: Row Level Security (RLS) ensures each farmer only sees their own data.

---

## 📄 License

© 2026 AgriIoT. All rights reserved. Built for the future of smart farming.
