# API Usage Examples

## Base URL
```
http://localhost:5000/api
```

## Authentication
Currently no authentication required (single-user system).

## Response Format
All API responses follow this pattern:

**Success:**
```json
{
  "success": true,
  "data": {...} or [...],
  "message": "Optional message"
}
```

**Error:**
```json
{
  "error": "Error description"
}
```

## Complete Workflow Examples

### Scenario: Full RFP to Comparison Workflow

#### Step 1: Create Vendors

**Endpoint**: `POST /api/vendors`

```bash
curl -X POST http://localhost:5000/api/vendors \
  -H "Content-Type: application/json" \
  -d '{
    "name": "TechVendor Corp",
    "email": "sales@techvendor.com",
    "contactPerson": "John Smith",
    "phone": "+1-800-123-4567",
    "company": "TechVendor Corp"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Vendor created successfully",
  "vendor": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "TechVendor Corp",
    "email": "sales@techvendor.com",
    "contactPerson": "John Smith",
    "phone": "+1-800-123-4567",
    "company": "TechVendor Corp",
    "createdAt": "2025-01-15T10:30:00.000Z"
  }
}
```

#### Step 2: Create Another Vendor

```bash
curl -X POST http://localhost:5000/api/vendors \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Global Electronics",
    "email": "contact@globalelectronics.com",
    "contactPerson": "Sarah Johnson",
    "company": "Global Electronics Inc"
  }'
```

#### Step 3: Create RFP from Natural Language

**Endpoint**: `POST /api/rfps`

```bash
curl -X POST http://localhost:5000/api/rfps \
  -H "Content-Type: application/json" \
  -d '{
    "naturalLanguageInput": "I need to procure 20 laptops with 16GB RAM and 15 monitors 27-inch for our new office. Budget is $50,000 total. Need delivery within 30 days. Payment terms should be net 30, and we need at least 1 year warranty."
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "RFP created successfully",
  "rfp": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
    "title": "Laptop and Monitor Procurement",
    "description": "We are looking to procure laptops and monitors for our new office expansion.",
    "budget": 50000,
    "currency": "USD",
    "items": [
      {
        "description": "Laptops with 16GB RAM",
        "quantity": 20,
        "specifications": "16GB RAM, Intel i7, 512GB SSD, 15.6 inch display"
      },
      {
        "description": "27-inch Monitors",
        "quantity": 15,
        "specifications": "27-inch 4K, IPS panel, USB-C with power delivery"
      }
    ],
    "deliveryTimeline": "Within 30 days",
    "paymentTerms": "Net 30",
    "warrantyRequirements": "Minimum 1 year warranty",
    "status": "draft",
    "createdAt": "2025-01-15T10:35:00.000Z"
  }
}
```

#### Step 4: Get All RFPs

**Endpoint**: `GET /api/rfps`

```bash
curl -X GET http://localhost:5000/api/rfps
```

**Response:**
```json
{
  "success": true,
  "rfps": [
    {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
      "title": "Laptop and Monitor Procurement",
      "status": "draft",
      "budget": 50000,
      ...
    }
  ]
}
```

#### Step 5: Send RFP to Vendors

**Endpoint**: `POST /api/proposals/send`

```bash
curl -X POST http://localhost:5000/api/proposals/send \
  -H "Content-Type: application/json" \
  -d '{
    "rfpId": "65a1b2c3d4e5f6g7h8i9j0k2",
    "vendorIds": [
      "65a1b2c3d4e5f6g7h8i9j0k1",
      "65a1b2c3d4e5f6g7h8i9j0k3"
    ]
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "RFP sent to vendors",
  "results": [
    {
      "vendorId": "65a1b2c3d4e5f6g7h8i9j0k1",
      "status": "sent"
    },
    {
      "vendorId": "65a1b2c3d4e5f6g7h8i9j0k3",
      "status": "sent"
    }
  ]
}
```

#### Step 6: Check for Proposals

**Endpoint**: `POST /api/proposals/check`

```bash
curl -X POST http://localhost:5000/api/proposals/check
```

**Response:**
```json
{
  "success": true,
  "message": "Found and parsed 2 proposals",
  "proposals": [
    {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k4",
      "rfpId": "65a1b2c3d4e5f6g7h8i9j0k2",
      "vendorId": "65a1b2c3d4e5f6g7h8i9j0k1",
      "parsedData": {
        "price": 48000,
        "currency": "USD",
        "paymentTerms": "Net 30",
        "deliveryTimeline": "25 days",
        "warranty": "2 year",
        "completeness": 95
      },
      "status": "parsed"
    }
  ]
}
```

#### Step 7: Get Proposals for RFP

**Endpoint**: `GET /api/proposals/rfp/{rfpId}`

```bash
curl -X GET http://localhost:5000/api/proposals/rfp/65a1b2c3d4e5f6g7h8i9j0k2
```

