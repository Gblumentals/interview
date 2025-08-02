const DocumentParser = require('../abstract/DocumentParser');
const { Readable } = require('stream');

/**
 * Microsoft SharePoint Document Parser Implementation
 * 
 * INTERVIEW TASK: Implement this class to integrate with Microsoft Graph API
 * 
 * Requirements:
 * 1. Implement all abstract methods from DocumentParser
 * 2. Use Microsoft Graph API for SharePoint document operations
 * 3. Handle authentication (consider using app-only authentication)
 * 4. Support common SharePoint document formats
 * 5. Implement proper error handling and retry logic
 * 
 * Key Questions to Consider:
 * - How would you authenticate with Microsoft Graph?
 * - What SharePoint endpoints would you use for document operations?
 * - How would you handle large files and streaming?
 * - What about rate limiting and throttling?
 * - How would you structure the configuration for different SharePoint sites?
 */
class SharePointParser extends DocumentParser {
  constructor(config = {}) {
    super();
    
    
    this.supportedInputFormats = []; // Implement this
    this.supportedOutputFormats = []; // Implement this
    
    this.graphClient = null;
  }

  async _authenticate() {
    throw new Error('Authentication not implemented - candidate should implement this');
  }


  async _initializeGraphClient() {
    throw new Error('Graph client initialization not implemented - candidate should implement this');
  }

  canConvert(fromFormat, toFormat) {
    throw new Error('canConvert method not implemented - candidate should implement this');
  }

  async convert(document, toFormat) {
    // TODO: Implement document conversion using SharePoint/Graph API
    // Consider these steps:
    // 1. Upload document to SharePoint if needed
    // 2. Use Graph API to convert document
    // 3. Download converted document
    // 4. Return as Buffer
    
    throw new Error('convert method not implemented - candidate should implement this');
  }

  read(document) {
    // TODO: Implement document reading
    // Should return a readable stream
    
    throw new Error('read method not implemented - candidate should implement this');
  }

  getSupportedInputFormats() {
    return [...this.supportedInputFormats];
  }

  getSupportedOutputFormats() {
    return [...this.supportedOutputFormats];
  }

  // TODO: Helper methods that candidates might need to implement

  /**
   * Upload document to SharePoint
   * @param {Buffer} document - Document to upload
   * @param {string} fileName - Name for the uploaded file
   * @returns {Promise<string>} - SharePoint file ID or URL
   */
  async _uploadToSharePoint(document, fileName) {
    throw new Error('SharePoint upload not implemented - candidate should implement this');
  }

  /**
   * Download document from SharePoint
   * @param {string} fileId - SharePoint file ID
   * @returns {Promise<Buffer>} - Downloaded document
   */
  async _downloadFromSharePoint(fileId) {
    throw new Error('SharePoint download not implemented - candidate should implement this');
  }

  /**
   * Convert document using SharePoint/Graph API
   * @param {string} fileId - SharePoint file ID
   * @param {string} toFormat - Target format
   * @returns {Promise<Buffer>} - Converted document
   */
  async _convertViaSharePoint(fileId, toFormat) {
    throw new Error('SharePoint conversion not implemented - candidate should implement this');
  }

  /**
   * Handle Graph API errors and implement retry logic
   * @param {Error} error - The error to handle
   * @param {Function} retryFunction - Function to retry
   * @param {number} maxRetries - Maximum number of retries
   */
  async _handleGraphApiError(error, retryFunction, maxRetries = 3) {
    throw new Error('Error handling not implemented - candidate should implement this');
  }
}

module.exports = SharePointParser;

