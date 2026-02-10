# Azure CLI Installation Guide

## Windows Installation

### Option 1: Download Installer (Recommended)
1. Go to: https://aka.ms/installazurecliwindows
2. Download and run the MSI installer
3. Restart PowerShell/Command Prompt

### Option 2: Install via PowerShell (Admin)
```powershell
# Run PowerShell as Administrator
Invoke-WebRequest -Uri https://aka.ms/installazurecliwindows -OutFile .\AzureCLI.msi
Start-Process msiexec.exe -ArgumentList '/i AzureCLI.msi /quiet' -Wait
```

### Option 3: Install via Winget
```powershell
winget install Microsoft.AzureCLI
```

## After Installation

### 1. Restart your terminal
### 2. Verify installation
```bash
az --version
```

### 3. Login to Azure
```bash
az login
```

### 4. Run deployment script
```bash
.\deploy-azure.sh
```

## Alternative: Use Azure Portal (Manual Setup)

If you prefer not to install Azure CLI, you can create resources manually in the Azure Portal:

### Step 1: Create Resource Group
1. Go to Azure Portal: https://portal.azure.com
2. Search "Resource Groups"
3. Click "+ Create"
4. Name: `synesthetica-rg`
5. Region: `West Europe`
6. Click "Review + create" then "Create"

### Step 2: Create App Service Plan
1. In your resource group, click "+ Create"
2. Search "App Service Plan"
3. Click "Create"
4. Name: `synesthetica-plan`
5. Region: `West Europe`
6. Operating System: `Linux`
7. SKU and size: `Free F1`
8. Click "Review + create" then "Create"

### Step 3: Create Web App
1. In your resource group, click "+ Create"
2. Search "Web App"
3. Click "Create"
4. Name: `synestica`
5. Runtime stack: `Node.js 20 LTS`
6. Operating System: `Linux`
7. Region: `West Europe`
8. App Service Plan: Select `synesthetica-plan`
9. Click "Review + create" then "Create"

### Step 4: Create Storage Account
1. In your resource group, click "+ Create"
2. Search "Storage Account"
3. Click "Create"
4. Name: `synestheticastorage` (must be unique)
5. Region: `West Europe`
6. Performance: `Standard`
7. Redundancy: `Locally-redundant storage (LRS)`
8. Click "Review + create" then "Create"

### Step 5: Create Blob Container
1. Go to your storage account
2. Click "Containers" in the left menu
3. Click "+ Container"
4. Name: `synesthetica-uploads`
5. Public access level: `Blob`
6. Click "Create"

### Step 6: Configure App Settings
1. Go to your Web App (`synestica`)
2. Click "Configuration" in the left menu
3. Click "+ New application setting"
4. Add these settings:
   - `NODE_ENV`: `production`
   - `AZURE_STORAGE_CONNECTION_STRING`: [Get from Storage Account > Access keys]
   - `AZURE_STORAGE_CONTAINER_NAME`: `synesthetica-uploads`
   - `DATABASE_URL`: [Your Neon database URL]
   - `AUTH_SECRET`: [Generate a secure secret]
5. Click "Save"

### Step 7: Configure GitHub Deployment
1. Go to your Web App
2. Click "Deployment Center" in the left menu
3. Source: `GitHub`
4. Click "Continue"
5. Select your repository and branch
6. Click "Continue"
7. Build provider: `GitHub Actions`
8. Click "Continue"
9. Click "Finish"

This will create a GitHub Actions workflow in your repository automatically!
