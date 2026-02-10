# Azure Deployment Checklist

## Pre-Deployment Checklist ✅

### Azure Resources
- [ ] Azure subscription active
- [ ] Azure CLI installed locally
- [ ] Resource group created: `synesthetica-rg`
- [ ] App Service Plan created (Free F1 tier)
- [ ] Storage account created
- [ ] Blob container created: `synesthetica-uploads`

### Application Configuration
- [ ] Package.json updated with build scripts
- [ ] Azure Blob Storage dependency added
- [ ] Azure storage utility created
- [ ] API routes updated for Azure storage
- [ ] Environment variables configured
- [ ] Dockerfile created for deployment
- [ ] GitHub Actions workflow created

### GitHub Setup
- [ ] Repository pushed to GitHub
- [ ] GitHub Actions enabled
- [ ] Azure credentials added as repository secrets
- [ ] Branch protection configured (optional)

## Deployment Steps 🚀

### 1. Run Azure Setup Script
```bash
chmod +x deploy-azure.sh
./deploy-azure.sh
```

### 2. Configure Environment
```bash
cp .env.azure .env.production
# Edit .env.production with your actual values
```

### 3. Update GitHub Secrets
- Navigate to: Repository → Settings → Secrets and variables → Actions
- Add: `AZURE_CREDENTIALS` (from script output)

### 4. Trigger Deployment
```bash
git add .
git commit -m "Configure for Azure deployment"
git push origin main
```

## Post-Deployment Verification ✅

### Application Tests
- [ ] App loads at: `https://your-app-name.azurewebsites.net`
- [ ] All pages load without errors
- [ ] Audio processing works
- [ ] File uploads generate Azure blob URLs
- [ ] Database connectivity maintained

### API Endpoint Tests
- [ ] `/api/sonify-upload` works with Azure storage
- [ ] Audio files accessible via blob URLs
- [ ] CORS headers properly configured
- [ ] Error handling works correctly

### Performance Tests
- [ ] Page load time < 10 seconds
- [ ] File uploads complete successfully
- [ ] Audio generation and playback works
- [ ] Mobile responsive design works

## Monitoring Setup 📊

### Azure Monitoring
- [ ] Application Insights configured
- [ ] Log streaming enabled
- [ ] Performance monitoring active
- [ ] Error alerts configured

### Cost Management
- [ ] Budget alerts set up
- [ ] Resource usage monitoring
- [ ] Free tier limits tracked

## Troubleshooting Guide 🔧

### Common Issues & Solutions

#### Deployment Fails
**Problem**: GitHub Actions deployment fails
**Solution**: 
1. Check Azure credentials in GitHub secrets
2. Verify resource names match
3. Check Azure subscription status

#### File Upload Errors
**Problem**: Audio files not saving
**Solution**:
1. Verify storage connection string
2. Check container permissions
3. Monitor storage quota usage

#### App Not Loading
**Problem**: 503 Service Unavailable
**Solution**:
1. Check app service status
2. Restart the app service
3. Review deployment logs

#### CORS Issues
**Problem**: Browser blocks API requests
**Solution**:
1. Verify CORS configuration
2. Check allowed origins
3. Update app settings

#### Performance Issues
**Problem**: Slow loading times
**Solution**:
1. Monitor compute time usage
2. Optimize bundle size
3. Consider upgrading tier

## Emergency Commands 🚨

### Quick Fixes
```bash
# Restart app service
az webapp restart --name synesthetica-app --resource-group synesthetica-rg

# View logs
az webapp log tail --name synesthetica-app --resource-group synesthetica-rg

# Redeploy
git commit --allow-empty -m "Trigger redeploy" && git push origin main
```

### Rollback
```bash
# Revert to previous commit
git revert HEAD
git push origin main
```

## Success Metrics 📈

### Performance Targets
- Page Load: < 10 seconds
- File Upload: < 30 seconds
- Audio Generation: < 60 seconds
- Uptime: > 95%

### Cost Targets
- Monthly Cost: $0 (free tier)
- Storage Usage: < 5GB
- Compute Time: < 60 hours/month

## Next Steps 🎯

### Scaling Preparation
- Monitor usage patterns
- Plan tier upgrades
- Prepare custom domain
- Set up CI/CD enhancements

### Feature Enhancements
- Add CDN for static assets
- Implement caching strategies
- Optimize database queries
- Add advanced monitoring

---

**Deployment Status**: 🟡 Ready for Deployment
**Last Updated**: $(date)
**Version**: 1.0.0
