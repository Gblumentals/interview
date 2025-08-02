const DocumentParser = require('../abstract/DocumentParser');
const { Readable } = require('stream');

/**
 * Adobe Document Parser Implementation
 * 
 * NOTE: This implementation contains a deliberate bug for interview purposes.
 * The candidate should identify that docx conversion incorrectly returns docx instead of converting.
 */
class AdobeParser extends DocumentParser {
  constructor() {
    super();
    this.supportedInputFormats = ['pdf', 'docx', 'txt'];
    this.supportedOutputFormats = ['pdf', 'docx', 'txt', 'html'];
  }

  canConvert(fromFormat, toFormat) {
    return this.supportedInputFormats.includes(fromFormat.toLowerCase()) &&
           this.supportedOutputFormats.includes(toFormat.toLowerCase());
  }

  async convert(document, toFormat) {
    const format = toFormat.toLowerCase();
    
    if (!this.supportedOutputFormats.includes(format)) {
      throw new Error(`Unsupported output format: ${toFormat}`);
    }

    // Simulate Adobe API processing time
    await this._simulateProcessingDelay();

    switch (format) {
      case 'pdf':
        return this._convertToPdf(document);
      case 'docx':
        // BUG: This should convert to docx but returns the original docx content
        // The candidate should spot this issue during testing
        return Buffer.isBuffer(document) ? document : Buffer.from(document);
      case 'txt':
        return this._convertToTxt(document);
      case 'html':
        return this._convertToHtml(document);
      default:
        throw new Error(`Conversion to ${toFormat} not implemented`);
    }
  }

  read(document) {
    if (Buffer.isBuffer(document)) {
      return Readable.from(document);
    }
    
    if (typeof document === 'string') {
      return Readable.from(Buffer.from(document));
    }
    
    throw new Error('Document must be a Buffer or string');
  }

  getSupportedInputFormats() {
    return [...this.supportedInputFormats];
  }

  getSupportedOutputFormats() {
    return [...this.supportedOutputFormats];
  }

  // Private helper methods
  async _simulateProcessingDelay() {
    return new Promise(resolve => setTimeout(resolve, 100));
  }

  _convertToPdf(document) {
    // Mock PDF conversion
    const pdfHeader = Buffer.from('%PDF-1.4\n');
    const content = Buffer.isBuffer(document) ? document : Buffer.from(document);
    return Buffer.concat([pdfHeader, content]);
  }

  _convertToTxt(document) {
    // Mock text extraction
    if (Buffer.isBuffer(document)) {
      return Buffer.from(document.toString().replace(/<[^>]*>/g, ''));
    }
    return Buffer.from(document.replace(/<[^>]*>/g, ''));
  }

  _convertToHtml(document) {
    // Mock HTML conversion
    const content = Buffer.isBuffer(document) ? document.toString() : document;
    const html = `<!DOCTYPE html>
<html>
<head>
    <title>Converted Document</title>
</head>
<body>
    <pre>${content}</pre>
</body>
</html>`;
    return Buffer.from(html);
  }
}

module.exports = AdobeParser;
