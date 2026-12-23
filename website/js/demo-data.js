// Example shops and designs, loaded once from seed.html by the admin.
// Photos are real photos from Unsplash (credits in README.md). Shops and reviews are examples.
const img = (id) => "https://images.unsplash.com/photo-" + id;

export const DEMO_SHOPS = [
  {
    id: "demo-rafiq-tailors", name: "Rafiq Tailors", city: "Rawalpindi", plan: "pro",
    address: "Shop 14, Commercial Market, Satellite Town", phone: "0300-0000001",
    about: "We stitch shalwar kameez and sherwanis for men. We keep your fitting loose or slim, as you ask, and one free alteration is included.",
    specialties: ["Men", "Waistcoat"], openingHours: "Monday to Saturday, 11 am to 9 pm",
    coverUrl: img("1791356632015-b9102e38752c"),
    sampleReviews: [
      { name: "Bilal", stars: 5, text: "The collar and shoulders were just right. Ready one day early." },
      { name: "Usman", stars: 5, text: "Good stitching and clean finishing inside." },
      { name: "Danish", stars: 4, text: "Nice fitting. The sleeves needed a small change, which was free." }
    ]
  },
  {
    id: "demo-noor-couture", name: "Noor Couture", city: "Lahore", plan: "pro",
    address: "22-B, Main Boulevard, Gulberg III", phone: "0300-0000002",
    about: "Bridal and formal wear for women, with hand embroidery done in our own workshop. Bridal orders include two fittings.",
    specialties: ["Women", "Bridal"], openingHours: "Tuesday to Sunday, 12 pm to 9 pm",
    coverUrl: img("1507434745378-235a6297156b"),
    sampleReviews: [
      { name: "Hira", stars: 5, text: "The embroidery looked the same as the picture." },
      { name: "Sana", stars: 5, text: "They explained every step and called me for a fitting." },
      { name: "Mahnoor", stars: 4, text: "Beautiful work. Order early in wedding season." }
    ]
  },
  {
    id: "demo-ustad-bashir", name: "Ustad Bashir & Sons", city: "Islamabad", plan: "basic",
    address: "Shop 6, Karachi Company, G-9 Markaz", phone: "0300-0000003",
    about: "A family shop for sherwanis and waistcoats. Father and two sons, all of us stitch.",
    specialties: ["Men", "Waistcoat", "Kids"], openingHours: "Monday to Saturday, 10 am to 8 pm",
    coverUrl: img("1793141291841-9bb28d879e2b"),
    sampleReviews: [
      { name: "Hamza", stars: 5, text: "Ordered a waistcoat for my father and it fitted well." },
      { name: "Adeel", stars: 4, text: "Strong stitching and a fair price." }
    ]
  },
  {
    id: "demo-zari-house", name: "Zari House", city: "Karachi", plan: "basic",
    address: "Shop 31, Tariq Road, PECHS", phone: "0300-0000004",
    about: "Embroidered suits for women, from simple daily wear to wedding events.",
    specialties: ["Women", "Bridal"], openingHours: "Every day, 12 pm to 10 pm",
    coverUrl: img("1662407439001-749f5254afae"),
    sampleReviews: [
      { name: "Ayesha", stars: 4, text: "The dupatta border was very neat." },
      { name: "Komal", stars: 5, text: "Colour and fitting were both good." }
    ]
  },
  {
    id: "demo-lahore-stitch", name: "Lahore Stitch Studio", city: "Lahore", plan: "free",
    address: "House 9, Street 4, Johar Town", phone: "0300-0000005",
    about: "A small shop for children's clothes and simple suits. We leave extra cloth in the seams so clothes last longer.",
    specialties: ["Kids", "Women"], openingHours: "Monday to Friday, 10 am to 6 pm",
    coverUrl: img("1660733101195-f688256c8854"),
    sampleReviews: [
      { name: "Rabia", stars: 4, text: "My daughter's frock was comfortable and the size was right." }
    ]
  },
  {
    id: "demo-karachi-kurta", name: "Karachi Kurta Co.", city: "Karachi", plan: "free",
    address: "Shop 3, Block 5, Clifton", phone: "0300-0000006",
    about: "Cotton and lawn kurtas for every day. Simple cuts, quick delivery.",
    specialties: ["Men", "Kids"], openingHours: "Monday to Saturday, 11 am to 8 pm",
    coverUrl: img("1718049942873-58bd663206dc"),
    sampleReviews: [
      { name: "Fahad", stars: 4, text: "Good plain kurta, ready in five days." },
      { name: "Zain", stars: 4, text: "Light cloth, good for summer." }
    ]
  }
];

const d = (id, shopId, title, category, basePrice, deliveryDays, popularity, photos, description, fabricOptions, included) =>
  ({ id: "demo-" + id, shopId: "demo-" + shopId, title, category, basePrice, deliveryDays, popularity, images: photos.map(img), description, fabricOptions, included });

