const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const { asyncHandler } = require('../middleware/errorHandler');
const documentAIService = require('../services/documentAI');
const aiSummarizationService = require('../services/aiSummarization');
const translationService = require('../services/translationService');

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and DOCX files are allowed'), false);
    }
  }
});

// In-memory storage for demo (replace with database in production)
const documents = new Map();

/**
 * Upload and process document
 */
router.post('/upload', upload.single('document'), asyncHandler(async (req, res) => {
  const { documentType } = req.body;
  const userId = req.user.id;

  if (!req.file) {
    return res.status(400).json({
      error: 'No document file provided',
      code: 'NO_FILE'
    });
  }

  try {
    // Upload document to Cloud Storage
    const uploadResult = await documentAIService.uploadDocument(req.file, userId);
    
    // Process document with Document AI
    const processedDocument = await documentAIService.processDocument(
      uploadResult.gcsUri, 
      uploadResult.mimeType
    );

    // Generate summary
    const summary = await aiSummarizationService.generateSummary(
      processedDocument.text, 
      documentType
    );

    // Extract clauses
    const clauses = aiSummarizationService.extractClauses(processedDocument.text);

    // Detect risks
    const riskAnalysis = await aiSummarizationService.detectRisks(processedDocument.text);

    // Create document record
    const documentId = uuidv4();
    const documentRecord = {
      id: documentId,
      userId,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      uploadTime: new Date().toISOString(),
      gcsUri: uploadResult.gcsUri,
      processedDocument,
      summary,
      clauses,
      riskAnalysis,
      status: 'processed'
    };

    // Store document (in production, save to database)
    documents.set(documentId, documentRecord);

    res.status(201).json({
      documentId,
      summary: summary.summary,
      keyPoints: summary.keyPoints,
      documentType: summary.documentType,
      riskLevel: riskAnalysis.overallRiskLevel,
      clausesCount: clauses.length,
      status: 'processed'
    });

  } catch (error) {
    console.error('Document processing error:', error);
    res.status(500).json({
      error: 'Failed to process document',
      code: 'PROCESSING_ERROR'
    });
  }
}));

/**
 * Get document summary
 */
router.get('/:id/summary', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { language = 'en' } = req.query;
  const userId = req.user.id;

  const document = documents.get(id);
  if (!document) {
    return res.status(404).json({
      error: 'Document not found',
      code: 'DOCUMENT_NOT_FOUND'
    });
  }

  if (document.userId !== userId) {
    return res.status(403).json({
      error: 'Access denied',
      code: 'ACCESS_DENIED'
    });
  }

  try {
    let summary = document.summary;
    
    // Translate if requested language is not English
    if (language !== 'en') {
      summary = await translationService.translateSummary(summary, language);
    }

    res.json({
      documentId: id,
      summary: summary.summary,
      keyPoints: summary.keyPoints,
      documentType: summary.documentType,
      confidence: summary.confidence,
      language: language
    });

  } catch (error) {
    console.error('Error getting summary:', error);
    res.status(500).json({
      error: 'Failed to get document summary',
      code: 'SUMMARY_ERROR'
    });
  }
}));

/**
 * Get clause explanations
 */
router.get('/:id/clauses', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { language = 'en' } = req.query;
  const userId = req.user.id;

  const document = documents.get(id);
  if (!document) {
    return res.status(404).json({
      error: 'Document not found',
      code: 'DOCUMENT_NOT_FOUND'
    });
  }

  if (document.userId !== userId) {
    return res.status(403).json({
      error: 'Access denied',
      code: 'ACCESS_DENIED'
    });
  }

  try {
    // Explain clauses
    const explanations = await aiSummarizationService.explainClauses(
      document.processedDocument.text,
      document.clauses.slice(0, 10) // Limit to first 10 clauses
    );

    let translatedExplanations = explanations;
    
    // Translate if requested language is not English
    if (language !== 'en') {
      translatedExplanations = await translationService.translateClauseExplanations(
        explanations, 
        language
      );
    }

    res.json({
      documentId: id,
      clauses: translatedExplanations,
      totalClauses: document.clauses.length,
      language: language
    });

  } catch (error) {
    console.error('Error getting clause explanations:', error);
    res.status(500).json({
      error: 'Failed to get clause explanations',
      code: 'CLAUSES_ERROR'
    });
  }
}));

