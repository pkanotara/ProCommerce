require("dotenv").config({ path: require("path").resolve(__dirname, "../../.env") });
const mongoose = require("mongoose");
const User = require("../models/User");
const Product = require("../models/Product");
const connectDB = require("../config/db");

const productsData = [
  // ── 1. Electronics ──
  {
    name: "Sony WH-1000XM5 Wireless Headphones",
    category: "Electronics",
    description: "Industry-leading noise canceling headphones with dual processors, 8 microphones, and up to 30-hour battery life for immersive audio clarity.",
    price: 24990,
    stock: 25,
    images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800"],
  },
  {
    name: "Ultra Slim Smartwatch Series 9",
    category: "Electronics",
    description: "Sleek fitness and health tracker featuring AMOLED retina display, ECG monitoring, blood oxygen sensor, and 7-day battery endurance.",
    price: 8999,
    stock: 40,
    images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800"],
  },
  {
    name: "Ergonomic Aluminum Laptop Stand",
    category: "Electronics",
    description: "Fully adjustable height and angle aluminum stand with heat ventilation pads designed for MacBook and all laptops up to 17 inches.",
    price: 2499,
    stock: 60,
    images: ["https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800"],
  },
  {
    name: "Keychron K2 RGB Wireless Mechanical Keyboard",
    category: "Electronics",
    description: "75% layout compact Bluetooth mechanical keyboard with hot-swappable Gateron Switches and customizable RGB backlighting.",
    price: 7999,
    stock: 18,
    images: ["https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800"],
  },
  {
    name: "Noise-Canceling True Wireless Earbuds",
    category: "Electronics",
    description: "Compact IPX7 waterproof wireless earbuds with active noise cancellation, deep bass drivers, and touch controls.",
    price: 3499,
    stock: 50,
    images: ["https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800"],
  },

  // ── 2. Fashion ──
  {
    name: "Classic Vintage Denim Trucker Jacket",
    category: "Fashion",
    description: "Premium heavy-weight 100% cotton denim jacket with reinforced stitching and timeless vintage wash.",
    price: 3999,
    stock: 30,
    images: ["https://images.unsplash.com/photo-1544441893-675973e31985?w=800"],
  },
  {
    name: "Minimalist Urban White Sneakers",
    category: "Fashion",
    description: "Handcrafted full-grain leather sneakers with breathable lining and memory foam cushioned insoles.",
    price: 4999,
    stock: 35,
    images: ["https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800"],
  },
  {
    name: "Genuine Bifold Leather Wallet",
    category: "Fashion",
    description: "Slim RFID-blocking genuine leather wallet with 8 card slots, dual cash compartment, and quick-access ID window.",
    price: 1499,
    stock: 75,
    images: ["https://images.unsplash.com/photo-1627123424574-724758594e93?w=800"],
  },
  {
    name: "Heavyweight Fleece Pullover Hoodie",
    category: "Fashion",
    description: "Ultra-soft cotton blend oversized hoodie featuring double-layer hood and spacious kangaroo pocket.",
    price: 2799,
    stock: 45,
    images: ["https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800"],
  },

  // ── 3. Home ──
  {
    name: "Handcrafted Nordic Ceramic Flower Vase",
    category: "Home",
    description: "Minimalist matte ceramic vase with modern geometric silhouette, perfect for dried flowers or Pampas grass.",
    price: 1899,
    stock: 22,
    images: ["https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?w=800"],
  },
  {
    name: "Dimmable LED Architect Desk Lamp",
    category: "Home",
    description: "Touch-controlled eye-caring desk lamp featuring 5 color temperature modes and integrated USB charging port.",
    price: 2999,
    stock: 30,
    images: ["https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800"],
  },
  {
    name: "Organic French Lavender Scented Candle",
    category: "Home",
    description: "100% natural soy wax candle infused with essential oils in a reusable amber glass jar. Burns for over 50 hours.",
    price: 999,
    stock: 80,
    images: ["https://images.unsplash.com/photo-1603006905003-be475563bc59?w=800"],
  },
  {
    name: "Waffle Knit Cotton Throw Blanket",
    category: "Home",
    description: "Breathable all-season 100% cotton waffle weave throw blanket for couch, sofa, or bedroom decor.",
    price: 2199,
    stock: 28,
    images: ["https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800"],
  },

  // ── 4. Beauty ──
  {
    name: "Hydrating Hyaluronic Acid Serum",
    category: "Beauty",
    description: "Intense moisture boost formula enriched with Vitamin B5 to plump skin, smooth fine lines, and restore radiance.",
    price: 899,
    stock: 90,
    images: ["https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800"],
  },
  {
    name: "Gentle Foaming Botanical Face Wash",
    category: "Beauty",
    description: "pH-balanced gentle cleanser with Green Tea and Chamomile extracts to clean pores without stripping skin moisture.",
    price: 649,
    stock: 100,
    images: ["https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800"],
  },
  {
    name: "Detoxifying Activated Charcoal Face Mask",
    category: "Beauty",
    description: "Deep pore cleansing clay mask that draws out impurities, absorbs excess oil, and leaves skin smooth and refreshed.",
    price: 799,
    stock: 65,
    images: ["https://images.unsplash.com/photo-1567928269927-abbc4677a96d?w=800"],
  },

  // ── 5. Books ──
  {
    name: "Atomic Habits by James Clear",
    category: "Books",
    description: "An Easy & Proven Way to Build Good Habits & Break Bad Ones. Millions of copies sold worldwide.",
    price: 599,
    stock: 120,
    images: ["https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800"],
  },
  {
    name: "The Psychology of Money by Morgan Housel",
    category: "Books",
    description: "Timeless lessons on wealth, greed, and happiness exploring how people think about money.",
    price: 499,
    stock: 110,
    images: ["https://images.unsplash.com/photo-1592496431122-2349e0fbc666?w=800"],
  },
  {
    name: "Deep Work by Cal Newport",
    category: "Books",
    description: "Rules for Focused Success in a Distracted World. Transform how you organize your cognitive work.",
    price: 549,
    stock: 85,
    images: ["https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800"],
  },

  // ── 6. Gaming ──
  {
    name: "Logitech G Pro X Superlight Gaming Mouse",
    category: "Gaming",
    description: "Ultra-lightweight 63g wireless gaming mouse with HERO 25K sensor and zero-additive PTFE feet for pro esports.",
    price: 11999,
    stock: 20,
    images: ["https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800"],
  },
  {
    name: "7.1 Surround Sound Gaming Headset",
    category: "Gaming",
    description: "Immersive 50mm driver headset with detachable noise-canceling microphone and memory foam ear cushions.",
    price: 3899,
    stock: 35,
    images: ["https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800"],
  },
  {
    name: "Dual Controller Fast Charging Dock",
    category: "Gaming",
    description: "Compact dual charging station for wireless gaming controllers with LED charge status indicators.",
    price: 1599,
    stock: 50,
    images: ["https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=800"],
  },

  // ── 7. Accessories ──
  {
    name: "Water-Resistant Commuter Backpack",
    category: "Accessories",
    description: "Modern minimalist laptop backpack with dedicated 15.6-inch compartment, anti-theft pocket, and luggage strap.",
    price: 3299,
    stock: 40,
    images: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800"],
  },
  {
    name: "Insulated Stainless Steel Water Bottle 750ml",
    category: "Accessories",
    description: "Double-wall vacuum insulated flask that keeps beverages cold for 24 hours or hot for 12 hours.",
    price: 1199,
    stock: 90,
    images: ["https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800"],
  },
  {
    name: "Magnetic Leather Cardholder Pouch",
    category: "Accessories",
    description: "Slim MagSafe compatible leather card wallet that snaps directly onto iPhone devices.",
    price: 1299,
    stock: 70,
    images: ["https://images.unsplash.com/photo-1627123424574-724758594e93?w=800"],
  },
];

const seedProducts = async () => {
  try {
    await connectDB();
    console.log("Seeding products across all categories...\n");

    // Find or create a seller account to associate products
    let seller = await User.findOne({ role: "salesperson" });
    if (!seller) {
      seller = await User.findOne({ role: "admin" });
    }
    if (!seller) {
      seller = await User.create({
        name: "Joe Seller",
        email: "sales@BuyNow.com",
        password: "Sales@123",
        role: "salesperson",
        storeName: "Joe's Premium Store",
      });
    }

    let addedCount = 0;
    for (const prodData of productsData) {
      // Check if product with this name exists
      const existing = await Product.findOne({ name: prodData.name });
      if (!existing) {
        await Product.create({
          ...prodData,
          sellerId: seller._id,
        });
        addedCount++;
        console.log(`  ✔ Added [${prodData.category.padEnd(12)}] ${prodData.name}`);
      } else {
        console.log(`  ℹ Already exists: [${prodData.category}] ${prodData.name}`);
      }
    }

    console.log(`\nSeed complete! Successfully added ${addedCount} products.`);
    process.exit(0);
  } catch (err) {
    console.error("Product seeding failed:", err.message);
    process.exit(1);
  }
};

seedProducts();
