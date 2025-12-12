#!/bin/bash

# AI Legal Simplifier - Google Cloud Setup Script
# This script sets up the necessary Google Cloud services and configurations

set -e

echo "🚀 Setting up AI Legal Simplifier on Google Cloud..."

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "❌ gcloud CLI is not installed. Please install it first:"
    echo "   https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Get project ID
PROJECT_ID=$(gcloud config get-value project)
if [ -z "$PROJECT_ID" ]; then
    echo "❌ No project ID set. Please run: gcloud config set project YOUR_PROJECT_ID"
    exit 1
fi

echo "📋 Using project: $PROJECT_ID"

# Enable required APIs
echo "🔧 Enabling required Google Cloud APIs..."
gcloud services enable \
    documentai.googleapis.com \
    aiplatform.googleapis.com \
    dialogflow.googleapis.com \
    translate.googleapis.com \
    storage.googleapis.com \
    run.googleapis.com \
    cloudbuild.googleapis.com \
    containerregistry.googleapis.com

# Create Cloud Storage bucket
BUCKET_NAME="ai-legal-simplifier-documents-$PROJECT_ID"
echo "🪣 Creating Cloud Storage bucket: $BUCKET_NAME"
gsutil mb -p $PROJECT_ID -c STANDARD -l us-central1 gs://$BUCKET_NAME || echo "Bucket may already exist"

# Create service account
SERVICE_ACCOUNT_NAME="ai-legal-simplifier-sa"
SERVICE_ACCOUNT_EMAIL="$SERVICE_ACCOUNT_NAME@$PROJECT_ID.iam.gserviceaccount.com"

echo "👤 Creating service account: $SERVICE_ACCOUNT_NAME"
gcloud iam service-accounts create $SERVICE_ACCOUNT_NAME \
    --display-name="AI Legal Simplifier Service Account" \
    --description="Service account for AI Legal Simplifier application" || echo "Service account may already exist"

# Grant necessary roles to service account
echo "🔐 Granting roles to service account..."
gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:$SERVICE_ACCOUNT_EMAIL" \
    --role="roles/documentai.apiUser"

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:$SERVICE_ACCOUNT_EMAIL" \
    --role="roles/aiplatform.user"

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:$SERVICE_ACCOUNT_EMAIL" \
    --role="roles/dialogflow.apiClient"

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:$SERVICE_ACCOUNT_EMAIL" \
    --role="roles/cloudtranslate.user"

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:$SERVICE_ACCOUNT_EMAIL" \
    --role="roles/storage.admin"

# Create and download service account key
echo "🔑 Creating service account key..."
gcloud iam service-accounts keys create ./service-account-key.json \
    --iam-account=$SERVICE_ACCOUNT_EMAIL

# Create Document AI processor (requires manual setup in console)
echo "📄 Document AI Setup Required:"
echo "   1. Go to https://console.cloud.google.com/ai/document-ai/processors"
echo "   2. Create a new processor"
echo "   3. Note the processor ID and location"
echo "   4. Update your .env file with the processor details"

# Create Dialogflow agent (requires manual setup)
echo "🤖 Dialogflow Setup Required:"
echo "   1. Go to https://console.cloud.google.com/dialogflow/cx"
echo "   2. Create a new Dialogflow CX agent"
echo "   3. Note the agent ID"
echo "   4. Update your .env file with the agent details"

# Create .env file template
echo "📝 Creating .env file template..."
cat > .env << EOF
# Google Cloud Configuration
GOOGLE_CLOUD_PROJECT_ID=$PROJECT_ID
GOOGLE_APPLICATION_CREDENTIALS=./service-account-key.json

# Document AI Configuration
DOCUMENT_AI_PROCESSOR_ID=your-processor-id
DOCUMENT_AI_LOCATION=us

# Dialogflow Configuration
DIALOGFLOW_PROJECT_ID=$PROJECT_ID
DIALOGFLOW_LOCATION=global
DIALOGFLOW_AGENT_ID=your-agent-id

# Vertex AI Configuration
VERTEX_AI_LOCATION=us-central1
VERTEX_AI_MODEL=gemini-1.5-pro

# Storage Configuration
STORAGE_BUCKET_NAME=$BUCKET_NAME

# Security Configuration
JWT_SECRET=$(openssl rand -base64 32)
ENCRYPTION_KEY=$(openssl rand -base64 32)

# Server Configuration
PORT=8080
NODE_ENV=production

# Frontend Configuration
FRONTEND_URL=https://ai-legal-simplifier-xxxxx-uc.a.run.app
EOF

echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "   1. Complete Document AI processor setup in the console"
echo "   2. Complete Dialogflow agent setup in the console"
echo "   3. Update the .env file with the correct processor and agent IDs"
echo "   4. Run: npm install"
echo "   5. Run: npm run build"
echo "   6. Deploy to Cloud Run: gcloud run deploy --source ."
echo ""
echo "🔐 Service account key saved to: ./service-account-key.json"
echo "📄 Environment variables saved to: .env"
echo ""
echo "⚠️  Remember to add .env and service-account-key.json to .gitignore!"