/**
 * Get risk analysis
 */
router.get('/:id/risks', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { language = 'en' } = req.query;
  const userId = req.user.id;

  const document = documents.get(id);
  if (!document) {
    return res.status(404).json({
      error: 'Document not found',
      code: 'DOCUMENT_NOT_FOUND'
    });
  }

  if (document.userId !== userId) {
    return res.status(403).json({
      error: 'Access denied',
      code: 'ACCESS_DENIED'
    });
  }

  try {
    let riskAnalysis = document.riskAnalysis;
    
    // Translate if requested language is not English
    if (language !== 'en') {
      riskAnalysis = await translationService.translateRiskAnalysis(riskAnalysis, language);
    }

    res.json({
      documentId: id,
      risks: riskAnalysis.risks,
      overallRiskLevel: riskAnalysis.overallRiskLevel,
      recommendations: riskAnalysis.recommendations,
      language: language
    });

  } catch (error) {
    console.error('Error getting risk analysis:', error);
    res.status(500).json({
      error: 'Failed to get risk analysis',
      code: 'RISKS_ERROR'
    });
  }
}));

/**
 * Get document details
 */
router.get('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const document = documents.get(id);
  if (!document) {
    return res.status(404).json({
      error: 'Document not found',
      code: 'DOCUMENT_NOT_FOUND'
    });
  }

  if (document.userId !== userId) {
    return res.status(403).json({
      error: 'Access denied',
      code: 'ACCESS_DENIED'
    });
  }

  res.json({
    id: document.id,
    fileName: document.fileName,
    fileSize: document.fileSize,
    uploadTime: document.uploadTime,
    summary: document.summary,
    documentType: document.summary.documentType,
    riskLevel: document.riskAnalysis.overallRiskLevel,
    clausesCount: document.clauses.length,
    status: document.status
  });
}));

/**
 * List user's documents
 */
router.get('/', asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { page = 1, limit = 10 } = req.query;

  const userDocuments = Array.from(documents.values())
    .filter(doc => doc.userId === userId)
    .sort((a, b) => new Date(b.uploadTime) - new Date(a.uploadTime));

  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + parseInt(limit);
  const paginatedDocuments = userDocuments.slice(startIndex, endIndex);

  res.json({
    documents: paginatedDocuments.map(doc => ({
      id: doc.id,
      fileName: doc.fileName,
      fileSize: doc.fileSize,
      uploadTime: doc.uploadTime,
      documentType: doc.summary.documentType,
      riskLevel: doc.riskAnalysis.overallRiskLevel,
      status: doc.status
    })),
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: userDocuments.length,
      pages: Math.ceil(userDocuments.length / limit)
    }
  });
}));

/**
 * Delete document
 */
router.delete('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const document = documents.get(id);
  if (!document) {
    return res.status(404).json({
      error: 'Document not found',
      code: 'DOCUMENT_NOT_FOUND'
    });
  }

  if (document.userId !== userId) {
    return res.status(403).json({
      error: 'Access denied',
      code: 'ACCESS_DENIED'
    });
  }

  try {
    // Delete from Cloud Storage
    await documentAIService.deleteDocument(document.gcsUri.split('/').pop());
    
    // Remove from memory storage
    documents.delete(id);

    res.json({
      message: 'Document deleted successfully',
      documentId: id
    });

  } catch (error) {
    console.error('Error deleting document:', error);
    res.status(500).json({
      error: 'Failed to delete document',
      code: 'DELETE_ERROR'
    });
  }
}));

module.exports = router;
