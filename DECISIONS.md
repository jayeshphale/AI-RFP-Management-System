# Design Decisions & Architecture

## Overview

This document outlines the key design decisions made in the AI-Powered RFP Management System and the reasoning behind them.

## 1. Data Models

### RFP Model Design

**Decision**: Store both raw natural language input and structured fields

**Reasoning**:
- Preserves audit trail of original procurement description
- Allows for re-parsing if AI parsing logic changes
- Enables user feedback on parsing accuracy
- Flexible field structure using MongoDB

**Schema Highlights**:
- `rawNaturalLanguage`: Original user input
- `items`: Array of procurement items for flexibility
- `status`: Workflow state (draft, sent, closed)
- `vendorsSelected`: References to selected vendors

### Proposal Model Design

**Decision**: Separate proposal parsing data from email metadata

**Reasoning**:
- `emailContent`: Original email body (audit trail)
- `parsedData`: Extracted structured information
- `evaluation`: AI evaluation results
- Allows tracking parsing quality and corrections

## 2. AI Integration

### LLM Choice: OpenAI GPT-3.5-Turbo

**Decision**: Use OpenAI's GPT-3.5-turbo instead of larger models

**Reasoning**:
- Good balance of cost and capability
- Fast response times for user experience
- Sufficient context window for RFP/email content
- Well-documented and reliable API

**Alternative Considered**: GPT-4 for higher accuracy but significantly higher cost and slower

### Three AI Integration Points

#### 1. Natural Language → RFP Parsing
**Approach**: Structured prompt with JSON output
```
User provides: "I need 20 laptops with 16GB RAM..."
AI produces: {"title": "...", "budget": ..., "items": [...]}
```

**Reasoning**:
- Direct NLP conversion is core value proposition
- Enables non-technical users to create RFPs
- JSON format allows immediate database storage

#### 2. Email → Proposal Parsing
**Approach**: Extract key procurement fields

```
Email content → AI extraction → Structured fields
```

**Reasoning**:
- Vendor responses are typically unstructured
- AI can handle mixed formats (text, tables, attachments)
- Automatic parsing saves manual data entry

#### 3. Proposal Comparison & Scoring
**Approach**: Multi-vendor evaluation with recommendations

```
RFP + All Proposals → AI evaluation → Scores + Recommendation
```

**Reasoning**:
- Users need objective comparison basis
- AI can explain reasoning and trade-offs
- Helps with risk assessment

### Prompt Engineering Decisions

**Approach**: Simple, clear prompts with:
- Context about role (procurement specialist)
- Explicit output format (JSON)
- Field definitions
- Temperature settings (0.7 for parsing, 0.5 for strict extraction)

**Reasoning**:
- Reduces hallucinations
- Ensures consistent output format
- Can be easily modified for different evaluation criteria

## 3. Architecture

### Monolithic Backend with Microservice-Ready Structure

**Decision**: Single Express server with modular service layer

**Reasoning**:
- Simpler deployment for proof-of-concept
- Clear separation: Controllers → Services → Data Layer
- Can be extracted to microservices later:
  - AI Service (dedicated container)
  - Email Service (dedicated container)
  - API Gateway

### Service Layer Pattern

```
Routes → Controllers → Services → Models → Database
                          ↓
                      External APIs
```

**Benefits**:
- Business logic in services, not controllers
- Easy to test and mock
- Reusable across endpoints
- Single responsibility

### Frontend Component Organization

**Decision**: Tab-based navigation with feature-specific components

**Components**:
- `RFPCreator`: Natural language input → Structured RFP
- `VendorManager`: CRUD operations for vendors
- `RFPList`: View RFPs and send to vendors
- `ProposalComparison`: Compare proposals and get recommendations

**Reasoning**:
- Linear workflow matches procurement process
- Each component focused on specific task
- Easy to test and maintain
- Can be extracted as separate pages later

## 4. Email Strategy

### Why SMTP + IMAP vs Third-party Solutions?

**Decision**: Direct SMTP/IMAP with Gmail

**Reasoning for SMTP+IMAP**:
- No vendor lock-in
- Works with any email provider
- Simple and widely supported
- Lower ongoing costs

**Alternatives Considered**:
- SendGrid/Mailgun: Higher cost, overkill for single-user
- Twilio: Better for SMS, not ideal for RFP emails
- AWS SES: More complex setup

### Polling vs Webhooks

**Decision**: Manual polling button (Check for Proposals)

