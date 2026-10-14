const { z } = require('zod');

/**
 * Higher-order middleware to validate incoming request data against a Zod schema.
 * Supports validating req.body, req.params, and req.query.
 */
const validate = (schema) => (req, res, next) => {
  try {
    const dataToValidate = {};
    if (schema.body) dataToValidate.body = req.body;
    if (schema.params) dataToValidate.params = req.params;
    if (schema.query) dataToValidate.query = req.query;

    const parsed = z.object(schema).parse(dataToValidate);

    // Reassign sanitized/parsed values
    if (parsed.body) req.body = parsed.body;
    if (parsed.params) req.params = parsed.params;
    if (parsed.query) req.query = parsed.query;

    next();
  } catch (err) {
    if (err instanceof z.ZodError) {
      const firstIssue = err.issues[0];
      const fieldPath = firstIssue?.path ? firstIssue.path.filter(p => p !== 'body' && p !== 'params' && p !== 'query').join('.') : '';
      const formattedMessage = fieldPath ? `${fieldPath}: ${firstIssue.message}` : (firstIssue?.message || 'Invalid request payload');

      return res.status(400).json({
        success: false,
        message: formattedMessage,
        code: 'VALIDATION_ERROR',
        errors: err.issues.map((issue) => ({
          field: issue.path.filter(p => p !== 'body' && p !== 'params' && p !== 'query').join('.'),
          message: issue.message
        }))
      });
    }
    next(err);
  }
};

// ── Validation Schemas ──────────────────────────────────────────────

const registerSchema = {
  body: z.object({
    name: z.string().trim().min(1, 'Full name is required'),
    username: z.string().trim().min(2, 'Username must be at least 2 characters').optional(),
    email: z.string().trim().email('Please provide a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters long')
  })
};

const loginSchema = {
  body: z.object({
    email: z.string().trim().email('Please provide a valid email address'),
    password: z.string().min(1, 'Password is required')
  })
};

const objectIdParamSchema = {
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid document ID format')
  })
};

const documentIdParamSchema = {
  params: z.object({
    documentId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid document ID format')
  })
};

const uploadDocumentSchema = {
  body: z.object({
    documentType: z.enum([
      'loan_agreement',
      'rental_agreement',
      'employment_contract',
      'insurance_policy',
      'government_notice',
      'land_agreement',
      'gst_notice',
      'property_tax_notice',
      'court_notice',
      'business_contract',
      'other'
    ]).optional().default('other'),
    language: z.enum([
      'English',
      'Hindi',
      'Gujarati',
      'Marathi',
      'en',
      'hi',
      'gu',
      'mr'
    ]).optional().default('English')
  })
};

const chatMessageSchema = {
  body: z.object({
    documentId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid document ID format'),
    content: z.string().trim().min(1).optional(),
    message: z.string().trim().min(1).optional(),
    question: z.string().trim().min(1).optional()
  }).refine((data) => !!(data.content || data.message || data.question), {
    message: 'Message content is required'
  })
};

module.exports = {
  validate,
  registerSchema,
  loginSchema,
  objectIdParamSchema,
  documentIdParamSchema,
  uploadDocumentSchema,
  chatMessageSchema
};
