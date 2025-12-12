const express = require('express');
const { asyncHandler } = require('../middleware/errorHandler');
const chatService = require('../services/chatService');
const translationService = require('../services/translationService');

const router = express.Router();

// In-memory storage for chat sessions (replace with database in production)
const chatSessions = new Map();

/**
 * Send message to chat assistant
 */
router.post('/message', asyncHandler(async (req, res) => {
  const { message, sessionId, documentId, language = 'en' } = req.body;
  const userId = req.user.id;

  if (!message || !message.trim()) {
    return res.status(400).json({
      error: 'Message is required',
      code: 'MISSING_MESSAGE'
    });
  }

  try {
    // Create or get session
    let currentSessionId = sessionId;
    if (!currentSessionId) {
      currentSessionId = chatService.createSession(userId);
    }

    // Get document context if documentId is provided
    let documentContext = null;
    if (documentId) {
      // In production, fetch from database
      // For now, we'll use a simplified approach
      documentContext = {
        documentId,
        hasDocument: true
      };
    }

    // Check for quick answers first
    const quickAnswer = chatService.getQuickAnswers(message);
    if (quickAnswer) {
      let response = {
        text: quickAnswer,
        intent: 'quick_answer',
        confidence: 0.9,
        suggestions: [
          "Can you explain this in more detail?",
          "What are the implications?",
          "What should I do next?"
        ],
        sessionId: currentSessionId
      };

      // Translate if needed
      if (language !== 'en') {
        response = await translationService.translateChatResponse(response, language);
      }

      // Save chat message
      await chatService.saveChatMessage(currentSessionId, message, response, userId);

      return res.json(response);
    }

    // Process with Dialogflow
    const chatResponse = await chatService.processMessage(
      currentSessionId, 
      message, 
      documentContext
    );

    // Add session ID to response
    chatResponse.sessionId = currentSessionId;

    // Translate if needed
    let translatedResponse = chatResponse;
    if (language !== 'en') {
      translatedResponse = await translationService.translateChatResponse(chatResponse, language);
    }

    // Save chat message
    await chatService.saveChatMessage(currentSessionId, message, translatedResponse, userId);

    res.json(translatedResponse);

  } catch (error) {
    console.error('Chat processing error:', error);
    res.status(500).json({
      error: 'Failed to process chat message',
      code: 'CHAT_ERROR'
    });
  }
}));

/**
 * Get chat history for a session
 */
router.get('/history/:sessionId', asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const userId = req.user.id;

  try {
    const chatHistory = await chatService.getChatHistory(sessionId);
    
    res.json({
      sessionId,
      messages: chatHistory,
      totalMessages: chatHistory.length
    });

  } catch (error) {
    console.error('Error getting chat history:', error);
    res.status(500).json({
      error: 'Failed to get chat history',
      code: 'HISTORY_ERROR'
    });
  }
}));

/**
 * Create new chat session
 */
router.post('/session', asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { documentId } = req.body;

  try {
    const sessionId = chatService.createSession(userId);
    
    // Store session info
    chatSessions.set(sessionId, {
      sessionId,
      userId,
      documentId,
      createdAt: new Date().toISOString(),
      messageCount: 0
    });

    res.status(201).json({
      sessionId,
      message: 'Chat session created successfully'
    });

  } catch (error) {
    console.error('Error creating chat session:', error);
    res.status(500).json({
      error: 'Failed to create chat session',
      code: 'SESSION_ERROR'
    });
  }
}));

/**
 * Get contextual suggestions based on document type
 */
router.get('/suggestions/:documentId', asyncHandler(async (req, res) => {
  const { documentId } = req.params;
  const { language = 'en' } = req.query;
  const userId = req.user.id;

  try {
    // In production, fetch document from database
    // For now, we'll return generic suggestions
    const suggestions = chatService.generateContextualSuggestions('contract', null);
    
    let translatedSuggestions = suggestions;
    if (language !== 'en') {
      const translations = await translationService.batchTranslate(suggestions, language);
      translatedSuggestions = translations.map(t => t.translatedText);
    }

    res.json({
      documentId,
      suggestions: translatedSuggestions,
      language
    });

  } catch (error) {
    console.error('Error getting suggestions:', error);
    res.status(500).json({
      error: 'Failed to get suggestions',
      code: 'SUGGESTIONS_ERROR'
    });
  }
}));

/**
 * Ask document-specific question
 */
router.post('/document-question', asyncHandler(async (req, res) => {
  const { question, documentId, sessionId, language = 'en' } = req.body;
  const userId = req.user.id;

  if (!question || !documentId) {
    return res.status(400).json({
      error: 'Question and document ID are required',
      code: 'MISSING_PARAMETERS'
    });
  }

  try {
    // In production, fetch document data from database
    const documentData = {
      summary: "This is a sample document summary for demonstration purposes.",
      documentType: "contract"
    };

    // Create or get session
    let currentSessionId = sessionId;
    if (!currentSessionId) {
      currentSessionId = chatService.createSession(userId);
    }

    // Handle document-specific question
    const response = await chatService.handleDocumentQuestion(
      currentSessionId,
      question,
      documentData
    );

    // Add session ID to response
    response.sessionId = currentSessionId;

    // Translate if needed
    let translatedResponse = response;
    if (language !== 'en') {
      translatedResponse = await translationService.translateChatResponse(response, language);
    }

    // Save chat message
    await chatService.saveChatMessage(currentSessionId, question, translatedResponse, userId);

    res.json(translatedResponse);

  } catch (error) {
    console.error('Error handling document question:', error);
    res.status(500).json({
      error: 'Failed to process document question',
      code: 'DOCUMENT_QUESTION_ERROR'
    });
  }
}));

/**
 * Get supported languages for chat
 */
router.get('/languages', asyncHandler(async (req, res) => {
  try {
    const languages = await translationService.getSupportedLanguages();
    
    res.json({
      languages,
      defaultLanguage: 'en'
    });

  } catch (error) {
    console.error('Error getting supported languages:', error);
    res.status(500).json({
      error: 'Failed to get supported languages',
      code: 'LANGUAGES_ERROR'
    });
  }
}));

/**
 * End chat session
 */
router.delete('/session/:sessionId', asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const userId = req.user.id;

  try {
    // Remove session from memory
    chatSessions.delete(sessionId);
    
    res.json({
      message: 'Chat session ended successfully',
      sessionId
    });

  } catch (error) {
    console.error('Error ending chat session:', error);
    res.status(500).json({
      error: 'Failed to end chat session',
      code: 'END_SESSION_ERROR'
    });
  }
}));

module.exports = router;
