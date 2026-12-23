# 01 — Project Overview

**Course project title (from faculty list):** #61 Online Tailor Stitching Order and Measurement App — SaaS: Yes
**Product name:** Darzi
**Tagline:** "Perfectly stitched, perfectly yours."

## Problem
Getting clothes stitched in Pakistan usually means visiting the tailor several times: to choose a design, to get measured, to check progress, and to collect. Measurements are written on paper slips that get lost, customers don't know when their order will be ready, and small tailor shops have no simple digital system to manage orders.

## Solution
Darzi is a **multi-tenant SaaS platform**:
- **Tailor shops** subscribe (Free / Basic / Pro) and get their own online shop page, design catalogue and order dashboard. Each shop sees only its own orders.
- **Customers** use Darzi for free: browse designs, pick a tailor, enter measurements with a guided illustrated form, customise the order, place it, and track its status.

## Users (personas)
1. **Ayesha, 24, customer** — university student, orders formal and casual suits, wants to avoid repeated tailor visits and know when her order is ready.
2. **Hamza, 32, customer** — office worker, orders shalwar kameez for himself and his father; wants to save measurements for family members.
3. **Ustad Rafiq, 48, tailor shop owner** — runs a 4-person shop; not very technical; needs a simple dashboard to see new orders and update their status.
4. **Platform admin** — the Darzi owner (optional super-admin view of shops and plans).

## SaaS model
| Plan | Price (demo) | Limits |
|---|---|---|
| Free | Rs 0 / month | Up to 20 orders per month, 6 designs |
| Basic | Rs 1,499 / month | Up to 100 orders per month, 30 designs |
| Pro | Rs 3,499 / month | Unlimited orders and designs, featured listing badge |

Customers are always free. Upgrading a plan creates a demo invoice ("Paid (demo)").

## Core tasks (must work end to end)
1. **Place an order:** Login → Home → Browse Designs → Design Details → Measurements → Customize → Checkout → Confirmation.
2. **Track an order:** Home → My Orders → Order Tracking (status timeline).
3. **Shop manages an order:** Shop Login → Shop Dashboard → open order → change status (Received → Cutting → Stitching → Ready → Delivered). The customer sees the new status in the app and website.
4. **Shop subscribes:** Pricing → Shop Registration → Shop Dashboard → Subscription & Billing → Upgrade.

## Out of scope
Real payments, SMS/phone login, live GPS tracking, chat, image uploads (use image URLs), multiple languages (English UI; Urdu garment names are fine, e.g. "Kameez").
