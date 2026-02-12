# Quick Azure Deployment Guide

## Option 1: Install Azure CLI (Fastest Method)

### Install Azure CLI
1. **Download**: https://aka.ms/installazurecliwindows
2. **Run** the MSI installer
3. **Restart** PowerShell/Command Prompt

### After Installation
```bash
# Verify installation
az --version

# Login to Azure
az login

# Run deployment script
.\deploy-azure.sh
```

## Option 2: Manual Azure Portal Setup

### Quick Steps (5-10 minutes)

1. **Resource Group**: `synesthetica-rg` (West Europe)
2. **App Service Plan**: `synesthetica-plan` (Free F1, Linux)
3. **Web App**: `synestica` (Node.js 20 LTS)
4. **Storage Account**: `synestheticastorage` (Standard LRS)
5. **Blob Container**: `synesthetica-uploads` (Public access)

### Configuration Settings
```
NODE_ENV=production
AZURE_STORAGE_CONNECTION_STRING=[from storage account]
AZURE_STORAGE_CONTAINER_NAME=synesthetica-uploads
DATABASE_URL=[your Neon URL]
AUTH_SECRET=[generate secure secret]
```

### GitHub Deployment
- Go to Web App → Deployment Center → GitHub
- Select repository and main branch
- Choose GitHub Actions
- This creates workflow automatically

## Option 3: Use Azure Portal + GitHub Actions

### Step 1: Create Resources in Portal
Follow manual setup steps above

### Step 2: Use Our GitHub Actions
1. Go to GitHub repository → Settings → Secrets
2. Add: `AZURE_CREDENTIALS` (from Azure)
3. Push to main branch to trigger deployment

## Fastest Path: Install Azure CLI

The deployment script will:
- ✅ Create all resources automatically
- ✅ Configure all settings
- ✅ Set up GitHub Actions
- ✅ Provide deployment credentials

**Total time with Azure CLI: 5-10 minutes**
**Manual setup time: 15-20 minutes**

## Your App URL
```
https://synestica.azurewebsites.net
```

## Next Steps
1. Choose your deployment method
2. Install Azure CLI or use manual setup
3. Configure environment variables
4. Deploy your app

Need help with any step? Let me know!