**Reasoning**:
- Simpler initial implementation
- No firewall/network configuration needed
- Single-user system, no need for real-time
- Can upgrade to webhooks later

**Future Enhancement**: Email webhook for real-time proposal arrival

## 5. Database Choice: MongoDB

### Why MongoDB vs PostgreSQL?

**Decision**: MongoDB for flexibility

**Reasoning**:
- Items array in RFP (dynamic structure)
- Nested parsed data in proposals
- Easy to add new fields without migrations
- Document model matches our data structure

**Trade-offs**:
- Less ACID guarantees (acceptable for this use case)
- Potentially larger data size
- Requires schema discipline (we use it anyway)

**When to switch to PostgreSQL**:
- Multi-tenant with complex relationships
- Financial/accounting requirements
- Complex analytics queries

## 6. Scoring & Evaluation Logic

### Proposal Scoring Algorithm

**Current Implementation**: AI-driven scoring using:
1. Price compliance with budget
2. Timeline compliance
3. Payment terms attractiveness
4. Warranty coverage
5. Response completeness
6. Technical specifications match

**Reasoning**:
- AI can weigh factors based on RFP context
- Transparent reasoning provided to user
- Flexible - can add new factors easily

**Alternative Considered**: Weighted formula
- Less flexible for different RFP types
- Harder to explain to users
- Requires manual tuning

## 7. Security & Multi-tenancy

### Current Scope: Single-User Only

**Decision**: No authentication or multi-tenancy

**Reasoning**:
- Simplifies initial development
- Focuses on core functionality
- Can be added later without major refactoring

**Future Enhancement Path**:
```
Phase 1 (Current): Single user, all data shared
Phase 2: User login, separate data per user
Phase 3: Organizations, role-based access
Phase 4: Vendor portal, real-time collaboration
```

## 8. Error Handling

### Strategy: Graceful Degradation

**Approach**:
- API errors returned with meaningful messages
- Frontend displays user-friendly error text
- Email failures don't block other operations
- AI parsing failures fall back to raw input storage

**Reasoning**:
- User experiences continue even with partial failures
- System remains usable despite third-party API issues

## 9. Deployment Considerations

### Local Development Stack
- MongoDB local instance
- Express on localhost:5000
- React Vite dev server on localhost:5173
- OpenAI API (cloud)

### Production Deployment (Future)
- MongoDB Atlas (cloud)
- Backend: Heroku/Railway/Render
- Frontend: Vercel/Netlify
- OpenAI API: Cloud (no changes needed)
- Email: Gmail or custom SMTP

## 10. Testing Strategy

### Not Implemented in MVP

**Reason**: Focus on functionality first

**Future Testing Plan**:
- Unit tests: AI service parsing accuracy
- Integration tests: API endpoints
- E2E tests: Full workflow scenarios
- Performance tests: Large batch proposal evaluation

## Key Trade-offs

| Aspect | Choice | Trade-off |
|--------|--------|-----------|
| AI Model | GPT-3.5 | Cost vs Accuracy |
| Email | IMAP Polling | Simplicity vs Real-time |
| Database | MongoDB | Flexibility vs Structure |
| Auth | None (SU) | Speed vs Security |
| Scoring | AI-driven | Flexibility vs Determinism |
| Architecture | Monolith | Simplicity vs Scalability |

## Assumptions About Data

1. **Email Format**: Vendors reply directly to RFP emails with proposal content
2. **PDF Attachments**: Basic text extraction sufficient (not complex layouts)
3. **Price Format**: Prices are clearly stated as numbers
4. **Delivery Timeline**: Expressed in human-readable format (e.g., "30 days")
5. **Vendor Email**: Unique and reliable for vendor identification

## Future Architectural Evolution

```
Phase 1 (Current): Monolith
├── Frontend (React)
├── Backend (Express)
└── Database (MongoDB)

Phase 2: Microservices
├── Frontend
├── API Gateway
├── RFP Service
├── Vendor Service
├── Proposal Service
├── AI Service
├── Email Service
└── Database (Sharded MongoDB)

Phase 3: Event-Driven
├── Services (above)
├── Message Queue (RabbitMQ/Kafka)
├── Event Processing
└── Real-time Updates
```

## Conclusion

The current design prioritizes:
1. **Simplicity**: Easy to understand and modify
2. **Functionality**: Complete end-to-end workflow
3. **User Experience**: Intuitive interface
4. **Cost**: Minimal external dependencies
5. **Extensibility**: Can be evolved to production system

Each decision was made with an eye toward future scaling and modification as requirements evolve.
