const fs = require('fs');
const path = require('path');

const API_URL = 'http://localhost:5000/api';
const email = 'testuser_1717@example.com';
const password = 'password123';
const username = 'testuser_1717';
const filePath = path.join(__dirname, 'property_tax_notice.pdf');

async function run() {
  let token = '';

  // 1. Try Login or Register
  console.log('Logging in...');
  try {
    let res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (res.ok) {
      const data = await res.json();
      token = data.token;
      console.log('Logged in successfully!');
    } else {
      console.log('Login failed, trying to register...');
      res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Registration failed');
      }
      const data = await res.json();
      token = data.token;
      console.log('Registered and logged in successfully!');
    }
  } catch (err) {
    console.error('Auth error:', err.message);
    process.exit(1);
  }

  // 2. Upload Document
  console.log('Uploading document...');
  try {
    const fileBuffer = fs.readFileSync(filePath);
    const boundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
    
    // Construct multipart form data body manually to avoid form-data dependency
    const header = `--${boundary}\r\n` +
                   `Content-Disposition: form-data; name="document"; filename="${path.basename(filePath)}"\r\n` +
                   `Content-Type: application/pdf\r\n\r\n`;
    const footer = `\r\n--${boundary}--\r\n`;
    
    const body = Buffer.concat([
      Buffer.from(header, 'utf-8'),
      fileBuffer,
      Buffer.from(footer, 'utf-8')
    ]);

    const res = await fetch(`${API_URL}/documents/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': body.length
      },
      body: body
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Upload failed');
    }

    const data = await res.json();
    const docId = data.documentId;
    console.log(`Document uploaded successfully! ID: ${docId}`);

    // 3. Poll Status
    console.log('Polling document status...');
    while (true) {
      const statusRes = await fetch(`${API_URL}/documents/${docId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!statusRes.ok) throw new Error('Failed to fetch status');
      
      const doc = await statusRes.json();
      console.log(`Status: ${doc.status}`);
      
      if (doc.status === 'completed') {
        console.log('Processing completed!');
        break;
      } else if (doc.status === 'error') {
        console.log('Processing failed!');
        break;
      }
      await new Promise(r => setTimeout(r, 2000));
    }

    console.log(`SUCCESS_DOC_ID=${docId}`);

  } catch (err) {
    console.error('Upload error:', err.message);
    process.exit(1);
  }
}

run();
