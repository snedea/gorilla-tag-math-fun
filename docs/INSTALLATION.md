# Installation Guide

Complete guide for setting up the Gorilla Tag Fun Math Game locally.

## Prerequisites

### Required Software
- **Node.js** 18.0.0 or higher (LTS recommended)
- **npm** 9.0.0 or higher (comes with Node.js)
- **Git** 2.30.0 or higher
- **Modern web browser** (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)

### System Requirements

**Desktop Development:**
- OS: Windows 10+, macOS 11+, or Linux (Ubuntu 20.04+)
- RAM: 4GB minimum, 8GB recommended
- Disk Space: 500MB for project + dependencies

**Browser Requirements:**
- WebGL 2.0 support
- WebAssembly support
- Web Audio API support
- ES6+ JavaScript support

## Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/snedea/gorilla-tag-fun.git
cd gorilla-tag-fun
```

### 2. Install Dependencies

```bash
npm install
```

This will install:
- **three** - 3D rendering engine
- **@dimforge/rapier3d-compat** - Physics engine
- **howler** - Audio engine
- **@tweenjs/tween.js** - Animation library
- **vite** - Build tool and dev server
- **vitest** - Unit testing framework
- **@playwright/test** - E2E testing framework
- **eslint** - Code linting
- **prettier** - Code formatting

### 3. Start Development Server

```bash
npm run dev
```

The game will be available at:
- **Local**: http://localhost:5173
- **Network**: http://[your-ip]:5173 (for mobile device testing)

## Detailed Setup

### Installing Node.js

**macOS:**
```bash
# Using Homebrew
brew install node

# Or download from nodejs.org
# https://nodejs.org/en/download/
```

**Windows:**
```powershell
# Using Chocolatey
choco install nodejs-lts

# Or download installer from nodejs.org
# https://nodejs.org/en/download/
```

**Linux (Ubuntu/Debian):**
```bash
# Using NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
npm --version
```

### Verifying Installation

```bash
# Check Node.js version
node --version
# Should output: v18.x.x or higher

# Check npm version
npm --version
# Should output: 9.x.x or higher

# Check Git version
git --version
# Should output: 2.30.x or higher
```

## Development Environment Setup

### VSCode (Recommended)

1. **Install VSCode**: https://code.visualstudio.com/

2. **Recommended Extensions**:
   ```bash
   code --install-extension dbaeumer.vscode-eslint
   code --install-extension esbenp.prettier-vscode
   code --install-extension sumneko.lua
   ```

3. **Open Project**:
   ```bash
   code gorilla-tag-fun
   ```

### Browser DevTools Setup

**Chrome/Edge:**
1. Open DevTools: `F12` or `Ctrl+Shift+I` (Windows/Linux), `Cmd+Option+I` (Mac)
2. Enable mobile device emulation: Click device toolbar icon
3. Recommended: Dock DevTools to right side for better viewport

**Firefox:**
1. Open DevTools: `F12`
2. Enable Responsive Design Mode: `Ctrl+Shift+M` (Windows/Linux), `Cmd+Option+M` (Mac)

## Testing Setup

### Install Playwright Browsers

```bash
# Install Playwright browsers (required for E2E tests)
npx playwright install chromium
```

### Run Tests

```bash
# Unit tests
npm test

# Unit tests with coverage
npm run test:coverage

# E2E tests (requires dev server running in another terminal)
npm run test:e2e

# Run dev server in one terminal:
npm run dev

# Run E2E tests in another terminal:
npm run test:e2e
```

## Mobile Device Testing

### Connect Mobile Device to Development Server

1. **Ensure devices are on the same network**
2. **Find your local IP address**:

   **macOS/Linux:**
   ```bash
   ifconfig | grep "inet " | grep -v 127.0.0.1
   ```

   **Windows:**
   ```powershell
   ipconfig | findstr IPv4
   ```

3. **Start dev server**:
   ```bash
   npm run dev
   ```

4. **Access from mobile device**:
   - Open browser on mobile device
   - Navigate to: `http://[your-ip]:5173`
   - Example: `http://192.168.1.100:5173`

### Testing on iOS Safari

1. **Enable Web Inspector on iPhone/iPad**:
   - Settings → Safari → Advanced → Enable Web Inspector

2. **Connect device to Mac via USB**

3. **Open Safari on Mac**:
   - Develop menu → [Your Device] → localhost

### Testing on Chrome Android

1. **Enable USB debugging on Android**:
   - Settings → About Phone → Tap "Build Number" 7 times
   - Settings → Developer Options → Enable USB Debugging

2. **Connect device to computer via USB**

3. **Open Chrome DevTools**:
   - Navigate to: `chrome://inspect#devices`
   - Click "Inspect" on your device

## Building for Production

### Create Production Build

```bash
npm run build
```

This creates an optimized build in the `dist/` directory with:
- Minified JavaScript bundles
- Compressed assets
- Code splitting for optimal loading
- Source maps for debugging

### Preview Production Build Locally

```bash
npm run preview
```

Access at: http://localhost:4173

## Troubleshooting

### Common Issues

**Problem: `npm install` fails**
```bash
# Solution 1: Clear npm cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install

# Solution 2: Use specific Node version
nvm install 18
nvm use 18
npm install
```

**Problem: Dev server won't start**
```bash
# Solution: Check if port 5173 is in use
# macOS/Linux:
lsof -i :5173
kill -9 [PID]

# Windows:
netstat -ano | findstr :5173
taskkill /PID [PID] /F
```

**Problem: WebGL not working**
```bash
# Check browser support
# Navigate to: https://get.webgl.org/

# Enable hardware acceleration in browser settings
# Chrome: chrome://settings → Advanced → System → Use hardware acceleration
```

**Problem: WASM/Rapier not loading**
```bash
# Ensure CORS headers are set in vite.config.js
# Already configured - check vite.config.js server.headers

# If using custom server, add headers:
# 'Cross-Origin-Opener-Policy': 'same-origin'
# 'Cross-Origin-Embedder-Policy': 'require-corp'
```

**Problem: Tests failing with localStorage errors**
```bash
# This is expected in Node environment
# Tests will pass in actual browser
# Run E2E tests for full validation:
npm run test:e2e
```

### Performance Issues

**Slow dev server startup:**
```bash
# Solution: Increase Node memory
NODE_OPTIONS=--max-old-space-size=4096 npm run dev
```

**Low FPS in development:**
- Dev builds are not optimized - this is normal
- Test production build for accurate performance
- Enable performance mode in game settings
- Close other browser tabs

### Getting Help

- **Issues**: https://github.com/snedea/gorilla-tag-fun/issues
- **Discussions**: https://github.com/snedea/gorilla-tag-fun/discussions
- **Documentation**: /docs/

## Next Steps

After successful installation:
1. Read [USAGE.md](USAGE.md) for how to play
2. Read [ARCHITECTURE.md](ARCHITECTURE.md) for technical details
3. Read [CONTRIBUTING.md](../CONTRIBUTING.md) for development guidelines
4. Start developing! 🚀
