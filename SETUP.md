# Detailed Setup Guide

## Prerequisites Installation

### 1. Install Node.js

#### Windows
1. Download from https://nodejs.org/
2. Choose LTS version (v18 or v20 recommended)
3. Run installer, follow prompts
4. Verify installation:
```bash
node --version
npm --version
```

#### macOS
```bash
# Using Homebrew
brew install node

# Or download from https://nodejs.org/
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install nodejs npm
```

### 2. Install MongoDB

#### Option A: Local MongoDB (Recommended for Development)

**Windows**:
1. Download from https://www.mongodb.com/try/download/community
2. Run MSI installer
3. Choose "Install MongoDBService"
4. Start service: `net start MongoDB`

**macOS**:
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux**:
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

Verify:
```bash
mongo --version
```

#### Option B: MongoDB Atlas (Cloud - Easier)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create a new cluster
4. Get connection string
5. Add IP address to whitelist
6. Use connection string in `.env`: 
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ai-rfp-system?retryWrites=true&w=majority
```

### 3. Get OpenAI API Key

1. Go to https://platform.openai.com/
2. Sign up or log in
3. Go to API keys: https://platform.openai.com/account/api-keys
4. Click "Create new secret key"
5. Copy the key (won't show again)
6. Add to `.env`: `OPENAI_API_KEY=sk-...`

### 4. Gmail Setup for Email

**Enable SMTP/IMAP**:

1. Go to https://myaccount.google.com/
2. Go to "Security" tab
3. Enable "2-Step Verification" (required for app password)
4. Go to "App passwords"
5. Select "Mail" and "Windows Computer"
6. Generate app password (16 characters)
7. Add to `.env`:
```
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=generated_16_char_password
EMAIL_FROM=your_email@gmail.com
```

## Backend Setup (Detailed)

### Step 1: Navigate to Backend
```bash
cd ai-rfp-system/backend
```

### Step 2: Install Dependencies
```bash
npm install
```

This installs:
- express (web framework)
- mongoose (MongoDB ODM)
- openai (AI API client)
- nodemailer (SMTP email)
- imap-simple (IMAP email receiving)
- cors (cross-origin support)
- dotenv (environment variables)

### Step 3: Create Environment File

Create `.env` file in `backend/` directory:

```bash
# Copy from example
cp .env.example .env
```

Edit `.env` with your actual values:

```env
# Database - LOCAL
MONGODB_URI=mongodb://localhost:27017/ai-rfp-system

# OR DATABASE - CLOUD (MongoDB Atlas)
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ai-rfp-system

# OpenAI
OPENAI_API_KEY=sk-your-actual-key-here

# Gmail SMTP/IMAP
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_16_char_app_password
EMAIL_FROM=your_email@gmail.com
IMAP_HOST=imap.gmail.com
IMAP_PORT=993
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587

# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Step 4: Verify MongoDB Connection

Make sure MongoDB is running:

**Windows**:
```bash
# Check if service is running
net start MongoDB
```

**macOS**:
```bash
brew services start mongodb-community
```

**Linux**:
```bash
sudo systemctl start mongod
```

Test connection:
```bash
# In another terminal
mongo
> show dbs
> exit
```

### Step 5: Seed Sample Data (Optional)

```bash
npm run seed
```

This creates:
- 3 sample vendors
- 1 sample RFP with items

Check in MongoDB:
```bash
mongo
> use ai-rfp-system
> db.vendors.find()
> db.rfps.find()
```

### Step 6: Start Backend Server

```bash
npm run dev
```

Expected output:
```
MongoDB connected successfully
Email transport initialized
Backend server running on http://localhost:5000
```

Test health endpoint:
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{"status":"ok","message":"Server is running"}
```

## Frontend Setup (Detailed)

### Step 1: Navigate to Frontend
```bash
cd ../frontend/vite-project
```

### Step 2: Install Dependencies
```bash
npm install
```

This installs:
- react (UI library)
- react-dom (React rendering)
- axios (HTTP client)
- vite (build tool)

### Step 3: Create Environment File (Optional)

```bash
cp .env.example .env
```

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### Step 4: Start Development Server

```bash
npm run dev
```

Expected output:
```
VITE v7.2.4  ready in XXX ms

