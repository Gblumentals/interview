/**
 * Abstract DocumentParser class
 * 
 * This is the base class that all document parser implementations must extend.
 * It defines the contract for parsing documents from one format to another.
 */
class DocumentParser {
  constructor() {
    if (this.constructor === DocumentParser) {
      throw new Error('DocumentParser is an abstract class and cannot be instantiated directly');
    }
  }

  /**
   * Check if the parser can convert from one format to another
   * @param {string} fromFormat - Source document format (e.g., 'pdf', 'docx', 'txt')
   * @param {string} toFormat - Target document format (e.g., 'pdf', 'docx', 'txt')
   * @returns {boolean} - True if conversion is supported, false otherwise
   */
  canConvert(fromFormat, toFormat) {
    throw new Error('canConvert method must be implemented by subclass');
  }

  /**
   * Convert document from one format to another
   * @param {Buffer|string} document - The document content to convert
   * @param {string} toFormat - Target format for conversion
   * @returns {Promise<Buffer>} - Converted document as Buffer
   */
  async convert(document, toFormat) {
    throw new Error('convert method must be implemented by subclass');
  }

  /**
   * Read document and return as stream
   * @param {Buffer|string} document - The document to read
   * @returns {ReadableStream} - Document content as readable stream
   */
  read(document) {
    throw new Error('read method must be implemented by subclass');
  }

  /**
   * Get supported input formats
   * @returns {string[]} - Array of supported input formats
   */
  getSupportedInputFormats() {
    throw new Error('getSupportedInputFormats method must be implemented by subclass');
  }

  /**
   * Get supported output formats
   * @returns {string[]} - Array of supported output formats
   */
  getSupportedOutputFormats() {
    throw new Error('getSupportedOutputFormats method must be implemented by subclass');
  }
}

module.exports = DocumentParser;
