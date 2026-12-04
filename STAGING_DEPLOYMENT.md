# LegalMitra — Staging Deployment and Validation Runbook

This document defines the deployment, configuration, verification, and rollback procedures for staging instances of LegalMitra.

---

## 1. Prerequisites and Runtime Versions

Ensure the staging host satisfies the following runtime specifications:

| Component | Minimum Version | Recommended Version | Verification Command |
|---|---|---|---|
| **Node.js** | `v18.0.0` | `v20.x LTS` or `v24.x` | `node -v` |
| **npm** | `v9.0.0` | `v10.x` | `npm -v` |
| **MongoDB** | `v6.0.0` | `v7.0.x Community / Atlas` | `mongosh --version` |
| **Operating System** | Linux (Ubuntu 22.04 LTS / Debian 12), Windows Server, or Container | Any POSIX compliant container runtime | `uname -a` |

---

## 2. Isolated Staging Database and Restricted Credentials

Never use production databases or shared clusters with production data for staging.

### 2.1 Database Creation & User Provisioning
1. Connect to the staging MongoDB instance as an admin:
   ```bash
   mongosh "mongodb://admin-user:admin-pass@staging-db.internal:27017/admin"
   ```
2. Switch to the dedicated staging database `legalmitra_staging`:
   ```javascript
   use legalmitra_staging;
   ```
3. Create a scoped staging application user with `readWrite` access restricted exclusively to `legalmitra_staging`:
   ```javascript
   db.createUser({
     user: "legalmitra_staging_app",
     pwd: "REPLACE_WITH_STRONG_STAGING_PASSWORD",
     roles: [
       { role: "readWrite", db: "legalmitra_staging" }
     ]
   });
   ```

---

## 3. Environment Variable Configuration

Configure environment variables via your platform's secret manager (e.g., AWS Secrets Manager, GitHub Secrets, Docker Secrets) or a protected `.env` file with restrictive permissions (`chmod 600 .env`).

### Backend Environment Variables (`backend/.env`)

```ini
# Core Runtime
NODE_ENV=production
PORT=5000

# Isolated Staging Database Connection
MONGODB_URI=mongodb://legalmitra_staging_app:REPLACE_WITH_STRONG_STAGING_PASSWORD@staging-db.internal:27017/legalmitra_staging?authSource=legalmitra_staging

# Security Tokens (MUST be generated via crypto random, min 32 characters)
# Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=replace_with_cryptographically_secure_random_string_64_chars

# Allowed Frontend Origin (for CORS)
CLIENT_URL=https://staging.legalmitra.example.com

# LLM Provider Configuration
# Options: 'gemini' | 'openai'
LLM_PROVIDER=gemini

# AI Provider API Keys (Set the key for the active provider)
GEMINI_API_KEY=replace_with_actual_gemini_api_key
# OPENAI_API_KEY=replace_with_actual_openai_api_key

# Optional Email / Notification Config
EMAIL_USER=staging-notifications@example.com
EMAIL_PASS=replace_with_smtp_password
```

> **Security Note:** In `NODE_ENV=production`, `server.js` executes `validateEnvConfig()` at boot and will terminate immediately with fatal error code `1` if `JWT_SECRET` is left as default or if the required provider key is missing.

### Frontend Environment Variables (`frontend/.env.production`)

```ini
# Directs the built client bundle to the staging API gateway
VITE_API_URL=https://api-staging.legalmitra.example.com
```

---

## 4. Building and Serving the Frontend

The frontend is a single-page React application powered by Vite.

1. Navigate to the frontend directory and install dependencies:
   ```bash
   cd frontend
   npm ci
   ```
2. Build the production client distribution:
   ```bash
   npm run build
   ```
   *Output artifacts will be compiled into `frontend/dist/`.*

3. Serve using a production web server (Nginx example):
   ```nginx
   server {
       listen 443 ssl http2;
       server_name staging.legalmitra.example.com;

       ssl_certificate /etc/ssl/certs/legalmitra_staging.crt;
       ssl_certificate_key /etc/ssl/private/legalmitra_staging.key;

       root /var/www/legalmitra/frontend/dist;
       index index.html;

       location / {
           # Ensure SPA client-side routes fallback to index.html
           try_files $uri $uri/ /index.html;
       }
   }
   ```

