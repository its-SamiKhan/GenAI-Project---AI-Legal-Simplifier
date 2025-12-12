# Troubleshooting Guide

## Common Issues and Solutions

### 1. Google Cloud Setup Issues

#### Problem: "API not enabled" error
**Solution:**
```bash
gcloud services enable documentai.googleapis.com
gcloud services enable aiplatform.googleapis.com
gcloud services enable dialogflow.googleapis.com
gcloud services enable translate.googleapis.com
gcloud services enable storage.googleapis.com
```

#### Problem: Service account permissions error
**Solution:**
```bash
# Check current permissions
gcloud projects get-iam-policy $PROJECT_ID

# Add required roles
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:your-service-account@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/documentai.apiUser"
```

#### Problem: Storage bucket not found
**Solution:**
```bash
# List existing buckets
gsutil ls

# Create bucket if needed
gsutil mb -p $PROJECT_ID -c STANDARD -l us-central1 gs://your-bucket-name
```

### 2. Document Processing Issues

#### Problem: Document upload fails
**Possible causes:**
- File size exceeds 10MB limit
- Unsupported file format
- Network connectivity issues

**Solutions:**
1. Check file size: `ls -lh your-document.pdf`
2. Ensure file is PDF or DOCX format
3. Check network connection
4. Verify Cloud Storage permissions

#### Problem: Document AI processing fails
**Possible causes:**
- Invalid processor ID
- Incorrect location setting
- Insufficient permissions

**Solutions:**
1. Verify processor ID in Google Cloud Console
2. Check location setting matches processor location
3. Ensure service account has Document AI API User role

#### Problem: Document text extraction is poor
**Solutions:**
1. Use high-quality, clear documents
2. Ensure documents are not scanned images
3. Try different Document AI processor types
4. Pre-process documents to improve quality

### 3. AI Service Issues

#### Problem: Gemini API calls fail
**Possible causes:**
- Invalid API key
- Quota exceeded
- Model not available

**Solutions:**
1. Check API key configuration
2. Verify quota limits in Google Cloud Console
3. Ensure model name is correct
4. Check region availability

#### Problem: Dialogflow responses are incorrect
**Possible causes:**
- Agent not properly configured
- Intents not trained properly
- Context not being passed

**Solutions:**
1. Review Dialogflow agent configuration
2. Add more training phrases to intents
3. Test agent in Dialogflow console
4. Verify context parameter passing

#### Problem: Translation API errors
**Possible causes:**
- Unsupported language code
- Quota exceeded
- Invalid text input

**Solutions:**
1. Check supported languages list
2. Verify quota limits
3. Ensure text is not empty or too long
4. Check language code format

### 4. Authentication Issues

#### Problem: JWT token invalid
**Possible causes:**
- Token expired
- Invalid secret key
- Malformed token

**Solutions:**
1. Check token expiration time
2. Verify JWT_SECRET in environment variables
3. Ensure token is properly formatted
4. Regenerate token if needed

#### Problem: User registration fails
**Possible causes:**
- Email already exists
- Weak password
- Invalid email format

**Solutions:**
1. Check if user already exists
2. Ensure password meets requirements (6+ characters)
3. Validate email format
4. Check database connectivity

### 5. Frontend Issues

#### Problem: React app won't start
**Possible causes:**
- Missing dependencies
- Port already in use
- Environment variables not set

**Solutions:**
```bash
# Install dependencies
cd frontend && npm install

# Check for port conflicts
lsof -i :3000

# Set environment variables
cp .env.example .env
```

#### Problem: API calls fail from frontend
**Possible causes:**
- CORS issues
- Wrong API URL
- Authentication problems

**Solutions:**
1. Check CORS configuration in backend
2. Verify API_BASE_URL in frontend
3. Ensure authentication headers are included
4. Check network tab in browser dev tools

#### Problem: File upload doesn't work
**Possible causes:**
- File size limit exceeded
- Unsupported file type
- Network issues

