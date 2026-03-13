# MultiMart Deployment Guide

Complete guide for deploying the MultiMart multi-vendor marketplace to production.

## Prerequisites

- Node.js 18 or higher
- npm or yarn package manager
- Supabase account (free tier works)
- Domain name (optional but recommended)

## Environment Configuration

### Required Environment Variables

Create a `.env.local` file (or configure in your hosting platform):

```env
# Supabase Configuration (Required)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# JWT Configuration (Required)
JWT_SECRET=your_secure_random_string_here

# App Configuration
NEXT_PUBLIC_APP_URL=https://yourdomain.com
NODE_ENV=production
```

### Generating a Secure JWT Secret

Generate a secure random string for JWT_SECRET:

```bash
# Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Using OpenSSL
openssl rand -hex 32
```

## Supabase Setup

### 1. Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in project details and create

### 2. Get API Keys

1. Go to Project Settings > API
2. Copy your project URL (NEXT_PUBLIC_SUPABASE_URL)
3. Copy your anon/public key (NEXT_PUBLIC_SUPABASE_ANON_KEY)

### 3. Database Migration

The database schema has already been applied through the Supabase migration tool. To verify:

1. Go to Supabase Dashboard > Database > Tables
2. You should see all tables: profiles, marts, products, orders, etc.

If tables don't exist, check the SQL Editor for applied migrations.

## Deployment Options

### Option 1: Vercel (Recommended)

Vercel is the easiest way to deploy Next.js applications.

#### Step-by-Step:

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/multimart.git
   git push -u origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Select your GitHub repository
   - Configure project settings

3. **Add Environment Variables**
   - In Vercel dashboard, go to Settings > Environment Variables
   - Add all required variables from your `.env.local`
   - Make sure to add them for Production, Preview, and Development

4. **Deploy**
   - Vercel will automatically deploy
   - Every push to main branch triggers a new deployment

#### Custom Domain on Vercel:

1. Go to Settings > Domains
2. Add your domain
3. Update DNS records as instructed
4. Wait for SSL certificate (automatic)

### Option 2: Netlify

1. **Build Configuration**

   Create `netlify.toml` (already exists):
   ```toml
   [build]
   command = "npx next build"
   publish = ".next"

   [[plugins]]
   package = "@netlify/plugin-nextjs"
   ```

2. **Deploy**
   - Connect GitHub repository to Netlify
   - Add environment variables
   - Deploy

### Option 3: Docker

Build and run with Docker:

```bash
# Build image
docker build -t multimart .

# Run container
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_SUPABASE_URL=your_url \
  -e NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key \
  -e JWT_SECRET=your_secret \
  multimart
```

For production, use docker-compose:

```yaml
version: '3.8'
services:
  multimart:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
      - NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}
      - JWT_SECRET=${JWT_SECRET}
      - NODE_ENV=production
    restart: unless-stopped
```

### Option 4: DigitalOcean App Platform

1. Create new app from GitHub
2. Configure build settings:
   - Build Command: `npm run build`
   - Run Command: `npm start`
3. Add environment variables
4. Deploy

### Option 5: AWS (EC2 or Elastic Beanstalk)

#### EC2 Manual Setup:

1. **Launch EC2 Instance**
   - Ubuntu 22.04 LTS recommended
   - t2.small or larger

2. **Install Dependencies**
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y

   # Install Node.js 18
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt install -y nodejs

   # Install PM2
   sudo npm install -g pm2
   ```

3. **Deploy Application**
   ```bash
   # Clone repository
   git clone https://github.com/yourusername/multimart.git
   cd multimart

   # Install dependencies
   npm ci

   # Create .env.local with production values
   nano .env.local

   # Build application
   npm run build

   # Start with PM2
   pm2 start npm --name "multimart" -- start
   pm2 save
   pm2 startup
   ```

4. **Setup Nginx Reverse Proxy**
   ```bash
   sudo apt install nginx

   # Create Nginx configuration
   sudo nano /etc/nginx/sites-available/multimart
   ```

   Add configuration:
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

   Enable site:
   ```bash
   sudo ln -s /etc/nginx/sites-available/multimart /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

