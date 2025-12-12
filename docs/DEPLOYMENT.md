# Deployment Guide

## Prerequisites

- Google Cloud Project with billing enabled
- Google Cloud CLI installed and configured
- Node.js 18+ installed locally
- Docker installed (for containerized deployment)

## Quick Start

### 1. Clone and Setup

```bash
git clone <repository-url>
cd ai-legal-simplifier
npm run install:all
```

### 2. Google Cloud Setup

Run the automated setup script:

```bash
./deployment/setup.sh
```

This script will:
- Enable required Google Cloud APIs
- Create a Cloud Storage bucket
- Set up service accounts with proper permissions
- Generate environment configuration

### 3. Manual Configuration

After running the setup script, complete these manual steps:

#### Document AI Setup
1. Go to [Document AI Console](https://console.cloud.google.com/ai/document-ai/processors)
2. Create a new processor
3. Note the processor ID and location
4. Update `.env` file with the processor details

#### Dialogflow Setup
1. Go to [Dialogflow CX Console](https://console.cloud.google.com/dialogflow/cx)
2. Create a new Dialogflow CX agent
3. Note the agent ID
4. Update `.env` file with the agent details

### 4. Deploy to Cloud Run

```bash
# Build and deploy
gcloud run deploy ai-legal-simplifier \
  --source . \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080 \
  --memory 2Gi \
  --cpu 2 \
  --max-instances 10 \
  --set-env-vars NODE_ENV=production
```

## Manual Deployment Steps

### 1. Enable APIs

```bash
gcloud services enable \
  documentai.googleapis.com \
  aiplatform.googleapis.com \
  dialogflow.googleapis.com \
  translate.googleapis.com \
  storage.googleapis.com \
  run.googleapis.com \
  cloudbuild.googleapis.com
```

### 2. Create Storage Bucket

```bash
gsutil mb -p $PROJECT_ID -c STANDARD -l us-central1 \
  gs://ai-legal-simplifier-documents-$PROJECT_ID
```

### 3. Create Service Account

```bash
gcloud iam service-accounts create ai-legal-simplifier-sa \
  --display-name="AI Legal Simplifier Service Account"

gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:ai-legal-simplifier-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/documentai.apiUser"

gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:ai-legal-simplifier-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/aiplatform.user"

gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:ai-legal-simplifier-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/dialogflow.apiClient"

gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:ai-legal-simplifier-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/cloudtranslate.user"

gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:ai-legal-simplifier-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/storage.admin"
```

### 4. Generate Service Account Key

```bash
gcloud iam service-accounts keys create service-account-key.json \
  --iam-account=ai-legal-simplifier-sa@$PROJECT_ID.iam.gserviceaccount.com
```

### 5. Configure Environment Variables

Create a `.env` file with the following variables:

```env
# Google Cloud Configuration
GOOGLE_CLOUD_PROJECT_ID=your-project-id
GOOGLE_APPLICATION_CREDENTIALS=./service-account-key.json

# Document AI Configuration
DOCUMENT_AI_PROCESSOR_ID=your-processor-id
DOCUMENT_AI_LOCATION=us

# Dialogflow Configuration
DIALOGFLOW_PROJECT_ID=your-project-id
DIALOGFLOW_LOCATION=global
DIALOGFLOW_AGENT_ID=your-agent-id

# Vertex AI Configuration
VERTEX_AI_LOCATION=us-central1
VERTEX_AI_MODEL=gemini-1.5-pro

# Storage Configuration
STORAGE_BUCKET_NAME=ai-legal-simplifier-documents-your-project-id

# Security Configuration
JWT_SECRET=your-jwt-secret-key
ENCRYPTION_KEY=your-encryption-key

# Server Configuration
PORT=8080
NODE_ENV=production

# Frontend Configuration
FRONTEND_URL=https://your-cloud-run-url
```

## Docker Deployment

### Build Docker Image

```bash
docker build -t ai-legal-simplifier .
```

### Run Locally

```bash
docker run -p 8080:8080 --env-file .env ai-legal-simplifier
```

### Push to Container Registry

```bash
docker tag ai-legal-simplifier gcr.io/$PROJECT_ID/ai-legal-simplifier
docker push gcr.io/$PROJECT_ID/ai-legal-simplifier
```

## CI/CD with Cloud Build

### 1. Create Cloud Build Trigger

```bash
gcloud builds triggers create github \
  --repo-name=ai-legal-simplifier \
  --repo-owner=your-github-username \
  --branch-pattern="^main$" \
  --build-config=deployment/cloudbuild.yaml
```

### 2. Manual Build

```bash
gcloud builds submit --config deployment/cloudbuild.yaml .
```

## Environment-Specific Configurations

### Development

```env
NODE_ENV=development
PORT=8080
FRONTEND_URL=http://localhost:3000
```

### Staging

```env
NODE_ENV=staging
PORT=8080
FRONTEND_URL=https://staging-ai-legal-simplifier-uc.a.run.app
```

### Production

```env
NODE_ENV=production
PORT=8080
FRONTEND_URL=https://ai-legal-simplifier-uc.a.run.app
```

## Monitoring and Logging

### Cloud Logging

Logs are automatically sent to Google Cloud Logging. View them in the [Cloud Console](https://console.cloud.google.com/logs).

### Health Checks

The application includes health check endpoints:

- `GET /health` - Basic health check
- Docker health check configured in Dockerfile

### Monitoring

Set up monitoring in Google Cloud Console:

1. Go to [Cloud Monitoring](https://console.cloud.google.com/monitoring)
2. Create alerting policies for:
   - High error rates
   - High response times
   - Low availability

## Security Considerations

### Environment Variables

- Never commit `.env` files to version control
- Use Google Secret Manager for production secrets
- Rotate JWT secrets regularly

### Network Security

- Cloud Run provides automatic HTTPS
- Configure CORS properly for your domain
- Use Cloud Armor for DDoS protection

### Data Privacy

- Documents are encrypted at rest in Cloud Storage
- All API communications use HTTPS
- Implement proper data retention policies

## Troubleshooting

### Common Issues

1. **Service Account Permissions**
   ```bash
   gcloud projects get-iam-policy $PROJECT_ID
   ```

2. **API Not Enabled**
   ```bash
   gcloud services list --enabled
   ```

3. **Storage Bucket Issues**
   ```bash
   gsutil ls gs://your-bucket-name
   ```

4. **Cloud Run Deployment Issues**
   ```bash
   gcloud run services describe ai-legal-simplifier --region us-central1
   ```

### Logs

View application logs:

```bash
gcloud logs read "resource.type=cloud_run_revision AND resource.labels.service_name=ai-legal-simplifier" --limit 50
```

## Scaling

### Automatic Scaling

Cloud Run automatically scales based on:
- Request volume
- CPU utilization
- Memory usage

### Manual Scaling

```bash
gcloud run services update ai-legal-simplifier \
  --region us-central1 \
  --min-instances 1 \
  --max-instances 100 \
  --cpu 2 \
  --memory 4Gi
```

## Cost Optimization

### Recommendations

1. Set appropriate min/max instances
2. Use Cloud Run's pay-per-use model
3. Monitor usage with Cloud Billing
4. Implement request caching where possible
5. Use Cloud CDN for static assets

### Budget Alerts

Set up budget alerts in [Cloud Billing](https://console.cloud.google.com/billing) to monitor costs.
