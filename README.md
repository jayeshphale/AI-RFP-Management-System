# AI-Powered RFP Management System

A comprehensive web application that streamlines the procurement process by leveraging AI to create RFPs from natural language, manage vendors, send RFPs via email, automatically parse vendor responses, and provide AI-assisted proposal comparison and recommendations.

## Project Overview

This system addresses the challenges of manual RFP management by:
- Converting natural language procurement descriptions into structured RFPs
- Automating vendor communication via email
- Parsing unstructured vendor responses automatically using AI
- Providing intelligent proposal comparison and scoring
- Recommending the best vendor based on RFP requirements

## Tech Stack

### Frontend
- **React 19** - Modern React with hooks for dynamic UI
- **Vite** - Lightning-fast build tool
- **Axios** - HTTP client for API communication
- **CSS3** - Custom styling with responsive design

### Backend
- **Node.js** with **Express.js** - REST API server
- **MongoDB** - NoSQL database for flexible data storage
- **Mongoose** - MongoDB object modeling
- **OpenAI API** - GPT-3.5-turbo for AI processing

### Email Integration
- **Nodemailer** - SMTP-based email sending
- **IMAP-Simple** - Email receiving and parsing
- **Mailparser** - Email parsing and extraction

### Key Libraries
- **UUID** - Unique identifier generation
- **CORS** - Cross-origin resource sharing
- **Dotenv** - Environment variable management

## Project Structure

```
ai-rfp-system/
├── backend/
│   ├── src/
│   │   ├── index.js                 # Main entry point
│   │   ├── config/
│   │   │   └── database.js          # MongoDB configuration
│   │   ├── models/
│   │   │   ├── RFP.js               # RFP schema
│   │   │   ├── Vendor.js            # Vendor schema
│   │   │   └── Proposal.js          # Proposal schema
│   │   ├── controllers/
│   │   │   ├── rfpController.js     # RFP logic
│   │   │   ├── vendorController.js  # Vendor logic
│   │   │   └── proposalController.js# Proposal logic
│   │   ├── services/
│   │   │   ├── aiService.js         # AI/LLM integration
│   │   │   └── emailService.js      # Email handling
│   │   ├── routes/
│   │   │   ├── rfpRoutes.js
│   │   │   ├── vendorRoutes.js
│   │   │   └── proposalRoutes.js
│   │   ├── middleware/              # Middleware (future)
│   │   └── utils/                   # Utility functions
│   ├── scripts/
│   │   └── seed.js                  # Database seeding
│   ├── package.json
│   └── .env.example
├── frontend/
│   └── vite-project/
│       ├── src/
│       │   ├── App.jsx              # Main app component
│       │   ├── App.css              # App styling
│       │   ├── main.jsx             # Entry point
│       │   ├── components/
│       │   │   ├── RFPCreator.jsx   # Create RFP from natural language
│       │   │   ├── VendorManager.jsx# Manage vendors
│       │   │   ├── RFPList.jsx      # List and send RFPs
│       │   │   └── ProposalComparison.jsx # Compare proposals
│       │   ├── services/
│       │   │   └── api.js           # API client
│       │   └── styles/
│       │       ├── global.css
│       │       ├── RFPCreator.css
│       │       ├── VendorManager.css
│       │       ├── RFPList.css
│       │       └── ProposalComparison.css
│       └── package.json
└── README.md
```

## Prerequisites

- **Node.js** >= 16
- **MongoDB** (local or cloud - MongoDB Atlas)
- **OpenAI API Key** (free trial or paid account)
- **Gmail Account** (for email functionality with app password)

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ai-rfp-system
```

### 2. Backend Setup

#### Install Dependencies
```bash
cd backend
npm install
```

#### Configure Environment Variables

Create a `.env` file in the `backend` directory:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/ai-rfp-system

# AI/LLM
OPENAI_API_KEY=your_openai_api_key_here

# Email Configuration (Gmail with App Password)
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_specific_password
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

#### MongoDB Setup

**Local MongoDB:**
```bash
# On Windows (if MongoDB is installed)
mongod
```

**Or use MongoDB Atlas (Cloud):**
- Create account at https://www.mongodb.com/cloud/atlas
- Create a cluster and get connection string
- Use connection string in `MONGODB_URI`

#### Email Configuration

For Gmail with SMTP/IMAP:
1. Enable 2-Factor Authentication in Gmail
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Use the 16-character password as `EMAIL_PASSWORD`

#### Seed Database (Optional)

```bash
npm run seed
```

This creates sample vendors and RFP data for testing.

#### Start Backend Server

```bash
npm run dev
```

Backend runs on: `http://localhost:5000`

