# Lottie Studio AI

A professional, web-based Lottie JSON editor featuring AI-powered palette generation, design trend insights (via Google Gemini), and cloud synchronization (via Supabase).

## 🚀 Features

*   **Lottie Editing**: Modify text layers, shape colors, strokes, and replace images directly in the browser.
*   **AI Integration**:
    *   **Smart Palette**: Generate cohesive color palettes using **Gemini 3.0 Pro Thinking Mode**.
    *   **Trend Search**: Find latest design trends using **Gemini 2.5 Flash** with Google Search Grounding.
*   **Cloud Sync**: Save, update, and manage your animation library using **Supabase**.
*   **Real-time Preview**: Instant feedback on changes with 60FPS playback.
*   **Asset Management**: Drag & drop image replacement for Lottie assets.

## 📂 Project Structure

```
/
├── components/          # UI Components
│   ├── editor/          # Sub-components for the Editor Panel
│   │   ├── LayersTab.tsx
│   │   ├── PaletteTab.tsx
│   │   └── AssetsTab.tsx
│   ├── AIPanel.tsx
│   ├── EditorPanel.tsx  # Main Editor Container
│   ├── Header.tsx
│   ├── LibraryPanel.tsx
│   └── PreviewPanel.tsx
├── hooks/               # Custom React Hooks
│   ├── useAuth.ts       # Authentication logic
│   └── useDebounce.ts   # Performance optimization
├── services/            # API & External Services
│   ├── geminiService.ts # Google AI Studio integration
│   ├── lottieService.ts # Lottie JSON parsing & manipulation
│   └── supabaseClient.ts# Database connection
├── utils/               # Helper functions
│   └── colorUtils.ts    # Hex/RGB conversion & interpolation
├── types.ts             # TypeScript definitions
└── App.tsx              # Main Application Entry
```

## 🛠 Setup

1.  **Environment Variables**: Ensure `API_KEY` (Gemini) is set.
2.  **Supabase**: Run the SQL scripts provided in `services/supabaseClient.ts` to set up tables and RLS policies.
3.  **Install**: Standard React installation (handled by the environment).

## 🧠 Technical Highlights

*   **Debounced Editing**: Prevents UI freezing when typing in text fields by delaying Lottie re-renders.
*   **Expression Cleaning**: Automatically removes Lottie expressions (`.x` property) from text layers to allow manual editing.
*   **Modular Architecture**: Components are split by domain for easy maintenance.
