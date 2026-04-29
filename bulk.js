const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/Users");  
// MongoDB connect
mongoose.connect("mongodb+srv://ramodixit577_db_user:hUwTh6IsU3fUVmDX@cluster0.xiwvlmq.mongodb.net/?appName=Cluster0")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));
const cities = [
  { city: "Delhi", pincode: 110001 },
  { city: "Mumbai", pincode: 400001 },
  { city: "Bangalore", pincode: 560001 },
  { city: "Chandigarh", pincode: 160001 },
  { city: "Jaipur", pincode: 302001 },
  { city: "Lucknow", pincode: 226001 }
];
const roles = ["student", "teacher", "admin"];
const generateUsers = async () => {
  try {
    let users = [];
    for (let i = 1; i <= 100; i++) {
      const hashedPassword = await bcrypt.hash("password123", 10);
      const user = {
        name: `User ${i}`,
        email: `user${i}@example.com`,
        password: hashedPassword,
        age: 18 + (i % 10), // 18–27 range
        role: roles[i % 3],
        address: cities[i % cities.length],
        otp: String(100000 + i),
        otpExpires: new Date(Date.now() + 10 * 60 * 1000), // 10 min
        profilePic: `https://randomuser.me/api/portraits/${i % 2 === 0 ? "women" : "men"}/${i}.jpg`
      };

      users.push(user);
    }

    await User.insertMany(users);
    console.log("✅ 100 Users Inserted Successfully");

    mongoose.connection.close();
  } catch (error) {
    console.log("❌ Error:", error);
  }
};

generateUsers();