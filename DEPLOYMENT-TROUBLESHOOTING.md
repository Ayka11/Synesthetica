# Azure Deployment Troubleshooting Guide

## Critical Missing Configurations Fixed

### 1. GitHub Actions Workflow Issues
**Problem**: Missing Azure login step and incorrect package path
**Solution**: 
- Added proper Azure login step
- Fixed package path from '.' to 'build'
- Added required permissions (id-token: write)

### 2. Startup Script Issues
**Problem**: No proper startup configuration for Azure
**Solution**: 
- Created `start-azure.js` startup script
- Added environment variable handling
- Configured graceful shutdown

### 3. Environment Variables Missing
**Problem**: Critical environment variables not configured
**Solution**: 
- Added startup environment defaults
- Created comprehensive environment configuration

## Required Azure App Settings

### Critical Settings (Must Add in Azure Portal)
```bash
# Application Settings
NODE_ENV=production
PORT=8080
HOST=0.0.0.0

# Azure Storage
AZURE_STORAGE_CONNECTION_STRING=[from storage account]
AZURE_STORAGE_CONTAINER_NAME=synesthetica-uploads

# Database
DATABASE_URL=[your Neon database URL]

# Authentication
AUTH_SECRET=[generate secure secret]

# Application URL
NEXT_PUBLIC_APP_URL=https://synestica.azurewebsites.net
```

## Deployment Configuration Fixes

### Updated GitHub Actions Workflow
```yaml
- Added: permissions: id-token: write
- Added: Azure login step before deployment
- Fixed: package path from '.' to 'build'
- Removed: deprecated azure-app-service-publish-credentials
```

### New Startup Script
- Handles Azure App Service environment
- Configures proper port and host
- Implements graceful shutdown
- Provides startup logging

## Common Downtime Causes & Solutions

### 1. Build Failures
**Symptoms**: GitHub Actions fails during build
**Causes**: 
- Missing dependencies
- TypeScript errors
- Build script issues

**Solutions**:
```bash
# Check build locally
npm run build
npm run typecheck

# Verify dependencies
npm ci
```

### 2. Runtime Errors
**Symptoms**: App starts but crashes
**Causes**:
- Missing environment variables
- Port binding issues
- Database connection failures

**Solutions**:
```bash
# Check all required environment variables
# Verify database connection
# Test startup script locally
```

### 3. Storage Connection Issues
**Symptoms**: File uploads fail
**Causes**:
- Invalid storage connection string
- Container permissions
- CORS configuration

**Solutions**:
```bash
# Verify storage connection string
# Check container exists
# Test blob upload manually
```

### 4. Database Connection Issues
**Symptoms**: Database queries fail
**Causes**:
- Invalid database URL
- Network restrictions
- Connection pool issues

**Solutions**:
```bash
# Test database connection
# Check Neon database status
# Verify connection string format
```

## Pre-Deployment Checklist

### Before Deployment
- [ ] Run `npm run build` locally
- [ ] Run `npm run typecheck` locally
- [ ] Test startup script: `npm run start:azure`
- [ ] Verify all environment variables
- [ ] Test Azure storage connection

### After Deployment
- [ ] Check Azure App Service logs
- [ ] Verify app loads at: https://synestica.azurewebsites.net
- [ ] Test all API endpoints
- [ ] Verify file uploads work
- [ ] Test audio processing
- [ ] Check database connectivity

## Debug Commands

### Azure App Service Logs
```bash
# View logs in Azure Portal
# Go to App Service > Log stream

# Or use Azure CLI
az webapp log tail --name synestica --resource-group synesthetica-rg
```

### GitHub Actions Debug
```bash
# Check workflow runs
# Go to GitHub repository > Actions tab
# Review failed steps and logs
```

### Environment Variables Check
```bash
# In Azure Portal
# Go to App Service > Configuration > Application settings
```

## Emergency Recovery

### Quick Rollback
```bash
# Revert last commit
git revert HEAD
git push origin main
```

### Restart App Service
```bash
# In Azure Portal
# Go to App Service > Overview > Restart
```

### Health Check
```bash
# Test app health
curl https://synestica.azurewebsites.net
```

## Performance Optimization

### Free Tier Considerations
- **Cold starts**: 2-5 seconds expected
- **Memory limits**: 1GB on free tier
- **CPU limits**: Shared resources
- **Request timeout**: 230 seconds

### Optimization Tips
- Minimize bundle size
- Implement proper caching
- Use CDN for static assets
- Optimize database queries

## Monitoring Setup

### Application Insights
```bash
# In Azure Portal
# Go to App Service > Application Insights
# Enable monitoring
```

### Log Analytics
```bash
# Configure log streaming
# Set up error alerts
# Monitor performance metrics
```

This troubleshooting guide addresses the most common deployment issues and provides solutions to prevent downtime.
