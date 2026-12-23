# PROMPTS — paste these into Claude Code, one at a time, in order

Open the `darzi` folder in VS Code, start Claude Code, choose the model and note its exact name, and paste each prompt. Wait for each phase to finish and test it before the next one.

**Important for your report:** copy every prompt you actually send (including your own fix-up prompts) into `report/prompt-log.md`. Claude Code is also told to do this, but check it.

---

### Prompt 1 — Read and plan
```
Read CLAUDE.md and every file in the spec folder. Then give me a short summary of what you will build, the folder structure, and any questions before you start. Do not write code yet.
```

### Prompt 2 — Phase 1: Foundation
```
Start Phase 1 from spec/07_BUILD_PLAN.md: create the website foundation (design system CSS, shared UI JS, logo, measurement SVG illustrations, Firebase files, auth and db modules) and build the Landing page and Login/Sign Up page. Then walk me step by step through setting up my free Firebase project and where to paste the config.
```

### Prompt 3 — Phase 2: Customer pages
```
Phase 2: build seed.html, 404.html and website pages 3 and 5 to 14 exactly as in spec/03_WEBSITE_SPEC.md, following the design system and HCI rules. When done, tell me how to load the demo data and how to test placing and tracking an order.
```

### Prompt 4 — Phase 3: SaaS pages
```
Phase 3: build Shop Registration, Shop Dashboard and Subscription & Billing (pages 4, 15, 16). Make sure each shop only sees its own orders and that status changes update the customer's tracking page live. Tell me how to test Task 3 and Task 4.
```

### Prompt 5 — Phase 4: Mobile app
```
Phase 4: create the Expo app in the app folder following spec/04_APP_SPEC.md, using the same Firebase project and the same design system. Check the Expo docs for the installed SDK version before using any API. Build all 14 screens and tell me how to run it on my phone with Expo Go.
```

### Prompt 6 — Phase 5: Polish
```
Phase 5: go through the checklist in spec/06_HCI_REQUIREMENTS.md for every website page and app screen and fix anything that fails. Then compare website and app for consistency and fix differences. List what you changed.
```

### Prompt 7 — Phase 6: Deploy and zip
```
Phase 6: help me push the project to a public GitHub repository, deploy the website for free on Vercel (or Netlify), add the domain to Firebase, and optionally build an Android APK on the Expo free plan. Write the README and create the Name_RegNo_Website.zip and Name_RegNo_App.zip files without node_modules, then test that both open and run from a fresh folder.
```

### Prompt 8 — Phase 7: Report material
```
Phase 7: take screenshots of all 16 website pages and all 14 app screens plus the two task flows, then fill report/REPORT_TEMPLATE.md sections 1 to 7 from the real build, section 8 from report/prompt-log.md, and sections 9 and 10 with my GitHub and live links.
```

---

## Useful fix-up prompts (use as needed, and log them too)
- `The <page/screen> doesn't look premium enough. Make it feel like a luxury boutique brand while keeping the design system.`
- `<page> shows this error: <paste error>. Fix it and explain the cause in one line.`
- `The measurement form is hard to use on mobile. Improve spacing, keyboard and button size.`
- `Check colour contrast on every page and fix anything below WCAG AA.`
- `The app and website look different on <screen>. Make them consistent.`
