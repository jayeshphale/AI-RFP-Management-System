import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from '../src/config/database.js';
import Vendor from '../src/models/Vendor.js';
import RFP from '../src/models/RFP.js';
import Proposal from '../src/models/Proposal.js';

const run = async () => {
  try {
    await connectDB();

    console.log('Creating sample vendors...');

    const vendorsData = [
      { name: 'TechCorp International', email: 'sales@techcorp.example', phone: '555-0101', address: '123 Tech Street' },
      { name: 'Global Electronics Ltd', email: 'contact@globalelectronics.example', phone: '555-0202', address: '456 Global Ave' },
      { name: 'Jayesh Supplies', email: 'jayeshphaleprojects@gmail.com', phone: '555-0303', address: '789 Local Rd' },
    ];

    const vendorIds = [];
    for (const v of vendorsData) {
      let vendor = await Vendor.findOne({ email: v.email });
      if (!vendor) {
        vendor = new Vendor(v);
        await vendor.save();
        console.log('Inserted vendor:', vendor.email);
      } else {
        console.log('Vendor exists:', vendor.email);
      }
      vendorIds.push(vendor._id);
    }

    console.log('\nCreating sample RFP...');
    const exampleNatural = 'I need to procure 20 laptops with 16GB RAM and 15 monitors 27-inch for our new office. Budget is USD 50,000 total. Need delivery within 30 days. Payment terms should be net 30, and we need at least 1 year warranty.';

    // Create structured RFP directly to avoid external AI dependency during seeding
    let rfp = await RFP.findOne({ title: /laptops/i });
    if (!rfp) {
      rfp = new RFP({
        title: 'Procurement of Laptops and Monitors',
        description: exampleNatural,
        budget: 50000,
        currency: 'USD',
        items: [
          { description: 'Laptops (16GB RAM)', quantity: 20, specifications: '16GB RAM, 512GB SSD, i5 CPU' },
          { description: 'Monitors 27-inch', quantity: 15, specifications: '27-inch, 1080p' },
        ],
        deliveryTimeline: '30 days',
        paymentTerms: 'Net 30',
        warrantyRequirements: 'At least 1 year',
        additionalRequirements: '',
        status: 'draft',
        vendorsSelected: vendorIds,
        rawNaturalLanguage: exampleNatural,
      });
      await rfp.save();
      console.log('Inserted RFP:', rfp._id.toString());
    } else {
      console.log('RFP exists:', rfp._id.toString());
    }

    console.log('\nCreating mock proposals for each vendor...');
    for (let i = 0; i < vendorIds.length; i++) {
      const vid = vendorIds[i];
      const vendor = await Vendor.findById(vid);
      const existing = await Proposal.findOne({ rfpId: rfp._id, vendorId: vid });
      if (existing) {
        console.log('Proposal already exists for', vendor.email);
        continue;
      }

      const priceBase = 40000 + i * 3000; // vary price per vendor
      const proposal = new Proposal({
        rfpId: rfp._id,
        vendorId: vid,
        emailContent: `Proposal from ${vendor.name}: price USD ${priceBase}, delivery in 25-${30 + i} days, 1 year warranty.`,
        parsedData: {
          price: priceBase,
          currency: 'USD',
          paymentTerms: 'Net 30',
          deliveryTimeline: `${25 + i} days`,
          warranty: '1 year',
          technicalSpecs: vendor.name === 'TechCorp International' ? 'Higher spec options' : 'Standard spec',
          notes: 'Demo seeded proposal',
          completeness: 90 - i * 5,
        },
        score: 75 - i * 5,
        evaluation: {
          summary: 'Seeded evaluation',
          strengths: ['Price', 'Warranty'],
          weaknesses: ['Delivery timeline'],
          recommendation: '',
        },
        status: 'parsed',
      });
      await proposal.save();
      console.log('Inserted proposal for', vendor.email);
    }

    console.log('\nDemo population complete.');
    process.exit(0);
  } catch (err) {
    console.error('Error populating demo:', err);
    process.exit(1);
  }
};

run();
