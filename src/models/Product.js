import mongoose from "mongoose";
import slugify from "slugify";
import { nanoid } from "nanoid";

const mediaImageSchema = new mongoose.Schema(
  { url: { type: String, required: true }, alt: { type: String, default: "" }, order: { type: Number, default: 0 } },
  { _id: false }
);

const mediaVideoSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    thumbnail: { type: String, default: "" },
    title: { type: String, default: "" },
    type: {
      type: String,
      enum: ["demo", "worn", "styling", "closeup", "tiktok"],
      default: "demo",
    },
    order: { type: Number, default: 0 },
    products: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
  },
  { _id: true }
);

const variantSchema = new mongoose.Schema(
  {
    size: { type: String, default: "" },
    color: { type: String, default: "" },
    stock: { type: Number, default: 0 },
    sku: { type: String, default: "" },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, index: true },
    sku: { type: String, unique: true, sparse: true },
    description: { type: String, default: "" },
    shortDescription: { type: String, default: "" },
    price: { type: Number, required: true },
    salePrice: { type: Number, default: null },
    stock: { type: Number, default: 0 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    images: [mediaImageSchema],
    videos: [mediaVideoSchema],
    variants: [variantSchema],
    materials: [{ type: String }],
    dimensions: { type: String, default: "" },
    weight: { type: String, default: "" },
    lengths: [{ type: String }],
    colors: [{ type: String }],
    featured: { type: Boolean, default: false },
    bestSeller: { type: Boolean, default: false },
    newArrival: { type: Boolean, default: false },
    status: { type: String, enum: ["published", "draft"], default: "published" },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    soldCount: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", description: "text", sku: "text" });

productSchema.pre("validate", function (next) {
  if (this.name && (!this.slug || this.isModified("name"))) {
    this.slug = `${slugify(this.name, { lower: true, strict: true })}-${nanoid(5)}`;
  }
  if (!this.sku) {
    this.sku = `LX-${nanoid(8).toUpperCase()}`;
  }
  next();
});

productSchema.virtual("effectivePrice").get(function () {
  return this.salePrice && this.salePrice < this.price ? this.salePrice : this.price;
});

productSchema.set("toJSON", { virtuals: true });

export default mongoose.model("Product", productSchema);
