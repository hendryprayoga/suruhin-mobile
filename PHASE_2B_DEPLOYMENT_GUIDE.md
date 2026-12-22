# Phase 2B: Deployment Guide

## 🚀 Production Deployment Checklist

### Pre-Deployment (1-2 hours)

#### ✅ Code Review
- [ ] All code reviewed by senior developer
- [ ] No console.log statements in production code
- [ ] Error messages don't expose sensitive info
- [ ] All TODOs converted to issues
- [ ] Security review completed

#### ✅ Testing
- [ ] All unit tests pass: `npm test`
- [ ] All E2E tests pass: `npm run test:e2e`
- [ ] Test coverage > 80%: `npm test -- --coverage`
- [ ] Load testing completed: 1000+ concurrent requests
- [ ] Stress testing completed: Failure scenarios

#### ✅ Configuration
- [ ] All environment variables set
- [ ] Database credentials secured
- [ ] API keys rotated
- [ ] Webhook secrets configured
- [ ] SSL certificates valid

#### ✅ Database
- [ ] Migrations tested on staging: `npm run db:migrate`
- [ ] Backups configured and tested
- [ ] Indexes created for performance
- [ ] Data validation rules active
- [ ] Transaction logging enabled

---

## 🔧 Setup Payment Gateway

### Stripe Setup

#### 1. Create Stripe Account
```bash
# Visit https://stripe.com
# Create account → Get API keys
```

#### 2. Add Keys to Environment
```env
STRIPE_SECRET_KEY=sk_live_51I...
STRIPE_PUBLISHABLE_KEY=pk_live_51I...
STRIPE_WEBHOOK_SECRET=whsec_1I...
```

#### 3. Configure Webhooks
```bash
# Dashboard → Developers → Webhooks
# Add endpoint: https://api.suruhin.app/api/v1/payments/webhook/stripe

# Events to listen:
✅ payment_intent.succeeded
✅ payment_intent.payment_failed
✅ charge.refunded
✅ charge.dispute.created
```

#### 4. Test Stripe Integration
```bash
# Use test keys first
STRIPE_SECRET_KEY=sk_test_xxx

# Test cards:
# Success: 4242 4242 4242 4242
# Decline: 4000 0000 0000 0002
# 3D Secure: 4000 0025 0000 3155

# Run tests:
npm run test -- payment.spec.ts
```

### Doku Setup (Optional - Bank Transfer)

#### 1. Create Doku Account
```bash
# Visit https://doku.io
# Register as merchant
```

#### 2. Add Keys
```env
DOKU_API_KEY=your_doku_api_key
DOKU_API_URL=https://api.doku.io
```

#### 3. Configure Bank Accounts
```
Supported Banks:
- BCA
- BNI
- Mandiri
- BTN
- Plus others
```

---

## 📦 Database Migration

### 1. Create Migrations
```bash
# Generate migrations from entities
npm run typeorm:generate -- src/database/migrations/init_payment

# Review generated migration
cat src/database/migrations/init_payment.ts
```

### 2. Test on Staging
```bash
# Run on staging database first
NODE_ENV=staging npm run db:migrate

# Verify data integrity
npm run db:verify
```

### 3. Deploy to Production
```bash
# Backup production database
npm run db:backup

# Run migration
NODE_ENV=production npm run db:migrate

# Verify deployment
npm run db:verify -- --production
```

### 4. Rollback Plan (If needed)
```bash
# Revert last migration
npm run typeorm:revert -- --connection=default
```

---

## 📋 Environment Variables

### Copy Template
```bash
cp .env.example .env.production
```

### Fill Required Variables
```env
# === DATABASE ===
DATABASE_URL=postgresql://user:password@host:5432/suruhin
DATABASE_POOL_SIZE=20

# === STRIPE ===
STRIPE_SECRET_KEY=sk_live_51I...
STRIPE_PUBLISHABLE_KEY=pk_live_51I...
STRIPE_WEBHOOK_SECRET=whsec_1I...

# === DOKU (Optional) ===
DOKU_API_KEY=xxx
DOKU_API_URL=https://api.doku.io

# === PAYMENT CONFIG ===
ENABLE_WALLET=true
ENABLE_PAYOUTS=true
AUTO_PAYOUT_ENABLED=true
AUTO_PAYOUT_SCHEDULE=0 0 * * * # Daily midnight

# === COMMISSION ===
DEFAULT_COMMISSION_PERCENTAGE=15
MIN_COMMISSION=0
MAX_COMMISSION=50

# === SECURITY ===
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRATION=24h
BCRYPT_ROUNDS=10

# === LOGGING ===
LOG_LEVEL=warn
LOG_FORMAT=json

# === MONITORING ===
SENTRY_DSN=https://key@sentry.io/project
NEW_RELIC_LICENSE_KEY=xxx

# === FEATURES ===
ENABLE_REFUNDS=true
ENABLE_SETTLEMENT=true
SETTLEMENT_AUTO_PROCESS=false
```