export const DEMO_DESIGNS = [
  // Men
  d("blue-shalwar-kameez", "rafiq-tailors", "Blue Shalwar Kameez", "Men", 3200, 7, 98, ["1770359993283-a2c2f386584e"],
    "A plain blue suit with a classic collar and buttoned cuffs. Good for office, Friday and family visits.",
    ["Wash and wear", "Cotton", "Khaddar"], ["Kameez", "Shalwar", "One free alteration"]),
  d("white-kurta-pajama", "karachi-kurta", "White Kurta Pajama", "Men", 2400, 5, 91, ["1734418038517-ffc3a6a6751f", "1734418038940-2e5ee6a1b478"],
    "A light white kurta with a band collar. Simple enough for every day and neat enough for Eid.",
    ["Cotton", "Lawn"], ["Kurta", "Pajama"]),
  d("maroon-kurta", "karachi-kurta", "Maroon Straight Kurta", "Men", 1800, 5, 74, ["1628250521470-28c1fc54616c"],
    "A knee-length kurta with a short button front. Wear it with trousers or jeans.",
    ["Cotton", "Khaddar"], ["Kurta"]),
  d("navy-prince-coat", "ustad-bashir", "Navy Prince Coat", "Men", 14500, 14, 80, ["1785613590868-21f188fad922"],
    "A long buttoned coat with a worked collar, for wedding guests and engagements.",
    ["Jamawar", "Raw silk"], ["Prince coat with lining", "One fitting", "One free alteration"]),
  d("cream-sherwani", "rafiq-tailors", "Cream Embroidered Sherwani", "Men", 24000, 21, 88, ["1783188223691-8a233ee51cd8", "1783188223239-d27dbdd0b95a"],
    "A cream sherwani with light embroidery on the front, for the groom.",
    ["Raw silk", "Jamawar"], ["Sherwani with lining", "Two fittings", "One free alteration"]),
  // Women
  d("purple-chiffon-suit", "zari-house", "Purple Chiffon Suit", "Women", 6800, 12, 95, ["1705920824583-0e783235394d"],
    "A chiffon shirt with matching embroidery and dupatta, for dinners and small wedding events.",
    ["Chiffon", "Organza"], ["Shirt with lining", "Trousers", "Dupatta edging"]),
  d("yellow-cotton-suit", "zari-house", "Yellow Embroidered Suit", "Women", 4500, 9, 86, ["1733470324488-d0e10d014d80"],
    "A long straight shirt with an embroidered border at the bottom. Good for a mayun or summer day.",
    ["Lawn", "Cotton net"], ["Shirt", "Trousers", "Dupatta edging"]),
  d("blue-grey-suit", "noor-couture", "Blue-Grey Embroidered Suit", "Women", 7500, 12, 90, ["1733470381436-bb5a2a441708"],
    "White thread embroidery on a soft blue-grey shirt, with sheer sleeves.",
    ["Chiffon", "Lawn"], ["Shirt with lining", "Trousers", "Dupatta edging"]),
  d("black-embroidered-suit", "noor-couture", "Black Embroidered Suit", "Women", 8900, 14, 93, ["1733470381591-c5dfb9df3c3d"],
    "Black shirt with white embroidery on the neck, sleeves and border, and a worked dupatta.",
    ["Chiffon", "Organza"], ["Shirt with lining", "Trousers", "Dupatta edging"]),
  // Bridal
  d("red-bridal-suit", "noor-couture", "Red Bridal Suit", "Bridal", 25000, 21, 97, ["1701385206001-bd58ea5d8fe7"],
    "A red and gold bridal shirt with full hand work on the front and sleeves.",
    ["Raw silk", "Velvet"], ["Shirt with lining", "Lehenga or sharara", "Dupatta edging", "Two fittings"]),
  d("blue-walima-dress", "noor-couture", "Blue Walima Dress", "Bridal", 23500, 21, 84, ["1747847471517-952a3eb93a89", "1747847470997-73ae2cd1cfaa"],
    "A deep blue dress with silver and gold work, made for the walima.",
    ["Raw silk", "Velvet"], ["Shirt with lining", "Lehenga", "Dupatta edging", "Two fittings"]),
  d("pink-lehenga", "zari-house", "Pink Lehenga", "Bridal", 21000, 20, 82, ["1794893552686-6dcb717f20df"],
    "A soft pink lehenga with all-over work and a net dupatta, for a nikah or engagement.",
    ["Net", "Organza"], ["Blouse", "Lehenga with lining", "Dupatta edging", "One fitting"]),
  // Kids
  d("boys-black-suit", "ustad-bashir", "Boys' Black Shalwar Kameez", "Kids", 1900, 6, 79, ["1654363761829-7c9482cb5725"],
    "A small version of the classic suit, with a band collar and room to move.",
    ["Wash and wear", "Cotton"], ["Kameez", "Shalwar"]),
  d("girls-printed-kurti", "lahore-stitch", "Girls' Printed Kurti", "Kids", 1800, 5, 72, ["1789563113903-3347cdc64a30"],
    "A printed kurti with a simple neck, soft enough for school holidays and play.",
    ["Lawn", "Cotton"], ["Kurti", "Trousers"]),
  d("girls-party-frock", "lahore-stitch", "Girls' Flower Frock", "Kids", 3600, 8, 77, ["1661274766856-045cd6f9250e"],
    "A long frock with a full skirt and soft lining, for Eid and weddings.",
    ["Organza", "Cotton net"], ["Frock with soft lining"]),
  // Waistcoats
  d("grey-waistcoat", "ustad-bashir", "Grey Patterned Waistcoat", "Waistcoat", 4200, 8, 81, ["1710242350089-65eef7e49364"],
    "A grey patterned waistcoat that goes over a dark shalwar kameez.",
    ["Jamawar", "Tweed"], ["Waistcoat with lining"]),
  d("maroon-waistcoat", "rafiq-tailors", "Maroon Embroidered Waistcoat", "Waistcoat", 5500, 10, 89, ["1750785761104-3db8b016b0b2"],
    "A maroon waistcoat with embroidery on one side, worn over a white suit.",
    ["Velvet", "Raw silk"], ["Waistcoat with lining", "One free alteration"]),
  d("lilac-waistcoat", "rafiq-tailors", "Lilac Waistcoat Suit", "Waistcoat", 7200, 10, 76, ["1774267230662-575d1f4ec1bd", "1774267230654-ad5335ecd6f0"],
    "A light suit with a matching waistcoat, for a mehndi or daytime event.",
    ["Cotton", "Jamawar"], ["Kameez", "Trousers", "Waistcoat with lining"])
];
