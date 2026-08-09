import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { connectDB } from "../config/db.js";

import User from "../models/User.js";
import Address from "../models/Address.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Review from "../models/Review.js";
import Wishlist from "../models/Wishlist.js";
import Coupon from "../models/Coupon.js";
import Portfolio from "../models/Portfolio.js";
import Content from "../models/Content.js";
import SocialAccount from "../models/SocialAccount.js";
import Booking from "../models/Booking.js";
import Collaboration from "../models/Collaboration.js";
import Message from "../models/Message.js";
import Settings from "../models/Settings.js";
import ShippingZone from "../models/ShippingZone.js";
import ActivityLog from "../models/ActivityLog.js";

const CREAM = "f3ead9";
const GOLD = "b8860b";
const INK = "191512";

function ph(text, w = 900, h = 1100, bg = CREAM, fg = GOLD) {
  return `https://placehold.co/${w}x${h}/${bg}/${fg}?font=playfair-display&text=${encodeURIComponent(text)}`;
}

const SAMPLE_VIDEO_1 = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
const SAMPLE_VIDEO_2 = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4";

async function seed() {
  await connectDB();
  console.log("Clearing existing data...");
  await Promise.all([
    User.deleteMany({}),
    Address.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Order.deleteMany({}),
    Review.deleteMany({}),
    Wishlist.deleteMany({}),
    Coupon.deleteMany({}),
    Portfolio.deleteMany({}),
    Content.deleteMany({}),
    SocialAccount.deleteMany({}),
    Booking.deleteMany({}),
    Collaboration.deleteMany({}),
    Message.deleteMany({}),
    Settings.deleteMany({}),
    ShippingZone.deleteMany({}),
    ActivityLog.deleteMany({}),
  ]);

  console.log("Creating settings...");
  await Settings.create({
    key: "site",
    brand: {
      name: "Beauty by Horbah's",
      tagline: "Jewelry that tells a story. Beauty that empowers. Content that connects.",
      logo: "",
      favicon: "",
    },
    contact: {
      email: "hello@beautybyhorbahs.com",
      phone: "+234 812 345 6789",
      whatsapp: "+234 812 345 6789",
      address: "Lagos, Nigeria",
      responseTime: "Within 24 hours",
    },
    homepage: {
      heroTitle: "Jewelry. Beauty. Creativity.",
      heroSubtitle: "Jewelry that tells a story. Makeup that empowers. Content that inspires. Let's create magic together.",
      heroImage: "/images/hero-home.jpg",
      heroVideo: "",
      announcementBar: "Free shipping on orders over ₦100,000",
    },
    seo: {
      metaTitle: "Beauty by Horbah's | Jewelry, Beauty & Content",
      metaDescription: "Premium jewelry, makeup artistry and content creation by Horbah.",
      ogImage: "/images/og-image.jpg",
      keywords: "jewelry, gold jewelry, makeup artist, content creator, Nigeria",
    },
    freeShippingThreshold: 100000,
  });

  console.log("Creating admin & staff users...");
  const [superAdmin, storeManager, contentManager, supportStaff] = await User.create([
    { name: "Horbah Admin", email: "admin@beautybyhorbahs.com", password: "Admin@12345", role: "super_admin" },
    { name: "Amaka Store", email: "store@beautybyhorbahs.com", password: "Admin@12345", role: "store_manager" },
    { name: "Chioma Content", email: "content@beautybyhorbahs.com", password: "Admin@12345", role: "content_manager" },
    { name: "Tolu Support", email: "support@beautybyhorbahs.com", password: "Admin@12345", role: "support_staff" },
  ]);

  console.log("Creating customers...");
  const customerData = [
    ["Amaka Nwosu", "amaka.nwosu@mail.com"],
    ["Bola Adeyemi", "bola.adeyemi@mail.com"],
    ["Chioma Okafor", "chioma.okafor@mail.com"],
    ["Temilola Johnson", "temilola.j@mail.com"],
    ["Hauwa Ibrahim", "hauwa.ibrahim@mail.com"],
    ["Blessing Etim", "blessing.etim@mail.com"],
    ["Amara Queen", "customer@beautybyhorbahs.com"],
  ];
  const customers = await User.create(
    customerData.map(([name, email]) => ({ name, email, password: "Customer@123", phone: "+234 812 345 6789", role: "customer" }))
  );
  await Wishlist.create(customers.map((c) => ({ user: c._id, products: [] })));

  await Address.create([
    {
      user: customers[0]._id,
      label: "Home Address",
      fullName: customers[0].name,
      phone: "+234 812 345 6789",
      addressLine1: "23 Admiralty Way",
      addressLine2: "Lekki Phase 1",
      state: "Lagos",
      city: "Lagos",
      postalCode: "106104",
      isDefault: true,
    },
    {
      user: customers[0]._id,
      label: "Work Address",
      fullName: customers[0].name,
      phone: "+234 903 456 7890",
      addressLine1: "10B Bishop Oluwole Street",
      addressLine2: "Victoria Island",
      state: "Lagos",
      city: "Lagos",
      postalCode: "106104",
      isDefault: false,
    },
  ]);

  console.log("Creating categories...");
  const categoryDefs = [
    { name: "Necklaces", description: "Timeless gold-plated necklaces for every occasion." },
    { name: "Earrings", description: "Statement and everyday earrings." },
    { name: "Rings", description: "Solitaire, stacking and statement rings." },
    { name: "Bracelets", description: "Delicate chains and bold cuffs." },
    { name: "Sets", description: "Curated matching jewelry sets." },
  ];
  const categories = await Category.create(
    categoryDefs.map((c, i) => ({ ...c, image: ph(c.name, 700, 500), order: i }))
  );
  const [necklaces, earrings, rings, bracelets, sets] = categories;

  console.log("Creating products...");
  const productDefs = [
    { name: "Dainty Pearl Necklace", category: necklaces._id, price: 32500, stock: 15, materials: ["18K Gold Plated", "Freshwater Pearl"], featured: true, bestSeller: true, videos: true },
    { name: "Golden Statement Ring", category: rings._id, price: 18000, stock: 23, materials: ["18K Gold Plated"], featured: true, bestSeller: true },
    { name: "Minimalist Bracelet", category: bracelets._id, price: 22000, stock: 9, materials: ["18K Gold Plated"], bestSeller: true },
    { name: "Classic Hoop Earrings", category: earrings._id, price: 15000, stock: 0, materials: ["18K Gold Plated"] },
    { name: "Layered Coin Necklace", category: necklaces._id, price: 28000, stock: 5, materials: ["18K Gold Plated"], newArrival: true },
    { name: "Dainty Stacking Rings (Set of 3)", category: rings._id, price: 16500, stock: 12, materials: ["18K Gold Plated"] },
    { name: "Tennis Bracelet", category: bracelets._id, price: 25000, stock: 7, materials: ["18K Gold Plated", "Cubic Zirconia"] },
    { name: "Pearl Drop Earrings", category: earrings._id, price: 17000, stock: 11, materials: ["18K Gold Plated", "Freshwater Pearl"] },
    { name: "Twisted Gold Hoop Earrings", category: earrings._id, price: 14000, stock: 3, materials: ["18K Gold Plated"] },
    { name: "Gold Bangle Bracelet", category: bracelets._id, price: 19000, stock: 2, materials: ["18K Gold Plated"] },
    { name: "Layered Gold Necklace", category: necklaces._id, price: 42000, stock: 8, materials: ["18K Gold Plated"], newArrival: true },
    { name: "Diamond Stud Earrings", category: earrings._id, price: 20000, stock: 11, materials: ["18K Gold Plated", "Cubic Zirconia"], newArrival: true },
    { name: "Classic Chain Bracelet", category: bracelets._id, price: 28000, stock: 6, materials: ["18K Gold Plated"] },
    { name: "Onyx Gold Ring", category: rings._id, price: 26000, stock: 5, materials: ["18K Gold Plated", "Onyx Stone"] },
    { name: "Gold Solitaire Ring", category: rings._id, price: 25000, stock: 14, materials: ["18K Gold Plated", "Cubic Zirconia"], bestSeller: true },
    { name: "Bridal Jewelry Set", category: sets._id, price: 65000, stock: 4, materials: ["18K Gold Plated", "Freshwater Pearl"], featured: true, newArrival: true },
    { name: "Everyday Chain Set", category: sets._id, price: 38000, stock: 10, materials: ["18K Gold Plated"] },
    { name: "Statement Drop Set", category: sets._id, price: 45000, stock: 6, materials: ["18K Gold Plated", "Cubic Zirconia"] },
  ];

  const products = [];
  for (const def of productDefs) {
    const images = [1, 2, 3, 4].map((n, idx) => ({
      url: ph(`${def.name} ${n}`, 900, 1100),
      alt: def.name,
      order: idx,
    }));
    const videos = def.videos
      ? [
          { url: SAMPLE_VIDEO_1, thumbnail: ph(`${def.name} Worn`, 700, 1244), title: `${def.name}   Styled On`, type: "worn", order: 0 },
          { url: SAMPLE_VIDEO_2, thumbnail: ph(`${def.name} Closeup`, 700, 1244), title: `${def.name}   Close Up`, type: "closeup", order: 1 },
        ]
      : [];
    const product = await Product.create({
      name: def.name,
      category: def.category,
      price: def.price,
      salePrice: def.bestSeller && Math.random() > 0.6 ? Math.round(def.price * 0.9) : null,
      stock: def.stock,
      description: `Elevate your style with our ${def.name}, a piece that symbolizes grace and beauty. Delicately crafted with premium ${def.materials.join(
        ", "
      )} for lasting shine, this piece is hypoallergenic, nickel-free and designed for everyday wear or special occasions.`,
      shortDescription: `Timeless elegance meets modern minimalism. ${def.materials[0]} piece designed to last.`,
      materials: def.materials,
      dimensions: "Adjustable",
      weight: "Lightweight",
      lengths: def.category === necklaces._id ? ["40cm", "45cm", "50cm"] : [],
      colors: ["Gold"],
      images,
      videos,
      featured: !!def.featured,
      bestSeller: !!def.bestSeller,
      newArrival: !!def.newArrival,
      status: "published",
      soldCount: Math.floor(Math.random() * 40),
      ratingAvg: 0,
      ratingCount: 0,
    });
    products.push(product);
  }

  console.log("Creating reviews...");
  const reviewTexts = [
    "Absolutely stunning! The quality exceeded my expectations and it arrived so beautifully packaged.",
    "This is my third purchase from Beauty by Horbah's   never disappoints. True 18k gold shine.",
    "Perfect gift for my sister's birthday. She hasn't taken it off since!",
    "Great value for the price. Lightweight and doesn't tarnish.",
    "Exactly as pictured. Fast delivery to Abuja too.",
  ];
  for (const product of products.slice(0, 12)) {
    const reviewCount = 1 + Math.floor(Math.random() * 4);
    for (let i = 0; i < reviewCount; i++) {
      const customer = customers[Math.floor(Math.random() * customers.length)];
      const rating = 4 + Math.round(Math.random());
      await Review.create({
        user: customer._id,
        product: product._id,
        rating,
        title: "Beautiful piece",
        comment: reviewTexts[Math.floor(Math.random() * reviewTexts.length)],
        status: "approved",
        featured: Math.random() > 0.8,
      });
    }
    const approved = await Review.find({ product: product._id, status: "approved" });
    const avg = approved.reduce((s, r) => s + r.rating, 0) / approved.length;
    product.ratingAvg = Math.round(avg * 10) / 10;
    product.ratingCount = approved.length;
    await product.save();
  }
  // a couple pending reviews for admin moderation demo
  await Review.create({
    user: customers[1]._id,
    product: products[2]._id,
    rating: 3,
    title: "Decent, but small",
    comment: "Nice bracelet but smaller than I expected. Still cute for everyday wear.",
    status: "pending",
  });

  console.log("Creating orders...");
  const orderStatuses = ["delivered", "delivered", "shipped", "processing", "processing", "pending", "cancelled"];
  const states = ["Lagos", "Abuja", "Rivers", "Oyo", "Kano"];
  for (let i = 0; i < 24; i++) {
    const customer = customers[i % customers.length];
    const itemCount = 1 + Math.floor(Math.random() * 3);
    const chosen = [];
    let subtotal = 0;
    for (let j = 0; j < itemCount; j++) {
      const p = products[Math.floor(Math.random() * products.length)];
      const qty = 1 + Math.floor(Math.random() * 2);
      const price = p.salePrice || p.price;
      chosen.push({ product: p._id, name: p.name, image: p.images[0]?.url, price, quantity: qty });
      subtotal += price * qty;
    }
    const shipping = subtotal >= 100000 ? 0 : 2000 + Math.floor(Math.random() * 3) * 500;
    const status = orderStatuses[i % orderStatuses.length];
    const createdAt = new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000);
    await Order.create({
      user: customer._id,
      products: chosen,
      subtotal,
      shipping,
      discount: 0,
      total: subtotal + shipping,
      paymentStatus: status === "cancelled" ? "refunded" : status === "pending" ? "pending" : "paid",
      orderStatus: status,
      shippingAddress: {
        fullName: customer.name,
        email: customer.email,
        phone: "+234 812 345 6789",
        addressLine1: "23 Admiralty Way",
        state: states[i % states.length],
        city: states[i % states.length],
        country: "Nigeria",
        postalCode: "100001",
      },
      paystackReference: `LX${Date.now()}${i}`,
      timeline: [{ status: "pending", note: "Order created", date: createdAt }, { status, note: `Order ${status}`, date: createdAt }],
      createdAt,
    });
  }

  console.log("Creating coupons...");
  await Coupon.create([
    { code: "WELCOME5", type: "percentage", value: 5, minOrder: 10000, expiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), usageLimit: 500, status: "active" },
    { code: "LUXE10K", type: "fixed", value: 10000, minOrder: 80000, expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), usageLimit: 100, status: "active" },
    { code: "FREESHIP", type: "free_shipping", value: 0, minOrder: 30000, expiryDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), status: "active" },
  ]);

  console.log("Creating shipping zones...");
  const shippingStates = [
    ["Lagos", 2000], ["Abuja", 3500], ["Rivers", 3500], ["Oyo", 3000], ["Kano", 4000],
    ["Enugu", 3500], ["Kaduna", 4000], ["Delta", 3500], ["Edo", 3000], ["Imo", 3500],
  ];
  await ShippingZone.create(shippingStates.map(([state, fee]) => ({ state, fee, estimatedDays: "2-4 days", active: true })));

  console.log("Creating social accounts...");
  await SocialAccount.create([
    { type: "jewelry", platform: "instagram", displayName: "Beauty by Horbah's", username: "@beautybyhorbahs", url: "https://www.instagram.com/beautybyhorbahs?igsh=MXR5Zm96ZzVhdTB3bg==", followers: 48700, status: "active", description: "Jewelry drops, styling and behind-the-scenes." },
    { type: "jewelry", platform: "tiktok", displayName: "Beauty by Horbah's", username: "@beautybyhorbahs", url: "https://www.tiktok.com/@beautybyhorbahs?_r=1&_t=ZS-98eY34WG4Th", followers: 72400, status: "active", description: "Jewelry try-ons and unboxings." },
  ]);

  console.log("Creating portfolio items...");
  const portfolioDefs = [
    { title: "Bridal Glam for Amaka's Wedding", category: "makeup", client: "Private Client", platform: "tiktok" },
    { title: "Dainty Pearl Collection Launch", category: "jewelry", client: "Beauty by Horbah's", platform: "instagram" },
    { title: "GRWM: Soft Glam Tutorial", category: "content", client: "Self", platform: "tiktok" },
    { title: "Élan Beauty Campaign", category: "campaigns", client: "Élan Beauty", platform: "instagram" },
    { title: "Editorial Makeup Look", category: "makeup", client: "The Creator Club", platform: "tiktok" },
    { title: "Boujee Lagos Product Shoot", category: "campaigns", client: "Boujee Lagos", platform: "instagram" },
  ];
  await Portfolio.create(
    portfolioDefs.map((p, i) => ({
      ...p,
      url: p.platform === "instagram" ? "https://www.instagram.com/beautybyhorbahs?igsh=MXR5Zm96ZzVhdTB3bg==" : "https://www.tiktok.com/@beautybyhorbahs?_r=1&_t=ZS-98eY34WG4Th",
      caption: `A behind-the-scenes look at ${p.title.toLowerCase()}, blending beauty and storytelling.`,
      thumbnail: ph(p.title, 1000, 1250),
      date: new Date(Date.now() - i * 20 * 24 * 60 * 60 * 1000),
      featured: i < 3,
      status: "published",
    }))
  );

  console.log("Creating content hub items...");
  const contentDefs = [
    { title: "New in: Dainty Pearl Collection", platform: "instagram", accountType: "jewelry", category: "jewelry" },
    { title: "Soft glam, golden hour", platform: "instagram", accountType: "creator", category: "beauty-makeup" },
    { title: "3 Jewelry Pieces You Need", platform: "tiktok", accountType: "jewelry", category: "jewelry" },
    { title: "Everyday Makeup Routine", platform: "tiktok", accountType: "creator", category: "beauty-makeup" },
    { title: "GRWM Soft Glam", platform: "tiktok", accountType: "creator", category: "beauty-makeup" },
    { title: "My Jewelry Business Journey", platform: "tiktok", accountType: "creator", category: "business" },
    { title: "Behind Every Piece Is a Story", platform: "instagram", accountType: "jewelry", category: "jewelry" },
    { title: "Full Glam Transformation", platform: "tiktok", accountType: "creator", category: "beauty-makeup" },
    { title: "3 Tips to Start Your Business", platform: "tiktok", accountType: "creator", category: "tips" },
    { title: "New Collection Dropping Soon", platform: "tiktok", accountType: "jewelry", category: "jewelry" },
  ];
  await Content.create(
    contentDefs.map((c, i) => ({
      ...c,
      url: "https://www.instagram.com/beautybyhorbahs?igsh=MXR5Zm96ZzVhdTB3bg==",
      thumbnail: ph(c.title, 800, 1000),
      video: i % 2 === 0 ? SAMPLE_VIDEO_1 : "",
      caption: `${c.title} ✨ #beautybyhorbahs`,
      likes: 500 + Math.floor(Math.random() * 4000),
      comments: 20 + Math.floor(Math.random() * 200),
      views: 2000 + Math.floor(Math.random() * 20000),
      publishedAt: new Date(Date.now() - i * 4 * 24 * 60 * 60 * 1000),
      featured: i < 2,
      status: "published",
      order: i,
    }))
  );

  console.log("Creating bookings & collaborations & messages...");
  await Booking.create([
    { name: "Ngozi Umeh", email: "ngozi@mail.com", phone: "+234 802 000 0001", service: "bridal-makeup", preferredDate: new Date(Date.now() + 20 * 86400000), budget: "₦80,000 - ₦120,000", message: "Need bridal makeup for a Lagos wedding in December.", status: "pending" },
    { name: "Faith Okon", email: "faith@mail.com", phone: "+234 802 000 0002", service: "photoshoot-makeup", preferredDate: new Date(Date.now() + 10 * 86400000), budget: "₦40,000", message: "Editorial shoot, need soft glam.", status: "confirmed" },
    { name: "Ada Eze", email: "ada@mail.com", phone: "+234 802 000 0003", service: "makeup-lessons", budget: "₦25,000", message: "Want to learn everyday makeup application.", status: "completed" },
  ]);

  await Collaboration.create([
    { brand: "Glow Cosmetics", contactPerson: "Ijeoma A.", email: "partnerships@glowcosmetics.com", campaign: "Spring skincare launch", budget: "₦300,000", socialHandle: "@glowcosmetics", description: "Looking for 2 Reels + 1 TikTok integration.", status: "new" },
    { brand: "Élan Beauty", contactPerson: "David O.", email: "hello@elanbeauty.com", campaign: "Ambassador program", budget: "Negotiable", description: "6-month brand ambassador partnership.", status: "reviewing" },
    { brand: "Boujee Lagos", contactPerson: "Kemi T.", email: "kemi@boujeelagos.com", campaign: "Product photography", budget: "₦150,000", description: "Product shoot for new accessories line.", status: "accepted" },
  ]);

  await Message.create([
    { name: "Ronke Alabi", email: "ronke@mail.com", type: "general", subject: "Question about sizing", message: "Hi! Does the tennis bracelet come in a smaller size?", status: "unread" },
    { name: "Dami Fash", email: "dami@mail.com", type: "customer-support", subject: "Order delayed", message: "My order BBH-2024-05872 hasn't shipped yet, please advise.", status: "unread" },
    { name: "Sophia Grant", email: "sophia@brandco.com", type: "brand-collaboration", subject: "Partnership inquiry", message: "We'd love to explore a collaboration for our new launch.", status: "read" },
  ]);

  console.log("Creating activity log samples...");
  await ActivityLog.create([
    { user: superAdmin._id, userName: superAdmin.name, action: "Store initialized", description: "Seed data generated for Beauty by Horbah's" },
  ]);

  console.log("\n✅ Seed complete!\n");
  console.log("Admin logins (all use password: Admin@12345):");
  console.log("  super_admin     -> admin@beautybyhorbahs.com");
  console.log("  store_manager   -> store@beautybyhorbahs.com");
  console.log("  content_manager -> content@beautybyhorbahs.com");
  console.log("  support_staff   -> support@beautybyhorbahs.com");
  console.log("\nCustomer login (password: Customer@123):");
  console.log("  customer@beautybyhorbahs.com");
  console.log(`\n${products.length} products, ${categories.length} categories, 24 orders, and full content library seeded.\n`);

  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
