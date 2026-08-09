const mongoose = require('mongoose');
const User = require('./models/User');
const Document = require('./models/Document');

async function testDatabaseSchema() {
  console.log('--- Testing Mongoose Database Layer ---');

  // Test 1: User Schema Validation
  const validUser = new User({
    name: 'Rohan Verma',
    username: 'rohanverma',
    email: 'rohan@example.com',
    password: 'hashedpassword123'
  });
  const userValidateErr = validUser.validateSync();
  console.log('User Valid Validation:', userValidateErr === undefined ? 'PASSED' : userValidateErr);

  // Test 2: Document Schema Validation with Defaults
  const validDoc = new Document({
    userId: new mongoose.Types.ObjectId(),
    title: 'Rental Agreement Test',
    originalFileName: 'rental_agreement_2025.pdf',
    fileType: 'application/pdf',
    fileSize: 1048576,
    documentType: 'rental_agreement',
    language: 'English'
  });
  const docValidateErr = validDoc.validateSync();
  console.log('Document Valid Validation:', docValidateErr === undefined ? 'PASSED' : docValidateErr);
  console.log('Default Status:', validDoc.status); // Should be 'uploaded'
  console.log('Default Language:', validDoc.language); // Should be 'English'
  console.log('Default PageCount:', validDoc.pageCount); // Should be null

  // Test 3: Invalid Status Enum Validation
  const invalidStatusDoc = new Document({
    userId: new mongoose.Types.ObjectId(),
    title: 'Test Doc',
    originalFileName: 'test.pdf',
    fileType: 'application/pdf',
    fileSize: 100,
    status: 'ai_processed' // Invalid status!
  });
  const invalidStatusErr = invalidStatusDoc.validateSync();
  console.log('Invalid Status Rejection:', invalidStatusErr && invalidStatusErr.errors.status ? 'PASSED (Rejected: ' + invalidStatusErr.errors.status.message + ')' : 'FAILED');

  // Test 4: Invalid Document Type Enum Validation
  const invalidTypeDoc = new Document({
    userId: new mongoose.Types.ObjectId(),
    title: 'Test Doc',
    originalFileName: 'test.pdf',
    fileType: 'application/pdf',
    fileSize: 100,
    documentType: 'super_secret_type' // Invalid document type!
  });
  const invalidTypeErr = invalidTypeDoc.validateSync();
  console.log('Invalid Type Rejection:', invalidTypeErr && invalidTypeErr.errors.documentType ? 'PASSED (Rejected: ' + invalidTypeErr.errors.documentType.message + ')' : 'FAILED');

  console.log('--- All Mongoose Schema Tests Completed Successfully ---');
}

testDatabaseSchema();
