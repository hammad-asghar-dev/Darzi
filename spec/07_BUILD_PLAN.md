# 07 — Build Plan and Acceptance Checks

Build in this order. Stop after each phase, report what was built and how to test it, and wait for the user before continuing.

## Phase 1 — Foundation (website)
- Folder structure, `css/style.css` with all design tokens and components, `js/ui.js` (navbar, footer, toast, dialog, skeleton), logo SVG, measurement SVG illustrations, Firebase config placeholder + `firebase.js`, `auth.js` (sign up, login, logout, role guard), `db.js` (all Firestore functions).
- Firebase setup guidance for the user (see Firebase spec, steps 1–8).
- `website/START_WEBSITE.bat`: starts a local server with `npx --yes http-server . -o -c-1`. ES modules do not load when `index.html` is double-clicked, so the zip needs this to "open and run". Every page also shows a short "Please open this site with START_WEBSITE.bat" message if opened as a `file://` page.
- **Check:** landing page renders with the design system; login/sign up works against Firebase; the security rules pass the three "must be denied" tests in the Firebase spec.

## Phase 2 — Website public & customer pages
Pages 1–3 and 5–14, plus `seed.html` and `404.html`.
- **Check:** after seeding, a customer can complete Task 1 (place an order) and Task 2 (track it) end to end; order appears in Firestore.

## Phase 3 — Website SaaS pages
Pages 4, 15, 16.
- **Check:** a new shop registers, sees only its own orders, changes an order status (customer tracking page updates live), upgrades plan and sees a new invoice.

## Phase 4 — Mobile app
- `npx create-expo-app@latest app` (then switch to/keep Expo Router per current Expo docs), install dependencies with `npx expo install`, theme, fonts, Firebase with AsyncStorage persistence, order draft context, then screens 1–14.
- **Check:** runs in Expo Go; a customer places an order in the app; the shop dashboard on the website shows it; changing status on the website updates Track Order in the app live.

## Phase 5 — Polish & accessibility pass
- Run through the checklist in `spec/06_HCI_REQUIREMENTS.md` on every page and screen. Fix contrast, focus, labels, empty states, responsive issues.
- Consistency check: compare website and app side by side (colours, fonts, wording, icons).

## Phase 6 — Deploy (free) and package
- GitHub: one public repository for both website and app: https://github.com/hammad-asghar-dev/Darzi (`website/` and `app/` folders).
- Website: deploy on Vercel or Netlify (static, no build command, output = `website`) or GitHub Pages. Add the domain to Firebase authorized domains.
- App: `npx expo start` for Expo Go demo; optional Android APK with `npx eas-cli@latest build -p android --profile preview` (free plan; add a `preview` profile with `"android": {"buildType": "apk"}` in `eas.json`). Optional web build of the app.
- `README.md`: how to run both, Firebase setup, demo accounts, live links, image credits.
- Create `Name_RegNo_Website.zip` (complete website folder) and `Name_RegNo_App.zip` (complete app folder **without** `node_modules`, `.expo`, `dist`). Ask the student for their name and registration number. Put a short `README.txt` in each zip: website → Node.js installed, run `START_WEBSITE.bat`; app → `npm install`, then `npx expo start`.
- **Check:** unzip both into a new empty folder and follow each README.txt; both must open and run.

## Phase 7 — Report material
- Take screenshots: all 16 website pages (desktop 1440×900) and all 14 app screens (phone frame 390×844, via Expo web or device). Save to `report/screenshots/website/` and `report/screenshots/app/` named `01-landing.png` etc.
- Two task-flow screenshot sequences (Task 1 place order; Task 3 shop updates status → customer sees it).
- Fill `report/REPORT_TEMPLATE.md` sections 1–7 using the real build; section 8 from `report/prompt-log.md`; sections 9–10 with the GitHub and live links.
- Save the report as `Name_RegNo_Report` (Word or PDF). It is submitted separately, **never inside a zip**.

## Teacher's requirements → where they are covered
| Guideline | Covered by |
|---|---|
| Website, min 10 pages | 16 pages (Phases 1–3) |
| App, min 10 screens | 14 screens (Phase 4) |
| Same topic, connected, real tasks | Darzi on both; 4 core tasks in the overview spec |
| Report sections 1–10 in order | `report/REPORT_TEMPLATE.md` |
| All prompts, follow-ups, exact tool, model, IDE | `report/prompt-log.md` |
| At least 2 screen flows | Report section 5 |
| Public GitHub repository | Phase 6, report section 9 |
| Live deployment (optional, extra credit) | Phase 6, report section 10 |
| 3 separate items named Name_RegNo | Phases 6–7 |

## Definition of done
- 16 website pages + 14 app screens, all connected, all tasks work end to end.
- Same Firebase data on both; live status updates visible.
- Runs from a fresh clone following README steps.
- Report material complete; prompt log complete.
