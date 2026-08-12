import dotenv from "dotenv";
dotenv.config();

import dns from "dns";
// Some networks (mobile hotspots in particular) run DNS resolvers that mishandle SRV
// record queries, which mongodb+srv:// connection strings require. Point Node at a
// resolver that supports them properly before connecting.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Content from "../models/Content.js";
import Product from "../models/Product.js";
import { fetchOEmbed } from "./oembed.js";
import { mirrorImageToLocal } from "./mediaMirror.js";

// One-off repair for thumbnails saved before mirroring existed: TikTok/Instagram give out
// signed CDN URLs that expire in days, and those were stored directly. This re-fetches a
// fresh oEmbed preview from the original post URL (which doesn't expire) and mirrors the
// thumbnail into our own /uploads, same as resolveContentPreview now does going forward.
async function run() {
  await connectDB();

  let fixed = 0;
  let failed = 0;

  const contentItems = await Content.find({ platform: { $in: ["tiktok", "instagram"] }, url: { $ne: "" } });
  for (const item of contentItems) {
    try {
      const preview = await fetchOEmbed(item.url, item.platform);
      if (!preview.thumbnail) throw new Error("no thumbnail returned");
      item.thumbnail = await mirrorImageToLocal(preview.thumbnail);
      await item.save();
      fixed++;
      console.log(`[content] fixed: ${item.title}`);
    } catch (err) {
      failed++;
      console.error(`[content] FAILED: ${item.title} (${item.url}) — ${err.message}`);
    }
  }

  const products = await Product.find({ "videos.0": { $exists: true } });
  for (const product of products) {
    let touched = false;
    for (const video of product.videos) {
      const platform = /tiktok\.com/i.test(video.url) ? "tiktok" : /instagram\.com/i.test(video.url) ? "instagram" : null;
      if (!platform || !video.thumbnail) continue;
      try {
        const preview = await fetchOEmbed(video.url, platform);
        if (!preview.thumbnail) throw new Error("no thumbnail returned");
        video.thumbnail = await mirrorImageToLocal(preview.thumbnail);
        touched = true;
        fixed++;
        console.log(`[product] fixed: ${product.name} / ${video.title || video.url}`);
      } catch (err) {
        failed++;
        console.error(`[product] FAILED: ${product.name} / ${video.url} — ${err.message}`);
      }
    }
    if (touched) await product.save();
  }

  console.log(`\nDone. Fixed ${fixed}, failed ${failed}.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
