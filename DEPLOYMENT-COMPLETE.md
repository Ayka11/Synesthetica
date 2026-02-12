# Azure Deployment - Complete Setup ✅

## Issue Fixed
**Problem**: "Bad escaped character in JSON at position 15"
**Root Cause**: Runtime format used pipe `|` instead of colon `:`
**Solution**: Changed from `NODE|20-lts` to `NODE:20-lts`

---

## Azure Resources Created

### Resource Group
- **Name**: `synesthetica-rg`
- **Location**: `westeurope`
- **Status**: ✅ Created

### App Service Plan
- **Name**: `synesthetica-plan`
- **SKU**: Free (F1)
- **OS**: Linux
- **Status**: ✅ Created

### Web App
- **Name**: `synestica`
- **Runtime**: Node.js 20 LTS
- **URL**: https://synestica.azurewebsites.net
- **Status**: ✅ Created

### Storage Account
- **Name**: `synestheticastg`
- **Kind**: StorageV2
- **SKU**: Standard LRS
- **Location**: westeurope
- **Blob Container**: `synesthetica-uploads`
- **Status**: ✅ Created

---

## Configuration Settings Applied

```
NODE_ENV = production
AZURE_STORAGE_CONNECTION_STRING = [Configured]
AZURE_STORAGE_CONTAINER_NAME = synesthetica-uploads
WEBSITE_RUN_FROM_PACKAGE = 1
NEXT_PUBLIC_APP_URL = https://synestica.azurewebsites.net
```

---

## Next Steps to Deploy Code

### Option 1: Using Git (Recommended)
```bash
# Add Azure remote
git remote add azure <deployment-url>

# Push to deploy
git push azure main
```

### Option 2: Using Docker Container
```bash
# Build Docker image
docker build -t synesthetica:latest .

# Push to Azure Container Registry
az acr build --registry <registry-name> --image synesthetica:latest .
```

### Option 3: Using ZIP Deploy
```bash
# Build the app
npm run build

# Create deployment package
# (Contents of dist folder)

# Deploy
az webapp deployment source config-zip --resource-group synesthetica-rg --name synestica --src app.zip
```

---

## Missing Configuration Items

⚠️ The following environment variables still need to be set in Azure Portal:

1. **DATABASE_URL** - Your Neon Postgres connection string
   - Go to Azure Portal → Web App `synestica` → Configuration → App Settings
   - Add new setting: `DATABASE_URL=your_neon_url`

2. **AUTH_SECRET** - Generate a secure random string
   - Generate with: `openssl rand -base64 32`
   - Add to Azure Portal settings

3. **NEON_API_KEY** (Optional) - If using Neon API for administration
   - Add to Azure Portal if needed

---

## Testing Your Deployment

Once code is deployed:

1. **Check App Status**
   ```bash
   az webapp show --name synestica --resource-group synesthetica-rg --query state
   ```

2. **View Logs**
   ```bash
   az webapp log tail --name synestica --resource-group synesthetica-rg
   ```

3. **Test Connectivity**
   ```bash
   curl https://synestica.azurewebsites.net/api/health
   ```

---

## File Upload Testing

Your app will use Azure Blob Storage for file uploads:
- Uploads go to: `synesthetica-uploads` container
- Files are accessible at: `https://synestheticastg.blob.core.windows.net/synesthetica-uploads/{filename}`

---

## Cost Estimation

- **App Service Plan (Free)**: $0/month
- **Storage (Standard LRS, ~1GB)**: ~$0.018/month (first 5GB)
- **Total**: Minimal cost during free tier

---

## Troubleshooting

### If deployment fails:
1. Check Kudu logs: https://synestica.scm.azurewebsites.net
2. View deployment information: `az webapp deployment list --name synestica --resource-group synesthetica-rg`
3. Check app settings are correct

### If storage access fails:
1. Verify connection string: `az storage account show-connection-string --name synestheticastg`
2. Check blob container exists: `az storage container list --account-name synestheticastg`
3. Verify CORS settings if needed

---

## Security Notes

⚠️ **Important**: Store sensitive values securely
- Never commit `AUTH_SECRET` or `DATABASE_URL` to version control
- Use Azure Key Vault for production secrets
- Rotate storage keys periodically

---

## Commands Reference

### View Web App Details
```bash
az webapp show --name synestica --resource-group synesthetica-rg
```

### View All Settings
```bash
az webapp config appsettings list --name synestica --resource-group synesthetica-rg
```

### Update Settings
```bash
az webapp config appsettings set --name synestica --resource-group synesthetica-rg --settings KEY=VALUE
```

### View Logs
```bash
az webapp log stream --name synestica --resource-group synesthetica-rg
```

---

## Application URL
**https://synestica.azurewebsites.net**

Ready to deploy! 🎉