### 3. Frontend Setup

#### Install Dependencies
```bash
cd frontend/vite-project
npm install
```

#### Start Development Server

```bash
npm run dev
```

Frontend runs on: `http://localhost:5173`

## API Documentation

### RFP Endpoints

#### Create RFP from Natural Language
```http
POST /api/rfps
Content-Type: application/json

{
  "naturalLanguageInput": "I need to procure laptops and monitors for our new office. Budget is $50,000 total..."
}

Response:
{
  "success": true,
  "message": "RFP created successfully",
  "rfp": {
    "_id": "...",
    "title": "...",
    "description": "...",
    "budget": 50000,
    "currency": "USD",
    "items": [...],
    "deliveryTimeline": "Within 30 days",
    "paymentTerms": "Net 30",
    "warrantyRequirements": "Minimum 1 year warranty",
    "status": "draft"
  }
}
```

#### Get All RFPs
```http
GET /api/rfps

Response:
{
  "success": true,
  "rfps": [...]
}
```

#### Get RFP by ID
```http
GET /api/rfps/{id}

Response:
{
  "success": true,
  "rfp": {...}
}
```

#### Update RFP
```http
PUT /api/rfps/{id}
Content-Type: application/json

{
  "title": "Updated title",
  "status": "sent"
}
```

#### Delete RFP
```http
DELETE /api/rfps/{id}
```

### Vendor Endpoints

#### Create Vendor
```http
POST /api/vendors
Content-Type: application/json

{
  "name": "Vendor Name",
  "email": "vendor@example.com",
  "contactPerson": "John Doe",
  "phone": "+1-800-123-4567",
  "company": "Vendor Company",
  "notes": "Optional notes"
}

Response:
{
  "success": true,
  "message": "Vendor created successfully",
  "vendor": {...}
}
```

#### Get All Vendors
```http
GET /api/vendors

Response:
{
  "success": true,
  "vendors": [...]
}
```

#### Get Vendor by ID
```http
GET /api/vendors/{id}
```

#### Update Vendor
```http
PUT /api/vendors/{id}
Content-Type: application/json

{
  "name": "Updated Name"
}
```

#### Delete Vendor
```http
DELETE /api/vendors/{id}
```

### Proposal Endpoints

#### Send RFP to Vendors
```http
POST /api/proposals/send
Content-Type: application/json

{
  "rfpId": "rfp_id_here",
  "vendorIds": ["vendor_id_1", "vendor_id_2"]
}

Response:
{
  "success": true,
  "message": "RFP sent to vendors",
  "results": [
    {"vendorId": "...", "status": "sent"}
  ]
}
```

#### Check for New Proposals
```http
POST /api/proposals/check

Response:
{
  "success": true,
  "message": "Found and parsed 2 proposals",
  "proposals": [...]
}
```

#### Get Proposals by RFP
```http
GET /api/proposals/rfp/{rfpId}

Response:
{
  "success": true,
  "proposals": [...]
}
```

#### Evaluate and Compare Proposals
```http
POST /api/proposals/evaluate/{rfpId}

Response:
{
  "success": true,
  "evaluation": {
    "evaluations": [
      {
        "vendorName": "...",
        "score": 85,
        "summary": "...",
        "strengths": [...],
        "weaknesses": [...]
      }
    ],
    "recommendation": {
      "selectedVendor": "...",
      "reasoning": "...",
      "riskFactors": [...]
    }
  },
  "proposals": [...]
}
```

## Key Design Decisions

### 1. RFP Data Model
- **Structured representation**: Stores both natural language input and parsed fields
- **Flexibility**: Items array allows multiple product specifications
- **Status tracking**: 'draft', 'sent', 'closed' states for workflow management

### 2. AI Integration
- **Natural Language Processing**: Uses OpenAI GPT-3.5-turbo to parse procurement descriptions
- **Proposal Parsing**: AI extracts key fields (price, terms, warranty) from unstructured emails
- **Intelligent Comparison**: AI scores proposals based on compliance, price, and terms

