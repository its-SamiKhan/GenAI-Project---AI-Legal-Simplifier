# Dialogflow CX Setup Guide

This guide will help you set up a Dialogflow CX agent for the AI Legal Simplifier platform.

## Prerequisites

- Google Cloud Project with Dialogflow API enabled
- Access to Dialogflow CX Console

## Step 1: Create Dialogflow CX Agent

1. Go to [Dialogflow CX Console](https://console.cloud.google.com/dialogflow/cx)
2. Click "Create Agent"
3. Fill in the agent details:
   - **Agent Name**: AI Legal Simplifier Assistant
   - **Default Language**: English
   - **Location**: Global
   - **Time Zone**: Your preferred timezone

4. Click "Create"

## Step 2: Configure Agent Settings

1. In the agent settings, note down:
   - **Agent ID**: Found in the agent URL
   - **Project ID**: Your Google Cloud project ID
   - **Location**: Global (or your chosen location)

2. Update your `.env` file with these values:
   ```env
   DIALOGFLOW_PROJECT_ID=your-project-id
   DIALOGFLOW_LOCATION=global
   DIALOGFLOW_AGENT_ID=your-agent-id
   ```

## Step 3: Create Intents

### Default Welcome Intent

1. Go to "Intents" in the left sidebar
2. Click "Create Intent"
3. Name: "Default Welcome Intent"
4. Add training phrases:
   - "Hello"
   - "Hi"
   - "Help"
   - "What can you do?"
   - "I need help with my document"

5. Add response:
   ```
   Hello! I'm your AI Legal Assistant. I can help you understand legal documents, explain clauses, identify risks, and answer questions about your contracts. What would you like to know?
   ```

### Document Analysis Intent

1. Create new intent: "Document Analysis"
2. Add training phrases:
   - "What are the key terms in this document?"
   - "Can you analyze this document?"
   - "What should I know about this contract?"
   - "Summarize this document"
   - "What are the main points?"

3. Add response:
   ```
   I'll analyze your document and provide a clear summary of the key terms, important clauses, and any potential risks. Let me break this down for you in simple terms.
   ```

### Risk Assessment Intent

1. Create new intent: "Risk Assessment"
2. Add training phrases:
   - "Are there any risks in this document?"
   - "What should I be careful about?"
   - "Are there any red flags?"
   - "What are the potential problems?"
   - "Is this contract safe?"

3. Add response:
   ```
   I've identified several areas in your document that may require attention. Let me explain the potential risks and what they mean for you.
   ```

### Clause Explanation Intent

1. Create new intent: "Clause Explanation"
2. Add training phrases:
   - "What does this clause mean?"
   - "Can you explain this section?"
   - "I don't understand this part"
   - "What does this mean in simple terms?"
   - "Explain this clause"

3. Add response:
   ```
   I'll explain that clause in plain language. This section is about [explanation based on context].
   ```

### Legal Advice Intent

1. Create new intent: "Legal Advice"
2. Add training phrases:
   - "What should I do?"
   - "Do I need a lawyer?"
   - "Is this legal?"
   - "What are my rights?"
   - "Should I sign this?"

3. Add response:
   ```
   Based on my analysis, I can provide general information about your document. However, for specific legal advice, I recommend consulting with a qualified attorney who can review your specific situation.
   ```

## Step 4: Create Flows

### Main Flow

1. Go to "Flows" in the left sidebar
2. The "Default Start Flow" is already created
3. Add pages for different conversation paths:

#### Welcome Page
- **Page Name**: Welcome
- **Entry Fulfillment**: Use Default Welcome Intent response
- **Routes**: 
  - Document Analysis → Document Analysis Page
  - Risk Assessment → Risk Assessment Page
  - Clause Explanation → Clause Explanation Page

#### Document Analysis Page
- **Page Name**: Document Analysis
- **Entry Fulfillment**: Use Document Analysis Intent response
- **Routes**: Back to Welcome

#### Risk Assessment Page
- **Page Name**: Risk Assessment
- **Entry Fulfillment**: Use Risk Assessment Intent response
- **Routes**: Back to Welcome

#### Clause Explanation Page
- **Page Name**: Clause Explanation
- **Entry Fulfillment**: Use Clause Explanation Intent response
- **Routes**: Back to Welcome

## Step 5: Configure Parameters

### Document Context Parameter

1. In the agent settings, go to "Parameters"
2. Create a new parameter:
   - **Name**: document_context
   - **Type**: String
   - **Required**: No
   - **Default Value**: ""

This parameter will be used to pass document context from the application.

## Step 6: Test the Agent

1. Go to the "Test Agent" section
2. Try different phrases to test your intents
3. Verify that responses are appropriate
4. Test the flow navigation

## Step 7: Deploy the Agent

1. Go to "Deploy" in the left sidebar
2. Click "Deploy Flow"
3. Select the "Default Start Flow"
4. Choose "Draft" for testing or "Stable" for production
5. Click "Deploy"

## Step 8: Integration Testing

Test the integration with your application:

1. Ensure your `.env` file has the correct Dialogflow settings
2. Test the chat functionality in your application
3. Verify that document context is being passed correctly
4. Check that responses are being received properly

## Advanced Configuration

### Custom Entities

Create custom entities for legal terms:

1. Go to "Entities" in the left sidebar
2. Create entities for:
   - Legal document types (contract, lease, etc.)
   - Risk levels (low, medium, high)
   - Common legal terms

### Webhook Integration

For more advanced functionality, you can integrate webhooks:

1. Create a webhook endpoint in your application
2. Configure the webhook in Dialogflow CX
3. Use webhooks to fetch real-time document data

### Multi-language Support

1. Add additional languages in agent settings
2. Create translated intents and responses
3. Test with different language inputs

## Troubleshooting

### Common Issues

1. **Agent not responding**
   - Check if the agent is deployed
   - Verify the agent ID in your configuration
   - Ensure the Dialogflow API is enabled

2. **Context not being passed**
   - Verify the parameter configuration
   - Check the parameter name in your API calls
   - Ensure the parameter is being sent correctly

3. **Intents not matching**
   - Add more training phrases
   - Check for typos in training phrases
   - Test with similar but different phrases

### Testing Tips

1. Use the "Test Agent" feature extensively
2. Test with various phrasings of the same intent
3. Verify that the flow navigation works correctly
4. Test with and without document context

## Best Practices

1. **Keep responses concise** but informative
2. **Use clear, simple language** in responses
3. **Provide actionable advice** when possible
4. **Always recommend professional legal advice** for complex matters
5. **Test regularly** with real user scenarios
6. **Monitor and improve** based on user feedback

## Sample Training Phrases

### Document Analysis
- "What's in this document?"
- "Can you break down this contract?"
- "What are the main points?"
- "Summarize this for me"
- "What does this document say?"

### Risk Assessment
- "What are the risks?"
- "Should I be worried about anything?"
- "Are there any problems here?"
- "What could go wrong?"
- "Is this safe to sign?"

### General Questions
- "What can you help me with?"
- "How does this work?"
- "What should I do next?"
- "Can you explain this?"
- "I need help understanding this"
