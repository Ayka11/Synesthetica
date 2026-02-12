# Deploy via GitHub to Azure

Your app is ready to deploy via GitHub Actions! Follow these steps:

## Step 1: Create GitHub Repository

1. Go to https://github.com/new
2. Enter repository name: `synesthetica-app` (or whatever you prefer)
3. Choose: **Public** or **Private** (your choice)
4. Click **Create repository**
5. Copy the HTTPS URL (e.g., `https://github.com/YOUR-USERNAME/synesthetica-app.git`)

## Step 2: Configure Git Remote

Replace `YOUR-GITHUB-URL` with your actual GitHub URL:

```powershell
cd c:\Users\User\Desktop\Synesthetica\SSanything\apps\web

# Add GitHub as origin
git remote add origin https://github.com/YOUR-USERNAME/synesthetica-app.git

# Verify remote
git remote -v
```

Expected output:
```
azure   https://synestica.scm.azurewebsites.net:443/synestica.git (fetch)
azure   https://synestica.scm.azurewebsites.net:443/synestica.git (push)
origin  https://github.com/YOUR-USERNAME/synesthetica-app.git (fetch)
origin  https://github.com/YOUR-USERNAME/synesthetica-app.git (push)
```

## Step 3: Get Azure Publish Profile

Run this command and save the output:

```powershell
az webapp deployment list-publishing-profiles `
  --name "synestica" `
  --resource-group "synesthetica-rg" `
  --output xml > publish-profile.xml
```

This creates a file `publish-profile.xml` with your deployment credentials.

## Step 4: Add GitHub Secret

1. Go to your GitHub repo: https://github.com/YOUR-USERNAME/synesthetica-app
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Name: `AZURE_PUBLISH_PROFILE`
5. Value: Copy entire contents of `publish-profile.xml` file
6. Click **Add secret**

## Step 5: Push to GitHub

```powershell
cd c:\Users\User\Desktop\Synesthetica\SSanything\apps\web

# Push to GitHub (use personal access token if prompted)
git push -u origin master
```

**If prompted for password:**
- Use a GitHub Personal Access Token (PAT) instead of your password
- Create one: https://github.com/settings/tokens → Generate new token (classic)
- Scopes needed: `repo`, `workflow`

## Step 6: Watch Deployment

1. Go to your GitHub repo
2. Click **Actions** tab
3. Watch "Deploy to Azure" workflow run
4. When complete, your app deploys to Azure automatically! 🚀

## What Happens Next

Every time you push to `main` or `master` branch:
1. GitHub Actions triggers automatically
2. App is built (`npm run build`)
3. Deployed to Azure Web App via publish profile
4. App goes live at https://synestica.azurewebsites.net

## Troubleshooting

### If deployment fails in GitHub Actions:

1. Check workflow logs: GitHub repo → **Actions** → click failed run → expand step
2. Common issues:
   - **Secret not set**: Make sure `AZURE_PUBLISH_PROFILE` is added to GitHub Secrets
   - **Branch name wrong**: Workflow triggers on `main` or `master`
   - **Publish profile invalid**: Re-download and update secret

### If app still shows quota error:

The Azure quota issue is separate from GitHub deployment. You still need to:
1. Wait 24 hours for quota reset, OR
2. Upgrade to paid tier (B1 Basic ~$15/month)

GitHub Actions will queue the deployment and run it once quota is available.

## To Remove Old Azure Remote (Optional)

If you no longer need direct Azure Git pushing:

```powershell
git remote remove azure
```

Your app is now managed via GitHub! ✅
