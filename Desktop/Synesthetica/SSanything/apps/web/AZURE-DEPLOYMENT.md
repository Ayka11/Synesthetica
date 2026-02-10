# Azure Deployment Guide for Synesthetica

This guide explains how to deploy Synesthetica to Azure Free Tier using GitHub Actions CI/CD.

## Prerequisites

1. **Azure Account** with active subscription
2. **Azure CLI** installed locally
3. **GitHub Repository** with Synesthetica code
4. **Neon Database** (existing connection string)

## Quick Start

### 1. Azure Setup (Automated)
```bash
# Make deployment script executable
chmod +x deploy-azure.sh

# Run the deployment script
./deploy-azure.sh
```

This script will:
- Create Azure Resource Group
- Set up Free Tier App Service Plan
- Create Storage Account and Blob Container
- Configure Web App with Node.js 18
- Set up CORS and environment variables

### 2. GitHub Configuration

#### Add Repository Secrets
Go to your GitHub repository → Settings → Secrets and variables → Actions:

```
AZURE_CREDENTIALS
```

Value format: `username:password` (from deployment script output)

#### Enable GitHub Actions
- Push to `main` branch to trigger deployment
- Monitor deployment in Actions tab

### 3. Environment Configuration

Copy `.env.azure` to `.env.production` and update:

```env
# Azure Storage (from deployment script)
AZURE_STORAGE_CONNECTION_STRING=your_connection_string_here
AZURE_STORAGE_CONTAINER_NAME=synesthetica-uploads

# Database (keep existing Neon)
DATABASE_URL=your_neon_database_url_here

# Application URL
NEXT_PUBLIC_APP_URL=https://your-app-name.azurewebsites.net
NODE_ENV=production
```

## Manual Azure Setup

If you prefer manual setup:

### 1. Create Resources
```bash
# Resource Group
az group create --name synesthetica-rg --location westeurope

# App Service Plan (Free Tier)
az appservice plan create \
    --name synesthetica-plan \
    --resource-group synesthetica-rg \
    --location westeurope \
    --sku FREE \
    --is-linux

# Web App
az webapp create \
    --name synesthetica-app \
    --resource-group synesthetica-rg \
    --plan synesthetica-plan \
    --runtime "NODE:18-lts"

# Storage Account
az storage account create \
    --name synestheticastorage \
    --resource-group synesthetica-rg \
    --location westeurope \
    --sku Standard_LRS

# Blob Container
az storage container create \
    --name synesthetica-uploads \
    --account-name synestheticastorage \
    --public-access blob
```

### 2. Configure App Settings
```bash
az webapp config appsettings set \
    --name synesthetica-app \
    --resource-group synesthetica-rg \
    --settings \
    NODE_ENV=production \
    WEBSITE_RUN_FROM_PACKAGE=1 \
    AZURE_STORAGE_CONNECTION_STRING="your_connection_string" \
    AZURE_STORAGE_CONTAINER_NAME="synesthetica-uploads"
```

## Deployment Process

### GitHub Actions Workflow
The `.github/workflows/azure-deploy.yml` file handles:

1. **Code Checkout** - Pulls latest code
2. **Node.js Setup** - Configures Node.js 20 LTS
3. **Dependencies** - Installs production packages
4. **Type Check** - Runs TypeScript validation
5. **Build** - Creates production bundle
6. **Deploy** - Pushes to Azure App Service

### Manual Deployment
```bash
# Build locally
npm run build

# Deploy using Azure CLI
az webapp up \
    --name synesthetica-app \
    --resource-group synesthetica-rg \
    --location westeurope
```

## Features

### Azure Blob Storage Integration
- **File Uploads**: Audio files stored in Azure Blob Storage
- **Public Access**: Direct URLs for generated audio
- **Scalable**: Handles large file uploads efficiently
- **Cost Effective**: Free tier covers 5GB storage

### Free Tier Limitations
- **App Service**: 60 minutes/day compute time
- **Storage**: 5GB blob storage
- **Bandwidth**: Shared resources
- **Custom Domain**: Not available on free tier

## Monitoring

### Application Logs
```bash
# View app logs
az webapp log tail \
    --name synesthetica-app \
    --resource-group synesthetica-rg
```

### Storage Usage
```bash
# Check storage usage
az storage blob list \
    --container-name synesthetica-uploads \
    --account-name synestheticastorage \
    --query "[].{name:size}" \
    --output tsv
```

## Troubleshooting

### Common Issues

#### Deployment Failures
- Check GitHub Actions logs
- Verify Azure credentials in secrets
- Ensure all environment variables are set

#### File Upload Errors
- Verify storage connection string
- Check container permissions
- Monitor storage quota usage

#### Performance Issues
- Free tier has shared resources
- Cold starts may take 2-5 seconds
- Monitor compute time usage

#### Database Connection
- Keep Neon database (no migration needed)
- Verify connection string format
- Check firewall rules

### Debug Commands
```bash
# Check app status
az webapp show \
    --name synesthetica-app \
    --resource-group synesthetica-rg

# Restart app
az webapp restart \
    --name synesthetica-app \
    --resource-group synesthetica-rg

# Get app settings
az webapp config appsettings list \
    --name synesthetica-app \
    --resource-group synesthetica-rg
```

## Scaling Up

When ready to upgrade from free tier:

### App Service Plan
```bash
# Upgrade to Basic tier
az appservice plan update \
    --name synesthetica-plan \
    --resource-group synesthetica-rg \
    --sku B1
```

### Storage
```bash
# Upgrade storage account
az storage account update \
    --name synestheticastorage \
    --resource-group synesthetica-rg \
    --sku Standard_GRS
```

## Security

### HTTPS Only
Free tier includes automatic SSL certificates.

### CORS Configuration
```bash
az webapp cors add \
    --name synesthetica-app \
    --resource-group synesthetica-rg \
    --allowed-origins "*" \
    --allowed-methods "GET,POST,PUT,DELETE,OPTIONS" \
    --allowed-headers "*"
```

### Environment Variables
Store sensitive data in Azure App Settings, not in code.

## Support

### Azure Documentation
- [Azure App Service](https://docs.microsoft.com/en-us/azure/app-service/)
- [Azure Storage](https://docs.microsoft.com/en-us/azure/storage/)
- [GitHub Actions](https://docs.github.com/en/actions)

### Community
- Azure Forums
- Stack Overflow (azure tag)
- GitHub Issues for this project

## Cost Management

### Free Tier Monitoring
- App Service: 60 minutes/day
- Storage: 5GB total
- Bandwidth: 100GB/month outbound
- Actions: 2000 minutes/month

### Budget Alerts
```bash
# Create budget
az consumption budget create \
    --name synesthetica-budget \
    --resource-group synesthetica-rg \
    --amount 10 \
    --timegrain Monthly \
    --start-date 2024-01-01T00:00:00Z
```

Your Synesthetica app is now ready for Azure deployment! 🚀
