const { PredictionServiceClient } = require('@google-cloud/aiplatform');
const { EndpointServiceClient } = require('@google-cloud/aiplatform');

class AISummarizationService {
  constructor() {
    this.projectId = process.env.GOOGLE_CLOUD_PROJECT_ID;
    this.location = process.env.VERTEX_AI_LOCATION || 'us-central1';
    this.model = process.env.VERTEX_AI_MODEL || 'gemini-1.5-pro';
  }

  /**
   * Generate document summary using Gemini API
   */
  async generateSummary(documentText, documentType = 'contract') {
    try {
      const prompt = this.buildSummaryPrompt(documentText, documentType);
      const response = await this.callGeminiAPI(prompt);
      
      return {
        summary: response.summary,
        keyPoints: response.keyPoints,
        documentType: response.documentType,
        confidence: response.confidence
      };
    } catch (error) {
      console.error('Error generating summary:', error);
      throw new Error('Failed to generate document summary');
    }
  }

  /**
   * Explain specific clauses in plain language
   */
  async explainClauses(documentText, clauses = []) {
    try {
      const explanations = [];
      
      for (const clause of clauses) {
        const prompt = this.buildClauseExplanationPrompt(documentText, clause);
        const response = await this.callGeminiAPI(prompt);
        
        explanations.push({
          clause: clause,
          explanation: response.explanation,
          implications: response.implications,
          recommendations: response.recommendations,
          riskLevel: response.riskLevel
        });
      }

      return explanations;
    } catch (error) {
      console.error('Error explaining clauses:', error);
      throw new Error('Failed to explain document clauses');
    }
  }

  /**
   * Detect potential risks in the document
   */
  async detectRisks(documentText) {
    try {
      const prompt = this.buildRiskDetectionPrompt(documentText);
      const response = await this.callGeminiAPI(prompt);
      
      return {
        risks: response.risks,
        overallRiskLevel: response.overallRiskLevel,
        recommendations: response.recommendations
      };
    } catch (error) {
      console.error('Error detecting risks:', error);
      throw new Error('Failed to detect document risks');
    }
  }

  /**
   * Build summary prompt for Gemini API
   */
  buildSummaryPrompt(documentText, documentType) {
    return `You are a legal expert AI assistant. Analyze the following ${documentType} document and provide a clear, plain-language summary.

Document Text:
${documentText}

Please provide:
1. A concise summary (2-3 paragraphs) explaining what this document is about
2. Key points that the reader should understand (bullet points)
3. The type of document this appears to be
4. Your confidence level in the analysis (0-100%)

Format your response as JSON with the following structure:
{
  "summary": "Clear, plain-language summary...",
  "keyPoints": ["Point 1", "Point 2", "Point 3"],
  "documentType": "Type of document",
  "confidence": 85
}

Focus on making the content accessible to non-legal professionals while maintaining accuracy.`;
  }

  /**
   * Build clause explanation prompt
   */
  buildClauseExplanationPrompt(documentText, clause) {
    return `You are a legal expert AI assistant. Explain the following clause from a legal document in plain language.

Document Text:
${documentText}

Specific Clause to Explain:
${clause}

Please provide:
1. A clear explanation of what this clause means in simple terms
2. Potential implications for the reader
3. Recommendations for the reader
4. Risk level (LOW, MEDIUM, HIGH)

Format your response as JSON:
{
  "explanation": "Plain language explanation...",
  "implications": ["Implication 1", "Implication 2"],
  "recommendations": ["Recommendation 1", "Recommendation 2"],
  "riskLevel": "MEDIUM"
}`;
  }

  /**
   * Build risk detection prompt
   */
  buildRiskDetectionPrompt(documentText) {
    return `You are a legal expert AI assistant. Analyze the following document for potential risks and problematic clauses.

Document Text:
${documentText}

Look for common risk factors such as:
- Auto-renewal clauses
- High penalty fees
- Unfavorable termination conditions
- Hidden costs
- Unfair liability terms
- Data privacy concerns
- Intellectual property issues

Please provide:
1. List of identified risks with explanations
2. Overall risk level assessment
3. General recommendations

Format your response as JSON:
{
  "risks": [
    {
      "type": "Auto-renewal",
      "description": "Description of the risk",
      "severity": "HIGH",
      "clause": "Relevant text from document"
    }
  ],
  "overallRiskLevel": "MEDIUM",
  "recommendations": ["Recommendation 1", "Recommendation 2"]
}`;
  }

  /**
   * Call Gemini API (simplified implementation)
   * In production, you would use the actual Gemini API or Vertex AI
   */
  async callGeminiAPI(prompt) {
    // This is a simplified implementation
    // In production, you would integrate with the actual Gemini API
    // For now, we'll return a mock response structure
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock response - replace with actual API call
      const mockResponse = {
        summary: "This document appears to be a standard service agreement. It outlines the terms and conditions for using a service, including user responsibilities, service provider obligations, and termination conditions.",
        keyPoints: [
          "Service terms and conditions",
          "User responsibilities and obligations", 
          "Termination and cancellation policies",
          "Liability and limitation clauses"
        ],
        documentType: "Service Agreement",
        confidence: 85
      };

      return mockResponse;
    } catch (error) {
      console.error('Gemini API call failed:', error);
      throw new Error('AI service temporarily unavailable');
    }
  }

  /**
   * Extract clauses from document text
   */
  extractClauses(documentText) {
    const clauses = [];
    
    // Simple clause extraction based on common patterns
    const clausePatterns = [
      /(?:section|clause|article)\s+\d+[\.\)]\s*[^\.]+/gi,
      /\d+\.\s+[A-Z][^\.]+\./g,
      /(?:termination|cancellation|renewal|payment|liability|privacy|data)[^\.]*\./gi
    ];

    clausePatterns.forEach(pattern => {
      const matches = documentText.match(pattern);
      if (matches) {
        clauses.push(...matches.slice(0, 10)); // Limit to first 10 matches
      }
    });

    return [...new Set(clauses)]; // Remove duplicates
  }
}

module.exports = new AISummarizationService();
