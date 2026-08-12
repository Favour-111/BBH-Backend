import dns from "dns";
import mongoose from "mongoose";

// Some networks (mobile hotspots in particular) run DNS resolvers that mishandle the
// SRV/TXT record queries mongodb+srv:// connection strings depend on, failing with
// "querySrv EBADRESP". Point Node at resolvers that support them properly.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

export async function connectDB() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/melblings";
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
}
