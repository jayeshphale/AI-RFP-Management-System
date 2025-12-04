
# AI-Powered RFP Management System (Aerchain SDE-1 Take-Home Challenge)

This repository contains a full-stack AI-assisted Request For Proposal (RFP) management system. It provides end-to-end capabilities: convert natural language to RFPs, manage vendors, send RFPs by email, parse vendor replies (proposals) using AI, and evaluate/compare proposals with an AI-assisted recommendation.

---

## 1. Project Setup

### a. Prerequisites
- Node.js: v18+ (Node 24 tested)
- npm (bundled with Node) or yarn
- MongoDB: local instance or connection string (MongoDB URI)
- OpenAI API key (for live AI evaluation) — set `OPENAI_API_KEY`
- Email account (SMTP/IMAP) for sending and receiving proposals (optional for demo). Gmail app password recommended if using Gmail.

Environment variables (create `backend/.env`) — required keys:
```env
MONGODB_URI=mongodb://localhost:27017/ai-rfp-system
OPENAI_API_KEY=sk-...
EMAIL_USER=you@example.com
EMAIL_PASSWORD=app-password-or-pw
EMAIL_FROM=you@example.com
IMAP_HOST=imap.gmail.com
IMAP_PORT=993
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
PORT=5002
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

### b. Install steps (frontend & backend)
From the repository root:

Backend
```bash
cd backend
npm install
```

Frontend (Vite + React)
```bash
cd frontend/vite-project
npm install
```

### c. How to configure email sending/receiving
- Provide valid `EMAIL_USER` and `EMAIL_PASSWORD` in `backend/.env`.
- For Gmail: enable 2-step verification and create an App Password, use that as `EMAIL_PASSWORD`.
- `IMAP_HOST` should be `imap.gmail.com`, `IMAP_PORT` = `993` (TLS). SMTP: `smtp.gmail.com`, port `587`.
- If you prefer not to configure email, the application falls back gracefully: `POST /api/proposals/check` will return 200 with a message indicating email service is not configured.

### d. How to run everything locally
1. Start MongoDB (if not running): follow your OS-specific instructions.
2. Start backend (from `backend/`):
```powershell
cd backend
node src/index.js
```
This starts the backend on `http://localhost:5002` (default). Verify health:
```bash
curl http://localhost:5002/api/health
```
3. Start frontend (from `frontend/vite-project`):
```bash
cd frontend/vite-project
npm run dev
```
Open: `http://localhost:5173`

### e. Any seed data or initial scripts
- The repository contains a seeding script (`backend/scripts/seed.js`) that populates demo vendors, RFPs, and proposals. To run:
```bash
cd backend
node scripts/seed.js
```
This creates example vendors, 6 demo RFPs and a few demo proposals so you can exercise the UI without email configuration.

---

## 2. Tech Stack
- Frontend: React (Vite, JSX)
- Backend: Node.js (ES modules) + Express
- Database: MongoDB (Mongoose ODM)
- AI Provider: OpenAI GPT-3.5-turbo (with retry/backoff + mock fallback when unavailable)
- Email: Nodemailer (SMTP send), `imap-simple` + `mailparser` (IMAP fetch & parse)
- Key libraries: axios, mongoose, nodemailer, imap-simple, mailparser, openai client

---

## 3. API Documentation
All endpoints are under `http://localhost:5002/api`

- POST /api/rfps
  - Create RFP from natural language
  - Body: `{ "naturalLanguageInput": "Buy 10 laptops ..." }`
  - Success (201):
```json
{ "success": true, "rfp": { "_id": "...", "title": "...", "status": "draft" } }
```
  - Error (400/500):
```json
{ "error": "RFP ID and vendor IDs are required" }
```

- GET /api/rfps
  - Get list of RFPs
  - Params: none
  - Success (200):
```json
{ "success": true, "rfps": [ {"_id":"...","title":"...","status":"sent"} ] }
```
  - Error (500):
```json
{ "error": "Failed to fetch RFPs" }
```

- POST /api/proposals/send
  - Send RFP to selected vendors via email
  - Body: `{ "rfpId": "<id>", "vendorIds": ["id1","id2"] }`
  - Success (200):
```json
{ "success": true, "message": "RFP sent to vendors", "results": [{"vendorId":"...","status":"sent"}] }
```
  - Error (400/404/500):
```json
{ "error": "RFP not found" }
```

