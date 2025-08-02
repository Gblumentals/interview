const AdobeParser = require('../src/parsers/AdobeParser');
const { Readable } = require('stream');

describe('AdobeParser', () => {
  let parser;

  beforeEach(() => {
    parser = new AdobeParser();
  });

  describe('Constructor and Basic Properties', () => {
    test('should create instance without errors', () => {
      expect(parser).toBeInstanceOf(AdobeParser);
    });

    test('should return correct supported input formats', () => {
      const inputFormats = parser.getSupportedInputFormats();
      expect(inputFormats).toEqual(['pdf', 'docx', 'txt']);
    });

    test('should return correct supported output formats', () => {
      const outputFormats = parser.getSupportedOutputFormats();
      expect(outputFormats).toEqual(['pdf', 'docx', 'txt', 'html']);
    });
  });

  describe('canConvert method', () => {
    test('should return true for supported format combinations', () => {
      expect(parser.canConvert('pdf', 'html')).toBe(true);
      expect(parser.canConvert('docx', 'pdf')).toBe(true);
      expect(parser.canConvert('txt', 'html')).toBe(true);
    });

    test('should return false for unsupported input formats', () => {
      expect(parser.canConvert('xlsx', 'pdf')).toBe(false);
      expect(parser.canConvert('pptx', 'html')).toBe(false);
    });

    test('should return false for unsupported output formats', () => {
      expect(parser.canConvert('pdf', 'xlsx')).toBe(false);
      expect(parser.canConvert('docx', 'pptx')).toBe(false);
    });

    test('should be case insensitive', () => {
      expect(parser.canConvert('PDF', 'HTML')).toBe(true);
      expect(parser.canConvert('Docx', 'Pdf')).toBe(true);
    });
  });

  describe('convert method', () => {
    const sampleDocument = Buffer.from('Sample document content');
    const sampleText = 'Sample document content';

    test('should convert to PDF format', async () => {
      const result = await parser.convert(sampleDocument, 'pdf');
      
      expect(Buffer.isBuffer(result)).toBe(true);
      expect(result.toString()).toContain('%PDF-1.4');
    });

    test('should convert to HTML format', async () => {
      const result = await parser.convert(sampleDocument, 'html');
      
      expect(Buffer.isBuffer(result)).toBe(true);
      const htmlContent = result.toString();
      expect(htmlContent).toContain('<!DOCTYPE html>');
      expect(htmlContent).toContain('<title>Converted Document</title>');
      expect(htmlContent).toContain('Sample document content');
    });

    test('should convert to TXT format', async () => {
      const htmlDocument = Buffer.from('<p>Sample <b>document</b> content</p>');
      const result = await parser.convert(htmlDocument, 'txt');
      
      expect(Buffer.isBuffer(result)).toBe(true);
      expect(result.toString()).toBe('Sample document content');
    });

    // THIS TEST WILL REVEAL THE BUG - candidate should spot this
    test('should convert to DOCX format', async () => {
      const result = await parser.convert(sampleDocument, 'docx');
      
      expect(Buffer.isBuffer(result)).toBe(true);
      
      // BUG: This test will fail because AdobeParser returns original content
      // instead of converting to DOCX format
      // The candidate should identify this issue
      const resultString = result.toString();
      
      // This assertion will fail, revealing the bug
      expect(resultString).not.toBe('Sample document content');
      
      // A proper DOCX conversion should add DOCX headers/structure
      // But the current implementation just returns the original content
    });

    test('should handle string input', async () => {
      const result = await parser.convert(sampleText, 'pdf');
      
      expect(Buffer.isBuffer(result)).toBe(true);
      expect(result.toString()).toContain('%PDF-1.4');
    });

    test('should throw error for unsupported output format', async () => {
      await expect(parser.convert(sampleDocument, 'xlsx'))
        .rejects.toThrow('Unsupported output format: xlsx');
    });

    test('should have processing delay (simulate Adobe API)', async () => {
      const startTime = Date.now();
      await parser.convert(sampleDocument, 'pdf');
      const endTime = Date.now();
      
      // Should take at least 100ms due to simulated processing delay
      expect(endTime - startTime).toBeGreaterThanOrEqual(100);
    });
  });

  describe('read method', () => {
    test('should return readable stream for Buffer input', () => {
      const document = Buffer.from('Test content');
      const stream = parser.read(document);
      
      expect(stream).toBeInstanceOf(Readable);
    });

    test('should return readable stream for string input', () => {
      const document = 'Test content';
      const stream = parser.read(document);
      
      expect(stream).toBeInstanceOf(Readable);
    });

    test('should throw error for invalid input', () => {
      expect(() => parser.read(123)).toThrow('Document must be a Buffer or string');
      expect(() => parser.read(null)).toThrow('Document must be a Buffer or string');
      expect(() => parser.read({})).toThrow('Document must be a Buffer or string');
    });

    test('should create stream that can be read', (done) => {
      const testContent = 'Test stream content';
      const stream = parser.read(testContent);
      
      let data = '';
      stream.on('data', (chunk) => {
        data += chunk.toString();
      });
      
      stream.on('end', () => {
        expect(data).toBe(testContent);
        done();
      });
    });
  });

  describe('Edge Cases and Error Handling', () => {
    test('should handle empty document', async () => {
      const emptyDoc = Buffer.from('');
      const result = await parser.convert(emptyDoc, 'pdf');
      
      expect(Buffer.isBuffer(result)).toBe(true);
      expect(result.toString()).toContain('%PDF-1.4');
    });

    test('should handle large documents', async () => {
      const largeDoc = Buffer.from('x'.repeat(10000));
      const result = await parser.convert(largeDoc, 'html');
      
      expect(Buffer.isBuffer(result)).toBe(true);
      expect(result.length).toBeGreaterThan(largeDoc.length);
    });
  });
});

/*
INTERVIEW NOTES FOR CANDIDATE:

The AdobeParser.test.js contains a test that will FAIL, revealing a bug in the implementation.

BUG LOCATION: AdobeParser.js, line ~35 in the convert method, case 'docx':
ISSUE: The DOCX conversion returns the original document content instead of converting it to DOCX format.

EXPECTED BEHAVIOR: 
- DOCX conversion should add proper DOCX file structure/headers
- Should not just return the original content unchanged

CANDIDATE TASK:
1. Run the tests and identify which test fails
2. Analyze the failing test to understand what's wrong
3. Fix the bug in AdobeParser.js
4. Ensure all tests pass after the fix

This simulates a real-world scenario where a candidate needs to:
- Debug failing tests
- Understand expected vs actual behavior
- Implement a proper fix
- Verify the fix works
*/
