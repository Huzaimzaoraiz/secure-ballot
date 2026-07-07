const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("./models/admin.js");

async function seedAdmin() {
  await mongoose.connect("mongodb://127.0.0.1:27017/securevote");

  const passwordHash = await bcrypt.hash("admin123", 10);

  await Admin.findOneAndUpdate(
    { email: "admin@test.com" },
    { email: "admin@test.com", passwordHash },
    { upsert: true, new: true }
  );

  console.log("admin ready");
  await mongoose.disconnect();
}

seedAdmin().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
