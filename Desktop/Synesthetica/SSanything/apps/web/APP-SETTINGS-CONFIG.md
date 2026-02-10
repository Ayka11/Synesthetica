# Azure App Settings Configuration

## Required Application Settings

### Core Settings
- **NODE_ENV**: `production`
- **PORT**: `8080`
- **HOST**: `0.0.0.0`
- **NEXT_PUBLIC_APP_URL**: `https://synestica.azurewebsites.net`

### Azure Storage Settings
- **AZURE_STORAGE_CONNECTION_STRING**: `[Get from Storage Account > Access keys]`
- **AZURE_STORAGE_CONTAINER_NAME**: `synesthetica-uploads`

### Database Settings
- **DATABASE_URL**: `[Your Neon database URL]`

### Authentication Settings
- **AUTH_SECRET**: `3961b4ee3fb3d1998dac86ae2665b74e18753df772effc9cc1dad6173d36ed3f7d3bb84f27f3d2c3806495f7180d556ade9e7a3188fec5bed82c578eb5193f6a`

## Step-by-Step Instructions

### 1. Navigate to App Settings
1. Azure Portal → App Services → synestica
2. Click "Configuration" in left menu
3. Click "+ New application setting"

### 2. Get Storage Connection String
1. Go to Storage Account → synestheticastorage
2. Click "Access keys"
3. Click "Show keys"
4. Copy the Connection string
5. Paste as AZURE_STORAGE_CONNECTION_STRING

### 3. Add Neon Database URL
1. Get your Neon database URL from your Neon dashboard
2. Paste as DATABASE_URL

### 4. Save and Restart
1. Click "Save" at the top
2. Wait for app to restart (1-2 minutes)

## Verification

After configuration:
1. Check app loads: https://synestica.azurewebsites.net
2. Test API endpoints
3. Verify file uploads work
4. Check audio processing

## Troubleshooting

If app doesn't load:
1. Check Application Settings are correct
2. Verify storage connection string format
3. Check database URL is valid
4. Review App Service logs

## Environment Variable Format

All settings should be in format:
```
Name: VARIABLE_NAME
Value: variable_value
```

No quotes needed in the values field.
