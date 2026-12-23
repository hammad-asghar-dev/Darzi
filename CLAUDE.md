# CLAUDE.md — Darzi (HCI Semester Project)

You are building **Darzi**, a multi-tenant SaaS platform for tailor shops in Pakistan, as an HCI course project.
This file is the main instruction file. Read it fully, then read every file in `spec/` before writing any code.

## What must be delivered
1. `website/` — a website with **16 connected pages** (min 10 required by the course).
2. `app/` — an Expo React Native mobile app with **14 connected screens** (min 10 required).
3. Both on the **same topic**, using the **same Firebase project** (shared data: an order placed in the app appears on the shop dashboard on the website).
4. Pages/screens must be connected so a user can complete real tasks end to end.
5. Everything must open and run, and be deployable for **free** (website: Vercel / Netlify / GitHub Pages; app: Expo free plan; backend: Firebase Spark plan).

## Spec files (read in this order)
| File | What it covers |
|---|---|
| `spec/01_PROJECT_OVERVIEW.md` | Problem, users, SaaS model, scope |
| `spec/02_DESIGN_SYSTEM.md` | Colours, fonts, components, imagery — follow strictly |
| `spec/03_WEBSITE_SPEC.md` | All 16 website pages, content and behaviour |
| `spec/04_APP_SPEC.md` | All 14 app screens, navigation and behaviour |
| `spec/05_FIREBASE_SPEC.md` | Auth, Firestore data model, security rules, seed data |
| `spec/06_HCI_REQUIREMENTS.md` | Usability and HCI rules every screen must meet |
| `spec/07_BUILD_PLAN.md` | Build order and acceptance checks |

## Tech stack (do not change without asking)
- **Website:** plain HTML5 + CSS3 + vanilla JavaScript (ES modules). No build step. Firebase Web SDK (modular, v10+ or latest) loaded from the official gstatic CDN. One shared `css/style.css`, shared `js/` modules, one HTML file per page.
- **App:** JavaScript (not TypeScript), Expo (use the SDK version that `create-expo-app` installs) + **Expo Router** + Firebase JS SDK + `expo-image`, `@expo/vector-icons`, `expo-font` with Google Fonts packages. Before using any Expo API, check the versioned docs for the installed SDK at https://docs.expo.dev — Expo changes between SDKs, do not rely on memory.
- **Backend:** Firebase Authentication (Email/Password only — no phone/SMS auth, it costs money) + Cloud Firestore. Stay on the **free Spark plan**. Do **not** use Cloud Functions or Firebase Storage (Storage needs Blaze on new projects). Images are URLs (Unsplash/Pexels) stored as strings.
- **Payments:** demo only. "Cash on Delivery" for customers; subscription upgrades write a demo invoice marked "Paid (demo)". No real payment gateway.

## Folder structure
```
darzi/
├── CLAUDE.md
├── spec/
├── website/
│   ├── index.html … (16 pages)
│   ├── css/style.css
│   ├── js/firebase-config.js   (placeholder keys, user fills in)
│   ├── js/firebase.js, auth.js, db.js, ui.js, pages/*.js
│   └── assets/ (logo.svg, illustrations/*.svg)
├── app/            (Expo project)
│   ├── src/app/    (Expo Router routes)
│   ├── src/components/, src/lib/firebase.js, src/theme.js
│   └── assets/
├── report/         (screenshots/, prompt-log.md, report template)
└── README.md       (how to run, deploy, demo accounts)
```

## Working rules
- **Main goal:** a real, working app that does not look AI-made. Few colours, real photos, simple words. See the first section of `spec/02_DESIGN_SYSTEM.md`.
- Build in the order given in `spec/07_BUILD_PLAN.md`. Finish and test one part before starting the next.
- Follow `spec/02_DESIGN_SYSTEM.md` exactly — same colours, fonts, spacing and components on website and app.
- Never hard-code real API keys in commits beyond the Firebase web config (which is public by design). Put the config in one file per project only (`website/js/firebase-config.js` and `app/src/lib/firebase-config.js`).
- Keep code readable and commented; the student must explain it in a viva.
- Every form: inline validation, clear error messages, disabled submit while saving, success feedback.
- Every data screen: loading state, empty state, error state.
- After each part, list what was built and how to run it, in plain language.
- **Prompt log:** after every prompt, append a row to `report/prompt-log.md` with: number, the prompt text exactly as the user wrote it, and a one-line summary of what changed. Fill in the tool and exact model you are really running as; the student checks it and adds the IDE. Never write a model that was not used.
- If a requirement is unclear, ask the user one short question instead of guessing.
