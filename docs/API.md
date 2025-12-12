# AI Legal Simplifier API Documentation

## Overview

The AI Legal Simplifier API provides endpoints for document processing, AI-powered analysis, and conversational assistance for legal documents.

## Base URL

```
Production: https://ai-legal-simplifier-xxxxx-uc.a.run.app/api
Development: http://localhost:8080/api
```

## Authentication

All API endpoints (except auth endpoints) require authentication using JWT tokens.

### Headers
```
Authorization: Bearer <your-jwt-token>
Content-Type: application/json
```

## Endpoints

### Authentication

#### Register User
```http
POST /auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "email": "john@example.com",
    "name": "John Doe",
    "role": "user"
  },
  "token": "jwt-token"
}
```

#### Login User
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user": {
    "id": "uuid",
    "email": "john@example.com",
    "name": "John Doe",
    "role": "user"
  },
  "token": "jwt-token"
}
```

### Documents

#### Upload Document
```http
POST /documents/upload
```

**Request:** Multipart form data
- `document`: File (PDF or DOCX, max 10MB)
- `documentType`: String (contract, rental_agreement, loan_contract, etc.)

**Response:**
```json
{
  "documentId": "uuid",
  "summary": "Document summary...",
  "keyPoints": ["Point 1", "Point 2"],
  "documentType": "Contract",
  "riskLevel": "Medium",
  "clausesCount": 15,
  "status": "processed"
}
```

#### Get Document Summary
```http
GET /documents/{id}/summary?language=en
```

**Response:**
```json
{
  "documentId": "uuid",
  "summary": "Document summary...",
  "keyPoints": ["Point 1", "Point 2"],
  "documentType": "Contract",
  "confidence": 85,
  "language": "en"
}
```

#### Get Clause Explanations
```http
GET /documents/{id}/clauses?language=en
```

**Response:**
```json
{
  "documentId": "uuid",
  "clauses": [
    {
      "clause": "Original clause text",
      "explanation": "Plain language explanation",
      "implications": ["Implication 1", "Implication 2"],
      "recommendations": ["Recommendation 1"],
      "riskLevel": "Medium"
    }
  ],
  "totalClauses": 15,
  "language": "en"
}
```

#### Get Risk Analysis
```http
GET /documents/{id}/risks?language=en
```

**Response:**
```json
{
  "documentId": "uuid",
  "risks": [
    {
      "type": "Auto-renewal",
      "description": "Contract automatically renews",
      "severity": "High",
      "clause": "Relevant text from document"
    }
  ],
  "overallRiskLevel": "Medium",
  "recommendations": ["Recommendation 1"],
  "language": "en"
}
```

#### List Documents
```http
GET /documents?page=1&limit=10
```

**Response:**
```json
{
  "documents": [
    {
      "id": "uuid",
      "fileName": "contract.pdf",
      "fileSize": 1024000,
      "uploadTime": "2024-01-01T00:00:00Z",
      "documentType": "Contract",
      "riskLevel": "Medium",
      "status": "processed"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  }
}
```

### Chat

#### Send Message
```http
POST /chat/message
```

**Request Body:**
```json
{
  "message": "What are the key terms in this document?",
  "sessionId": "session-uuid",
  "documentId": "document-uuid",
  "language": "en"
}
```

**Response:**
```json
{
  "text": "Based on the document, the key terms include...",
  "intent": "document_analysis",
  "confidence": 0.95,
  "suggestions": [
    "Can you explain this in more detail?",
    "What are the implications?"
  ],
  "sessionId": "session-uuid"
}
```

#### Create Chat Session
```http
POST /chat/session
```

**Request Body:**
```json
{
  "documentId": "document-uuid"
}
```

**Response:**
```json
{
  "sessionId": "session-uuid",
  "message": "Chat session created successfully"
}
```

## Error Responses

All endpoints may return error responses in the following format:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": "Additional error details (optional)"
}
```

### Common Error Codes

- `MISSING_TOKEN`: Authentication token required
- `INVALID_TOKEN`: Invalid or expired token
- `ACCESS_DENIED`: Insufficient permissions
- `DOCUMENT_NOT_FOUND`: Document doesn't exist
- `PROCESSING_ERROR`: Document processing failed
- `FILE_TOO_LARGE`: File exceeds size limit
- `VALIDATION_ERROR`: Request validation failed

## Rate Limiting

- 100 requests per 15 minutes per IP address
- Document upload: 10 requests per hour per user
- Chat messages: 60 requests per hour per user

## Supported Languages

- English (en)
- Spanish (es)
- French (fr)
- German (de)
- Italian (it)
- Portuguese (pt)
- Russian (ru)
- Japanese (ja)
- Korean (ko)
- Chinese (zh)

## File Upload Limits

- Maximum file size: 10MB
- Supported formats: PDF, DOCX
- Processing time: 30-60 seconds for typical documents
