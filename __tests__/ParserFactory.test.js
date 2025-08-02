const ParserFactory = require('../src/factory/ParserFactory');
const AdobeParser = require('../src/parsers/AdobeParser');
const GoogleParser = require('../src/parsers/GoogleParser');
const SharePointParser = require('../src/parsers/SharePointParser');

describe('ParserFactory', () => {
  describe('createParser method', () => {
    test('should create Adobe parser', () => {
      const parser = ParserFactory.createParser('adobe');
      expect(parser).toBeInstanceOf(AdobeParser);
    });

    test('should create Google parser', () => {
      const parser = ParserFactory.createParser('google');
      expect(parser).toBeInstanceOf(GoogleParser);
    });

    test('should create SharePoint parser with config', () => {
      const config = {
        tenantId: 'test-tenant',
        clientId: 'test-client',
        siteUrl: 'https://test.sharepoint.com'
      };
      const parser = ParserFactory.createParser('sharepoint', config);
      expect(parser).toBeInstanceOf(SharePointParser);
      expect(parser.config.tenantId).toBe(config.tenantId);
    });

    test('should be case insensitive', () => {
      expect(ParserFactory.createParser('ADOBE')).toBeInstanceOf(AdobeParser);
      expect(ParserFactory.createParser('Google')).toBeInstanceOf(GoogleParser);
      expect(ParserFactory.createParser('SharePoint')).toBeInstanceOf(SharePointParser);
    });

    test('should throw error for unknown parser type', () => {
      expect(() => ParserFactory.createParser('unknown')).toThrow('Unknown parser type: unknown');
      expect(() => ParserFactory.createParser('pdf')).toThrow('Unknown parser type: pdf');
    });
  });

  describe('getAvailableParserTypes method', () => {
    test('should return all available parser types', () => {
      const types = ParserFactory.getAvailableParserTypes();
      expect(types).toEqual(['adobe', 'google', 'sharepoint']);
    });

    test('should return array', () => {
      const types = ParserFactory.getAvailableParserTypes();
      expect(Array.isArray(types)).toBe(true);
    });
  });

  describe('getParsersForConversion method', () => {
    test('should return parsers that can convert PDF to HTML', () => {
      const parsers = ParserFactory.getParsersForConversion('pdf', 'html');
      
      // Adobe parser should support this conversion
      expect(parsers.length).toBeGreaterThan(0);
      expect(parsers.some(p => p.type === 'adobe')).toBe(true);
    });

    test('should return parsers that can convert DOCX to PDF', () => {
      const parsers = ParserFactory.getParsersForConversion('docx', 'pdf');
      
      // Both Adobe and Google should support this
      expect(parsers.length).toBeGreaterThan(0);
      expect(parsers.some(p => p.type === 'adobe')).toBe(true);
      expect(parsers.some(p => p.type === 'google')).toBe(true);
    });

    test('should return empty array for unsupported conversions', () => {
      const parsers = ParserFactory.getParsersForConversion('xyz', 'abc');
      expect(parsers).toEqual([]);
    });

    test('should handle SharePoint parser gracefully when not implemented', () => {
      // SharePoint parser will throw errors since it's not implemented
      // Factory should handle this gracefully and continue with other parsers
      const parsers = ParserFactory.getParsersForConversion('pdf', 'html');
      
      // Should still return working parsers (Adobe)
      expect(parsers.length).toBeGreaterThan(0);
    });

    test('should return parser instances that can actually convert', () => {
      const parsers = ParserFactory.getParsersForConversion('pdf', 'html');
      
      for (const { parser } of parsers) {
        expect(parser.canConvert('pdf', 'html')).toBe(true);
      }
    });
  });

  describe('PARSER_TYPES constants', () => {
    test('should have correct parser type constants', () => {
      expect(ParserFactory.PARSER_TYPES.ADOBE).toBe('adobe');
      expect(ParserFactory.PARSER_TYPES.GOOGLE).toBe('google');
      expect(ParserFactory.PARSER_TYPES.SHAREPOINT).toBe('sharepoint');
    });

    test('should have all parser types defined', () => {
      const types = Object.values(ParserFactory.PARSER_TYPES);
      expect(types).toContain('adobe');
      expect(types).toContain('google');
      expect(types).toContain('sharepoint');
    });
  });

  describe('Integration Tests', () => {
    test('should create working parsers that can perform conversions', async () => {
      const adobeParser = ParserFactory.createParser('adobe');
      const googleParser = ParserFactory.createParser('google');
      
      const testDocument = Buffer.from('Test document content');
      
      // Test Adobe parser
      expect(adobeParser.canConvert('pdf', 'html')).toBe(true);
      const adobeResult = await adobeParser.convert(testDocument, 'html');
      expect(Buffer.isBuffer(adobeResult)).toBe(true);
      
      // Test Google parser
      expect(googleParser.canConvert('docx', 'pdf')).toBe(true);
      const googleResult = await googleParser.convert(testDocument, 'pdf');
      expect(Buffer.isBuffer(googleResult)).toBe(true);
    });

    test('should handle parser creation errors gracefully', () => {
      // Mock console.warn to avoid noise in test output
      const originalWarn = console.warn;
      console.warn = jest.fn();
      
      // This should not throw, even if SharePoint parser has issues
      const parsers = ParserFactory.getParsersForConversion('docx', 'pdf');
      
      // Should still return working parsers
      expect(Array.isArray(parsers)).toBe(true);
      
      // Restore console.warn
      console.warn = originalWarn;
    });
  });

  // TODO: Candidate can add more tests
  describe('CANDIDATE TODO: Additional Tests', () => {
    /*
    TODO: Candidate can add tests for:
    
    1. Performance testing:
       - Test factory performance with many parser creations
       - Test concurrent parser creation
    
    2. Memory management:
       - Test that parsers are properly garbage collected
       - Test factory doesn't leak memory
    
    3. Configuration handling:
       - Test different configuration scenarios
       - Test configuration validation
    
    4. Error scenarios:
       - Test factory behavior with corrupted parser classes
       - Test factory with missing dependencies
    
    5. Extension scenarios:
       - Test adding new parser types
       - Test factory extensibility
    */
  });
});

/*
CANDIDATE TASKS:
1. Run the existing tests to understand the factory behavior
2. Add comprehensive tests for edge cases
3. Test the factory with the SharePoint parser after implementation
4. Add performance and stress tests
5. Consider testing factory extensibility for future parser types
*/
