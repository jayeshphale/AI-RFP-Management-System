# 📹 DEMO VIDEO RECORDING GUIDE

## Overview
Your project is **95% complete**. The only missing piece is a **5-10 minute demo video** showing the system working end-to-end.

---

## DEMO SCRIPT (5-7 minutes)

### SEGMENT 1: Introduction (1 minute)
```
"Hello, this is the AI-Powered RFP Management System. This application 
helps procurement managers streamline their workflow by using AI to:
- Convert natural language descriptions into structured RFPs
- Manage vendors
- Send RFPs via email
- Automatically parse vendor responses using AI
- Compare proposals and recommend the best vendor

Let me walk you through the complete workflow."
```

### SEGMENT 2: Create RFP from Natural Language (1.5 minutes)

**What to Show**:
1. Click "Create RFP" tab on frontend
2. Enter natural language input:
   ```
   "I need to purchase 20 laptops with 16GB RAM and 15 monitors 
   27-inch for our new office. Budget is USD 50,000 total. 
   Need delivery within 30 days. Payment terms should be net 30, 
   and we need at least 1 year warranty."
   ```
3. Click "Create RFP" button
4. **Show the result**: The system parsed the natural language and created a structured RFP with:
   - Title: (AI-generated based on input)
   - Budget: 50000
   - Items: Laptops (20), Monitors (15)
   - Delivery Timeline: 30 days
   - Payment Terms: net 30
   - Warranty: 1 year

**Narration**:
"First, I'll create an RFP from natural language. I'll describe what we want to purchase in everyday language, and the AI will convert it into a structured procurement request that we can use throughout the system."

---

### SEGMENT 3: Vendor Management & Sending RFPs (1.5 minutes)

**What to Show**:
1. Click "Vendors" tab
2. Click "Add Vendor" 
3. Add 2-3 vendors:
   - **Vendor 1**: TechCorp, sales@techcorp.com
   - **Vendor 2**: Global Electronics, contact@globalelectronics.com
   - **Vendor 3**: Devices Inc, info@devicesinc.com
4. Show list of vendors
5. Go to "RFPs" tab
6. Select the RFP you created
7. Choose vendors to send to (select 2-3)
8. Click "Send RFP to Selected Vendors"
9. **Show confirmation**: "RFP sent successfully" message

**Narration**:
"Next, I need to set up my vendors and send them the RFP. I'll add a few vendors to the system, then select which ones should receive this procurement request. The system automatically sends the RFP via email to each selected vendor."

---

### SEGMENT 4: Receive & Parse Vendor Response (1.5 minutes)

**What to Show**:
1. Go to "Compare Proposals" tab
2. Click "Check for New Proposals" button
3. **Show two options**:
   - **Option A (Real Email)**: If you have vendor emails in your mailbox
     - System fetches emails from IMAP mailbox
     - Shows: "Found 1 proposal from TechCorp"
     - Shows parsed data: Price, Terms, Delivery, etc.
   - **Option B (Demo Mode)**: If no real emails, show the mock/test data
     - Explain: "In production, this would parse vendor emails"
     - Show the parsed structure: {vendor, price, terms, delivery, warranty}

**Narration**:
"Now vendors receive the RFP and reply with their proposals. The system fetches incoming emails and uses AI to automatically parse them. Instead of manually reading each email and typing in the data, the AI extracts all the important information - prices, terms, delivery dates, warranty details - and structures it for comparison."

---

### SEGMENT 5: Compare Proposals & AI Recommendation (1 minute)

**What to Show**:
1. Stay on "Compare Proposals" tab
2. Select your RFP from dropdown
3. **Show the comparison table** with:
   - Vendor names
   - Prices
   - Payment terms
   - Delivery timeline
   - Warranty
   - AI Score (0-100)
4. **Show AI Recommendation section**:
   - "Recommended Vendor: [Vendor Name]"
   - "Reason: [AI-generated explanation]"
   - Example: "TechCorp offers the best price-to-quality ratio with 20% discount and 2-year warranty..."