**Response:**
```json
{
  "success": true,
  "proposals": [
    {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k4",
      "vendorId": {
        "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
        "name": "TechVendor Corp",
        "email": "sales@techvendor.com"
      },
      "parsedData": {
        "price": 48000,
        "currency": "USD",
        "paymentTerms": "Net 30",
        "deliveryTimeline": "25 days",
        "warranty": "2 year",
        "completeness": 95
      }
    }
  ]
}
```

#### Step 8: Evaluate and Compare Proposals

**Endpoint**: `POST /api/proposals/evaluate/{rfpId}`

```bash
curl -X POST http://localhost:5000/api/proposals/evaluate/65a1b2c3d4e5f6g7h8i9j0k2
```

**Response:**
```json
{
  "success": true,
  "evaluation": {
    "evaluations": [
      {
        "vendorName": "TechVendor Corp",
        "score": 92,
        "summary": "Excellent proposal with strong compliance to requirements",
        "strengths": [
          "Within budget constraints",
          "Fast delivery timeline",
          "Extended warranty",
          "Complete response"
        ],
        "weaknesses": [
          "Slightly higher price than budget"
        ],
        "priceCompliance": true,
        "timelineCompliance": true
      },
      {
        "vendorName": "Global Electronics",
        "score": 78,
        "summary": "Good proposal with minor gaps",
        "strengths": [
          "Competitive pricing",
          "Reliable delivery"
        ],
        "weaknesses": [
          "Standard warranty only",
          "Missing some specifications"
        ]
      }
    ],
    "recommendation": {
      "selectedVendor": "TechVendor Corp",
      "reasoning": "TechVendor Corp provides the best overall value with superior warranty coverage, faster delivery, and complete compliance with all requirements.",
      "riskFactors": [
        "Slightly above budget - negotiate pricing",
        "New vendor - consider track record"
      ],
      "nextSteps": [
        "Contact TechVendor Corp with PO",
        "Confirm delivery date",
        "Arrange installation and training"
      ]
    }
  },
  "proposals": [...]
}
```

## Vendor Management Endpoints

### List All Vendors

```bash
curl -X GET http://localhost:5000/api/vendors
```

### Get Specific Vendor

```bash
curl -X GET http://localhost:5000/api/vendors/65a1b2c3d4e5f6g7h8i9j0k1
```

### Update Vendor

```bash
curl -X PUT http://localhost:5000/api/vendors/65a1b2c3d4e5f6g7h8i9j0k1 \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+1-800-555-1234",
    "notes": "Updated contact information"
  }'
```

### Delete Vendor

```bash
curl -X DELETE http://localhost:5000/api/vendors/65a1b2c3d4e5f6g7h8i9j0k1
```

## RFP Management Endpoints

### Get Specific RFP

```bash
curl -X GET http://localhost:5000/api/rfps/65a1b2c3d4e5f6g7h8i9j0k2
```

### Update RFP

```bash
curl -X PUT http://localhost:5000/api/rfps/65a1b2c3d4e5f6g7h8i9j0k2 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "closed",
    "selectedVendor": "65a1b2c3d4e5f6g7h8i9j0k1"
  }'
```

### Delete RFP

```bash
curl -X DELETE http://localhost:5000/api/rfps/65a1b2c3d4e5f6g7h8i9j0k2
```

## Error Handling Examples

### Invalid RFP Creation

```bash
curl -X POST http://localhost:5000/api/rfps \
  -H "Content-Type: application/json" \
  -d '{
    "naturalLanguageInput": ""
  }'
```

**Response:**
```json
{
  "error": "Natural language input is required"
}
```

### Vendor Not Found

```bash
curl -X GET http://localhost:5000/api/vendors/invalid_id
```

**Response:**
```json
{
  "error": "Vendor not found"
}
```

### Server Error

```json
{
  "error": "Failed to create RFP"
}
```

## Using with Frontend

All these API calls are abstracted in `frontend/src/services/api.js`:

```javascript
import { rfpAPI, vendorAPI, proposalAPI } from './services/api';

// Create RFP
const response = await rfpAPI.createRFP(naturalLanguageInput);

// Get vendors
const vendors = await vendorAPI.getVendors();

// Send RFP
await proposalAPI.sendRFPToVendors(rfpId, vendorIds);
```

## Rate Limiting (Future)

Not implemented in MVP but should consider for production:

```
- 100 requests/minute per endpoint
- OpenAI API: 60 requests/minute (tier dependent)
- Email: 100 emails/day per user account
```

## Pagination (Future)

For large datasets:

```bash
curl -X GET "http://localhost:5000/api/rfps?page=2&limit=10"
```

## Filtering (Future)

```bash
curl -X GET "http://localhost:5000/api/rfps?status=sent&budget[gte]=5000"
```

---

**Last Updated**: January 2025
