import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "site", unique: true },
    brand: {
      name: { type: String, default: "Beauty by Horbah's" },
      tagline: { type: String, default: "Jewelry that tells a story. Beauty that empowers. Content that connects." },
      logo: { type: String, default: "" },
      favicon: { type: String, default: "" },
    },
    contact: {
      email: { type: String, default: "hello@beautybyhorbahs.com" },
      phone: { type: String, default: "+234 812 345 6789" },
      whatsapp: { type: String, default: "+234 812 345 6789" },
      address: { type: String, default: "Lagos, Nigeria" },
      responseTime: { type: String, default: "Within 24 hours" },
    },
    homepage: {
      heroTitle: { type: String, default: "Jewelry. Beauty. Creativity." },
      heroSubtitle: {
        type: String,
        default: "Jewelry that tells a story. Makeup that empowers. Content that inspires. Let's create magic together.",
      },
      heroImage: { type: String, default: "/images/hero-home.jpg" },
      heroVideo: { type: String, default: "" },
      announcementBar: { type: String, default: "Free shipping on orders over ₦100,000" },
    },
    seo: {
      metaTitle: { type: String, default: "Beauty by Horbah's | Jewelry, Beauty & Content" },
      metaDescription: { type: String, default: "Premium jewelry, makeup artistry and content creation by Horbah." },
      ogImage: { type: String, default: "/images/og-image.jpg" },
      keywords: { type: String, default: "jewelry, gold jewelry, makeup artist, content creator, Nigeria" },
    },
    freeShippingThreshold: { type: Number, default: 100000 },
  },
  { timestamps: true }
);

export default mongoose.model("Settings", settingsSchema);
