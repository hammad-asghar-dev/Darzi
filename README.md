# Darzi

Darzi lets people order stitched clothes from tailor shops in Pakistan. Customers choose a design, add measurements and follow the order. Tailor shops get an online page and see their orders in one place.

Student project for Human-Computer Interaction (#61 Online Tailor Stitching Order and Measurement App, SaaS).

## What is ready
| Part | Status |
|---|---|
| Front page, login and sign up | Ready |
| Other website pages | Not built yet |
| Mobile app | Not built yet |

## Open the website on your computer
1. Install [Node.js](https://nodejs.org).
2. Open the `website` folder and double-click `START_WEBSITE.bat`.
3. The site opens at `http://127.0.0.1:5500`. Keep the black window open while you use it.

Opening `index.html` directly does not work, because browsers block this kind of code outside a web server.

## Built with
- **Website:** HTML, CSS and JavaScript (ES modules)
- **Login and database:** Firebase Authentication and Cloud Firestore (free Spark plan)
- **Fonts and icons:** Playfair Display, Inter, [Lucide](https://lucide.dev)

## Folders
| Folder or file | What is inside |
|---|---|
| `website/js/firebase.js` | Connects to Firebase |
| `website/js/auth.js` | Sign up, log in, page access |
| `website/js/db.js` | Every read and write to the database |
| `website/js/ui.js` | Menu, footer, cards, messages |
| `website/js/pages/` | One file for each page |
| `firestore.rules` | Who may read and change what |
| `spec/` | Project plan |
| `report/` | Report template and prompt log |

## Photo credits
All photos are free to use from [Unsplash](https://unsplash.com/license).

| Photo | Photographer |
|---|---|
| [Red embroidered shalwar kameez](https://unsplash.com/photos/rJirD6eI26I) | Shireen Lakdawala |
| [Tailor at a sewing machine](https://unsplash.com/photos/CeGMFgPHp9s) | Valentyn Kotelnikov |
| [Fabric rolls](https://unsplash.com/photos/vOFQ7q7Kky8) | Cosmin Ursea |
