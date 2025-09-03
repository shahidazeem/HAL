const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../models/User');
const LawyerProfile = require('../models/LawyerProfile');
const City = require('../models/City');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/online-lawyer-hiring');
    console.log('✅ MongoDB connected for seeding lawyers');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Sample lawyer data
const sampleLawyers = [
  {
    name: 'Ahmed Khan',
    email: 'ahmed.khan@lawyer.com',
    phone: '+923001234567',
    password: 'Lawyer123!',
    about: 'Experienced criminal defense attorney with over 15 years of practice. Specialized in white-collar crimes and corporate litigation. Successfully handled over 500 cases with a 95% success rate.',
    serviceTypes: ['Criminal Law', 'Corporate Law', 'Civil Law'],
    courtTypes: ['High Court', 'District Court', 'Session Court'],
    experienceYears: 15,
    barCouncilNumber: 'BC-2023-001',
    licenseExpiry: new Date('2025-12-31'),
    fees: {
      consultationFee: 5000,
      hourlyRate: 8000
    },
    rating: {
      average: 4.8,
      count: 127
    },
    totalCases: 156,
    completedCases: 148,
    successRate: 95
  },
  {
    name: 'Fatima Ali',
    email: 'fatima.ali@lawyer.com',
    phone: '+923001234568',
    password: 'Lawyer123!',
    about: 'Family law specialist with expertise in divorce, child custody, and inheritance matters. Compassionate approach with focus on amicable settlements.',
    serviceTypes: ['Family Law', 'Civil Law', 'Property Law'],
    courtTypes: ['Family Court', 'District Court', 'High Court'],
    experienceYears: 12,
    barCouncilNumber: 'BC-2023-002',
    licenseExpiry: new Date('2025-12-31'),
    fees: {
      consultationFee: 3000,
      hourlyRate: 6000
    },
    rating: {
      average: 4.9,
      count: 89
    },
    totalCases: 234,
    completedCases: 218,
    successRate: 93
  },
  {
    name: 'Muhammad Hassan',
    email: 'muhammad.hassan@lawyer.com',
    phone: '+923001234569',
    password: 'Lawyer123!',
    about: 'Corporate law expert specializing in mergers, acquisitions, and international business law. Former legal counsel for Fortune 500 companies.',
    serviceTypes: ['Corporate Law', 'Tax Law', 'Banking Law'],
    courtTypes: ['High Court', 'Commercial Court', 'Tribunal'],
    experienceYears: 20,
    barCouncilNumber: 'BC-2023-003',
    licenseExpiry: new Date('2025-12-31'),
    fees: {
      consultationFee: 10000,
      hourlyRate: 15000
    },
    rating: {
      average: 4.7,
      count: 156
    },
    totalCases: 89,
    completedCases: 82,
    successRate: 92
  },
  {
    name: 'Ayesha Malik',
    email: 'ayesha.malik@lawyer.com',
    phone: '+923001234570',
    password: 'Lawyer123!',
    about: 'Property law specialist with extensive experience in real estate transactions, land disputes, and property development law.',
    serviceTypes: ['Property Law', 'Civil Law', 'Tax Law'],
    courtTypes: ['District Court', 'High Court', 'Tribunal'],
    experienceYears: 8,
    barCouncilNumber: 'BC-2023-004',
    licenseExpiry: new Date('2025-12-31'),
    fees: {
      consultationFee: 4000,
      hourlyRate: 7000
    },
    rating: {
      average: 4.6,
      count: 67
    },
    totalCases: 178,
    completedCases: 165,
    successRate: 93
  },
  {
    name: 'Usman Ahmed',
    email: 'usman.ahmed@lawyer.com',
    phone: '+923001234571',
    password: 'Lawyer123!',
    about: 'Labor law expert with focus on employee rights, workplace discrimination, and employment contracts. Strong advocate for workers\' rights.',
    serviceTypes: ['Labor Law', 'Civil Law', 'Human Rights'],
    courtTypes: ['Labor Court', 'High Court', 'District Court'],
    experienceYears: 10,
    barCouncilNumber: 'BC-2023-005',
    licenseExpiry: new Date('2025-12-31'),
    fees: {
      consultationFee: 2500,
      hourlyRate: 5000
    },
    rating: {
      average: 4.5,
      count: 94
    },
    totalCases: 312,
    completedCases: 298,
    successRate: 96
  }
];

const createSampleLawyers = async () => {
  try {
    console.log('👥 Creating sample lawyers...');
    
    // Get cities for assignment
    const cities = await City.find({ isActive: true }).limit(5);
    if (cities.length === 0) {
      console.error('❌ No cities found. Please run the main seeder first.');
      return;
    }

    let createdCount = 0;
    
    for (const lawyerData of sampleLawyers) {
      // Check if user already exists
      const existingUser = await User.findOne({ email: lawyerData.email });
      if (existingUser) {
        console.log(`⚠️  User ${lawyerData.email} already exists, skipping...`);
        continue;
      }

      // Create user
      const hashedPassword = await bcrypt.hash(lawyerData.password, 12);
      const user = new User({
        name: lawyerData.name,
        email: lawyerData.email,
        phone: lawyerData.phone,
        passwordHash: hashedPassword,
        role: 'lawyer',
        isActive: true,
        createdAt: new Date()
      });
      
      await user.save();
      console.log(`✅ Created user: ${lawyerData.name}`);

      // Create lawyer profile
      const profile = new LawyerProfile({
        userId: user._id,
        about: lawyerData.about,
        serviceTypes: lawyerData.serviceTypes,
        courtTypes: lawyerData.courtTypes,
        cities: cities.slice(0, 2).map(city => city._id), // Assign first 2 cities
        experienceYears: lawyerData.experienceYears,
        barCouncilNumber: lawyerData.barCouncilNumber,
        licenseExpiry: lawyerData.licenseExpiry,
        fees: lawyerData.fees,
        rating: lawyerData.rating,
        totalCases: lawyerData.totalCases,
        completedCases: lawyerData.completedCases,
        successRate: lawyerData.successRate,
        isApproved: true, // Auto-approve for testing
        availability: {
          isAvailable: true,
          workingHours: {
            monday: { start: '09:00', end: '17:00' },
            tuesday: { start: '09:00', end: '17:00' },
            wednesday: { start: '09:00', end: '17:00' },
            thursday: { start: '09:00', end: '17:00' },
            friday: { start: '09:00', end: '17:00' },
            saturday: { start: '10:00', end: '14:00' },
            sunday: { start: '10:00', end: '14:00' }
          }
        },
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await profile.save();
      console.log(`✅ Created lawyer profile for: ${lawyerData.name}`);
      createdCount++;
    }

    console.log(`🎉 Successfully created ${createdCount} sample lawyers!`);
    
  } catch (error) {
    console.error('❌ Error creating sample lawyers:', error);
  }
};

// Run the seeder
const runSeeder = async () => {
  try {
    await connectDB();
    await createSampleLawyers();
    console.log('📡 Database connection closed');
    mongoose.disconnect();
  } catch (error) {
    console.error('❌ Seeder failed:', error);
    process.exit(1);
  }
};

runSeeder();