### 3. Email System
- **SMTP for sending**: Sends professional RFP emails to vendors
- **IMAP for receiving**: Polls for new vendor responses
- **Automatic parsing**: Mailparser extracts text from emails

### 4. Database Schema
- **MongoDB flexibility**: Allows storing nested items and parsed data
- **Timestamps**: Automatic tracking of creation and updates
- **References**: Mongoose relationships between RFPs, Vendors, and Proposals

## Assumptions & Limitations

### Assumptions
1. **Single User**: System assumes single-user procurement manager (no authentication)
2. **Email Format**: Vendors respond to RFP emails directly
3. **AI Accuracy**: OpenAI API has sufficient context for accurate parsing
4. **Gmail**: Email setup expects Gmail SMTP/IMAP (can be adapted for other providers)

### Known Limitations
1. **Email Polling**: Manual "Check for Proposals" button instead of real-time webhook
2. **Attachment Handling**: Limited support for complex PDF/Excel attachments
3. **PDF Parsing**: Basic text extraction from PDFs
4. **No User Authentication**: All data is single-user
5. **No Real-time Collaboration**: Changes not reflected live across clients
6. **Email Tracking**: No tracking of email opens or clicks

## Usage Workflow

### Step 1: Create Vendors
1. Go to "Vendors" tab
2. Click "Add New Vendor"
3. Fill vendor details and submit

### Step 2: Create RFP
1. Go to "Create RFP" tab
2. Describe procurement needs in natural language
3. AI converts to structured RFP
4. Review parsed fields

### Step 3: Send RFP to Vendors
1. Go to "RFPs" tab
2. Select an RFP
3. Choose vendors from list
4. Click "Send RFP to Selected Vendors"
5. RFP emails sent automatically

### Step 4: Receive Proposals
1. Vendors reply to RFP emails
2. Go to "Compare Proposals" tab
3. Click "Check for New Proposals"
4. Received proposals are parsed automatically

### Step 5: Compare & Evaluate
1. Select RFP in "Compare Proposals"
2. View proposals side-by-side
3. Click "AI Evaluate & Compare"
4. View AI recommendation with scoring

## Development & Testing

### Run Backend in Development Mode
```bash
cd backend
npm run dev
```

### Run Frontend in Development Mode
```bash
cd frontend/vite-project
npm run dev
```

### Build Frontend for Production
```bash
cd frontend/vite-project
npm run build
```

### Run Backend in Production
```bash
cd backend
npm start
```

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod`
- Check connection string in `.env`
- Verify MongoDB is accessible on localhost:27017

### OpenAI API Errors
- Verify `OPENAI_API_KEY` is correct
- Check API quota and billing in OpenAI dashboard
- Ensure model `gpt-3.5-turbo` is available

### Email Not Sending
- Verify Gmail app password (not regular password)
- Enable "Less secure app access" if needed
- Check SMTP credentials and firewall

### Email Not Receiving
- Ensure IMAP is enabled in Gmail settings
- Check spam/trash folders
- Verify email account has messages

## Future Enhancements

1. **Multi-tenant Support**: Add user authentication and organizations
2. **Email Webhooks**: Real-time proposal arrival instead of polling
3. **Advanced PDF Parsing**: Better extraction from PDF attachments
4. **RFP Versioning**: Track RFP changes and amendments
5. **Vendor Ratings**: Track vendor performance over time
6. **Custom Scoring**: Allow users to customize evaluation criteria
7. **Bulk Operations**: Send multiple RFPs in one operation
8. **Email Templates**: Pre-built RFP email templates
9. **Analytics Dashboard**: Track procurement metrics
10. **API Rate Limiting**: Add rate limiting for production

## AI Tools Usage

This project was developed using:
- **GitHub Copilot**: Used for boilerplate code generation, API endpoint design, and React component patterns
- **Claude AI**: Helped with architecture planning, complex algorithm design, and API documentation
- **ChatGPT**: Assisted with debugging, environment setup, and MongoDB schema design

### Notable Approaches
- Used AI for prompt engineering in OpenAI calls for accurate proposal parsing
- Leveraged AI for generating sample data and test scenarios
- AI helped design the proposal scoring algorithm based on RFP requirements

## License

MIT License - Feel free to use this project for learning and development.

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation
3. Check browser console for frontend errors
4. Check backend logs for server errors

---

**Last Updated**: December 2, 2025