**Narration**:
"Finally, I can see all proposals compared side-by-side. The system automatically scores each proposal based on factors like price, delivery timeline, warranty, and terms. The AI then recommends which vendor offers the best value, and explains its reasoning to help me make an informed decision."

---

### SEGMENT 6: Code Walkthrough (1-2 minutes)

**Show These Files in Code Editor**:

#### 1. Data Models (30 seconds)
Open `backend/src/models/`:
- Show RFP.js - Fields: title, budget, items, deliveryTimeline, paymentTerms, warranty, vendorsSelected
- Show Vendor.js - Fields: name, email, phone, address
- Show Proposal.js - Fields: rfpId, vendorId, emailContent, parsedData, evaluation

**Say**: "The system stores data in MongoDB with three main models: RFPs contain procurement requests, Vendors are the suppliers, and Proposals are their responses."

#### 2. AI Integration (45 seconds)
Open `backend/src/services/aiService.js`:
- Show parseNaturalLanguageToRFP() function
  - Show the prompt that instructs GPT-3.5 to extract: title, description, budget, items, timeline, terms, warranty
  - Point out: JSON output format, retry logic with exponential backoff, fallback parser
- Show parseProposalContent() function
  - Show how it extracts structured data from unstructured email text
  - Point out: Handles messy formats, emails, tables, attachments
- Show evaluateAndCompareProposals() function
  - Show how it scores proposals and generates recommendations

**Say**: "The AI service has three key functions: first, it parses natural language into structured RFPs. Second, it extracts data from messy vendor emails. Third, it evaluates all proposals and recommends the best vendor. Each function includes error handling and fallback logic for when the API has issues."

#### 3. Email Integration (45 seconds)
Open `backend/src/services/emailService.js`:
- Show sendRFPEmail() function
  - Point out: Uses Nodemailer with SMTP (Gmail)
  - Shows formatted email template
- Show fetchIncomingEmails() function
  - Point out: Uses IMAP-Simple to connect to Gmail
  - Shows how it parses email body and attachments
  - Point out: Handles unseen emails, marks as read

**Say**: "The email service handles both sending and receiving. It uses SMTP to send RFPs to vendors and IMAP to fetch their responses. This allows the system to automatically collect proposals without the user manually copying and pasting from emails."

#### 4. Architecture Overview (30 seconds)
Show folder structure:
```
backend/
  ├── models/        (Data schemas)
  ├── controllers/   (Business logic)
  ├── services/      (External integrations: AI, Email)
  ├── routes/        (API endpoints)
  └── index.js       (Express app setup)

frontend/
  ├── components/    (React components: RFPCreator, VendorManager, etc.)
  ├── services/api.js (API client)
  └── styles/        (CSS styling)
```

**Say**: "The backend follows a clean MVC architecture with separate concerns: models define data structure, controllers handle requests, services integrate with external APIs like OpenAI and Gmail, and routes expose the API. The frontend uses React components for each workflow section."

---

## TECHNICAL SETUP FOR RECORDING

### Before Recording
1. **Clean Database** (optional):
   ```bash
   # Restart backend with fresh data, or seed sample data
   cd backend
   npm run seed
   ```

2. **Ensure Services Running**:
   ```bash
   # Terminal 1: Backend
   cd backend && npm run dev
   # Should show: "MongoDB connected" and "Backend server running on http://localhost:5002"
   
   # Terminal 2: Frontend  
   cd frontend/vite-project && npm run dev
   # Should show: "Local: http://localhost:5173"
   ```

3. **Open Browser**:
   - Navigate to http://localhost:5173
   - Open backend/src directory in code editor (VS Code)

### Recording Settings
- **Tool**: Use Loom (loom.com) - free, no downloads needed, easy to share
- **Resolution**: 1080p or higher
- **Audio**: Use microphone (clear narration is important)
- **Speed**: Normal speed (not fast-forwarded)
- **Duration**: 5-10 minutes total

### Screen Setup
- Show browser with UI on left
- Show code editor on right (use VS Code window split)
- Or alternate between UI and code during relevant sections

