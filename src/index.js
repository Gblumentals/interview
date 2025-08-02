const ParserFactory = require('./factory/ParserFactory');

/**
 * Document Parser Demo
 * 
 * This demonstrates the usage of different document parser implementations.
 * Run this file to see examples of how the parsers work.
 */
async function demonstrateParsers() {
  console.log('=== Document Parser Demo ===\n');

  // Sample document content
  const sampleDocument = Buffer.from('This is a sample document content for testing.');

  // Test Adobe Parser
  console.log('1. Testing Adobe Parser:');
  try {
    const adobeParser = ParserFactory.createParser('adobe');
    console.log('   Supported input formats:', adobeParser.getSupportedInputFormats());
    console.log('   Supported output formats:', adobeParser.getSupportedOutputFormats());
    
    // Test conversion capabilities
    console.log('   Can convert PDF to HTML:', adobeParser.canConvert('pdf', 'html'));
    console.log('   Can convert DOCX to PDF:', adobeParser.canConvert('docx', 'pdf'));
    
    // Test actual conversion
    const convertedToPdf = await adobeParser.convert(sampleDocument, 'pdf');
    console.log('   Converted to PDF, size:', convertedToPdf.length, 'bytes');
    
    // Test the buggy DOCX conversion (candidate should spot this)
    const convertedToDocx = await adobeParser.convert(sampleDocument, 'docx');
    console.log('   Converted to DOCX, size:', convertedToDocx.length, 'bytes');
    console.log('   ⚠️  BUG: DOCX conversion returns original content instead of converting!');
    
  } catch (error) {
    console.error('   Error with Adobe Parser:', error.message);
  }

  console.log('\n2. Testing Google Parser:');
  try {
    const googleParser = ParserFactory.createParser('google');
    console.log('   Supported input formats:', googleParser.getSupportedInputFormats());
    console.log('   Supported output formats:', googleParser.getSupportedOutputFormats());
    
    // Test conversion
    const convertedToHtml = await googleParser.convert(sampleDocument, 'html');
    console.log('   Converted to HTML, size:', convertedToHtml.length, 'bytes');
    
    // Test stream reading
    const stream = googleParser.read(sampleDocument);
    console.log('   Created readable stream:', stream.constructor.name);
    
  } catch (error) {
    console.error('   Error with Google Parser:', error.message);
  }
}

// Run the demo if this file is executed directly
if (require.main === module) {
  demonstrateParsers().catch(console.error);
}

module.exports = {
  ParserFactory,
  demonstrateParsers
};
