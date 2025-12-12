const { Translate } = require('@google-cloud/translate').v2;

class TranslationService {
  constructor() {
    this.translate = new Translate();
    this.projectId = process.env.GOOGLE_CLOUD_PROJECT_ID;
  }

  /**
   * Translate text to target language
   */
  async translateText(text, targetLanguage = 'en') {
    try {
      if (!text || typeof text !== 'string') {
        throw new Error('Invalid text provided for translation');
      }

      const [translation] = await this.translate.translate(text, targetLanguage);
      
      return {
        originalText: text,
        translatedText: translation,
        targetLanguage: targetLanguage,
        confidence: 0.95 // Google Translate doesn't provide confidence scores
      };
    } catch (error) {
      console.error('Error translating text:', error);
      throw new Error('Failed to translate text');
    }
  }

  /**
   * Translate document summary
   */
  async translateSummary(summary, targetLanguage = 'en') {
    try {
      const translatedSummary = await this.translateText(summary.summary, targetLanguage);
      const translatedKeyPoints = [];

      // Translate key points
      for (const point of summary.keyPoints) {
        const translatedPoint = await this.translateText(point, targetLanguage);
        translatedKeyPoints.push(translatedPoint.translatedText);
      }

      return {
        ...summary,
        summary: translatedSummary.translatedText,
        keyPoints: translatedKeyPoints,
        language: targetLanguage,
        originalLanguage: 'en'
      };
    } catch (error) {
      console.error('Error translating summary:', error);
      throw new Error('Failed to translate document summary');
    }
  }

  /**
   * Translate clause explanations
   */
  async translateClauseExplanations(explanations, targetLanguage = 'en') {
    try {
      const translatedExplanations = [];

      for (const explanation of explanations) {
        const translatedExplanation = await this.translateText(explanation.explanation, targetLanguage);
        const translatedImplications = [];
        const translatedRecommendations = [];

        // Translate implications
        for (const implication of explanation.implications) {
          const translatedImplication = await this.translateText(implication, targetLanguage);
          translatedImplications.push(translatedImplication.translatedText);
        }

        // Translate recommendations
        for (const recommendation of explanation.recommendations) {
          const translatedRecommendation = await this.translateText(recommendation, targetLanguage);
          translatedRecommendations.push(translatedRecommendation.translatedText);
        }

        translatedExplanations.push({
          ...explanation,
          explanation: translatedExplanation.translatedText,
          implications: translatedImplications,
          recommendations: translatedRecommendations,
          language: targetLanguage
        });
      }

      return translatedExplanations;
    } catch (error) {
      console.error('Error translating clause explanations:', error);
      throw new Error('Failed to translate clause explanations');
    }
  }

  /**
   * Translate chat response
   */
  async translateChatResponse(chatResponse, targetLanguage = 'en') {
    try {
      const translatedText = await this.translateText(chatResponse.text, targetLanguage);
      const translatedSuggestions = [];

      // Translate suggestions if they exist
      if (chatResponse.suggestions && chatResponse.suggestions.length > 0) {
        for (const suggestion of chatResponse.suggestions) {
          const translatedSuggestion = await this.translateText(suggestion, targetLanguage);
          translatedSuggestions.push(translatedSuggestion.translatedText);
        }
      }

      return {
        ...chatResponse,
        text: translatedText.translatedText,
        suggestions: translatedSuggestions,
        language: targetLanguage
      };
    } catch (error) {
      console.error('Error translating chat response:', error);
      throw new Error('Failed to translate chat response');
    }
  }

  /**
   * Detect language of text
   */
  async detectLanguage(text) {
    try {
      const [detection] = await this.translate.detect(text);
      
      return {
        language: detection.language,
        confidence: detection.confidence
      };
    } catch (error) {
      console.error('Error detecting language:', error);
      return {
        language: 'en',
        confidence: 0.5
      };
    }
  }

  /**
   * Get supported languages
   */
  async getSupportedLanguages() {
    try {
      const [languages] = await this.translate.getLanguages();
      
      return languages.map(lang => ({
        code: lang.code,
        name: lang.name
      }));
    } catch (error) {
      console.error('Error getting supported languages:', error);
      return [
        { code: 'en', name: 'English' },
        { code: 'es', name: 'Spanish' },
        { code: 'fr', name: 'French' },
        { code: 'de', name: 'German' },
        { code: 'it', name: 'Italian' },
        { code: 'pt', name: 'Portuguese' },
        { code: 'ru', name: 'Russian' },
        { code: 'ja', name: 'Japanese' },
        { code: 'ko', name: 'Korean' },
        { code: 'zh', name: 'Chinese' }
      ];
    }
  }

  /**
   * Translate risk analysis
   */
  async translateRiskAnalysis(riskAnalysis, targetLanguage = 'en') {
    try {
      const translatedRisks = [];

      for (const risk of riskAnalysis.risks) {
        const translatedDescription = await this.translateText(risk.description, targetLanguage);
        const translatedClause = await this.translateText(risk.clause, targetLanguage);

        translatedRisks.push({
          ...risk,
          description: translatedDescription.translatedText,
          clause: translatedClause.translatedText
        });
      }

      const translatedRecommendations = [];
      for (const recommendation of riskAnalysis.recommendations) {
        const translatedRecommendation = await this.translateText(recommendation, targetLanguage);
        translatedRecommendations.push(translatedRecommendation.translatedText);
      }

      return {
        ...riskAnalysis,
        risks: translatedRisks,
        recommendations: translatedRecommendations,
        language: targetLanguage
      };
    } catch (error) {
      console.error('Error translating risk analysis:', error);
      throw new Error('Failed to translate risk analysis');
    }
  }

  /**
   * Batch translate multiple texts
   */
  async batchTranslate(texts, targetLanguage = 'en') {
    try {
      const translations = [];
      
      for (const text of texts) {
        const translation = await this.translateText(text, targetLanguage);
        translations.push(translation);
      }

      return translations;
    } catch (error) {
      console.error('Error in batch translation:', error);
      throw new Error('Failed to batch translate texts');
    }
  }
}

module.exports = new TranslationService();
