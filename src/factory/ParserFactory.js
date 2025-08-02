const AdobeParser = require('../parsers/AdobeParser');
const GoogleParser = require('../parsers/GoogleParser');
const SharePointParser = require('../parsers/SharePointParser');

/**
 * Factory class for creating document parser instances
 */
class ParserFactory {
  static PARSER_TYPES = {
    ADOBE: 'adobe',
    GOOGLE: 'google',
    SHAREPOINT: 'sharepoint'
  };

  /**
   * Create a parser instance based on type
   * @param {string} type - Parser type (adobe, google, sharepoint)
   * @param {Object} config - Configuration object for the parser
   * @returns {DocumentParser} - Parser instance
   */
  static createParser(type, config = {}) {
    const parserType = type.toLowerCase();

    switch (parserType) {
      case ParserFactory.PARSER_TYPES.ADOBE:
        return new AdobeParser();
      
      case ParserFactory.PARSER_TYPES.GOOGLE:
        return new GoogleParser();
      
      case ParserFactory.PARSER_TYPES.SHAREPOINT:
        return new SharePointParser(config);
      
      default:
        throw new Error(`Unknown parser type: ${type}. Supported types: ${Object.values(ParserFactory.PARSER_TYPES).join(', ')}`);
    }
  }

  /**
   * Get all available parser types
   * @returns {string[]} - Array of available parser types
   */
  static getAvailableParserTypes() {
    return Object.values(ParserFactory.PARSER_TYPES);
  }

  /**
   * Get parser that can handle specific format conversion
   * @param {string} fromFormat - Source format
   * @param {string} toFormat - Target format
   * @returns {DocumentParser[]} - Array of parsers that can handle the conversion
   */
  static getParsersForConversion(fromFormat, toFormat) {
    const availableParsers = [];
    
    for (const type of Object.values(ParserFactory.PARSER_TYPES)) {
      try {
        const parser = ParserFactory.createParser(type);
        if (parser.canConvert(fromFormat, toFormat)) {
          availableParsers.push({
            type,
            parser
          });
        }
      } catch (error) {
        // Skip parsers that can't be instantiated (like incomplete SharePoint implementation)
        console.warn(`Could not instantiate ${type} parser:`, error.message);
      }
    }
    
    return availableParsers;
  }
}

module.exports = ParserFactory;
