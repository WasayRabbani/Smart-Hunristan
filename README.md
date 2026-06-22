# 🚀 Smart Hunristan - The Next-Gen AI Coding Platform

Smart Hunristan is an advanced competitive coding and hackathon platform built for students and organizers. It features a revolutionary **AI Judge System** powered by a fine-tuned **Llama-3** model that evaluates code submissions not just for basic correctness, but for deep algorithmic logic, space/time complexity, and best practices.

![Hunristan Banner](https://via.placeholder.com/1200x400?text=Smart+Hunristan+-+AI+Powered+Coding+Arena)

---

## ✨ Key Features

### 🤖 The AI Judge
Unlike traditional platforms that rely solely on I/O test cases, Hunristan uses a custom-trained **Llama-3 model**. It "thinks" like a senior engineer, providing:
- **Internal Logic Tracing**: Catches subtle off-by-one or logic errors that brute-force test cases might miss.
- **Complexity Analysis**: Rates code based on Big-O Time (`O(n)`) and Space (`O(1)`) complexity.
- **Detailed Feedback**: Provides actionable, professional advice to help students improve.
- **Multi-layered Fallback**: Uses Google Gemini API or a rule-based system if the custom model goes offline.

### 🏆 Hackathons & Arena
- Live competitive programming environments with integrated **Monaco Editor**.
- Realtime Leaderboards powered by **Supabase Realtime**.
- Anti-cheat measures (tab-switching detection, copy-paste monitoring).

### 👥 Roles & Workflows
- **Participants**: Practice, compete, build profiles, and earn achievements.
- **Organizers**: Create and manage custom hackathons. Requires admin approval.
- **Admins**: Full platform control, user management, and organizer approval dashboard.

### 💬 Community & Learning
- **Practice Mode**: Unranked problem-solving area.
- **Discussions**: Real-time forums for problem discussions.
- **Mentorship & Projects**: Dedicated spaces for project showcases and finding mentors.

---

## 🛠️ Technology Stack

| Category | Technologies Used |
|---|---|
| **Framework** | Next.js 14 (App Router), React 18 |
| **Styling** | Tailwind CSS, Framer Motion, Canvas Confetti |
| **Database & Backend** | Supabase (PostgreSQL, Auth, Storage, Realtime) |
| **AI Integration** | Fine-tuned Llama-3 (via Ngrok/Colab), Google Gemini Pro |
| **Code Editor** | `@monaco-editor/react` |
| **State Management** | Zustand |

---

## 🧠 AI Model Training & Fine-Tuning Context

The AI Judge was fine-tuned on a heavily curated dataset using Google Colab. The training data was formatted in strict **JSONL**, providing 5 structural variants per problem to teach the AI how to categorize errors:

1. **CORRECT**: The gold-standard, optimal solution.
2. **SYNTAX ERROR**: Missing brackets, semicolons, or typoes.
3. **LOGIC ERROR**: Passes basic checks but fails edge cases.
4. **INEFFICIENT**: Brute-force `O(N^2)` solutions where `O(N)` is expected.
5. **WRONG APPROACH**: Completely unrelated code.

The dataset utilizes a Chain-of-Thought approach where the AI first generates an internal `thought` (tracing logic) before outputting a `status`, `feedback`, `score`, `time_complexity`, and `space_complexity`.

---

## 🚀 Quick Start & Setup

### 1. Prerequisites
- **Node.js** v18+
- A free **Supabase** Account (https://supabase.com)
- **Google Gemini API Key** (https://aistudio.google.com/app/apikey)

### 2. Clone and Install
```bash
npm install
```

### 3. Environment Variables
Copy the `.env.example` file to `.env.local`:
```bash
cp .env.example .env.local
```
Fill in your keys:
```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-key
GEMINI_API_KEY=your-gemini-key
SETUP_SECRET=your-secure-setup-string

# If using your custom Llama-3 model hosted via Ngrok:
CUSTOM_AI_GRADER_URL=https://your-ngrok-url.app/api/grade
CUSTOM_AI_GRADER_KEY=optional-auth-key
```

### 4. Database Initialization
1. Open the **SQL Editor** in your Supabase Dashboard.
2. Copy the contents of `supabase/schema.sql` and run it.
3. Go to **Storage** and create two buckets:
   - `avatars` (Public)
   - `payment-screenshots` (Private)
4. Go to **Database > Replication** and enable replication for `leaderboard`, `notifications`, and `discussion_messages` tables.

### 5. Run the Application
```bash
npm run dev
# OR for a faster startup script:
npm run dev:fast
```
Visit `http://localhost:3000`

### 6. Create the Admin Account
To access the Admin Dashboard, use the setup endpoint via curl (or any REST client):
```bash
curl -X POST http://localhost:3000/api/setup-admin \
  -H "Content-Type: application/json" \
  -d '{"secret":"YOUR_SETUP_SECRET"}'
```
This will create/upgrade the account `qisrar951@gmail.com` with the password `admiN@123` to Admin status.

---

## 📁 Directory Structure

```text
/
├── src/
│   ├── app/           # Next.js App Router Pages (Arena, Dashboard, Admin, etc.)
│   ├── components/    # Reusable React & UI Components
│   ├── context/       # React Context Providers
│   ├── lib/           # Utility functions, AI Grading logic (aiGrading.ts), Supabase clients
│   └── types/         # TypeScript Type Definitions
├── supabase/          # Database Schema and SQL migrations
└── public/            # Static assets
```

---

## 💡 How AI Grading Works (Integration)

When a user submits code in the Arena:
1. The code is first sent to a traditional compiler/test-runner to get basic `verdict` and `execution time`.
2. The payload is then sent to `src/lib/aiGrading.ts`.
3. **Priority 1 (Custom Model)**: It attempts to hit `CUSTOM_AI_GRADER_URL` (your fine-tuned Llama model).
4. **Priority 2 (Gemini Fallback)**: If the custom model is unreachable (e.g., Colab disconnected), it seamlessly falls back to Google Gemini Pro.
5. **Priority 3 (Rule-based)**: If all APIs fail, it calculates a score based strictly on test cases passed.

## 🤝 Contribution & Further Development
For deploying the backend/AI, ensure your Colab environment exposes the endpoint using **Ngrok** or **Cloudflare Tunnels**. The frontend is optimized for **Vercel** deployments.
