# Azure App Settings Configuration (No Storage API)

## Required Application Settings

### Core Settings
- **NODE_ENV**: `production`
- **PORT**: `8080`
- **HOST**: `0.0.0.0`
- **NEXT_PUBLIC_APP_URL**: `https://synestica.azurewebsites.net`

### File Storage Settings (Local Only)
- **UPLOADS_PATH**: `/home/site/wwwroot/uploads`

### Database Settings
- **DATABASE_URL**: `[Your Neon database URL]`

### Authentication Settings
- **AUTH_SECRET**: `3961b4ee3fb3d1998dac86ae2665b74e18753df772effc9cc1dad6173d36ed3f7d3bb84f27f3d2c3806495f7180d556ade9e7a3188fec5bed82c578eb5193f6a`

## Step-by-Step Instructions

### 1. Navigate to App Settings
1. Azure Portal → App Services → synestica
2. Click "Configuration" in left menu
3. Click "+ New application setting"

### 2. Add Required Settings
Add each setting from the list above. **No Azure Storage settings needed!**

### 3. Save and Restart
1. Click "Save" at the top
2. Wait for app to restart (1-2 minutes)

## Storage Solution

### Local File Storage
- Files are stored locally in `/home/site/wwwroot/uploads/audio/`
- Served via API endpoint: `/api/audio/[filename]`
- No Azure Storage API required
- Works perfectly with Azure App Service free tier

### File Access
- Upload endpoint: `/api/sonify-upload`
- Download endpoint: `/api/audio/[filename]`
- Files persist across app restarts
- Automatic cleanup can be added if needed

## Benefits of Local Storage

### Advantages
- ✅ **No additional Azure services needed**
- ✅ **No extra costs**
- ✅ **Simple implementation**
- ✅ **Fast file access**
- ✅ **Works with free tier**

### File Persistence
- Files stored in App Service file system
- Persists across app restarts
- Can be backed up if needed
- Supports up to 1GB storage on free tier

## Verification

After configuration:
1. Check app loads: https://synestica.azurewebsites.net
2. Test file upload via sonify-upload endpoint
3. Verify audio files play via /api/audio/[filename]
4. Check uploads directory contains files

## Troubleshooting

If file uploads don't work:
1. Check UPLOADS_PATH setting is correct
2. Verify uploads directory permissions
3. Check App Service logs
4. Test API endpoints manually

## Environment Variable Format

All settings should be in format:
```
Name: VARIABLE_NAME
Value: variable_value
```

No quotes needed in the values field.
