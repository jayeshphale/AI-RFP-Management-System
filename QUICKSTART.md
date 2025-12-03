# Quick Start Guide

Get the AI-Powered RFP Management System running in 5 minutes!

## Prerequisites Checklist

- [ ] Node.js v16+ installed
- [ ] MongoDB running locally OR Atlas account
- [ ] OpenAI API key from https://platform.openai.com/
- [ ] Gmail account with app password

## 1. Backend Setup (2 minutes)

```bash
cd backend
npm install
```

Create `.env` file with your credentials:
```env
MONGODB_URI=mongodb://localhost:27017/ai-rfp-system
OPENAI_API_KEY=sk-your_key_here
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_16_char_app_password
EMAIL_FROM=your_email@gmail.com
IMAP_HOST=imap.gmail.com
IMAP_PORT=993
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Seed sample data:
```bash
npm run seed
```

Start backend:
```bash
npm run dev
```

✅ Backend running at http://localhost:5000

## 2. Frontend Setup (2 minutes)

In a new terminal:
```bash
cd frontend/vite-project
npm install
npm run dev
```

✅ Frontend running at http://localhost:5173

## 3. Test the System (1 minute)

### Create a Vendor
1. Click "Vendors" tab
2. Click "Add New Vendor"
3. Enter vendor details (name, email)
4. Click "Add Vendor"

### Create an RFP
1. Click "Create RFP" tab
2. Paste this in the text area:
```
I need to procure 5 Dell laptops with 16GB RAM and 3 monitors for our office.
Budget is $8,000. Need delivery within 2 weeks. Payment terms net 30. 
Need 1 year warranty.
```
3. Click "Create RFP"
4. AI parses your text into structured fields

### Send RFP
1. Click "RFPs" tab
2. Click on created RFP
3. Select vendor checkbox
4. Click "Send RFP to Selected Vendors"

### Compare Proposals
1. Click "Compare Proposals" tab
2. Select RFP
3. Click "Check for New Proposals" (checks your email)
4. Once proposals arrive, click "AI Evaluate & Compare"

## File Structure Quick Reference

```
backend/
├── src/index.js              # Start here to understand flow
├── services/aiService.js     # AI/LLM integration
├── services/emailService.js  # Email sending/receiving
└── models/                   # Data schemas

frontend/vite-project/src/
├── App.jsx                   # Main component with navigation
├── components/               # React components for each feature
└── services/api.js           # API client
```

## Common Commands

```bash
# Backend
npm run dev          # Start with auto-reload
npm run seed         # Load sample data
npm start            # Production start

# Frontend
npm run dev          # Start dev server
npm run build        # Production build
npm run preview      # Preview production build
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| MongoDB error | Start MongoDB: `mongod` or use MongoDB Atlas |
| OpenAI error | Check API key in `.env` file |
| Email not working | Verify Gmail app password (16 chars, no spaces) |
| Frontend can't reach backend | Ensure backend is running on port 5000 |
| Port already in use | Change port in `.env` and update frontend API URL |

## Next Steps

1. **Explore the Code**: Check `backend/src/index.js` and `frontend/src/App.jsx`
2. **Read Documentation**:
   - `README.md` - Full project overview
   - `SETUP.md` - Detailed setup instructions
   - `DECISIONS.md` - Architecture decisions
   - `API.md` - Complete API documentation
3. **Customize**: Modify AI prompts in `aiService.js`
4. **Deploy**: Follow production deployment in `SETUP.md`

## Features Demo

```
Natural Language Input
    ↓
AI Parsing to Structured RFP
    ↓
Manage Vendors & Send RFPs
    ↓
Auto-parse Email Responses
    ↓
AI-Assisted Comparison
    ↓
Smart Recommendation
```

## Key Technologies

- **Frontend**: React 19, Vite, Axios
- **Backend**: Node.js, Express, MongoDB
- **AI**: OpenAI GPT-3.5-turbo
- **Email**: SMTP (Nodemailer), IMAP (imap-simple)

## Getting Help

1. Check browser console (F12) for frontend errors
2. Check terminal for backend errors
3. Verify all `.env` variables are set
4. Ensure all services are running (MongoDB, backend)
5. Review `SETUP.md` for detailed troubleshooting

---

**Congratulations!** You now have a working AI-Powered RFP Management System! 🎉
