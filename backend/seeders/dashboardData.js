const mongoose = require('mongoose');
const User = require('../models/User');
const Case = require('../models/Case');
const Message = require('../models/Message');
const Hearing = require('../models/Hearing');
const Payment = require('../models/Payment');
const Court = require('../models/Court');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/online-lawyer-hiring', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const createSampleData = async () => {
  try {
    console.log('🌱 Creating sample dashboard data...');

    // Create sample users if they don't exist
    const client1 = await User.findOneAndUpdate(
      { email: 'client1@example.com' },
      {
        name: 'John Client',
        email: 'client1@example.com',
        phone: '+1234567890',
        role: 'client',
        verified: true,
        passwordHash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uOeG' // TestPass123
      },
      { upsert: true, new: true }
    );

    const client2 = await User.findOneAndUpdate(
      { email: 'client2@example.com' },
      {
        name: 'Sarah Client',
        email: 'client2@example.com',
        phone: '+1234567891',
        role: 'client',
        verified: true,
        passwordHash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uOeG' // TestPass123
      },
      { upsert: true, new: true }
    );

    const lawyer1 = await User.findOneAndUpdate(
      { email: 'lawyer1@example.com' },
      {
        name: 'Mike Lawyer',
        email: 'lawyer1@example.com',
        phone: '+1234567892',
        role: 'lawyer',
        verified: true,
        specialization: 'Contract Law',
        passwordHash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uOeG' // TestPass123
      },
      { upsert: true, new: true }
    );

    const lawyer2 = await User.findOneAndUpdate(
      { email: 'lawyer2@example.com' },
      {
        name: 'Lisa Lawyer',
        email: 'lawyer2@example.com',
        phone: '+1234567893',
        role: 'lawyer',
        verified: true,
        specialization: 'Property Law',
        passwordHash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uOeG' // TestPass123
      },
      { upsert: true, new: true }
    );

    // Create sample cases
    const case1 = await Case.findOneAndUpdate(
      { title: 'Contract Dispute - ABC Corp' },
      {
        title: 'Contract Dispute - ABC Corp',
        description: 'Contract dispute with ABC Corporation regarding service agreement',
        client: client1._id,
        lawyer: lawyer1._id,
        category: 'Contract Law',
        status: 'active',
        priority: 'high',
        progress: 75,
        estimatedCost: 5000,
        startDate: new Date('2024-01-01'),
        expectedEndDate: new Date('2024-03-01')
      },
      { upsert: true, new: true }
    );

    const case2 = await Case.findOneAndUpdate(
      { title: 'Property Dispute - Smith Estate' },
      {
        title: 'Property Dispute - Smith Estate',
        description: 'Property boundary dispute with neighboring estate',
        client: client2._id,
        lawyer: lawyer2._id,
        category: 'Property Law',
        status: 'pending',
        priority: 'medium',
        progress: 30,
        estimatedCost: 3500,
        startDate: new Date('2024-01-15'),
        expectedEndDate: new Date('2024-04-15')
      },
      { upsert: true, new: true }
    );

    const case3 = await Case.findOneAndUpdate(
      { title: 'Employment Issue - Tech Startup' },
      {
        title: 'Employment Issue - Tech Startup',
        description: 'Wrongful termination case against tech startup',
        client: client1._id,
        lawyer: lawyer1._id,
        category: 'Employment Law',
        status: 'active',
        priority: 'high',
        progress: 90,
        estimatedCost: 4000,
        startDate: new Date('2023-12-01'),
        expectedEndDate: new Date('2024-02-01')
      },
      { upsert: true, new: true }
    );

    // Create sample messages
    await Message.findOneAndUpdate(
      { content: 'I have reviewed the contract and found several issues...' },
      {
        sender: lawyer1._id,
        recipient: client1._id,
        case: case1._id,
        content: 'I have reviewed the contract and found several issues that need to be addressed. Please review the attached document.',
        subject: 'Contract Review Update',
        isRead: false,
        priority: 'high'
      },
      { upsert: true }
    );

    await Message.findOneAndUpdate(
      { content: 'Please send the property documents as discussed...' },
      {
        sender: lawyer2._id,
        recipient: client2._id,
        case: case2._id,
        content: 'Please send the property documents as discussed in our last meeting. I need them by Friday.',
        subject: 'Property Documents',
        isRead: true,
        priority: 'medium'
      },
      { upsert: true }
    );

    await Message.findOneAndUpdate(
      { content: 'The mediation session went well, we have a settlement offer...' },
      {
        sender: lawyer1._id,
        recipient: client1._id,
        case: case3._id,
        content: 'The mediation session went well, we have a settlement offer of $50,000. Please let me know your thoughts.',
        subject: 'Employment Case Update',
        isRead: false,
        priority: 'high'
      },
      { upsert: true }
    );

    // Create sample courts first
    const court1 = await Court.findOneAndUpdate(
      { name: 'District Court' },
      {
        name: 'District Court',
        type: 'District',
        city: 'New York',
        state: 'NY',
        address: '123 Court Street, New York, NY 10001',
        phone: '+1-555-0123',
        email: 'district.court@ny.gov'
      },
      { upsert: true, new: true }
    );

    const court2 = await Court.findOneAndUpdate(
      { name: 'Labor Court' },
      {
        name: 'Labor Court',
        type: 'Specialized',
        city: 'New York',
        state: 'NY',
        address: '456 Labor Ave, New York, NY 10002',
        phone: '+1-555-0124',
        email: 'labor.court@ny.gov'
      },
      { upsert: true, new: true }
    );

    const court3 = await Court.findOneAndUpdate(
      { name: 'Property Court' },
      {
        name: 'Property Court',
        type: 'Specialized',
        city: 'New York',
        state: 'NY',
        address: '789 Property Blvd, New York, NY 10003',
        phone: '+1-555-0125',
        email: 'property.court@ny.gov'
      },
      { upsert: true, new: true }
    );

    // Create sample hearings
    await Hearing.findOneAndUpdate(
      { title: 'Contract Dispute Hearing' },
      {
        caseId: case1._id,
        title: 'Contract Dispute Hearing',
        date: new Date('2024-01-20'),
        time: '10:00',
        court: court1._id,
        type: 'Initial Hearing',
        courtroom: 'Room 201',
        judge: 'Judge Smith',
        notes: 'Initial hearing for contract dispute case'
      },
      { upsert: true }
    );

    await Hearing.findOneAndUpdate(
      { title: 'Employment Mediation' },
      {
        caseId: case3._id,
        title: 'Employment Mediation',
        date: new Date('2024-01-18'),
        time: '14:00',
        court: court2._id,
        type: 'Mediation',
        courtroom: 'Mediation Room',
        judge: 'Judge Johnson',
        notes: 'Mediation session for employment dispute'
      },
      { upsert: true }
    );

    await Hearing.findOneAndUpdate(
      { title: 'Property Dispute Hearing' },
      {
        caseId: case2._id,
        title: 'Property Dispute Hearing',
        date: new Date('2024-01-25'),
        time: '11:00',
        court: court3._id,
        type: 'Initial Hearing',
        courtroom: 'Room 105',
        judge: 'Judge Brown',
        notes: 'Initial hearing for property boundary dispute'
      },
      { upsert: true }
    );

    // Create sample payments
    await Payment.findOneAndUpdate(
      { invoiceNumber: 'INV-202401-000001' },
      {
        client: client1._id,
        lawyer: lawyer1._id,
        case: case1._id,
        amount: 2500,
        currency: 'USD',
        status: 'completed',
        paymentMethod: 'credit_card',
        transactionId: 'txn_123456789',
        description: 'Initial retainer payment for contract dispute case',
        invoiceNumber: 'INV-202401-000001',
        dueDate: new Date('2024-01-10'),
        paidAt: new Date('2024-01-08')
      },
      { upsert: true }
    );

    await Payment.findOneAndUpdate(
      { invoiceNumber: 'INV-202401-000002' },
      {
        client: client2._id,
        lawyer: lawyer2._id,
        case: case2._id,
        amount: 1500,
        currency: 'USD',
        status: 'pending',
        paymentMethod: 'bank_transfer',
        description: 'Initial consultation and case filing fee',
        invoiceNumber: 'INV-202401-000002',
        dueDate: new Date('2024-01-20')
      },
      { upsert: true }
    );

    await Payment.findOneAndUpdate(
      { invoiceNumber: 'INV-202401-000003' },
      {
        client: client1._id,
        lawyer: lawyer1._id,
        case: case3._id,
        amount: 2000,
        currency: 'USD',
        status: 'completed',
        paymentMethod: 'credit_card',
        transactionId: 'txn_987654321',
        description: 'Legal services for employment case',
        invoiceNumber: 'INV-202401-000003',
        dueDate: new Date('2024-01-05'),
        paidAt: new Date('2024-01-03')
      },
      { upsert: true }
    );

    // Update client's saved lawyers
    await User.findByIdAndUpdate(client1._id, {
      $addToSet: { savedLawyers: [lawyer1._id, lawyer2._id] }
    });

    await User.findByIdAndUpdate(client2._id, {
      $addToSet: { savedLawyers: [lawyer2._id] }
    });

    console.log('✅ Sample dashboard data created successfully!');
    console.log(`📊 Created:
    - ${await User.countDocuments({ role: 'client' })} clients
    - ${await User.countDocuments({ role: 'lawyer' })} lawyers
    - ${await Case.countDocuments()} cases
    - ${await Message.countDocuments()} messages
    - ${await Hearing.countDocuments()} hearings
    - ${await Payment.countDocuments()} payments`);

  } catch (error) {
    console.error('❌ Error creating sample data:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Run the seeder
createSampleData();
