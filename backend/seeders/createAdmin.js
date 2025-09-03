const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import User model
const User = require('../models/User');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/online-lawyer-hiring');
    console.log('✅ MongoDB connected for admin creation');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Admin user data
const adminData = {
  name: 'System Administrator',
  email: 'admin@legalconnect.com',
  phone: '+923001234567',
  role: 'admin',
  verified: true,
  isActive: true
};

// Create admin user
const createAdmin = async () => {
  try {
    console.log('👤 Creating admin user...');
    
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminData.email });
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists with email:', adminData.email);
      console.log('📧 Email:', existingAdmin.email);
      console.log('🔑 Password: Admin123! (default)');
      console.log('👤 Role:', existingAdmin.role);
      return;
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash('Admin123!', 12);
    
    // Create admin user
    const admin = await User.create({
      ...adminData,
      passwordHash: hashedPassword
    });
    
    console.log('✅ Admin user created successfully!');
    console.log('📧 Email:', admin.email);
    console.log('🔑 Password: Admin123!');
    console.log('👤 Role:', admin.role);
    console.log('🆔 User ID:', admin._id);
    
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    if (error.code === 11000) {
      console.log('⚠️  Admin user with this email already exists');
    }
  }
};

// Update admin password
const updateAdminPassword = async (newPassword) => {
  try {
    console.log('🔐 Updating admin password...');
    
    const admin = await User.findOne({ email: adminData.email });
    if (!admin) {
      console.log('❌ Admin user not found');
      return;
    }
    
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    admin.passwordHash = hashedPassword;
    await admin.save();
    
    console.log('✅ Admin password updated successfully!');
    console.log('📧 Email:', admin.email);
    console.log('🔑 New Password:', newPassword);
    
  } catch (error) {
    console.error('❌ Error updating admin password:', error);
  }
};

// Main function
const main = async () => {
  await connectDB();
  
  // Get command line arguments
  const args = process.argv.slice(2);
  const command = args[0];
  
  if (command === 'update-password' && args[1]) {
    await updateAdminPassword(args[1]);
  } else {
    await createAdmin();
  }
  
  // Close connection
  await mongoose.connection.close();
  console.log('🔌 Database connection closed');
  process.exit(0);
};

// Handle errors
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err);
  process.exit(1);
});

// Run the script
if (require.main === module) {
  main();
}

module.exports = { createAdmin, updateAdminPassword };
