const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Document = require('../models/Document');
const Message = require('../models/Message');
const { authMiddleware } = require('./auth');

// Setup multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 } // 20MB
});

// @route   POST api/documents/upload
// @desc    Upload a document & trigger mock analysis
router.post('/upload', authMiddleware, upload.single('document'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  const { language = 'en' } = req.body;

  try {
    const doc = new Document({
      userId: req.user.id,
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      status: 'processing',
      language
    });

    await doc.save();

    // Kick off a simulated async analysis process (completed in 10 seconds)
    setTimeout(async () => {
      try {
        const finishedDoc = await Document.findById(doc._id);
        if (!finishedDoc) return;

        // Generate customized mock results based on the filename
        const nameLower = finishedDoc.originalName.toLowerCase();
        let analysis = {
          title: 'Legal Notice / Mutual NDA',
          date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
          summary: [
            'This is a standard Mutual Non-Disclosure Agreement (NDA) between LegalMitra and its partner.',
            'It governs the sharing and protection of confidential business and technology information.',
            'The agreement requires both parties to maintain strict confidentiality of proprietary data.'
          ],
          risks: [
            {
              title: 'Confidentiality Term',
              description: 'Confidentiality obligations survive for 5 years after the agreement terminates.',
              dueDate: '5 Years post-term'
            },
            {
              title: 'Governing Law Jurisdiction',
              description: 'Disputes are governed under the courts of Mumbai, India, which might require travel for resolution.',
              dueDate: 'Immediate'
            }
          ],
          actionSteps: [
            {
              stepNumber: 1,
              title: 'Identify Confidential Info',
              description: 'Ensure all shared confidential materials are clearly marked with a "Confidential" label.',
              actionText: 'Download Labels'
            },
            {
              stepNumber: 2,
              title: 'Review Exclusions',
              description: 'Confirm that standard exclusions (such as information already in the public domain) are accurately listed in Section 3.',
              actionText: 'Review Section 3'
            },
            {
              stepNumber: 3,
              title: 'Obtain Signatures',
              description: 'Ensure both company representatives sign and exchange execution copies.',
              actionText: 'Send for Signature'
            }
          ]
        };

        if (nameLower.includes('tax') || nameLower.includes('property') || nameLower.includes('notice')) {
          analysis = {
            title: 'Property Tax Assessment Notice',
            date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
            summary: [
              'This is your annual property tax assessment from the county. They have evaluated your property value and determined the taxes owed for the upcoming year.',
              'The total amount due is $4,250.00. You have the option to pay this in full now, or set up a two-part installment plan.',
              'If you disagree with the assessed value of your home, you have 30 days to file a formal appeal.'
            ],
            risks: [
              {
                title: 'Due Date: November 15',
                description: 'Failure to pay the first installment by November 15 will result in an immediate 10% penalty fee.',
                dueDate: 'Nov 15'
              },
              {
                title: 'Risk of Property Lien',
                description: 'The county holds the right to file a property lien if taxes remain unpaid for 6 consecutive months.',
                dueDate: '6 Months Unpaid'
              }
            ],
            actionSteps: [
              {
                stepNumber: 1,
                title: 'Review the Assessed Value',
                description: 'Check if the property value listed ($350,000) seems accurate based on recent neighborhood sales.',
                actionText: 'Check Property Value'
              },
              {
                stepNumber: 2,
                title: 'Decide on Payment Method',
                description: 'Choose between paying in full by November 15 or setting up installments on the county portal.',
                actionText: 'Pay Online Now'
              },
              {
                stepNumber: 3,
                title: 'File an Appeal (Optional)',
                description: 'If you disagree with the value, gather comparative market data and submit Form PT-100 by November 30.',
                actionText: 'File Appeal Form'
              }
            ]
          };
        } else if (nameLower.includes('rental') || nameLower.includes('lease') || nameLower.includes('tenant') || nameLower.includes('rent')) {
          analysis = {
            title: 'Residential Lease Agreement',
            date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
            summary: [
              'This is a 12-month residential lease agreement between Metro Housing Group LLC and Alex Rivera for 123 Park Street.',
              'Monthly rent is $3,200, with a security deposit of $4,800 due prior to key handover.',
              'The lease outlines the tenant\'s maintenance duties and landlord access guidelines.'
            ],
            risks: [
              {
                title: 'Early Termination Penalty',
                description: 'Relocation Exit Fee is equivalent to 2 months rent, requiring a 60-day written notice.',
                dueDate: '60 Days Notice'
              },
              {
                title: 'Late Fee Penalty',
                description: 'A late fee of 5% of monthly rent is assessed for payments received after the 5th of each month.',
                dueDate: 'Monthly 5th'
              }
            ],
            actionSteps: [
              {
                stepNumber: 1,
                title: 'Set up Rent Payment',
                description: 'Configure a monthly automated bank transfer to ensure rent is paid by the 1st of each month.',
                actionText: 'Link Bank Account'
              },
              {
                stepNumber: 2,
                title: 'Document Move-in Condition',
                description: 'Take detailed photos of all rooms within 48 hours of move-in and email them to the landlord to protect your deposit.',
                actionText: 'Upload Photos'
              },
              {
                stepNumber: 3,
                title: 'Utilities Transfer',
                description: 'Transfer electric and water accounts to your name before the lease start date.',
                actionText: 'View Utilities Info'
              }
            ]
          };
        }

        finishedDoc.status = 'completed';
        finishedDoc.analysisResults = analysis;
        await finishedDoc.save();

        // Seed initial message from AI
        const initialAiMsg = new Message({
          documentId: finishedDoc._id,
          role: 'assistant',
          content: `Hello! I've completed the analysis of your document: **${finishedDoc.originalName}**. I've identified it as a **${analysis.title}**. You can review the summary, key action steps, and risks on the left dashboard, or ask me any questions here in the chat. How can I help you today?`
        });
        await initialAiMsg.save();

      } catch (err) {
        console.error('Async analysis simulation error:', err);
      }
    }, 10000);

    res.status(202).json({
      message: 'Upload successful, analysis in progress',
      documentId: doc._id
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error during upload' });
  }
});

// @route   GET api/documents/
// @desc    Get all documents for user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const docs = await Document.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(docs);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/documents/:id
// @desc    Get document status & results
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    if (doc.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    res.json(doc);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
