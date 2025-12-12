# AI Legal Simplifier

An AI-powered platform that transforms complex legal documents into clear, understandable language using Google Cloud AI services.

## 🎯 Vision

Democratize access to legal knowledge by making complex legal documents accessible to everyone—from everyday individuals to small business owners.

## ✨ Features

- **Document Upload & Parsing**: Upload PDF/DOCX documents with automatic text extraction
- **AI Summarization**: Generate plain-language summaries and clause explanations
- **Conversational Assistant**: Real-time Q&A about your documents
- **Risk Detection**: Automatically flag problematic clauses with warnings
- **Multilingual Support**: Translate summaries and responses to multiple languages
- **Secure & Private**: Enterprise-grade security with Google Cloud

## 🏗️ Architecture

Built on Google Cloud Platform with:
- **Document AI**: Text extraction and document processing
- **Gemini API/Vertex AI**: Document summarization and explanation
- **Dialogflow CX**: Conversational AI assistant
- **Translation API**: Multi-language support
- **Cloud Run**: Scalable backend hosting
- **Cloud Storage**: Secure document storage

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Google Cloud Project with billing enabled
- Service account with required permissions

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ai-legal-simplifier
```

2. Install dependencies:
```bash
npm run install:all
```

3. Set up environment variables:
```bash
cp env.example .env
# Edit .env with your Google Cloud credentials
```

4. Set up Google Cloud services:
```bash
# Enable required APIs
gcloud services enable documentai.googleapis.com
gcloud services enable aiplatform.googleapis.com
gcloud services enable dialogflow.googleapis.com
gcloud services enable translate.googleapis.com
gcloud services enable storage.googleapis.com
```

5. Start the development server:
```bash
npm run dev
```

## 📁 Project Structure

```
ai-legal-simplifier/
├── backend/
│   ├── services/          # Google Cloud AI services
│   ├── middleware/        # Authentication, validation
│   ├── routes/           # API endpoints
│   └── utils/            # Helper functions
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   └── services/     # API client
│   └── public/
├── docs/                 # Documentation
└── deployment/           # Cloud deployment configs
```

## 🔧 Configuration

### Google Cloud Setup

1. Create a new project or use existing one
2. Enable required APIs (see Quick Start)
3. Create service account with roles:
   - Document AI API User
   - Vertex AI User
   - Dialogflow API Client
   - Cloud Translation API User
   - Storage Admin
4. Download service account key and set `GOOGLE_APPLICATION_CREDENTIALS`

### Document AI Setup

1. Create a Document AI processor in the Google Cloud Console
2. Note the processor ID and location
3. Update environment variables

### Dialogflow Setup

1. Create a new Dialogflow CX agent
2. Import the legal assistant intents (provided in `/docs/dialogflow`)
3. Note the agent ID and update environment variables

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production Deployment
```bash
npm run deploy
```

## 📊 API Documentation

### Endpoints

- `POST /api/documents/upload` - Upload and process document
- `GET /api/documents/:id/summary` - Get document summary
- `GET /api/documents/:id/clauses` - Get clause explanations
- `POST /api/chat` - Chat with legal assistant
- `GET /api/risks/:documentId` - Get risk analysis

## 🔒 Security & Privacy

- All documents are encrypted at rest and in transit
- User authentication with JWT tokens
- Role-based access control
- No data retention beyond user session
- GDPR and CCPA compliant

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation in `/docs`
- Review the troubleshooting guide

## 🗺️ Roadmap

- [ ] Voice interaction support
- [ ] E-signature integration
- [ ] Workflow automation
- [ ] Mobile app
- [ ] Advanced analytics
- [ ] Custom model training
