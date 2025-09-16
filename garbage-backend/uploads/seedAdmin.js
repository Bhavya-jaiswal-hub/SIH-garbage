require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db'); // <-- fixed path
const User = require('../models/User');    // <-- also needs ../

const createAdmin = async () => {
  try {
    await connectDB(process.env.MONGO_URI);
    const adminEmail = 'admin@city.gov';
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = new User({
        name: 'City Admin',
        email: adminEmail,
        password: 'Admin@123',
        role: 'admin'
      });
      await admin.save();
      console.log('Admin created:', adminEmail, 'password: Admin@123');
    } else {
      console.log('Admin already exists:', adminEmail);
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};
createAdmin();
