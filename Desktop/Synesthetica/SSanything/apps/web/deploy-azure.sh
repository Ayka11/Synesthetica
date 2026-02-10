#!/bin/bash

# Azure Deployment Script for Synesthetica
echo "🚀 Starting Azure deployment for Synesthetica..."

# Variables
RESOURCE_GROUP="synesthetica-rg"
APP_NAME="synesthetica-app"
LOCATION="westeurope"
PLAN="synesthetica-plan"
STORAGE_ACCOUNT="synestheticastorage"

echo "📋 Configuration:"
echo "Resource Group: $RESOURCE_GROUP"
echo "App Name: $APP_NAME"
echo "Location: $LOCATION"

# Check if Azure CLI is installed
if ! command -v az &> /dev/null; then
    echo "❌ Azure CLI not found. Please install Azure CLI first."
    echo "Visit: https://docs.microsoft.com/en-us/cli/azure/install-azure-cli"
    exit 1
fi

# Login to Azure
echo "🔐 Logging into Azure..."
az login

# Create Resource Group
echo "📦 Creating resource group..."
az group create \
    --name $RESOURCE_GROUP \
    --location $LOCATION \
    --tags "project=synesthetica environment=production"

# Create App Service Plan (Free Tier)
echo "📋 Creating App Service Plan..."
az appservice plan create \
    --name $PLAN \
    --resource-group $RESOURCE_GROUP \
    --location $LOCATION \
    --sku FREE \
    --is-linux

# Create Storage Account
echo "💾 Creating Storage Account..."
az storage account create \
    --name $STORAGE_ACCOUNT \
    --resource-group $RESOURCE_GROUP \
    --location $LOCATION \
    --sku Standard_LRS \
    --kind StorageV2

# Get storage connection string
echo "🔗 Getting storage connection string..."
CONNECTION_STRING=$(az storage account show-connection-string \
    --name $STORAGE_ACCOUNT \
    --resource-group $RESOURCE_GROUP \
    --query connectionString \
    --output tsv)

# Create blob container
echo "📦 Creating blob container..."
az storage container create \
    --name synesthetica-uploads \
    --account-name $STORAGE_ACCOUNT \
    --public-access blob

# Create Web App
echo "🌐 Creating Web App..."
az webapp create \
    --name $APP_NAME \
    --resource-group $RESOURCE_GROUP \
    --plan $PLAN \
    --runtime "NODE:18-lts" \
    --deployment-local-git

# Configure Web App settings
echo "⚙️ Configuring Web App settings..."
az webapp config appsettings set \
    --name $APP_NAME \
    --resource-group $RESOURCE_GROUP \
    --settings \
    NODE_ENV=production \
    WEBSITE_RUN_FROM_PACKAGE=1 \
    AZURE_STORAGE_CONNECTION_STRING="$CONNECTION_STRING" \
    AZURE_STORAGE_CONTAINER_NAME="synesthetica-uploads"

# Enable CORS
echo "🌐 Enabling CORS..."
az webapp cors add \
    --name $APP_NAME \
    --resource-group $RESOURCE_GROUP \
    --allowed-origins "*" \
    --allowed-methods "GET,POST,PUT,DELETE,OPTIONS" \
    --allowed-headers "*"

# Get deployment credentials
echo "🔑 Getting deployment credentials..."
DEPLOYMENT_USER=$(az webapp deployment list-publishing-credentials \
    --name $APP_NAME \
    --resource-group $RESOURCE_GROUP \
    --query "[0].publishingUserName" \
    --output tsv)

DEPLOYMENT_PASSWORD=$(az webapp deployment list-publishing-credentials \
    --name $APP_NAME \
    --resource-group $RESOURCE_GROUP \
    --query "[0].publishingPassword" \
    --output tsv)

# Get Git URL
GIT_URL=$(az webapp deployment source config-local-git \
    --name $APP_NAME \
    --resource-group $RESOURCE_GROUP \
    --query url \
    --output tsv)

echo "✅ Azure deployment setup complete!"
echo ""
echo "📋 Next Steps:"
echo "1. Add Azure credentials to GitHub repository secrets:"
echo "   - AZURE_CREDENTIALS: $DEPLOYMENT_USER:$DEPLOYMENT_PASSWORD"
echo ""
echo "2. Update your environment variables in .env.azure:"
echo "   - AZURE_STORAGE_CONNECTION_STRING: $CONNECTION_STRING"
echo "   - NEXT_PUBLIC_APP_URL: https://$APP_NAME.azurewebsites.net"
echo ""
echo "3. Git remote for deployment:"
echo "   git remote add azure $GIT_URL"
echo ""
echo "🎉 Your app will be available at: https://$APP_NAME.azurewebsites.net"
