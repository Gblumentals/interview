const GoogleParser = require('../src/parsers/GoogleParser');
const { Readable } = require('stream');

describe('GoogleParser', () => {
  let parser;

  beforeEach(() => {
    parser = new GoogleParser();
  });

  describe('Constructor and Basic Properties', () => {
    test('should create instance without errors', () => {
      expect(parser).toBeInstanceOf(GoogleParser);
    });

    test('should return correct supported input formats', () => {
      const inputFormats = parser.getSupportedInputFormats();
      expect(inputFormats).toEqual(['gdoc', 'gsheet', 'gslide', 'docx', 'xlsx', 'pptx', 'txt']);
    });

    test('should return correct supported output formats', () => {
      const outputFormats = parser.getSupportedOutputFormats();
      expect(outputFormats).toEqual(['pdf', 'docx', 'txt', 'html', 'odt', 'rtf']);
    });
  });

  describe('canConvert method', () => {
    test('should return true for supported format combinations', () => {
      expect(parser.canConvert('gdoc', 'pdf')).toBe(true);
      expect(parser.canConvert('docx', 'html')).toBe(true);
      expect(parser.canConvert('txt', 'odt')).toBe(true);
    });

    test('should return false for unsupported combinations', () => {
      expect(parser.canConvert('pdf', 'gdoc')).toBe(false);
      expect(parser.canConvert('docx', 'xlsx')).toBe(false);
    });

    test('should be case insensitive', () => {
      expect(parser.canConvert('GDOC', 'PDF')).toBe(true);
      expect(parser.canConvert('Docx', 'Html')).toBe(true);
    });
  });

  describe('convert method', () => {
    const sampleDocument = Buffer.from('Sample Google document content');

    test('should convert to PDF format', async () => {
      const result = await parser.convert(sampleDocument, 'pdf');
      
      expect(Buffer.isBuffer(result)).toBe(true);
      expect(result.toString()).toContain('%PDF-1.4');
      expect(result.toString()).toContain('Google Drive Export');
    });

    test('should convert to DOCX format', async () => {
      const result = await parser.convert(sampleDocument, 'docx');
      
      expect(Buffer.isBuffer(result)).toBe(true);
      // DOCX files start with ZIP signature
      expect(result.toString('hex').substring(0, 8)).toBe('504b0304');
    });

    test('should convert to HTML format', async () => {
      const result = await parser.convert(sampleDocument, 'html');
      
      expect(Buffer.isBuffer(result)).toBe(true);
      const htmlContent = result.toString();
      expect(htmlContent).toContain('Google Docs Export');
      expect(htmlContent).toContain('google-docs');
    });

    test('should convert to RTF format', async () => {
      const result = await parser.convert(sampleDocument, 'rtf');
      
      expect(Buffer.isBuffer(result)).toBe(true);
      const rtfContent = result.toString();
      expect(rtfContent).toMatch(/^{\\rtf1/);
    });

    test('should have Google API processing delay', async () => {
      const startTime = Date.now();
      await parser.convert(sampleDocument, 'pdf');
      const endTime = Date.now();
      
      // Should take at least 200ms due to simulated Google API delay
      expect(endTime - startTime).toBeGreaterThanOrEqual(200);
    });

    test('should throw error for unsupported output format', async () => {
      await expect(parser.convert(sampleDocument, 'xlsx'))
        .rejects.toThrow('Unsupported output format: xlsx');
    });
  });

  describe('read method', () => {
    test('should return readable stream', () => {
      const document = Buffer.from('Test content');
      const stream = parser.read(document);
      
      expect(stream).toBeInstanceOf(Readable);
    });

    test('should handle string input', () => {
      const stream = parser.read('Test string');
      expect(stream).toBeInstanceOf(Readable);
    });

    test('should throw error for invalid input', () => {
      expect(() => parser.read(null)).toThrow('Document must be a Buffer or string');
    });
  });


});