5. **Setup SSL with Let's Encrypt**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.com
   ```

## Post-Deployment Steps

### 1. Create First Admin User

1. Register a new account through the web interface
2. This first user automatically becomes admin
3. All subsequent users will be buyers by default

### 2. Test Core Functionality

- Register/Login with 2FA
- Create a mart (admin)
- Submit seller application (buyer)
- Approve seller application (admin)
- Assign seller to mart (admin)
- Create products (seller)
- Browse and purchase (buyer)

### 3. Configure Email (Optional)

For production 2FA codes, integrate an email service:

1. Choose provider (SendGrid, AWS SES, etc.)
2. Update 2FA code generation to send emails
3. Currently, codes are logged to console (development only)

### 4. Setup Monitoring

Recommended monitoring:
- **Vercel**: Built-in analytics
- **Sentry**: Error tracking
- **LogRocket**: Session replay
- **New Relic**: Performance monitoring

### 5. Database Backups

Supabase automatically backs up your database, but for critical data:

1. Go to Supabase Dashboard > Database > Backups
2. Enable Point-in-Time Recovery (paid plans)
3. Export regular backups using:
   ```bash
   pg_dump "postgresql://..." > backup.sql
   ```

## Security Checklist

- [ ] Change default JWT_SECRET to secure random string
- [ ] Never commit .env files to version control
- [ ] Enable CORS only for your domain
- [ ] Set up rate limiting (already implemented)
- [ ] Enable Supabase Row Level Security (already enabled)
- [ ] Use HTTPS in production
- [ ] Keep dependencies updated
- [ ] Monitor for security vulnerabilities
- [ ] Implement proper logging
- [ ] Set up alerts for suspicious activity

## Performance Optimization

### 1. Next.js Optimizations

Already implemented:
- Image optimization
- Code splitting
- Server-side rendering

### 2. Database Optimizations

Already implemented:
- Indexes on frequently queried columns
- Efficient query patterns
- Connection pooling (via Supabase)

### 3. Caching Strategy

Consider adding:
- Redis for session storage
- CDN for static assets
- Browser caching headers

### 4. Image Storage

For production, use:
- Cloudinary
- AWS S3 + CloudFront
- Supabase Storage

Update product image URLs to use your storage service.

## Scaling Considerations

### Horizontal Scaling

Next.js on Vercel auto-scales. For self-hosted:
- Load balancer (AWS ALB, Nginx)
- Multiple application instances
- Session store (Redis)

### Database Scaling

Supabase provides:
- Connection pooling
- Read replicas (paid plans)
- Point-in-Time Recovery

For high traffic:
- Implement caching layer
- Use database indexes effectively
- Consider read replicas

### CDN Setup

Use CDN for:
- Static assets
- Product images
- Generated pages

Providers:
- Cloudflare (free tier)
- AWS CloudFront
- Vercel Edge Network (automatic)

## Maintenance

### Regular Updates

```bash
# Check for updates
npm outdated

# Update dependencies
npm update

# Rebuild and redeploy
npm run build
```

### Database Migrations

For schema changes:
1. Test locally
2. Create migration SQL
3. Apply via Supabase dashboard
4. Update TypeScript types

### Monitoring Logs

- Check application logs regularly
- Monitor error rates
- Track API response times
- Review security alerts

## Troubleshooting

### Build Fails

```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

### Database Connection Issues

- Verify Supabase URL and keys
- Check IP whitelist (if configured)
- Test connection from local machine

### 2FA Codes Not Working

- Check system time synchronization
- Verify code expiry (10 minutes)
- Check console logs for generated codes

### Performance Issues

- Enable Next.js analytics
- Check database query performance
- Review server logs
- Monitor memory usage

## Support

For issues or questions:
- Check README.md for setup instructions
- Review API_DOCUMENTATION.md for API details
- Create GitHub issue for bugs
- Check Supabase documentation

## Production Checklist

Before going live:

- [ ] All environment variables configured
- [ ] JWT_SECRET is secure and random
- [ ] Database migration applied
- [ ] First admin user created and tested
- [ ] SSL certificate installed
- [ ] Custom domain configured
- [ ] Monitoring setup
- [ ] Backups configured
- [ ] Security headers enabled
- [ ] Rate limiting tested
- [ ] Error tracking enabled
- [ ] Documentation reviewed
- [ ] Test all user flows
- [ ] Load testing completed
- [ ] Rollback plan prepared

---

Your MultiMart marketplace is now ready for production!