---

## RECORDING EXECUTION STEPS

### Step 1: Record Segment 1 (Introduction)
- Start Loom recording
- Show browser with frontend loaded
- Narrate the introduction script above

### Step 2: Record Segment 2 (RFP Creation)
- Click "Create RFP" tab
- Enter the natural language text provided above
- Click button to create
- Point to the parsed fields in result
- Narrate the explanation

### Step 3: Record Segment 3 (Vendor Management)
- Click "Vendors" tab
- Add vendors one by one
- Show list
- Go to "RFPs" tab
- Send RFP to vendors
- Show confirmation

### Step 4: Record Segment 4 (Proposal Receiving)
- Click "Compare Proposals" tab
- Click "Check for New Proposals"
- Show the parsed proposals
- If no real data, explain the expected flow

### Step 5: Record Segment 5 (Comparison & Recommendation)
- Show comparison table
- Show scores
- Show AI recommendation

### Step 6: Record Segment 6 (Code Walkthrough)
- Open code editor
- Walk through the files and functions mentioned above
- Point to key code sections
- Narrate the explanations

### Step 7: Finish & Share
- Stop Loom recording
- Loom generates a shareable link
- Copy the link
- Use for submission

---

## DEMO DATA SETUP

**Recommended Test Vendors** (if needed):
```
Vendor 1:
- Name: TechCorp International
- Email: sales@techcorp.com
- Phone: +1-800-123-4567

Vendor 2:
- Name: Global Electronics Ltd
- Email: contact@globalelectronics.com
- Phone: +1-888-555-0100

Vendor 3:
- Name: Devices & Components Inc
- Email: info@devicesinc.com
- Phone: +1-800-999-2020
```

**Test RFP Input**:
```
"I need to procure 20 laptops with 16GB RAM and 15 monitors 27-inch 
for our new office. Budget is USD 50,000 total. Need delivery within 
30 days. Payment terms should be net 30, and we need at least 1 year warranty."
```

---

## COMMON ISSUES & SOLUTIONS

### Issue: Backend not responding during demo
**Solution**: 
- Restart backend: Stop npm dev and restart
- Check MongoDB is running: `Get-Process mongod`
- Check port 5002: Ensure nothing else is using it

### Issue: OpenAI 429 error during RFP creation
**Solution**:
- This is expected if API quota exceeded
- System has fallback mock parser
- Show the fallback working
- Or use test data/mock responses

### Issue: Email not working/no test emails
**Solution**:
- Explain that email setup is configured
- Show the code (emailService.js)
- Use mock proposal data to demonstrate parsing
- In production, real emails would be fetched

### Issue: Components not loading
**Solution**:
- Hard refresh browser: Ctrl+Shift+R
- Restart frontend: `npm run dev`
- Check console for errors: F12 → Console tab

---

## SUBMISSION

Once video is recorded:

1. **Upload to Loom or Google Drive**
   - Make link public/shareable
   - Copy link

2. **Prepare Submission**
   - GitHub repo link: https://github.com/your-username/ai-rfp-system
   - Demo video link: [Loom or Drive link]
   - Optional notes

3. **Send Submission**
   - Email or submit via form with both links

---

## SUCCESS CRITERIA

Your demo video should demonstrate:
- ✅ User creates RFP from natural language
- ✅ System parses into structured form
- ✅ User manages vendors (add, list, select)
- ✅ System sends RFP via email
- ✅ System receives and parses vendor response
- ✅ System compares multiple proposals
- ✅ AI provides recommendation with reasoning
- ✅ Code walkthrough shows architecture and AI integration
- ✅ Clear narration explaining each step
- ✅ Professional presentation (5-10 minutes)

---

## TIME ESTIMATE

- Setup & testing: 10 minutes
- Recording practice run: 10-15 minutes
- Final recording: 10 minutes
- Editing/uploading: 5-10 minutes

**Total**: ~45 minutes to completion

Good luck with your recording! 🎥

