const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const Document = require('../models/Document');
const { authMiddleware } = require('./auth');

// @route   GET api/chat/history/:documentId
// @desc    Get chat message history for a document
router.get('/history/:documentId', authMiddleware, async (req, res) => {
  try {
    const messages = await Message.find({ documentId: req.params.documentId }).sort({ timestamp: 1 });
    res.json(messages);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/chat/message
// @desc    Send a message & receive simulated AI reply
router.post('/message', authMiddleware, async (req, res) => {
  const { documentId, content } = req.body;

  if (!content || !documentId) {
    return res.status(400).json({ message: 'Document ID and content are required' });
  }

  try {
    const doc = await Document.findById(documentId);
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    // Save user's message
    const userMsg = new Message({
      documentId,
      role: 'user',
      content
    });
    await userMsg.save();

    // Prepare simulated AI response
    let responseText = "I've reviewed your question. Could you clarify what specific section of the document you're referring to?";
    const contentLower = content.toLowerCase();
    const docType = doc.analysisResults ? doc.analysisResults.title.toLowerCase() : '';

    if (docType.includes('tax')) {
      if (contentLower.includes('due') || contentLower.includes('date') || contentLower.includes('when')) {
        responseText = "According to your Property Tax Notice, the payment deadline is **November 15**. Please make sure to submit your payment by this date to avoid an automatic 10% penalty fee.";
      } else if (contentLower.includes('appeal') || contentLower.includes('disagree') || contentLower.includes('value')) {
        responseText = "If you disagree with the assessed value of $350,000, you have 30 days to file a formal appeal. You must submit **Form PT-100** to the county office along with recent market appraisals or comps showing lower values in your area.";
      } else if (contentLower.includes('lien') || contentLower.includes('unpaid') || contentLower.includes('penalty')) {
        responseText = "If unpaid, a 10% penalty fee is applied immediately after November 15. Furthermore, the county can file a **tax lien** against the property if taxes remain outstanding for 6 consecutive months, which can affect your credit and property ownership.";
      } else if (contentLower.includes('how much') || contentLower.includes('amount') || contentLower.includes('total') || contentLower.includes('pay')) {
        responseText = "The total amount due is **$4,250.00**. You can pay it in full online on the county portal or elect to pay in two installments (the first half due by Nov 15th, and the second due next April).";
      } else {
        responseText = "I see your question about the tax assessment. This Property Tax Assessment Notice evaluates your land and building value at $350,000, yielding a tax bill of $4,250.00. Let me know if you need help with payment options or filing appeals.";
      }
    } else if (docType.includes('lease') || docType.includes('rental') || docType.includes('tenant')) {
      if (contentLower.includes('terminate') || contentLower.includes('early') || contentLower.includes('break') || contentLower.includes('relocate')) {
        responseText = "Under **Section 14.2**, breaking the lease early requires a written notice of at least **60 days** and a **Relocation Exit Fee** equivalent to **2 months of rent ($6,400)**. Job relocation is not listed as an automatic waiver event, so these penalties would apply.";
      } else if (contentLower.includes('late') || contentLower.includes('grace') || contentLower.includes('fee')) {
        responseText = "Rent is due on the **1st of the month**. There is a grace period until the **5th**, after which a late fee of **5% of the rent ($160)** will be automatically applied to your account.";
      } else if (contentLower.includes('deposit') || contentLower.includes('security') || contentLower.includes('refund')) {
        responseText = "Your security deposit is **$4,800**. It is held by Metro Housing Group LLC and must be returned within the legal timeframe (usually 21 days after move-out) minus any deductions for damages beyond standard wear and tear. Make sure to photograph the apartment on day 1 to protect this deposit.";
      } else if (contentLower.includes('maintenance') || contentLower.includes('repair') || contentLower.includes('fix')) {
        responseText = "The lease details that the tenant is responsible for minor maintenance (replacing lightbulbs, keeping patios clean) and reporting major repairs immediately to the landlord. Landlords must give 24-hour notice before entering for non-emergencies.";
      } else {
        responseText = "Regarding your Residential Lease at 123 Park Street: the rent is $3,200/month and the deposit is $4,800. Let me know if you want to clarify termination clauses, utility setup, or late fees.";
      }
    } else {
      if (contentLower.includes('confidential') || contentLower.includes('secrets')) {
        responseText = "Under the terms of this Mutual NDA, all confidential information shared between the parties must be clearly marked 'Confidential' at the time of disclosure to ensure it is protected under the 5-year post-term survival clause.";
      } else if (contentLower.includes('court') || contentLower.includes('dispute') || contentLower.includes('law')) {
        responseText = "This NDA specifies that the governing law is that of India, and the courts of **Mumbai, India** hold exclusive jurisdiction over any disputes arising from this agreement.";
      } else if (contentLower.includes('sign') || contentLower.includes('signature')) {
        responseText = "Both parties need to sign the document for it to take effect. It is recommended to sign using an e-signature platform and keep a fully countersigned copy for your archives.";
      }
    }

    // Save AI's response after a slight delay
    const aiMsg = new Message({
      documentId,
      role: 'assistant',
      content: responseText
    });
    await aiMsg.save();

    res.json({
      userMsg,
      aiMsg
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