- POST /api/proposals/check
  - Poll inbox for new vendor replies (parses proposals)
  - Body: none
  - Success (200):
```json
{ "success": true, "message": "Found and parsed 0 proposals (Email service not configured - no new emails to check)", "proposals": [] }
```
  - Error (500):
```json
{ "error": "Failed to check for proposals" }
```

- GET /api/proposals/rfp/:rfpId
  - Fetch proposals for a given RFP (returns parsed data + vendor details)
  - Example success (200):
```json
{ "success": true, "proposals": [ { "vendorId": {"_id":"...","name":"Vendor A"}, "parsedData": {"price":40000,"currency":"USD","completeness":90}, "score":75 } ] }
```
  - Error (404/500):
```json
{ "error": "No proposals found for this RFP" }
```

- POST /api/proposals/evaluate/:rfpId
  - Evaluate and compare proposals using AI (scoring + recommendation)
  - Body: none
  - Success (200):
```json
{ "success": true, "evaluation": { "evaluations": [{"vendorName":"Vendor A","score":75,"summary":"...","strengths":[],"weaknesses":[]}], "recommendation": { "selectedVendor":"Vendor A","reasoning":"..." } }, "proposals": [...] }
```
  - Error (500):
```json
{ "error": "Failed to evaluate proposals" }
```

Notes:
- Endpoints return structured JSON. Client-side code (frontend `src/services/api.js`) uses Axios with base `http://localhost:5002/api`.

---

## 4. Decisions & Assumptions

### a. Key design decisions
-+- Data models: `RFP`, `Vendor`, `Proposal`. Proposals store `parsedData` (price, delivery, paymentTerms, warranty, technical specs, completeness) and `evaluation` metadata (score, summary, strengths/weaknesses).
-+- Flow: create RFP (from natural language), send to selected vendors, vendor replies are fetched from inbox and parsed into structured `Proposal` documents, proposals can be AI-evaluated and compared.
-+- Scoring: numeric 0–100 score per proposal. When OpenAI is available, the system prompts the model to return JSON with scores and rationale. When AI is unavailable, a deterministic heuristic fallback uses `parsedData.completeness`, price compliance, and timeline to derive scores.
-+- Architecture: monolithic Express backend with clearly separated routes → controllers → services (AI + email) → models. This keeps code readable and allows a future migration to microservices.

### b. Assumptions
-+- Vendor replies are either in email body or attachments; `mailparser` + IMAP parts cover common formats (plain text, HTML, attachments). The parser attempts to extract price, delivery timeline, payment terms, warranty, and technical specs.
-+- Email `From` header includes vendor email address that matches a `Vendor` record in DB. If not matched, the reply is ignored.
-+- The AI is asked to return strict JSON. The service extracts JSON using a regex and falls back to a safe mock evaluator if AI fails or rate limits.
-+- Limitations: parsing complex PDFs or non-standard reply templates may fail; in production, add a dedicated document OCR/parsing pipeline and stricter email routing (unique reply-to addresses per RFP).

---

## 5. AI Tools Usage

### a. Tools used
- GitHub Copilot — assisted during development with small code suggestions and boilerplate
- OpenAI (ChatGPT/GPT-3.5-turbo) — primary LLM for parsing proposals and evaluating/comparing proposals
- Claude / Cursor (ad-hoc experimentation) — considered for alternative prompt approaches and design brainstorming

### b. What they helped with
- Rapidly drafting service-layer code and retry/backoff patterns
- Designing robust prompts to request structured JSON responses from the LLM
- Suggesting fallback heuristics when LLM calls fail (rate limits, malformed responses)

### c. Key prompts / approaches
- For evaluation: ask the model to return a JSON object with `evaluations` (vendorName, score 0-100, summary, strengths, weaknesses) and `recommendation` (selectedVendor, reasoning, riskFactors, nextSteps).
- For parsing proposals: ask the model to extract price, currency, payment terms, delivery timeline, warranty, technical specs, and a `completeness` percentage.

### d. What I learned
- Always validate and sanitize LLM outputs; require JSON and implement fallback logic.
- Use retry with exponential backoff for transient API errors (429). Provide a deterministic fallback so the product remains usable without live AI.
- Keep prompts scoped and include strict output format instructions to reduce parsing errors.

---

Follow-up: if you want, I can (a) add a minimal health-check script to verify email connectivity, (b) add a CLI script to seed a single test proposal into the DB for UI demo, or (c) keep the repo trimmed to this single `README.md` as requested.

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
