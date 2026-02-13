# BayesVest Mobile App - Design Specifications

> **Project:** BayesVest  
> **Platform:** iOS & Android (React Native Expo)  
> **Theme:** Minimal, Trustworthy, Modern Finance  
> **Status:** Ready for Design  

---

## 1. Design Philosophy & Aesthetic

**Core Vibe:** Clean, approachable, and highly readable. "User-Centric Fintech."
**Goal:** Make complex Bayesian analysis feel simple and intuitive. Avoid overwhelming the user with "hacker" or "cyberpunk" visuals.
**Key Elements:**
-   **Clean Geometry:** Soft rounded corners (16px), ample whitespace.
-   **Color Palette:** Trustworthy deep blues/purples for branding, but muted backgrounds. Avoid harsh neons; use soft, meaningful accents.
-   **Typography:** **Plus Jakarta Sans**. Prioritize legibility. Clear hierarchy between headings and body text.
-   **Data Visualization:** Smooth curves, shaded areas, clear legends. Charts should be easy to scan.
-   **Tone:** Helpful, guiding, professional.

### Color Palette
| Token | Hex | Usage |
| :--- | :--- | :--- |
| **Background** | `#F6F7FB` (Light) / `#121214` (Dark) | Clean, neutral background. (Primary is Dark Mode for now, but design for clarity). |
| **Surface** | `#FFFFFF` (Light) / `#1E1E20` (Dark) | Cards, modals. High contrast against background. |
| **Primary** | `#5B4DFF` | Main CTA buttons, active tabs. A vibrant but friendly electric blue/purple. |
| **Text Primary** | `#1A1A1D` / `#FFFFFF` | Headings, main values. |
| **Text Secondary** | `#71717A` / `#A1A1AA` | Subtitles, labels. |
| **Success** | `#10B981` | Positive returns. Soft green, not neon. |
| **Error** | `#EF4444` | Negative returns. Standard red. |
| **Warning** | `#F59E0B` | alerts. Amber. |

---

## 2. Global Components

### Typography (Plus Jakarta Sans)
-   **Display:** 40px (Hero numbers) - Modern, clean.
-   **Heading 1:** 28px (Screen titles)
-   **Heading 2:** 20px (Section headers)
-   **Body:** 16px (Standard text, line-height 1.5 for readability)
-   **Caption:** 13px (Labels, secondary info)

### UI Elements
-   **Buttons:**
    -   *Primary:* Solid Brand Color (`#5B4DFF`), fully rounded pills (or large 16px radius). Shadow for depth.
    -   *Secondary:* Subtle background (`#F0F0FF` / `#2D2D33`) with primary text.
-   **Cards:** Clean surface, subtle shadow (elevation 2), 20px padding. Distinct separation from background.
-   **Charts:** Smooth Bezier curves. Gradient fill. Simple axes.
-   **Inputs:** Clean outlines, clear distinct focus states.

---

## 3. Screen-by-Screen Specifications

### 3.1 Onboarding Flow

**1. Splash Screen**
-   **Visual:** BayesVest Logo (clean, iconic) centered.
-   **Background:** Solid brand color or subtle mesh gradient.
-   **Action:** Smooth fade to landing.

**2. Landing / Welcome**
-   **Goal:** Friendly introduction.
-   **Content:**
    -   Illustration: Abstract 3D or clean 2D vector showing growth/data.
    -   Headline: "Invest Smarter with AI."
    -   Subtext: "BayesVest simplifies your portfolio tracking."
    -   **Buttons:** Large, welcoming "Get Started" and "Log In".

**3. Authentication (Login / Sign Up)**
-   **Layout:** Simple, centered form.
-   **Fields:** Large input fields. Helpful text.
-   **Social:** "Continue with Apple/Google" prominent.

**4. Risk Profile Quiz (The "Getting to Know You")**
-   **Style:** Conversational. One question per screen.
-   **Visuals:** Use friendly icons/emojis for the risk levels (e.g., 🛡️ Conservative vs 🚀 Aggressive).
-   **Progress:** Clear progress bar.

---

### 3.2 Main Tab Navigation

**Tabs:** Simple icons, labeled.
1.  **Home** (Dashboard)
2.  **Portfolio** (Assets)
3.  **Insights** (AI Analysis)
4.  **Profile** (Settings)

---

### 3.3 Dashboard (Home)

**1. Portfolio Summary (The "Glance")**
-   **Card:** Top of screen.
-   **Total Value:** Large, readable.
-   **Trend:** Simple graph line in background of card.
-   **Stats:** Daily/Total gain clearly labeled.

**2. Health Check** (AI Score)
-   **Visual:** A friendly donut chart or gauge.
-   **Text:** "Your portfolio is looking healthy!" or "Action needed."
-   **Score:** Large number (e.g., 85/100).

**3. Action Items (Feed)**
-   **Cards:** "Review Tesla Prediction", "New Rebalance Suggestion".
-   **Style:** Notification-style cards. Clear "Dismiss" or "View" actions.

---

### 3.4 Portfolio Screen (Assets)

**1. List View:**
-   **Clean Rows:** Icon - Name - Price - Graph (mini) - Value.
-   **Holdings/Trades Toggle:** Segmented control at top.
**2. Add Button:**
-   **FAB:** Prominent floating button at bottom right to "Add Transaction".

---

### 3.5 Log Trade Modal (Easy Entry)

**Goal:** Frictionless entry.
**Design:** Bottom Sheet (slides up from bottom).
**Steps:**
1.  **Select Asset:** Search bar.
2.  **Details:** Big inputs for "Quantity" and "Price".
3.  **Date:** Default to "Now".
**Confirmation:** "Trade Logged!" toast message.

---

### 3.6 Stock Details (Deep Dive)

**Header:** Clean chart with time toggles (1D, 1W, 1Y).
**Bayesian Insights:**
-   **Prediction:** "AI Forecast: Bullish 📈"
-   **Confidence:** "High Confidence (85%)" - Use a confidence bar.
-   **Price Target:** Simple range visualizer (Low --------- Target --------- High).

---

### 3.7 Analysis / Rebalancing

**Visual:** "Current" vs "Target"
**Donut Charts:** Side-by-side or togglable.
**Suggestions:**
-   **List:** "Sell 5 AAPL", "Buy 10 VTI".
-   **Why:** "To reduce Tech exposure." (Plain English explanations).

---

## 4. Interactions & Animations

1.  **Micro-interactions:** Buttons press down slightly. Toggles slide smoothly.
2.  ** Transitions:** Screens slide in from right (iOS style). Modals slide up.
3.  **Empty States:** Friendly illustrations when no data is present (e.g., "No trades yet? Add your first one!").

---

## 5. Assets Needed

1.  **Icons:** Rounded line icons (e.g., Phosphor, Heroicons).
2.  **Illustrations:** 3-4 key illustrations for Onboarding and Empty States.
3.  **Stock Logos:** Clean circular logos.

---

**Notes for Designer:**
-   **Clarity over Flash:** The AI logic is complex; the UI must be simple.
-   **Readability:** Ensure high contrast for text.
-   **Trust:** The design should feel professional and secure, like a banking app, but modern.
