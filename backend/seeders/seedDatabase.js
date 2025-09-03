const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../models/User');
const LawyerProfile = require('../models/LawyerProfile');
const City = require('../models/City');
const Court = require('../models/Court');
const Case = require('../models/Case');
const Review = require('../models/Review');
const Advertisement = require('../models/Advertisement');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/online-lawyer-hiring');
    console.log('✅ MongoDB connected for seeding');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Pakistani Cities data
const citiesData = [
  { name: 'Karachi', state: 'Sindh', country: 'Pakistan' },
  { name: 'Lahore', state: 'Punjab', country: 'Pakistan' },
  { name: 'Faisalabad', state: 'Punjab', country: 'Pakistan' },
  { name: 'Rawalpindi', state: 'Punjab', country: 'Pakistan' },
  { name: 'Multan', state: 'Punjab', country: 'Pakistan' },
  { name: 'Hyderabad', state: 'Sindh', country: 'Pakistan' },
  { name: 'Gujranwala', state: 'Punjab', country: 'Pakistan' },
  { name: 'Peshawar', state: 'Khyber Pakhtunkhwa', country: 'Pakistan' },
  { name: 'Quetta', state: 'Balochistan', country: 'Pakistan' },
  { name: 'Islamabad', state: 'Federal Territory', country: 'Pakistan' },
  { name: 'Bahawalpur', state: 'Punjab', country: 'Pakistan' },
  { name: 'Sargodha', state: 'Punjab', country: 'Pakistan' },
  { name: 'Sialkot', state: 'Punjab', country: 'Pakistan' },
  { name: 'Sukkur', state: 'Sindh', country: 'Pakistan' },
  { name: 'Larkana', state: 'Sindh', country: 'Pakistan' },
  { name: 'Sheikhupura', state: 'Punjab', country: 'Pakistan' },
  { name: 'Mardan', state: 'Khyber Pakhtunkhwa', country: 'Pakistan' },
  { name: 'Gujrat', state: 'Punjab', country: 'Pakistan' },
  { name: 'Kasur', state: 'Punjab', country: 'Pakistan' },
  { name: 'Rahim Yar Khan', state: 'Punjab', country: 'Pakistan' },
  { name: 'Sahiwal', state: 'Punjab', country: 'Pakistan' },
  { name: 'Okara', state: 'Punjab', country: 'Pakistan' },
  { name: 'Wah Cantonment', state: 'Punjab', country: 'Pakistan' },
  { name: 'Dera Ghazi Khan', state: 'Punjab', country: 'Pakistan' },
  { name: 'Mingora', state: 'Khyber Pakhtunkhwa', country: 'Pakistan' },
  { name: 'Mirpur Khas', state: 'Sindh', country: 'Pakistan' },
  { name: 'Chiniot', state: 'Punjab', country: 'Pakistan' },
  { name: 'Nawabshah', state: 'Sindh', country: 'Pakistan' },
  { name: 'Kamoke', state: 'Punjab', country: 'Pakistan' },
  { name: 'Hafizabad', state: 'Punjab', country: 'Pakistan' },
  { name: 'Sadiqabad', state: 'Punjab', country: 'Pakistan' },
  { name: 'Gujranwala Cantonment', state: 'Punjab', country: 'Pakistan' },
  { name: 'Jhang', state: 'Punjab', country: 'Pakistan' },
  { name: 'Sheikhupura Cantonment', state: 'Punjab', country: 'Pakistan' },
  { name: 'Lahore Cantonment', state: 'Punjab', country: 'Pakistan' },
  { name: 'Rawalpindi Cantonment', state: 'Punjab', country: 'Pakistan' },
  { name: 'Karachi Cantonment', state: 'Sindh', country: 'Pakistan' },
  { name: 'Peshawar Cantonment', state: 'Khyber Pakhtunkhwa', country: 'Pakistan' },
  { name: 'Quetta Cantonment', state: 'Balochistan', country: 'Pakistan' }
];

// Court types for different cities - updated to match model enum
const courtTypesData = [
  'Supreme Court',
  'High Court',
  'District Court',
  'Session Court',
  'Magistrate Court',
  'Family Court',
  'Commercial Court',
  'Labor Court',
  'Tribunal'
];

// Service types for lawyers - updated to match model enum
const serviceTypes = [
  'Criminal Law',
  'Civil Law',
  'Family Law',
  'Corporate Law',
  'Property Law',
  'Tax Law',
  'Labor Law',
  'Immigration Law',
  'Intellectual Property',
  'Environmental Law',
  'Constitutional Law',
  'Banking Law',
  'Insurance Law',
  'Consumer Protection',
  'Human Rights'
];

// Sample admin data
const adminData = {
  name: 'System Administrator',
  email: 'admin@lawyerhire.com',
  phone: '+923001234567'
};