➜  Local:   http://localhost:5173/
```

### Step 5: Open in Browser

Navigate to: http://localhost:5173/

You should see:
- Top navigation with "AI RFP Management System"
- Tabs: Create RFP, Vendors, RFPs, Compare Proposals
- Currently showing "Create RFP" tab

## Testing the System

### Test 1: Create a Vendor

1. Click "Vendors" tab
2. Click "Add New Vendor"
3. Fill in:
   - Name: `Test Vendor Inc`
   - Email: `vendor@testcorp.com`
   - Contact: `John Doe`
   - Company: `Test Corp`
4. Click "Add Vendor"
5. Vendor appears in list

### Test 2: Create an RFP

1. Click "Create RFP" tab
2. Enter in text area:
```
I need to buy 10 Dell laptops with 16GB RAM for my office. 
Budget is $15,000. Delivery needed within 2 weeks. 
Payment terms net 30. Need 1 year warranty.
```
3. Click "Create RFP"
4. Wait for AI processing (5-10 seconds)
5. Review parsed RFP output

### Test 3: Send RFP to Vendor

1. Click "RFPs" tab
2. Click on your created RFP
3. Check vendor checkbox
4. Click "Send RFP to Selected Vendors"
5. Should see "RFP sent to selected vendors!"

**Note**: Backend logs should show email being sent. Check if email received (check spam folder if needed).

### Test 4: Simulate Vendor Response

Manual test (without real email):

1. Go to MongoDB and manually insert proposal:
```bash
mongo
use ai-rfp-system
db.proposals.insertOne({
  rfpId: ObjectId("...copy from rfps collection..."),
  vendorId: ObjectId("...copy from vendors collection..."),
  emailContent: "Thank you for the RFP. We offer 10 Dell Latitude 5000 series laptops with 16GB RAM for $12,000 including installation. Delivery in 10 days. Net 30 terms accepted. 2 year warranty included.",
  parsedData: {
    price: 12000,
    currency: "USD",
    paymentTerms: "Net 30",
    deliveryTimeline: "10 days",
    warranty: "2 year",
    completeness: 90
  },
  status: "parsed"
})
```

### Test 5: Compare Proposals

1. Click "Compare Proposals" tab
2. Select your RFP
3. Should see proposal from Test Vendor
4. Click "AI Evaluate & Compare"
5. See scoring and recommendation

## Troubleshooting

### Issue: "Cannot connect to MongoDB"

**Solution**:
```bash
# Check if MongoDB is running
# Windows
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Then retry backend
npm run dev
```

### Issue: "OpenAI API key not found"

**Solution**:
1. Verify `.env` file exists in `backend/` directory
2. Check `OPENAI_API_KEY` is set correctly
3. No spaces or quotes around key
4. Restart backend: `npm run dev`

### Issue: "Email sending fails"

**Solution**:
1. Verify Gmail app password (16 characters, no spaces)
2. Enable "Less secure app access": https://myaccount.google.com/lesssecureapps
3. Check SMTP settings in `.env`
4. Look at backend logs for specific error
5. Try from different email account if persistent

### Issue: "Frontend can't reach backend"

**Solution**:
1. Backend running on port 5000? 
   ```bash
   curl http://localhost:5000/api/health
   ```
2. Check CORS setting in backend (should be allowing 5173)
3. Check browser console (F12) for specific error
4. No firewall blocking port 5000?

### Issue: "All API calls return 500 errors"

**Solution**:
1. Check backend console for stack trace
2. Verify `.env` file is in correct directory
3. Restart MongoDB
4. Check OpenAI API quota
5. Look for typos in connection strings

## Building for Production

### Frontend Build

```bash
cd frontend/vite-project
npm run build
```

Creates `dist/` folder with optimized production build.

To preview:
```bash
npm run preview
```

Deploy to Vercel/Netlify:
```bash
# Follow platform-specific instructions
# Usually: git push to deploy
```

### Backend Production Deployment

**Option 1: Heroku**

```bash
cd backend
heroku create your-app-name
git push heroku main
```

**Option 2: Railway**

1. Go to https://railway.app/
2. Connect GitHub repo
3. Railway auto-deploys on push

**Option 3: Docker**

Create `Dockerfile`:
```dockerfile
FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t ai-rfp .
docker run -p 5000:5000 ai-rfp
```

## Next Steps

1. **Customize**: Modify evaluation criteria in `aiService.js`
2. **Extend**: Add more fields to RFP model
3. **Deploy**: Follow production deployment steps
4. **Monitor**: Set up logging and monitoring
5. **Iterate**: Get user feedback and improve UI

## Support

- Check logs in terminal
- Review browser console (F12)
- Check `.env` configuration
- Verify all services are running