---

## 5. Starting the Backend

1. Navigate to the backend directory and install dependencies:
   ```bash
   cd backend
   npm ci --production
   ```

2. Start the backend service using a process supervisor such as PM2:
   ```bash
   pm2 start src/server.js --name "legalmitra-backend-staging" --time
   ```
   Or via Docker / systemd running:
   ```bash
   node src/server.js
   ```

---

## 6. Configuring HTTPS, CORS, and Health Checks

1. **HTTPS / TLS:**
   - Terminate TLS at the reverse proxy (Nginx / Cloudflare / ALB).
   - Ensure HSTS and TLS 1.2+ are enforced.

2. **CORS:**
   - The backend checks `req.header('Origin') === process.env.CLIENT_URL`.
   - Verify that `CLIENT_URL` precisely matches the protocol, domain, and port of the frontend (e.g. `https://staging.legalmitra.example.com`).

3. **Health Check Monitoring:**
   - Reverse proxies and container health checks should ping:
     ```http
     GET /api/health
     ```
   - Expected Response:
     ```json
     HTTP/1.1 200 OK
     Content-Type: application/json

     {
       "success": true,
       "message": "LegalMitra API is running"
     }
     ```

---

## 7. Persistent Upload Storage (`backend/uploads/`)

The application processes legal documents asynchronously and stores uploaded files in `backend/uploads/`.
- In containerized deployments (Docker / Kubernetes), **mount a persistent volume** to `backend/uploads/`.
  - Docker Compose example:
    ```yaml
    volumes:
      - staging_uploads:/app/backend/uploads
    ```
- Ensure file system permissions allow read/write by the node process (`chmod 750 backend/uploads`).
- If an ephemeral container restarts without persistent storage, document re-processing or raw PDF retrieval will fail with `ENOENT`.

---

## 8. Log Inspection and Sanitization

LegalMitra enforces strict log hygiene to protect privacy and credentials:
- **MongoDB URIs** with embedded credentials are automatically sanitized via regex mask (`//$1:***@`) in `backend/src/config/db.js`.
- Raw legal document bodies and extracted texts are never printed to standard output.
- Avoid enabling raw HTTP body logging in reverse proxies or middleware.
- View logs using sanitized stream inspection:
  ```bash
  pm2 logs legalmitra-backend-staging --lines 100
  ```

---

## 9. Real AI Provider Smoke Test Procedure

Prior to accepting staging for user validation, execute the synthetic smoke test script.

### 9.1 Offline Sanity Check (Default)
Validates schema compliance and deterministic extraction without contacting external APIs:
```bash
cd backend
node scripts/smoke_test_ai_provider.js
```

### 9.2 Live Provider Validation (Requires Explicit Authorization & Keys)
Validates live network egress, credentials, structured JSON response, and grounding against the synthetic contract:
```bash
cd backend
node scripts/smoke_test_ai_provider.js --live
```
*Expected Live Output:*
- Provider: `gemini` (or `openai`)
- Metadata: `isSimulated: false`
- Identified Risks grounded with exact verbatim quotes and page numbers matching `backend/tests/fixtures/staging_smoke_contract.txt`.

---

## 10. Rollback Procedure

If deployment issues occur or smoke tests fail:

1. **Stop Application Services:**
   ```bash
   pm2 stop legalmitra-backend-staging
   ```
2. **Revert Application Code:**
   ```bash
   git checkout <PREVIOUS_STABLE_COMMIT_OR_TAG>
   ```
3. **Frontend Re-build:**
   ```bash
   cd frontend && npm ci && npm run build
   ```
4. **Backend Restart:**
   ```bash
   cd backend && npm ci --production
   pm2 restart legalmitra-backend-staging
   ```
5. **Database Reversion:**
   - LegalMitra schema changes are backward-compatible. If database intervention is required, restore from the pre-deployment snapshot:
     ```bash
     mongorestore --uri="mongodb://legalmitra_staging_app:PASSWORD@staging-db.internal:27017/legalmitra_staging" /backups/pre-deploy-snapshot/
     ```
6. **Verify Health:**
   ```bash
   curl -I https://api-staging.legalmitra.example.com/api/health
   ```