**Solutions:**
1. Check file size (max 10MB)
2. Ensure file is PDF or DOCX
3. Check network connectivity
4. Verify upload endpoint is accessible

### 6. Deployment Issues

#### Problem: Cloud Run deployment fails
**Possible causes:**
- Build errors
- Missing environment variables
- Resource limits exceeded

**Solutions:**
```bash
# Check build logs
gcloud builds log --stream

# Verify environment variables
gcloud run services describe ai-legal-simplifier --region us-central1

# Check resource limits
gcloud run services update ai-legal-simplifier --region us-central1 --memory 2Gi
```

#### Problem: Docker build fails
**Possible causes:**
- Missing dependencies
- Invalid Dockerfile
- Network issues during build

**Solutions:**
1. Check Dockerfile syntax
2. Ensure all dependencies are listed
3. Try building with `--no-cache` flag
4. Check Docker daemon is running

#### Problem: Health check fails
**Possible causes:**
- Application not starting
- Wrong port configuration
- Health check endpoint not responding

**Solutions:**
1. Check application logs
2. Verify PORT environment variable
3. Ensure health check endpoint exists
4. Test health check manually

### 7. Performance Issues

#### Problem: Slow document processing
**Possible causes:**
- Large document size
- High API latency
- Insufficient resources

**Solutions:**
1. Optimize document size
2. Use appropriate Cloud Run resources
3. Implement caching where possible
4. Consider async processing for large documents

#### Problem: High API costs
**Possible causes:**
- Excessive API calls
- Inefficient usage patterns
- No caching implemented

**Solutions:**
1. Implement response caching
2. Optimize API call frequency
3. Use batch operations where possible
4. Monitor usage in Google Cloud Console

### 8. Security Issues

#### Problem: Unauthorized access
**Possible causes:**
- Weak authentication
- Missing authorization checks
- Exposed credentials

**Solutions:**
1. Implement proper JWT validation
2. Add role-based access control
3. Secure environment variables
4. Use Google Secret Manager for secrets

#### Problem: Data privacy concerns
**Possible causes:**
- Unencrypted data storage
- Logging sensitive information
- Insecure data transmission

**Solutions:**
1. Enable encryption at rest
2. Remove sensitive data from logs
3. Use HTTPS for all communications
4. Implement data retention policies

## Debugging Tools

### 1. Logging

Enable detailed logging:
```javascript
// In your application
console.log('Debug info:', { documentId, userId, timestamp });
```

View logs in Google Cloud:
```bash
gcloud logs read "resource.type=cloud_run_revision" --limit 50
```

### 2. Health Checks

Test application health:
```bash
curl https://your-app-url/health
```

### 3. API Testing

Use curl to test API endpoints:
```bash
# Test authentication
curl -X POST https://your-app-url/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'

# Test document upload
curl -X POST https://your-app-url/api/documents/upload \
  -H "Authorization: Bearer your-token" \
  -F "document=@test.pdf" \
  -F "documentType=contract"
```

### 4. Database Debugging

Check database connectivity:
```javascript
// Test database connection
const testConnection = async () => {
  try {
    // Your database test code
    console.log('Database connected successfully');
  } catch (error) {
    console.error('Database connection failed:', error);
  }
};
```

## Getting Help

### 1. Check Documentation
- Review API documentation
- Check Google Cloud service documentation
- Read deployment guides

### 2. Community Resources
- Google Cloud Community
- Stack Overflow
- GitHub Issues

### 3. Professional Support
- Google Cloud Support
- Professional services
- Consulting services

## Prevention Tips

1. **Regular Monitoring**: Set up alerts for errors and performance issues
2. **Testing**: Implement comprehensive testing before deployment
3. **Documentation**: Keep documentation up to date
4. **Security**: Regular security audits and updates
5. **Backup**: Implement proper backup and recovery procedures
6. **Monitoring**: Use Google Cloud Monitoring for proactive issue detection
