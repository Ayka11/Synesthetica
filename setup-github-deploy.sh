#!/bin/bash
# GitHub + Azure deployment setup helper

echo "==== Synesthetica GitHub to Azure Deploy Setup ===="
echo ""

# Get username
echo "Enter your GitHub username:"
read GITHUB_USER

if [ -z "$GITHUB_USER" ]; then
  echo "GitHub username is required"
  exit 1
fi

REPO_NAME="synesthetica-app"
GITHUB_URL="https://github.com/${GITHUB_USER}/${REPO_NAME}.git"

echo ""
echo "Expected GitHub URL: $GITHUB_URL"
echo "Repository name: $REPO_NAME"
echo ""
echo "Before continuing, ensure:"
echo "1. You've created the GitHub repo at:"
echo "   https://github.com/new"
echo "2. Repository name is: $REPO_NAME"
echo "3. You have the HTTPS URL ready"
echo ""
read -p "Press Enter to continue..."

# Configure git remote
echo ""
echo "[Step 1] Setting up Git remote..."
git remote remove origin 2>/dev/null || true
git remote add origin "$GITHUB_URL"
echo "✓ Git remote configured"

# Get publish profile
echo ""
echo "[Step 2] Downloading Azure publish profile..."
az webapp deployment list-publishing-profiles \
  --name "synestica" \
  --resource-group "synesthetica-rg" \
  --output xml > publish-profile.xml

if [ -f "publish-profile.xml" ]; then
  echo "✓ Publish profile saved to: publish-profile.xml"
  PROFILE_SIZE=$(wc -c < publish-profile.xml)
  echo "  File size: $PROFILE_SIZE bytes"
else
  echo "✗ Failed to download publish profile"
  exit 1
fi

# Show next steps
echo ""
echo "==== NEXT STEPS ===="
echo ""
echo "1. Go to GitHub repo settings:"
echo "   https://github.com/${GITHUB_USER}/${REPO_NAME}/settings/secrets/actions"
echo ""
echo "2. Create new secret 'AZURE_PUBLISH_PROFILE'"
echo "   Copy contents of: publish-profile.xml"
echo ""
echo "3. After secret is added, run:"
echo "   git push -u origin master"
echo ""
echo "4. Check deployment:"
echo "   https://github.com/${GITHUB_USER}/${REPO_NAME}/actions"
echo ""
echo "==== Done! ===="
