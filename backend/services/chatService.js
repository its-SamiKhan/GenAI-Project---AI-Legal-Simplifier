const { SessionsClient } = require('@google-cloud/dialogflow-cx');

class ChatService {
  constructor() {
    this.projectId = process.env.DIALOGFLOW_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT_ID;
    this.location = process.env.DIALOGFLOW_LOCATION || 'global';
    this.agentId = process.env.DIALOGFLOW_AGENT_ID;
    this.client = new SessionsClient();
  }

  /**
   * Process chat message with Dialogflow CX
   */
  async processMessage(sessionId, message, documentContext = null) {
    try {
      const sessionPath = this.client.projectLocationAgentSessionPath(
        this.projectId,
        this.location,
        this.agentId,
        sessionId
      );

      const request = {
        session: sessionPath,
        queryInput: {
          text: {
            text: message
          },
          languageCode: 'en'
        }
      };

      // Add document context if available
      if (documentContext) {
        request.queryParams = {
          parameters: {
            document_context: JSON.stringify(documentContext)
          }
        };
      }

      const [response] = await this.client.detectIntent(request);
      
      return this.formatResponse(response);
    } catch (error) {
      console.error('Error processing chat message:', error);
      throw new Error('Failed to process chat message');
    }
  }

  /**
   * Format Dialogflow response
   */
  formatResponse(response) {
    const queryResult = response.queryResult;
    
    return {
      text: queryResult.fulfillmentText,
      intent: queryResult.intent?.displayName || 'Default Welcome Intent',
      confidence: queryResult.intentDetectionConfidence || 0,
      parameters: queryResult.parameters?.fields || {},
      suggestions: this.extractSuggestions(queryResult),
      hasDocumentContext: queryResult.parameters?.fields?.document_context ? true : false
    };
  }

  /**
   * Extract suggested responses from Dialogflow
   */
  extractSuggestions(queryResult) {
    const suggestions = [];
    
    if (queryResult.fulfillmentMessages) {
      queryResult.fulfillmentMessages.forEach(message => {
        if (message.payload?.suggestions) {
          suggestions.push(...message.payload.suggestions);
        }
      });
    }

    return suggestions;
  }

  /**
   * Generate contextual suggestions based on document type
   */
  generateContextualSuggestions(documentType, documentSummary) {
    const suggestions = {
      'rental_agreement': [
        "What are my rights as a tenant?",
        "What happens if I break the lease?",
        "Are there any hidden fees?",
        "What is the security deposit policy?"
      ],
      'loan_contract': [
        "What is the interest rate?",
        "What are the payment terms?",
        "Are there any penalties for early payment?",
        "What happens if I miss a payment?"
      ],
      'service_agreement': [
        "What services are included?",
        "What are the cancellation terms?",
        "What is the liability policy?",
        "How is data handled?"
      ],
      'employment_contract': [
        "What are my job responsibilities?",
        "What is the compensation structure?",
        "What are the termination conditions?",
        "Are there any non-compete clauses?"
      ]
    };

    return suggestions[documentType] || [
      "Can you explain this in simpler terms?",
      "What are the key points I should know?",
      "Are there any risks I should be aware of?",
      "What are my rights and obligations?"
    ];
  }

  /**
   * Create a new chat session
   */
  createSession(userId) {
    return `${userId}-${Date.now()}`;
  }

  /**
   * Get chat history for a session
   */
  async getChatHistory(sessionId) {
    // In a real implementation, you would store and retrieve chat history
    // from a database. For now, we'll return an empty array.
    return [];
  }

  /**
   * Save chat message to history
   */
  async saveChatMessage(sessionId, message, response, userId) {
    // In a real implementation, you would save this to a database
    const chatMessage = {
      sessionId,
      userId,
      message,
      response,
      timestamp: new Date().toISOString()
    };

    // For now, just log it
    console.log('Chat message saved:', chatMessage);
    return chatMessage;
  }

  /**
   * Handle document-specific questions
   */
  async handleDocumentQuestion(sessionId, question, documentData) {
    try {
      // Create a context-aware message
      const contextualMessage = `Based on this document: ${documentData.summary}\n\nUser question: ${question}`;
      
      return await this.processMessage(sessionId, contextualMessage, documentData);
    } catch (error) {
      console.error('Error handling document question:', error);
      throw new Error('Failed to process document question');
    }
  }

  /**
   * Get quick answers for common legal questions
   */
  getQuickAnswers(question) {
    const quickAnswers = {
      'what is a contract': 'A contract is a legally binding agreement between two or more parties that creates mutual obligations.',
      'what is liability': 'Liability refers to legal responsibility for one\'s actions or debts. It determines who is responsible if something goes wrong.',
      'what is a termination clause': 'A termination clause specifies the conditions under which a contract can be ended by either party.',
      'what is auto-renewal': 'Auto-renewal means a contract automatically extends for another term unless you take action to cancel it.',
      'what are my rights': 'Your rights depend on the specific contract and applicable laws. Generally, you have the right to fair treatment and to understand the terms you\'re agreeing to.'
    };

    const lowerQuestion = question.toLowerCase();
    for (const [key, answer] of Object.entries(quickAnswers)) {
      if (lowerQuestion.includes(key)) {
        return answer;
      }
    }

    return null;
  }
}

module.exports = new ChatService();
