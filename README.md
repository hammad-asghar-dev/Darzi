# Darzi

Darzi lets people order stitched clothes from tailor shops in Pakistan. Customers choose a design, add measurements and follow the order. Tailor shops get an online page and see their orders in one place.

Student project for Human-Computer Interaction (#61 Online Tailor Stitching Order and Measurement App, SaaS).

## What is ready
| Part | Status |
|---|---|
| Front page, login and sign up | Ready |
| Customer pages: home, designs, tailors, measurements, customize, checkout, tracking, my orders | Ready |
| Prices for tailor shops | Ready |
| Shop registration, dashboard and billing | Ready |
| Mobile app | Not built yet |

## Open the website on your computer
1. Install [Node.js](https://nodejs.org).
2. Open the `website` folder and double-click `START_WEBSITE.bat`.
3. The site opens at `http://127.0.0.1:5500`. Keep the black window open while you use it.

Opening `index.html` directly does not work, because browsers block this kind of code outside a web server.

## Add the example shops (once)
1. Sign up on the website with your own email.
2. In the Firebase console open Firestore, `users`, your user, and change `role` from `customer` to `super_admin`.
3. Open `seed.html` on the website and press **Load demo data**. It adds 6 shops and 18 designs.

Use a different account to order as a customer. The shops, phone numbers and reviews are examples.

## Demo accounts

There is one tailor (Qureshi Tailors) and one customer (Sana Malik) with dummy emails. This repository is public, so the logins are not written here. They are in `demo-accounts.txt` on the student's computer and go to the teacher with the submission.

## Try the shop side

1. Log out, open **For tailor shops** and choose a plan. Register a shop with an email that has no account yet.
2. In the dashboard, open **My designs** and add a design.
3. In another browser (or a private window), log in as a customer and order that design.
4. The order appears on the dashboard by itself. Change its status, and the customer's tracking page changes too.

The admin account can open every shop: choose one in **Viewing shop** on the dashboard.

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
| `website/js/config.js` | Plans, prices, cities and measurement ranges |
| `website/js/demo-data.js` | Example shops and designs |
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
| [Rafiq Tailors (shop photo)](https://unsplash.com/photos/sOZTWMz0n7g) | Duc Van |
| [Noor Couture (shop photo)](https://unsplash.com/photos/aL7mLl5DZk4) | Rod Long |
| [Ustad Bashir & Sons (shop photo)](https://unsplash.com/photos/aBPUn_CvWew) | Nasiru Othman |
| [Zari House (shop photo)](https://unsplash.com/photos/Of06TUP9m4I) | Matin Hosseini |
| [Lahore Stitch Studio (shop photo)](https://unsplash.com/photos/wiwhYQtjWQE) | Bozhin Karaivanov |
| [Karachi Kurta Co. (shop photo)](https://unsplash.com/photos/ewE4y3Q4MQ8) | Chiara Guercio |
| [Blue Shalwar Kameez](https://unsplash.com/photos/sLRFg-VC2FY) | Noor Alam |
| [White Kurta Pajama](https://unsplash.com/photos/tqwv73sGLZI) | Muhammad Numan |
| [White Kurta Pajama (second photo)](https://unsplash.com/photos/jbfPczfyyQQ) | Muhammad Numan |
| [Maroon Straight Kurta](https://unsplash.com/photos/1tk59j6Urvs) | Shazaf Zafar |
| [Navy Prince Coat](https://unsplash.com/photos/FZY5inPTc_c) | MOHAMMAD AL JANNAT RAKIN |
| [Cream Embroidered Sherwani](https://unsplash.com/photos/bPBxu6-blrU) | ARTO SURAJ |
| [Cream Embroidered Sherwani (second photo)](https://unsplash.com/photos/iiVy7LJvBnw) | ARTO SURAJ |
| [Purple Chiffon Suit](https://unsplash.com/photos/zWaiJcc0WAc) | Muneeb Malhotra |
| [Yellow Embroidered Suit](https://unsplash.com/photos/hbzeoDjfDAw) | Shireen Lakdawala |
| [Blue-Grey Embroidered Suit](https://unsplash.com/photos/emXLNzgf3p4) | Shireen Lakdawala |
| [Black Embroidered Suit](https://unsplash.com/photos/aBdtyKmjs7c) | Shireen Lakdawala |
| [Red Bridal Suit](https://unsplash.com/photos/k03w0on0ae8) | Zabih Bakhtiari |
| [Blue Walima Dress](https://unsplash.com/photos/JDYxnaxFJws) | Naeem Ad |
| [Blue Walima Dress (second photo)](https://unsplash.com/photos/Xco0gWXMJf4) | Naeem Ad |
| [Pink Lehenga](https://unsplash.com/photos/gUDW82ZWkvA) | LA International MakeUp Academy |
| [Boys' Black Shalwar Kameez](https://unsplash.com/photos/S84ZFm1fjcE) | Ashish Mughal |
| [Girls' Printed Kurti](https://unsplash.com/photos/Q0EkN_4tSxA) | Abdul Haseeb |
| [Girls' Flower Frock](https://unsplash.com/photos/VSIJulPHnC4) | Carrie Borden |
| [Grey Patterned Waistcoat](https://unsplash.com/photos/nE4b6ss0AR0) | Rudraansh Ghai |
| [Maroon Embroidered Waistcoat](https://unsplash.com/photos/ncK696WMWCo) | Hasibullah Sahil |
| [Lilac Waistcoat Suit](https://unsplash.com/photos/01dr7FTdJ6c) | Noor Alam |
| [Lilac Waistcoat Suit (second photo)](https://unsplash.com/photos/Xgip1NPJ_b4) | Noor Alam |
| [Black Cotton Kurta](https://images.unsplash.com/photo-1710624125523-3420db282dfe) | Noman Khan |
| [Light Green Printed Kurta](https://images.unsplash.com/photo-1727835523545-70ee992b5763) | Firangi Yarn Menswear Brand |
| [Dark Blue Sherwani](https://images.unsplash.com/photo-1534217466718-ef4950786e24) | Ahmed Syed |
