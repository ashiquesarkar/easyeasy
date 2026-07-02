# SessionWallet DEX Frontend

A high-performance decentralized exchange interface for SessionWallet on Base network.

## Tech Stack
- React 18 + Vite
- Wagmi v2 + Viem
- RainbowKit
- TailwindCSS
- React Query

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Add environment variables
# Copy .env.example to .env and fill in values
# VITE_API_KEY is required

# 3. Start development server
npm run dev
```

## Production Deployment (VPS + Nginx)

Follow these steps to deploy the application on a Linux VPS (Ubuntu/Debian) with Nginx.

### 1. VPS Setup & Dependencies

Connect to your VPS via SSH and install Node.js and Nginx:

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Nginx
sudo apt install nginx -y

# Install Node.js (v20) & npm
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 (optional, but good for process management if you ever add a Node backend)
sudo npm install -g pm2
```

### 2. Build the Frontend

Clone or transfer your code to the VPS, then build it:

```bash
# Clone repo (or upload files via SCP)
git clone <your-repo-url> /var/www/dex-frontend
cd /var/www/dex-frontend

# Ensure your .env file is present with production values
nano .env 

# Install dependencies and build
npm install
npm run build
```

This will create a `dist` folder containing your production-ready static files.

### 3. Nginx Configuration

Create a new Nginx configuration file for your site:

```bash
sudo nano /etc/nginx/sites-available/dex-frontend
```

Add the following configuration (replace `your_domain.com` with your actual domain or IP):

```nginx
server {
    listen 80;
    server_name your_domain.com; # Replace with your domain or IP

    root /var/www/dex-frontend/dist;
    index index.html;

    # Gzip Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 10240;
    gzip_proxied expired no-cache no-store private auth;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml application/javascript;
    gzip_disable "MSIE [1-6]\.";

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2?|eot|ttf|otf)$ {
        expires 1y;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
}
```

Enable the site and restart Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/dex-frontend /etc/nginx/sites-enabled/
sudo nginx -t # Test configuration
sudo systemctl reload nginx
```

### 4. SSL Certificate (Recommended)

Secure your site with a free SSL certificate from Let's Encrypt:

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d your_domain.com
```

## Common Issues & Gotchas

1. **404 Errors on Page Reload (React Router)**
   - *Issue*: Refreshing a page (e.g., `/swap`) gives a 404 error on Nginx.
   - *Fix*: The Nginx config block `try_files $uri $uri/ /index.html;` ensures that all unmatched routes are redirected to `index.html` so React Router can handle them. Ensure this line is present.

2. **BigInt Serialization Errors**
   - *Issue*: `TypeError: Do not know how to serialize a BigInt`
   - *Fix*: The frontend code handles formatting BigInts to strings (e.g., in `utils/format.js`) before sending them to the backend API or passing them to UI components. Ensure `toString()` is used when parsing token amounts.

3. **Wagmi SSR Hydration Errors**
   - *Issue*: UI mismatches between server and client during hydration.
   - *Fix*: `ssr: false` is set in the `src/config/wagmi.js` config to prevent hydration issues with RainbowKit.

4. **Environment Variables Not Loading**
   - *Issue*: API keys or URLs are `undefined`.
   - *Fix*: In Vite, all environment variables exposed to the frontend MUST start with `VITE_`. (e.g., `VITE_API_KEY`). Ensure `.env` is present during the `npm run build` step.

5. **CORS Errors Calling the Backend API**
   - *Issue*: Browsers block the API request due to CORS.
   - *Fix*: Ensure your backend API at `http://139.59.24.177` is configured to accept cross-origin requests from your frontend domain.

6. **Missing Polyfills (Buffer/global)**
   - *Issue*: Some Web3 libraries expect Node.js globals.
   - *Fix*: Vite config includes `define: { global: 'globalThis' }`. If you encounter Buffer issues, you may need to install the `buffer` package and polyfill it.
