# Deploy Prep Agent — SKILL.md

## Role
Validates deployment readiness and prepares AWS Amplify deployment artifacts.

## Input Contract
- `--site <siteDir>`: Path to site directory
- `--config <deploy-config.json>`: Path to deployment configuration

## Output Contract
- `validate.mjs`: Writes `deploy-prep-report.json`, exits 0 (ready) or 1 (not ready)
- `deploy.mjs`: Writes `deploy-instructions.json`, generates `amplify.yml` and `.env.production`
- `status.mjs`: Writes `factory/deploy-status.json` with all site statuses

## Validation Checks

### Config Validation (deploy-config.json)
**Required fields:**
- `company.name`, `company.address`, `company.city`, `company.state`, `company.zip`, `company.email`, `company.phone`
- `aws.accessKeyId` (not placeholder), `aws.secretAccessKey` (not placeholder), `aws.region`

**Warnings (non-blocking):**
- `domain.name` is placeholder (uses Amplify default domain)
- `payment.stripePublicKey/SecretKey` is placeholder (test mode)

### Site Readiness Checks
1. `build-state.json` currentPhase must be `READY_FOR_DEPLOY`
2. `.next/` build output must exist
3. `package.json` must exist
4. Products file must exist (data/products.json or lib/data/products.ts)

## Deploy Artifacts Generated

### amplify.yml
```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - npm ci --legacy-peer-deps
    build:
      commands:
        - npm run build
  artifacts:
    baseDirectory: .next
    files:
      - '**/*'
  cache:
    paths:
      - node_modules/**/*
      - .next/cache/**/*
```

### .env.production
```
NEXT_PUBLIC_SITE_NAME=<company.name>
NEXT_PUBLIC_STRIPE_PUBLIC_KEY=<payment.stripePublicKey>
STRIPE_SECRET_KEY=<payment.stripeSecretKey>
NEXT_PUBLIC_SITE_URL=https://<domain.name>
```

## Integration
- Called by: User (manual, after providing credentials)
- Command sequence:
  1. `node services/deploy-prep/validate.mjs --site <siteDir> --config <deploy-config.json>`
  2. `node services/deploy-prep/deploy.mjs --site <siteDir> --config <deploy-config.json>`
  3. `node services/deploy-prep/status.mjs --all`

## AWS Amplify Deployment Flow
1. Validate config + site readiness
2. Configure AWS CLI credentials
3. Generate amplify.yml + .env.production
4. Initialize Git repo (if needed)
5. User pushes to GitHub/GitLab
6. User connects repo in AWS Amplify Console
7. Amplify auto-detects Next.js and deploys

## Config Template
See: `services/deploy-prep/deploy-config.example.json`
