import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Vendor from '../src/models/Vendor.js';
import RFP from '../src/models/RFP.js';
import { connectDB } from '../src/config/database.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Vendor.deleteMany({});
    await RFP.deleteMany({});

    // Seed vendors
    const vendors = await Vendor.create([
      {
        name: 'TechVendor Corp',
        email: 'sales@techvendor.com',
        contactPerson: 'John Smith',
        phone: '+1-800-123-4567',
        company: 'TechVendor Corp',
        notes: 'Reliable supplier, fast delivery',
      },
      {
        name: 'Global Electronics',
        email: 'contact@globalelectronics.com',
        contactPerson: 'Sarah Johnson',
        phone: '+1-888-765-4321',
        company: 'Global Electronics Inc',
        notes: 'Large inventory, competitive pricing',
      },
      {
        name: 'Premium Tech Solutions',
        email: 'procurement@premiumtech.com',
        contactPerson: 'Mike Chen',
        phone: '+1-877-999-8888',
        company: 'Premium Tech Solutions',
        notes: 'High quality products, excellent support',
      },
    ]);

    // Seed RFPs
    const rfps = await RFP.create([
      {
        title: 'Laptop and Monitor Procurement',
        description: 'We are looking to procure laptops and monitors for our new office expansion.',
        budget: 50000,
        currency: 'USD',
        items: [
          {
            description: 'Laptops with 16GB RAM',
            quantity: 20,
            specifications: '16GB RAM, Intel i7, 512GB SSD, 15.6 inch display',
          },
          {
            description: '27-inch Monitors',
            quantity: 15,
            specifications: '27-inch 4K, IPS panel, USB-C with power delivery',
          },
        ],
        deliveryTimeline: 'Within 30 days',
        paymentTerms: 'Net 30',
        warrantyRequirements: 'Minimum 1 year warranty',
        additionalRequirements: 'Free on-site installation and training',
        rawNaturalLanguage:
          'I need to procure laptops and monitors for our new office. Budget is $50,000 total. Need delivery within 30 days. We need 20 laptops with 16GB RAM and 15 monitors 27-inch. Payment terms should be net 30, and we need at least 1 year warranty.',
      },
    ]);

    console.log(`Seeded ${vendors.length} vendors and ${rfps.length} RFPs`);
    await mongoose.connection.close();
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
