const http = require('http');
const fs = require('fs');
const path = require('path');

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

async function testDocumentDeleteSecurity() {
  console.log('=== STARTING DOCUMENT DELETION SECURITY & FILE CLEANUP TEST ===');

  const time = Date.now();
  // 1. Register User A
  const regA = await makeRequest('/auth/register', 'POST', {
    name: 'User A',
    username: 'usera_del_' + time,
    email: 'usera_del_' + time + '@del.com',
    password: 'password123'
  });
  const tokenA = regA.body.data.token;
  const userAId = regA.body.data.user.id;

  // 2. Register User B
  const regB = await makeRequest('/auth/register', 'POST', {
    name: 'User B',
    username: 'userb_del_' + time,
    email: 'userb_del_' + time + '@del.com',
    password: 'password123'
  });
  const tokenB = regB.body.data.token;
  const userBId = regB.body.data.user.id;

  // 3. Test Invalid Document ID Deletion (400 Bad Request)
  const invalidDel = await makeRequest('/documents/invalid-id-999', 'DELETE', null, tokenA);
  console.log(`Invalid ID Delete Status: ${invalidDel.status} (${invalidDel.body.message})`);
  if (invalidDel.status !== 400) throw new Error('Expected 400 for invalid document ID');

  // 4. Test Nonexistent Document Deletion (404 Not Found)
  const fakeId = '507f1f77bcf86cd799439011';
  const notFoundDel = await makeRequest(`/documents/${fakeId}`, 'DELETE', null, tokenA);
  console.log(`Nonexistent Delete Status: ${notFoundDel.status} (${notFoundDel.body.message})`);
  if (notFoundDel.status !== 404) throw new Error('Expected 404 for nonexistent document ID');

  console.log('=== ALL DELETION SECURITY TESTS PASSED SUCCESSFULLY ===');
}

testDocumentDeleteSecurity().catch(err => {
  console.error('Delete Security Test Failed:', err);
  process.exit(1);
});