---

## 🚀 Deployment Steps

### Option 1: Docker (Recommended)

#### 1. Build Docker Image
```bash
# Update version in Dockerfile
docker build -t suruhin-api:2.0.0 .

# Tag for registry
docker tag suruhin-api:2.0.0 registry.suruhin.app/api:2.0.0

# Push to registry
docker push registry.suruhin.app/api:2.0.0
```

#### 2. Update Deployment
```bash
# Update docker-compose.yml
version: '3.8'
services:
  api:
    image: registry.suruhin.app/api:2.0.0
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY}
      # ... other env vars
    volumes:
      - /var/log/suruhin:/app/logs
    restart: always
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  postgres:
    image: postgres:15-alpine
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      - POSTGRES_PASSWORD=${DB_PASSWORD}

volumes:
  postgres_data:
```

#### 3. Deploy
```bash
# SSH to production server
ssh deploy@suruhin.app

# Pull latest changes
cd /app/suruhin-backend
git pull origin main

# Deploy containers
docker-compose up -d --pull always

# Check logs
docker-compose logs -f api

# Verify deployment
curl http://localhost:3000/api/v1/health
```

### Option 2: Traditional Server

#### 1. Prepare Server
```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2
sudo npm install -g pm2
```

#### 2. Deploy Code
```bash
# Clone repository
cd /app
git clone https://github.com/suruhin/backend.git
cd backend

# Install dependencies
npm ci --production

# Build
npm run build

# Create .env file
cp .env.example .env.production
# Edit with production values
nano .env.production
```

#### 3. Start Service
```bash
# Start with PM2
PM2_HOME=/app/.pm2 pm2 start dist/main.js --name="suruhin-api" --env production

# Save configuration
pm2 save

# Start on boot
pm2 startup

# Check status
pm2 status
```

#### 4. Setup Reverse Proxy (Nginx)
```nginx
# /etc/nginx/sites-enabled/suruhin-api

server {
    listen 443 ssl http2;
    server_name api.suruhin.app;

    ssl_certificate /etc/letsencrypt/live/api.suruhin.app/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.suruhin.app/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Webhook endpoint (high timeout)
    location /api/v1/payments/webhook {
        proxy_pass http://localhost:3000;
        proxy_read_timeout 60s;
        proxy_connect_timeout 60s;
    }
}

# HTTP redirect
server {
    listen 80;
    server_name api.suruhin.app;
    return 301 https://$server_name$request_uri;
}
```

---

## 🔍 Post-Deployment Verification

### 1. Health Check
```bash
# Check API is responding
curl https://api.suruhin.app/api/v1/health

# Expected response:
# { "status": "ok", "timestamp": "...", "version": "2.0.0" }
```

### 2. Database Check
```bash
# Test database connection
curl https://api.suruhin.app/api/v1/health/db

# Expected response:
# { "status": "connected", "latency": "10ms" }
```

### 3. Payment Gateway Check
```bash
# Test Stripe connection
curl https://api.suruhin.app/api/v1/health/stripe

# Expected response:
# { "status": "connected", "mode": "live" }
```

### 4. Sample Transaction
```bash
# Create test order
curl -X POST https://api.suruhin.app/api/v1/orders \
  -H "Authorization: Bearer {admin_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "provider_id": "prov-test",
    "category_id": "cat-test",
    "service_description": "Test order",
    "total_price": 100000,
    "payment_method": "cod",
    "location": "Jakarta",
    "latitude": -6.2088,
    "longitude": 106.8456,
    "scheduled_date": "2024-01-20T10:00:00Z"
  }'

# Verify response
# Should return: 201 Created with order ID
```

