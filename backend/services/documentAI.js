const { DocumentProcessorServiceClient } = require('@google-cloud/documentai');
const { Storage } = require('@google-cloud/storage');

class DocumentAIService {
  constructor() {
    this.client = new DocumentProcessorServiceClient();
    this.storage = new Storage();
    this.projectId = process.env.GOOGLE_CLOUD_PROJECT_ID;
    this.location = process.env.DOCUMENT_AI_LOCATION || 'us';
    this.processorId = process.env.DOCUMENT_AI_PROCESSOR_ID;
    this.bucketName = process.env.STORAGE_BUCKET_NAME;
  }

  /**
   * Upload document to Cloud Storage
   */
  async uploadDocument(file, userId) {
    try {
      const fileName = `${userId}/${Date.now()}-${file.originalname}`;
      const bucket = this.storage.bucket(this.bucketName);
      const fileUpload = bucket.file(fileName);

      await fileUpload.save(file.buffer, {
        metadata: {
          contentType: file.mimetype,
          metadata: {
            userId: userId,
            originalName: file.originalname,
            uploadTime: new Date().toISOString()
          }
        }
      });

      return {
        fileName,
        gcsUri: `gs://${this.bucketName}/${fileName}`,
        mimeType: file.mimetype
      };
    } catch (error) {
      console.error('Error uploading document:', error);
      throw new Error('Failed to upload document to storage');
    }
  }

  /**
   * Process document using Document AI
   */
  async processDocument(gcsUri, mimeType) {
    try {
      const name = `projects/${this.projectId}/locations/${this.location}/processors/${this.processorId}`;
      
      const request = {
        name,
        rawDocument: {
          content: null, // We'll use GCS URI instead
          mimeType: mimeType,
          uri: gcsUri
        }
      };

      const [result] = await this.client.processDocument(request);
      const { document } = result;

      return this.extractDocumentData(document);
    } catch (error) {
      console.error('Error processing document:', error);
      throw new Error('Failed to process document with Document AI');
    }
  }

  /**
   * Extract structured data from Document AI response
   */
  extractDocumentData(document) {
    const extractedData = {
      text: document.text || '',
      pages: [],
      entities: [],
      tables: [],
      formFields: []
    };

    // Extract pages
    if (document.pages) {
      document.pages.forEach((page, index) => {
        extractedData.pages.push({
          pageNumber: index + 1,
          text: page.layout?.textAnchor?.content || '',
          dimensions: {
            width: page.dimension?.width || 0,
            height: page.dimension?.height || 0
          }
        });
      });
    }

    // Extract entities (key-value pairs)
    if (document.entities) {
      document.entities.forEach(entity => {
        extractedData.entities.push({
          type: entity.type,
          value: entity.mentionText,
          confidence: entity.confidence,
          normalizedValue: entity.normalizedValue?.text || null
        });
      });
    }

    // Extract tables
    if (document.pages) {
      document.pages.forEach(page => {
        if (page.tables) {
          page.tables.forEach(table => {
            const tableData = this.extractTableData(table, document.text);
            extractedData.tables.push(tableData);
          });
        }
      });
    }

    // Extract form fields
    if (document.pages) {
      document.pages.forEach(page => {
        if (page.formFields) {
          page.formFields.forEach(field => {
            extractedData.formFields.push({
              fieldName: field.fieldName?.textAnchor?.content || '',
              fieldValue: field.fieldValue?.textAnchor?.content || '',
              confidence: field.fieldName?.confidence || 0
            });
          });
        }
      });
    }

    return extractedData;
  }

  /**
   * Extract table data from Document AI table structure
   */
  extractTableData(table, fullText) {
    const rows = [];
    
    if (table.bodyRows) {
      table.bodyRows.forEach(row => {
        const rowData = [];
        if (row.cells) {
          row.cells.forEach(cell => {
            const cellText = this.extractTextFromLayout(cell.layout, fullText);
            rowData.push(cellText);
          });
        }
        rows.push(rowData);
      });
    }

    return {
      rows,
      rowCount: rows.length,
      columnCount: rows[0]?.length || 0
    };
  }

  /**
   * Extract text from layout using text anchor
   */
  extractTextFromLayout(layout, fullText) {
    if (!layout?.textAnchor?.textSegments) {
      return '';
    }

    let text = '';
    layout.textAnchor.textSegments.forEach(segment => {
      const startIndex = parseInt(segment.startIndex) || 0;
      const endIndex = parseInt(segment.endIndex) || fullText.length;
      text += fullText.substring(startIndex, endIndex);
    });

    return text.trim();
  }

  /**
   * Delete document from Cloud Storage
   */
  async deleteDocument(fileName) {
    try {
      const bucket = this.storage.bucket(this.bucketName);
      await bucket.file(fileName).delete();
      return true;
    } catch (error) {
      console.error('Error deleting document:', error);
      return false;
    }
  }
}

module.exports = new DocumentAIService();
