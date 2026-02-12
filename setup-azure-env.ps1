# Azure Environment Setup Script for Synesthetica
# This script avoids JSON escaping issues by setting variables directly

param(
    [Parameter(Mandatory=$false)]
    [string]$SubscriptionId = "5a4937f9-4275-4c47-b6d9-6ff040675a76",
    
    [Parameter(Mandatory=$false)]
    [string]$ResourceGroup = "synesthetica-rg",
    
    [Parameter(Mandatory=$false)]
    [string]$Location = "westeurope",
    
    [Parameter(Mandatory=$false)]
    [string]$AppName = "synestica",
    
    [Parameter(Mandatory=$false)]
    [string]$PlanName = "synesthetica-plan"
)

Write-Host "[SETUP] Setting up Azure environment variables..." -ForegroundColor Cyan

# Set subscription context
Write-Host "[INFO] Setting subscription context..." -ForegroundColor Yellow
az account set --subscription $SubscriptionId

# Check if resource group exists
Write-Host "[INFO] Checking resource group..." -ForegroundColor Yellow
$rgExists = az group exists --name $ResourceGroup
if ($rgExists -eq "true") {
    Write-Host "[OK] Resource group '$ResourceGroup' exists" -ForegroundColor Green
} else {
    Write-Host "[CREATE] Resource group '$ResourceGroup' does not exist" -ForegroundColor Red
    Write-Host "         Creating resource group..." -ForegroundColor Yellow
    az group create --name $ResourceGroup --location $Location --tags "project=synesthetica" "environment=production"
}

# Check if App Service Plan exists
Write-Host "[INFO] Checking App Service Plan..." -ForegroundColor Yellow
$planExists = az appservice plan show --name $PlanName --resource-group $ResourceGroup --query "id" -o tsv
if ($planExists) {
    Write-Host "[OK] App Service Plan '$PlanName' exists" -ForegroundColor Green
} else {
    Write-Host "[CREATE] App Service Plan '$PlanName' does not exist" -ForegroundColor Red
    Write-Host "         Creating App Service Plan..." -ForegroundColor Yellow
    az appservice plan create --name $PlanName --resource-group $ResourceGroup --location $Location --sku FREE --is-linux
}

# Check if Web App exists
Write-Host "[INFO] Checking Web App..." -ForegroundColor Yellow
$appExists = az webapp show --name $AppName --resource-group $ResourceGroup --query "id" -o tsv
if ($appExists) {
    Write-Host "[OK] Web App '$AppName' exists" -ForegroundColor Green
} else {
    Write-Host "[CREATE] Web App '$AppName' does not exist" -ForegroundColor Red
    Write-Host "         Creating Web App..." -ForegroundColor Yellow
    $runtime = "NODE:20-lts"
    az webapp create --name $AppName --resource-group $ResourceGroup --plan $PlanName --runtime $runtime
}

# Get the storage account connection string (if it exists)
Write-Host "[INFO] Checking Storage Account..." -ForegroundColor Yellow
$storageAccount = "synestheticastorage"
$storageExists = az storage account show --name $storageAccount --resource-group $ResourceGroup --query "id" -o tsv
if ($storageExists) {
    Write-Host "[OK] Storage Account '$storageAccount' exists" -ForegroundColor Green
    Write-Host "     Retrieving connection string..." -ForegroundColor Yellow
    $connString = az storage account show-connection-string --name $storageAccount --resource-group $ResourceGroup -o tsv
    Write-Host "     Connection string retrieved" -ForegroundColor Green
} else {
    Write-Host "[WARN] Storage Account '$storageAccount' not found" -ForegroundColor Yellow
    Write-Host "       Storage will be created in the next step" -ForegroundColor Cyan
}

Write-Host "`n[OK] Azure environment setup complete!" -ForegroundColor Green
Write-Host "`n[NEXT] Next steps:" -ForegroundColor Cyan
Write-Host "       1. Update your environment variables in Azure Portal" -ForegroundColor White
Write-Host "       2. Set these in your Web App Configuration:" -ForegroundColor White
Write-Host "          - NODE_ENV=production" -ForegroundColor Gray
Write-Host "          - AZURE_STORAGE_CONNECTION_STRING=[your connection string]" -ForegroundColor Gray
Write-Host "          - DATABASE_URL=[your Neon database URL]" -ForegroundColor Gray
Write-Host "          - AUTH_SECRET=[your auth secret]" -ForegroundColor Gray
