const Message = require('../models/Message');
const Document = require('../models/Document');

const getChatHistory = async (req, res, next) => {
  try {
    const messages = await Message.find({ documentId: req.params.documentId }).sort({ timestamp: 1 });
    res.json(messages);
  } catch (err) {
    next(err);
  }
};

const sendMessage = async (req, res, next) => {
  const { documentId, content } = req.body;

  if (!content || !documentId) {
    return res.status(400).json({ success: false, message: 'Document ID and content are required' });
  }

  try {
    const doc = await Document.findById(documentId);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    const userMsg = new Message({
      documentId,
      role: 'user',
      content
    });
    await userMsg.save();

    let responseText = "I've reviewed your question. Could you clarify what specific section of the document you're referring to?";
    const contentLower = content.toLowerCase();
    const docType = doc.analysisResults ? doc.analysisResults.title.toLowerCase() : '';

    if (docType.includes('tax')) {
      if (contentLower.includes('due') || contentLower.includes('date') || contentLower.includes('when')) {
        responseText = "According to your Property Tax Notice, the payment deadline is **November 15**. Please make sure to submit your payment by this date to avoid an automatic 10% penalty fee.";
      } else if (contentLower.includes('appeal') || contentLower.includes('disagree') || contentLower.includes('value')) {
        responseText = "If you disagree with the assessed value of $350,000, you have 30 days to file a formal appeal using Form PT-100.";
      } else {
        responseText = "I see your question about the tax assessment notice. Let me know if you need help with payment options or filing appeals.";
      }
    } else if (docType.includes('lease') || docType.includes('rental') || docType.includes('tenant')) {
      if (contentLower.includes('terminate') || contentLower.includes('early') || contentLower.includes('break')) {
        responseText = "Under **Section 14.2**, breaking the lease early requires a written notice of at least **60 days** and a Relocation Exit Fee equal to 2 months rent.";
      } else {
        responseText = "Regarding your Residential Lease: rent is $3,200/month and deposit is $4,800. Let me know what clause you'd like to review.";
      }
    }

    const aiMsg = new Message({
      documentId,
      role: 'assistant',
      content: responseText
    });
    await aiMsg.save();

    res.json({
      success: true,
      userMsg,
      aiMsg
    });

  } catch (err) {
    next(err);
  }
};

module.exports = {
  getChatHistory,
  sendMessage,
};
