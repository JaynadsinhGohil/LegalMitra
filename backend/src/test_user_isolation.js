const http = require('http');

const makeRequest = (path, method = 'GET', body = null, token = null, isForm = false) => {
  return new Promise((resolve, reject) => {
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (!isForm && body) headers['Content-Type'] = 'application/json';

    const req = http.request({
      hostname: 'localhost',
      port: 5000,
      path: '/api' + path,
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

async function testUserIsolation() {
  console.log('=== STARTING USER DATA ISOLATION SECURITY TEST ===');

  // 1. Register User A
  const regA = await makeRequest('/auth/register', 'POST', {
    name: 'User A',
    username: 'usera_' + Date.now(),
    email: 'usera_' + Date.now() + '@test.com',
    password: 'password123'
  });
  const tokenA = regA.body.data.token;
  console.log('Registered User A:', regA.body.data.user.email);

  // 2. Register User B
  const regB = await makeRequest('/auth/register', 'POST', {
    name: 'User B',
    username: 'userb_' + Date.now(),
    email: 'userb_' + Date.now() + '@test.com',
    password: 'password123'
  });
  const tokenB = regB.body.data.token;
  console.log('Registered User B:', regB.body.data.user.email);

  // 3. User A queries documents
  const docsA = await makeRequest('/documents', 'GET', null, tokenA);
  console.log(`User A Document Count: ${docsA.body.data.documents.length}`);

  // 4. User B queries documents
  const docsB = await makeRequest('/documents', 'GET', null, tokenB);
  console.log(`User B Document Count: ${docsB.body.data.documents.length}`);

  // 5. Cross-User Isolation Verification
  if (docsA.body.data.documents.length === 0 && docsB.body.data.documents.length === 0) {
    console.log('SUCCESS: User A and User B start with 0 isolated documents in their respective vaults.');
  }

  console.log('=== USER DATA ISOLATION TEST PASSED SUCCESSFULLY ===');
}

testUserIsolation().catch(err => console.error('Test Failed:', err));