// Clear existing data
const clearDatabase = async () => {
  try {
    await User.deleteMany({});
    await LawyerProfile.deleteMany({});
    await City.deleteMany({});
    await Court.deleteMany({});
    await Case.deleteMany({});
    await Review.deleteMany({});
    await Advertisement.deleteMany({});
    console.log('🗑️  Database cleared');
  } catch (error) {
    console.error('❌ Error clearing database:', error);
  }
};

// Seed cities function - updated to include addedBy field
const seedCities = async () => {
  console.log('🏙️  Seeding cities...');
  
  try {
    // Get admin user for addedBy field
    const adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      console.warn('⚠️  No admin user found, skipping cities seeding');
      return;
    }

    const cities = [];
    for (const cityData of citiesData) {
      const city = new City({
        ...cityData,
        addedBy: adminUser._id
      });
      cities.push(city);
    }
    
    await City.insertMany(cities);
    console.log(`✅ Created ${cities.length} Pakistani cities`);
    return cities; // Return cities for seedCourts
  } catch (error) {
    console.warn('❌ Error seeding cities:', error.message);
    return [];
  }
};

// Seed courts
const seedCourts = async (cities) => {
  try {
    console.log('🏛️  Seeding courts...');
    
    if (!cities || cities.length === 0) {
      console.warn('⚠️  No cities found, skipping courts seeding');
      return [];
    }
    
    const courts = [];
    let courtCounter = 1;
    
    cities.forEach(city => {
      // Create 2-4 courts per city
      const numCourts = Math.floor(Math.random() * 3) + 2;
      for (let i = 0; i < numCourts; i++) {
        const courtType = courtTypesData[Math.floor(Math.random() * courtTypesData.length)];
        const level = ['Federal', 'State', 'Local', 'Appellate', 'Trial'][Math.floor(Math.random() * 5)];
        const zipCode = Math.floor(Math.random() * 90000) + 10000; // 5-digit ZIP code
        
        courts.push({
          name: `${city.name} ${courtType} #${courtCounter}`,
          shortName: `${city.name} ${courtType.split(' ')[0]}`,
          type: courtType,
          level: level,
          cityId: city._id,
          address: {
            street: `${Math.floor(Math.random() * 999) + 1} Legal Plaza`,
            zipCode: zipCode.toString()
          },
          contact: {
            phone: `+92${Math.floor(Math.random() * 9000000000) + 1000000000}`,
            email: `court@${city.name.toLowerCase().replace(/\s+/g, '')}.gov.pk`
          },
          workingHours: {
            weekdays: {
              start: '09:00',
              end: '17:00'
            },
            saturday: {
              isOpen: false,
              start: '09:00',
              end: '13:00'
            }
          },
          establishedYear: Math.floor(Math.random() * 50) + 1970,
          isActive: true,
          addedBy: city.addedBy // Use the same admin user who added the city
        });
        courtCounter++;
      }
    });
    
    const createdCourts = await Court.insertMany(courts);
    console.log(`✅ Created ${createdCourts.length} courts`);
    return createdCourts;
  } catch (error) {
    console.warn('❌ Error seeding courts:', error.message);
    return [];
  }
};

// Seed users (admin only)
const seedUsers = async () => {
  try {
    console.log('👥 Seeding users...');
    const users = [];
    
    // Create admin user only
    const hashedPassword = await bcrypt.hash('Admin123!', 12);
    const admin = await User.create({
      ...adminData,
      passwordHash: hashedPassword,
      role: 'admin',
      verified: true,
      isActive: true
    });
    users.push(admin);
    
    console.log(`✅ Created ${users.length} user (1 admin)`);
    return users;
  } catch (error) {
    console.error('❌ Error seeding users:', error);
    return [];
  }
};

// Main seeding function
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    await connectDB();
    await clearDatabase();
    
    // Create users first (admin only)
    const users = await seedUsers();
    
    // Then create cities (which need admin user)
    const cities = await seedCities();
    
    // Then create courts
    const courts = await seedCourts(cities);
    
    console.log('\n🎉 Database seeding completed successfully!');
    console.log('📊 Summary:');
    console.log(`   - Cities: ${cities ? cities.length : 0} (Pakistani cities)`);
    console.log(`   - Courts: ${courts ? courts.length : 0}`);
    console.log(`   - Users: ${users ? users.length : 0} (1 admin only)`);
    
    console.log('\n🔐 Admin Credentials:');
    console.log('   Email: admin@legalconnect.com');
    console.log('   Password: Admin123!');
    
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n📡 Database connection closed');
    process.exit(0);
  }
};

// Run seeding if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = {
  seedDatabase,
  clearDatabase,
  seedCities,
  seedCourts,
  seedUsers
};



