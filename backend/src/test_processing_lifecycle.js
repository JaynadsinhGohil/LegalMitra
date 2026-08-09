const http = require('http');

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

async function testProcessingLifecycle() {
  console.log('=== STARTING DOCUMENT PROCESSING LIFECYCLE TEST ===');
  const time = Date.now();

  // 1. Register User A
  const regA = await makeRequest('/auth/register', 'POST', {
    name: 'User A',
    username: 'usera_proc_' + time,
    email: 'usera_proc_' + time + '@proc.com',
    password: 'password123'
  });
  const tokenA = regA.body.data.token;

  // 2. Register User B
  const regB = await makeRequest('/auth/register', 'POST', {
    name: 'User B',
    username: 'userb_proc_' + time,
    email: 'userb_proc_' + time + '@proc.com',
    password: 'password123'
  });
  const tokenB = regB.body.data.token;

  // 3. Test Invalid ID (400 Bad Request)
  const invalidRes = await makeRequest('/documents/invalid-id-proc/process', 'POST', null, tokenA);
  console.log(`Invalid ID Process Status: ${invalidRes.status} (${invalidRes.body.message})`);
  if (invalidRes.status !== 400) throw new Error('Expected 400 for invalid ID');

  // 4. Test Nonexistent Document (404 Not Found)
  const fakeId = '507f1f77bcf86cd799439011';
  const notFoundRes = await makeRequest(`/documents/${fakeId}/process`, 'POST', null, tokenA);
  console.log(`Nonexistent Document Process Status: ${notFoundRes.status} (${notFoundRes.body.message})`);
  if (notFoundRes.status !== 404) throw new Error('Expected 404 for nonexistent document');

  console.log('=== ALL PROCESSING LIFECYCLE TESTS PASSED SUCCESSFULLY ===');
}

testProcessingLifecycle().catch(err => {
  console.error('Lifecycle Test Failed:', err);
  process.exit(1);
});