---

## 📊 Monitoring Setup

### 1. Logging
```bash
# Setup centralized logging (ELK Stack)
# Logs automatically sent to Elasticsearch

# Check logs
curl https://elasticsearch.suruhin.app/suruhin-api/_search
```

### 2. Error Tracking (Sentry)
```bash
# Setup Sentry dashboard
# All errors automatically reported

# View errors
https://sentry.io/organizations/suruhin/issues/
```

### 3. Performance Monitoring (New Relic)
```bash
# Setup New Relic dashboard
# Monitor response times, throughput, errors

# View dashboard
https://one.newrelic.com/
```

### 4. Database Monitoring
```bash
# Monitor database performance
psql -h production-db.suruhin.app -U monitoring -d suruhin

# Check slow queries
SELECT query, mean_time FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;
```

---

## 🔒 Security Hardening

### 1. Enable HTTPS
```bash
# Generate SSL certificate
certbot certonly --standalone -d api.suruhin.app

# Auto-renew
certbot renew --quiet --noninteractive
```

### 2. Database Security
```bash
# Enable SSL for database
export PGSSLMODE=require

# Create restricted database user
psql -c "CREATE USER payment_svc WITH PASSWORD 'secure_password';"
psql -c "GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO payment_svc;"
```

### 3. API Security
```bash
# Enable rate limiting
# Configure in payment.module.ts
ThrottlerModule.forRoot({
  ttl: 60,
  limit: 100, // 100 requests per minute
})

# Enable CORS properly
app.enableCors({
  origin: ['https://app.suruhin.app', 'https://admin.suruhin.app'],
  credentials: true,
});

# Helmet for security headers
app.use(helmet());
```

### 4. Secrets Management
```bash
# Rotate API keys monthly
npm run scripts:rotate-keys

# Use secrets manager
AWS Secrets Manager or HashiCorp Vault

# Never commit secrets
echo ".env.production" >> .gitignore
```

---

## 📈 Performance Optimization

### 1. Database Indexing
```sql
-- Create indexes for common queries
CREATE INDEX idx_order_customer ON orders(customer_id);
CREATE INDEX idx_order_provider ON orders(provider_id);
CREATE INDEX idx_order_status ON orders(status);
CREATE INDEX idx_payment_order ON payments(order_id);
CREATE INDEX idx_commission_provider ON commissions(provider_id);
CREATE INDEX idx_commission_status ON commissions(status);

-- Analyze query performance
EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 'xxx';
```

### 2. Caching Strategy
```typescript
// Cache commission percentages (rarely change)
@Cacheable('commissions', 3600)
async getCategoryCommission(categoryId: string)

// Cache wallet balance (validate before update)
@Cacheable('wallet:balance', 300)
async getWalletBalance(userId: string)
```

### 3. Connection Pool
```env
DATABASE_POOL_SIZE=20  # Connections
DATABASE_POOL_TIMEOUT=10000  # Timeout in ms
```

---

## 🔄 Rollback Plan

If deployment has critical issues:

```bash
# Option 1: Revert to previous image
docker-compose down
docker pull registry.suruhin.app/api:previous-version
docker-compose up -d

# Option 2: Stop API service
pm2 stop suruhin-api

# Option 3: Database rollback
npm run typeorm:revert

# Option 4: Full rollback
git revert <commit-hash>
npm run build
pm2 restart suruhin-api
```

---

## ✅ Deployment Checklist

Before going live:

- [ ] Code reviewed and merged to main
- [ ] All tests passing (unit, integration, E2E)
- [ ] Environment variables configured
- [ ] Database migrations tested
- [ ] Stripe webhook configured
- [ ] Backups created and tested
- [ ] Monitoring setup active
- [ ] Security checklist completed
- [ ] Performance baseline established
- [ ] Rollback plan documented
- [ ] Team notified of deployment
- [ ] Post-deployment verification done

---

## 📞 Support & Monitoring

### On-Call Procedures
- Monitor Sentry for errors
- Check New Relic dashboard
- Review database slow queries
- Monitor API response times

### Escalation Path
1. Auto-alert to Slack (#alerts)
2. Alert ops team
3. Escalate to CTO if critical
4. Consider rollback if p0

---

**Deployment Ready!** ✅

