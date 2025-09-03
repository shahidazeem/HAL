const mongoose = require('mongoose');
const User = require('../models/User');
const LawyerProfile = require('../models/LawyerProfile');
const City = require('../models/City');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/online-lawyer-hiring', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const createLawyerSampleData = async () => {
  try {
    console.log('🌱 Creating sample lawyer data...');

    // Clear existing lawyer profiles to avoid duplicate key errors
    console.log('Clearing existing lawyer profiles...');
    await LawyerProfile.deleteMany({});
    console.log('Existing lawyer profiles cleared.');

    // First, ensure we have some cities
    const cities = await City.find();
    if (cities.length === 0) {
      console.log('Creating sample cities...');
      const sampleCities = [
        { name: 'New York', state: 'NY' },
        { name: 'Los Angeles', state: 'CA' },
        { name: 'Chicago', state: 'IL' },
        { name: 'Houston', state: 'TX' },
        { name: 'Phoenix', state: 'AZ' },
        { name: 'Philadelphia', state: 'PA' },
        { name: 'San Antonio', state: 'TX' },
        { name: 'San Diego', state: 'CA' },
        { name: 'Dallas', state: 'TX' },
        { name: 'San Jose', state: 'CA' },
        { name: 'Austin', state: 'TX' },
        { name: 'Jacksonville', state: 'FL' },
        { name: 'Fort Worth', state: 'TX' },
        { name: 'Columbus', state: 'OH' },
        { name: 'Charlotte', state: 'NC' },
        { name: 'San Francisco', state: 'CA' },
        { name: 'Indianapolis', state: 'IN' },
        { name: 'Seattle', state: 'WA' },
        { name: 'Denver', state: 'CO' },
        { name: 'Washington DC', state: 'DC' }
      ];
      
      for (const cityData of sampleCities) {
        await City.findOneAndUpdate(
          { name: cityData.name, state: cityData.state },
          cityData,
          { upsert: true, new: true }
        );
      }
    }

    const lawyers = [
      {
        name: 'Sarah Johnson',
        email: 'sarah.johnson@lawfirm.com',
        phone: '+1234567890',
        role: 'lawyer',
        verified: true,
        serviceTypes: ['Criminal Law'],
        city: 'New York',
        state: 'NY',
        experienceYears: 12,
        rating: { average: 4.8, count: 156 },
        fees: { consultationFee: 100, hourlyRate: 350, currency: 'USD' },
        available: true,
        languages: ['English', 'Spanish'],
        about: 'Experienced criminal defense attorney with over 12 years of practice. Specializes in white-collar crime, drug offenses, and violent crimes.',
        totalCases: 120,
        completedCases: 89,
        successRate: 94,
        barCouncilNumber: 'BC001234',
        licenseExpiry: new Date('2026-12-31')
      },
      {
        name: 'Michael Chen',
        email: 'michael.chen@lawfirm.com',
        phone: '+1234567891',
        role: 'lawyer',
        verified: true,
        serviceTypes: ['Corporate Law'],
        city: 'Los Angeles',
        state: 'CA',
        experienceYears: 8,
        rating: { average: 4.6, count: 89 },
        fees: { consultationFee: 150, hourlyRate: 400, currency: 'USD' },
        available: true,
        languages: ['English', 'Mandarin'],
        about: 'Corporate attorney specializing in mergers and acquisitions, corporate governance, and securities law.',
        totalCases: 95,
        completedCases: 67,
        successRate: 91,
        barCouncilNumber: 'BC001235',
        licenseExpiry: new Date('2026-12-31')
      },
      {
        name: 'Emily Rodriguez',
        email: 'emily.rodriguez@lawfirm.com',
        phone: '+1234567892',
        role: 'lawyer',
        verified: true,
        serviceTypes: ['Family Law'],
        city: 'Chicago',
        state: 'IL',
        experienceYears: 15,
        rating: { average: 4.9, count: 234 },
        fees: { consultationFee: 80, hourlyRate: 300, currency: 'USD' },
        available: false,
        languages: ['English', 'Spanish', 'Portuguese'],
        about: 'Family law specialist with expertise in divorce, child custody, and adoption cases.',
        totalCases: 180,
        completedCases: 145,
        successRate: 96,
        barCouncilNumber: 'BC001236',
        licenseExpiry: new Date('2026-12-31')
      },
      {
        name: 'David Thompson',
        email: 'david.thompson@lawfirm.com',
        phone: '+1234567893',
        role: 'lawyer',
        verified: true,
        serviceTypes: ['Property Law'],
        city: 'Houston',
        state: 'TX',
        experienceYears: 6,
        rating: { average: 4.4, count: 67 },
        fees: { consultationFee: 75, hourlyRate: 250, currency: 'USD' },
        available: true,
        languages: ['English'],
        about: 'Real estate attorney handling residential and commercial property transactions, zoning issues, and landlord-tenant disputes.',
        totalCases: 60,
        completedCases: 45,
        successRate: 88,
        barCouncilNumber: 'BC001237',
        licenseExpiry: new Date('2026-12-31')
      },
      {
        name: 'Jennifer Williams',
        email: 'jennifer.williams@lawfirm.com',
        phone: '+1234567894',
        role: 'lawyer',
        verified: true,
        serviceTypes: ['Labor Law'],
        city: 'San Francisco',
        state: 'CA',
        experienceYears: 10,
        rating: { average: 4.7, count: 123 },
        fees: { consultationFee: 120, hourlyRate: 375, currency: 'USD' },
        available: true,
        languages: ['English', 'French'],
        about: 'Employment law expert specializing in workplace discrimination, wrongful termination, and labor disputes.',
        totalCases: 110,
        completedCases: 78,
        successRate: 92,
        barCouncilNumber: 'BC001238',
        licenseExpiry: new Date('2026-12-31')
      },
      {
        name: 'Robert Kim',
        email: 'robert.kim@lawfirm.com',
        phone: '+1234567895',
        role: 'lawyer',
        verified: true,
        serviceTypes: ['Intellectual Property'],
        city: 'Seattle',
        state: 'WA',
        experienceYears: 18,
        rating: { average: 4.9, count: 189 },
        fees: { consultationFee: 200, hourlyRate: 500, currency: 'USD' },
        available: true,
        languages: ['English', 'Korean'],
        about: 'IP attorney with extensive experience in patent law, trademark registration, and copyright protection.',
        totalCases: 150,
        completedCases: 112,
        successRate: 95,
        barCouncilNumber: 'BC001239',
        licenseExpiry: new Date('2026-12-31')
      }
    ];

    // Create or update lawyers with both User and LawyerProfile records
    for (const lawyerData of lawyers) {
      // Create or update User record
      const user = await User.findOneAndUpdate(
        { email: lawyerData.email },
        {
          name: lawyerData.name,
          email: lawyerData.email,
          phone: lawyerData.phone,
          role: lawyerData.role,
          verified: lawyerData.verified,
          passwordHash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uOeG' // TestPass123
        },
        { upsert: true, new: true }
      );

      // Find the city
      const city = await City.findOne({ name: lawyerData.city, state: lawyerData.state });
      
      // Create or update LawyerProfile record
      await LawyerProfile.findOneAndUpdate(
        { userId: user._id },
        {
          userId: user._id,
          about: lawyerData.about,
          serviceTypes: lawyerData.serviceTypes,
          courtTypes: ['District Court', 'High Court'],
          cities: city ? [city._id] : [],
          experienceYears: lawyerData.experienceYears,
          fees: lawyerData.fees,
          rating: lawyerData.rating,
          totalCases: lawyerData.totalCases,
          completedCases: lawyerData.completedCases,
          successRate: lawyerData.successRate,
          availability: {
            isAvailable: lawyerData.available,
            workingHours: { start: '09:00', end: '17:00' },
            workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
          },
          languages: lawyerData.languages,
          isApproved: true,
          approvedAt: new Date(),
          barCouncilNumber: lawyerData.barCouncilNumber,
          licenseExpiry: lawyerData.licenseExpiry
        },
        { upsert: true, new: true }
      );
    }

    console.log('✅ Sample lawyer data created successfully!');
    console.log(`📊 Created ${lawyers.length} sample lawyers with profiles`);
    
    // Display sample login credentials
    console.log('\n🔑 Sample Lawyer Login Credentials:');
    lawyers.forEach((lawyer, index) => {
      console.log(`   ${index + 1}. ${lawyer.name}: ${lawyer.email} / TestPass123`);
    });

  } catch (error) {
    console.error('❌ Error creating sample lawyer data:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Run the seeder
createLawyerSampleData();
