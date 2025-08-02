const DocumentParser = require('../src/abstract/DocumentParser');

describe('DocumentParser Abstract Class', () => {
  test('should throw error when instantiated directly', () => {
    expect(() => new DocumentParser()).toThrow('DocumentParser is an abstract class and cannot be instantiated directly');
  });

  test('should throw error when abstract methods are called', () => {
    // Create a minimal implementation to test abstract methods
    class TestParser extends DocumentParser {
      constructor() {
        super();
      }
    }

    const parser = new TestParser();

    expect(() => parser.canConvert('pdf', 'html')).toThrow('canConvert method must be implemented by subclass');
    expect(() => parser.convert('document', 'pdf')).toThrow('convert method must be implemented by subclass');
    expect(() => parser.read('document')).toThrow('read method must be implemented by subclass');
    expect(() => parser.getSupportedInputFormats()).toThrow('getSupportedInputFormats method must be implemented by subclass');
    expect(() => parser.getSupportedOutputFormats()).toThrow('getSupportedOutputFormats method must be implemented by subclass');
  });

  test('should allow proper inheritance', () => {
    class ValidParser extends DocumentParser {
      canConvert() { return true; }
      async convert() { return Buffer.from('test'); }
      read() { return null; }
      getSupportedInputFormats() { return ['pdf']; }
      getSupportedOutputFormats() { return ['html']; }
    }

    expect(() => new ValidParser()).not.toThrow();
    const parser = new ValidParser();
    expect(parser).toBeInstanceOf(DocumentParser);
  });
});
