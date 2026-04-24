# Finance Dashboard

This is a modern, responsive web application for managing and displaying financial data. It features interactive charts, seamless routing, and a clean user interface.

## Tech Stack
- **React 19**
- **Vite** (for fast build and development)
- **Tailwind CSS v4** (for utility-first styling)
- **DaisyUI** (for ready-made, accessible component structures)
- **React Router v7** (for client-side routing)
- **Lucide React** (for scalable vector icons)

## Assignment Explanation: Layout & Responsive Footer Implementation

In this assignment, I encountered a couple of significant UI and layout challenges which required understanding how DaisyUI interacted with Tailwind CSS flexbox utilities. Below is a detailed breakdown of how I designed and solved the layout and footer integration to ensure a clean, responsive, and robust structural foundation.

### 1. The Layout and Footer Challenge
Initially, adding the footer created a structural issue. Because the application was wrapped inside DaisyUI's `.drawer` and `.drawer-content` classes, simply inserting a `<Footer />` component caused it to float awkwardly on the page, squishing content and failing to stretch correctly to the bottom of the screen. I also noticed the main content inside the dashboard wasn't horizontally centered at wider resolutions. 

**My Solution:**
To fix this, I refactored `Layout.jsx`. I restructured the `.drawer-content` wrapping `div` to be a flexbox column with a minimum height of the entire viewport using `flex flex-col min-h-screen`. 
Inside the layout, I positioned the `<Navbar />`, `<main>`, and `<Footer />` sequentially. 

The key to keeping the footer anchored to the bottom was turning the `<main>` tag into a growing flex item (`grow`). This forces the `main` container to span all available vertical space, dynamically pushing the `<Footer />` to the very bottom. Additionally, to keep the content centered and readable on ultra-wide screens, I applied `max-w-7xl mx-auto` to the main tag.

### 2. The Social Icons Challenge (Lucide-React Limitations)
For the footer, I initially planned to include standard social media icons (such as Twitter, GitHub, and LinkedIn). However, `lucide-react`, the icon library used in this project, intentionally does not provide brand logos out of the box because it strictly focuses on UI system icons. Incorporating a heavy secondary icon library just for three brand logos would be inefficient and bloat the application bundle sizes.

**My Solution:**
To respect the project's dependency structure but still demonstrate the structural styling and hover integrations of social icon "buttons", I swapped out the missing brand icons for the generic `<HeartPulse />` and `<Shield />` icons from `lucide-react`. The underlying code infrastructure (hover states, padding, rounded styles, and flex alignments) remains identical to how a real social icon bar would function. This proves an understanding of responsive icon-button design without unneeded dependency overhead.

## Setup Instructions

To run this project locally:

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the development server:
   ```bash
   npm run dev
   ```
