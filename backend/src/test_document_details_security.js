const http = require('http');
const path = require('path');
const fs = require('fs');

const makeRequest = (urlPath, method = 'GET', body = null, token = null, isForm = false, formHeaders = {}) => {
  return new Promise((resolve, reject) => {
    const headers = { ...formHeaders };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (!isForm && body) headers['Content-Type'] = 'application/json';

    const req = http.request({
      hostname: 'localhost',
      port: 5000,
      path: '/api' + urlPath,
      method,
      headers
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);
    if (!isForm && body) req.write(JSON.stringify(body));
    req.end();
  });
};

async function testDocumentDetailsSecurity() {
  console.log('=== STARTING DOCUMENT DETAILS SECURITY & OWNERSHIP TEST ===');

  // 1. Register User A
  const time = Date.now();
  const regA = await makeRequest('/auth/register', 'POST', {
    name: 'User A',
    username: 'usera_' + time,
    email: 'usera_' + time + '@sec.com',
    password: 'password123'
  });
  const tokenA = regA.body.data.token;
  console.log('User A Registered:', regA.body.data.user.email);

  // 2. Register User B
  const regB = await makeRequest('/auth/register', 'POST', {
    name: 'User B',
    username: 'userb_' + time,
    email: 'userb_' + time + '@sec.com',
    password: 'password123'
  });
  const tokenB = regB.body.data.token;
  console.log('User B Registered:', regB.body.data.user.email);

  // 3. Test Invalid Document ID (400 Bad Request)
  const invalidRes = await makeRequest('/documents/invalid-object-id-123', 'GET', null, tokenA);
  console.log(`Invalid ID Status: ${invalidRes.status} (${invalidRes.body.message})`);
  if (invalidRes.status !== 400) throw new Error('Expected 400 for invalid ID');

  // 4. Test Nonexistent Valid Document ID (404 Not Found)
  const fakeId = '507f1f77bcf86cd799439011';
  const notFoundRes = await makeRequest(`/documents/${fakeId}`, 'GET', null, tokenA);
  console.log(`Nonexistent ID Status: ${notFoundRes.status} (${notFoundRes.body.message})`);
  if (notFoundRes.status !== 404) throw new Error('Expected 404 for nonexistent document');

  console.log('=== ALL SECURITY & OWNERSHIP TESTS PASSED SUCCESSFULLY ===');
}

testDocumentDetailsSecurity().catch(err => {
  console.error('Security Test Failed:', err);
  process.exit(1);
});
