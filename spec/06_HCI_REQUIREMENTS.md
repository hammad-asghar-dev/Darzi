# 06 — HCI Requirements (every screen must meet these)

These map directly to sections 6 (Usability) and 7 (HCI concepts) of the report. Implement them deliberately and add a short code comment `// HCI: <principle>` where each is applied, so screenshots and code can be referenced in the report.

## Nielsen's 10 heuristics — where each is applied
| Heuristic | Where in Darzi |
|---|---|
| 1. Visibility of system status | Order status timeline; stepper in order flow; plan usage bar; loading skeletons; button spinners |
| 2. Match with the real world | Tailoring words customers use (Kameez, Shalwar, Collar, Cuffs, Darzi); PKR prices; Pakistani phone format; illustrations of real body measurements |
| 3. User control and freedom | Back on every step; edit any measurement from review; cancel order while "Received"; remove filter chips; Skip on onboarding |
| 4. Consistency and standards | One design system for web + app; same icons, colours, button styles, status names everywhere |
| 5. Error prevention | Measurement range checks; disabled Place Order until valid; min ready-by date; confirm dialogs for cancel, status change, plan change |
| 6. Recognition rather than recall | Saved measurement profiles; illustration per measurement; order summary on checkout; recent/active orders on home |
| 7. Flexibility and efficiency | Saved profiles skip re-measuring; filters and sort; search; keyboard Enter = Next on web |
| 8. Aesthetic and minimalist design | Plain design with white space and few colours; one measurement per step; only essential info on cards |
| 9. Help users recognise, diagnose, recover from errors | Plain-language error messages next to fields that say how to fix ("Chest is usually 28–60 inches — please check your value") |
| 10. Help and documentation | Helper text under each measurement; FAQ on pricing; Help & FAQ in app profile |

## Other course concepts to show
- **Norman's design principles:** affordances (buttons look clickable, card borders darken on hover), signifiers (arrows, "Tap to edit"), feedback (toasts, live status), mapping (stepper order matches flow), constraints (disabled buttons, number-only inputs), conceptual model (order = design + tailor + measurements + options).
- **Gestalt principles:** proximity (grouped form fields), similarity (all cards same style), common region (summary card), continuity (timeline line).
- **Fitts's law:** large primary buttons; sticky bottom action bar in app; 48dp targets.
- **Hick's law:** max 3–5 options per customisation group; one measurement per step.
- **Miller's law / chunking:** 9 measurements split into steps; order flow split into 3 stages.
- **Accessibility (WCAG 2.1 AA):** contrast ≥ 4.5:1 for text; text not below 14px; labels for all inputs; alt text; keyboard navigation and focus ring on web; screen-reader labels in app; status never shown by colour alone (icon + text); text size option in app; reduced motion support.
- **User-centred design:** personas (overview spec), task flows, iterative improvement through follow-up prompts (recorded in the prompt log).
- **Mental models:** flow mirrors the real tailor visit: choose → measure → customise → pay → collect.

## Usability checklist (verify before each part is "done")
- [ ] Every page reachable from navigation; no dead ends; 404 page exists.
- [ ] Every form has labels, inline validation, clear errors, success feedback.
- [ ] Loading, empty and error states exist for every list.
- [ ] Text contrast passes AA; no gold body text on light backgrounds.
- [ ] Works at 360px width and on desktop.
- [ ] Keyboard-only navigation works on web (Tab/Shift+Tab/Enter/Esc).
- [ ] Status chips use icon + text, not colour alone.
