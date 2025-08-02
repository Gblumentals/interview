require('dotenv').config();
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs').promises;
const { ParserFactory } = require('./src/index');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.',
    retryAfter: '15 minutes'
  }
});

app.use('/api/', limiter);

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB default
  },
  fileFilter: (req, file, cb) => {
    // Allow common document formats
    const allowedMimes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'text/plain',
      'text/html',
      'application/vnd.oasis.opendocument.text',
      'application/rtf'
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type'), false);
    }
  }
});

// Routes

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Get available parsers and their capabilities
app.get('/api/parsers', (req, res) => {
  try {
    const availableTypes = ParserFactory.getAvailableParserTypes();
    const parsersInfo = {};
    
    availableTypes.forEach(type => {
      try {
        const parser = ParserFactory.createParser(type);
        parsersInfo[type] = {
          supportedInputFormats: parser.getSupportedInputFormats(),
          supportedOutputFormats: parser.getSupportedOutputFormats()
        };
      } catch (error) {
        parsersInfo[type] = {
          error: error.message,
          supportedInputFormats: [],
          supportedOutputFormats: []
        };
      }
    });
    
    res.json({
      availableParsers: availableTypes,
      parsersInfo
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get parser information',
      message: error.message
    });
  }
});

// Get parsers that can handle a specific conversion
app.get('/api/parsers/conversion/:fromFormat/:toFormat', (req, res) => {
  try {
    const { fromFormat, toFormat } = req.params;
    const availableParsers = ParserFactory.getParsersForConversion(fromFormat, toFormat);
    
    res.json({
      fromFormat,
      toFormat,
      availableParsers: availableParsers.map(parser => ({
        type: parser.type,
        canConvert: parser.canConvert(fromFormat, toFormat)
      }))
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get conversion information',
      message: error.message
    });
  }
});

// Convert document
app.post('/api/convert', upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'No file uploaded',
        message: 'Please provide a document file to convert'
      });
    }

    const { toFormat, parserType } = req.body;
    
    if (!toFormat) {
      return res.status(400).json({
        error: 'Missing target format',
        message: 'Please specify the target format (toFormat)'
      });
    }

    // Determine input format from file extension or mime type
    const fileExtension = path.extname(req.file.originalname).toLowerCase().substring(1);
    const fromFormat = fileExtension || 'unknown';

    let parser;
    
    if (parserType) {
      // Use specific parser if requested
      try {
        parser = ParserFactory.createParser(parserType);
        if (!parser.canConvert(fromFormat, toFormat)) {
          return res.status(400).json({
            error: 'Conversion not supported',
            message: `${parserType} parser cannot convert from ${fromFormat} to ${toFormat}`
          });
        }
      } catch (error) {
        return res.status(400).json({
          error: 'Invalid parser type',
          message: error.message
        });
      }
    } else {
      // Find suitable parser automatically
      const availableParsers = ParserFactory.getParsersForConversion(fromFormat, toFormat);
      
      if (availableParsers.length === 0) {
        return res.status(400).json({
          error: 'No suitable parser found',
          message: `No parser available for converting ${fromFormat} to ${toFormat}`
        });
      }
      
      // Use the first available parser
      parser = availableParsers[0];
    }

    // Perform conversion
    const convertedDocument = await parser.convert(req.file.buffer, toFormat);
    
    // Set appropriate headers
    const filename = `${path.parse(req.file.originalname).name}.${toFormat}`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', getContentType(toFormat));
    
    // Send converted document
    res.send(convertedDocument);
    
  } catch (error) {
    console.error('Conversion error:', error);
    res.status(500).json({
      error: 'Conversion failed',
      message: error.message
    });
  }
});

// Convert document and return metadata
app.post('/api/convert/info', upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'No file uploaded',
        message: 'Please provide a document file to convert'
      });
    }

    const { toFormat, parserType } = req.body;
    
    if (!toFormat) {
      return res.status(400).json({
        error: 'Missing target format',
        message: 'Please specify the target format (toFormat)'
      });
    }

    const fileExtension = path.extname(req.file.originalname).toLowerCase().substring(1);
    const fromFormat = fileExtension || 'unknown';

    let parser;
    
    if (parserType) {
      parser = ParserFactory.createParser(parserType);
    } else {
      const availableParsers = ParserFactory.getParsersForConversion(fromFormat, toFormat);
      if (availableParsers.length === 0) {
        return res.status(400).json({
          error: 'No suitable parser found',
          message: `No parser available for converting ${fromFormat} to ${toFormat}`
        });
      }
      parser = availableParsers[0];
    }

    const startTime = Date.now();
    const convertedDocument = await parser.convert(req.file.buffer, toFormat);
    const endTime = Date.now();
    
    res.json({
      success: true,
      originalFile: {
        name: req.file.originalname,
        size: req.file.size,
        format: fromFormat,
        mimeType: req.file.mimetype
      },
      convertedFile: {
        format: toFormat,
        size: convertedDocument.length,
        mimeType: getContentType(toFormat)
      },
      conversion: {
        parserUsed: parser.constructor.name,
        processingTimeMs: endTime - startTime,
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Conversion info error:', error);
    res.status(500).json({
      error: 'Conversion failed',
      message: error.message
    });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'File too large',
        message: `File size exceeds the limit of ${process.env.MAX_FILE_SIZE || '10MB'}`
      });
    }
  }
  
  res.status(500).json({
    error: 'Internal server error',
    message: error.message
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: 'The requested endpoint does not exist'
  });
});

// Helper function to get content type based on format
function getContentType(format) {
  const contentTypes = {
    'pdf': 'application/pdf',
    'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'doc': 'application/msword',
    'txt': 'text/plain',
    'html': 'text/html',
    'odt': 'application/vnd.oasis.opendocument.text',
    'rtf': 'application/rtf'
  };
  
  return contentTypes[format.toLowerCase()] || 'application/octet-stream';
}

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Document Parser Server running on port ${PORT}`);
  console.log(`📚 API Documentation:`);
  console.log(`   GET  /health - Health check`);
  console.log(`   GET  /api/parsers - List available parsers`);
  console.log(`   GET  /api/parsers/conversion/:from/:to - Check conversion support`);
  console.log(`   POST /api/convert - Convert document`);
  console.log(`   POST /api/convert/info - Convert document and return metadata`);
  console.log(`\n💡 Example usage:`);
  console.log(`   curl -X POST -F "document=@test.pdf" -F "toFormat=html" http://localhost:${PORT}/api/convert`);
  console.log(`\n⚠️  Note: SharePoint parser requires additional configuration in .env file`);
});

module.exports = app;
