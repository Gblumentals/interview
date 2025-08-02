const DocumentParser = require('../abstract/DocumentParser');
const { Readable } = require('stream');

/**
 * Google Document Parser Implementation
 * 
 * This implementation simulates Google Docs API integration
 * for document format conversion.
 */
class GoogleParser extends DocumentParser {
  constructor() {
    super();
    this.supportedInputFormats = ['gdoc', 'gsheet', 'gslide', 'docx', 'xlsx', 'pptx', 'txt'];
    this.supportedOutputFormats = ['pdf', 'docx', 'txt', 'html', 'odt', 'rtf'];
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

    // Simulate Google API processing time
    await this._simulateGoogleApiCall();

    switch (format) {
      case 'pdf':
        return this._convertToPdf(document);
      case 'docx':
        return this._convertToDocx(document);
      case 'txt':
        return this._convertToTxt(document);
      case 'html':
        return this._convertToHtml(document);
      case 'odt':
        return this._convertToOdt(document);
      case 'rtf':
        return this._convertToRtf(document);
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
  async _simulateGoogleApiCall() {
    return new Promise(resolve => setTimeout(resolve, 200));
  }

  _convertToPdf(document) {
    const pdfHeader = Buffer.from('%PDF-1.4\n% Google Drive Export\n');
    const content = Buffer.isBuffer(document) ? document : Buffer.from(document);
    return Buffer.concat([pdfHeader, content]);
  }

  _convertToDocx(document) {
    const docxHeader = Buffer.from('PK\x03\x04'); // ZIP file signature for DOCX
    const content = Buffer.isBuffer(document) ? document : Buffer.from(document);
    return Buffer.concat([docxHeader, content]);
  }

  _convertToTxt(document) {
    if (Buffer.isBuffer(document)) {
      return Buffer.from(document.toString().replace(/<[^>]*>/g, '').trim());
    }
    return Buffer.from(document.replace(/<[^>]*>/g, '').trim());
  }

  _convertToHtml(document) {
    const content = Buffer.isBuffer(document) ? document.toString() : document;
    const html = `<!DOCTYPE html>
<html>
<head>
    <title>Google Docs Export</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .google-docs { line-height: 1.6; }
    </style>
</head>
<body>
    <div class="google-docs">
        <pre>${content}</pre>
    </div>
</body>
</html>`;
    return Buffer.from(html);
  }

  _convertToOdt(document) {
    const odtHeader = Buffer.from('PK\x03\x04'); // ZIP signature for ODT
    const content = Buffer.isBuffer(document) ? document : Buffer.from(document);
    return Buffer.concat([odtHeader, Buffer.from('ODT_CONTENT:'), content]);
  }

  _convertToRtf(document) {
    const content = Buffer.isBuffer(document) ? document.toString() : document;
    const rtf = `{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Times New Roman;}}\\f0\\fs24 ${content}}`;
    return Buffer.from(rtf);
  }
}

module.exports = GoogleParser;
