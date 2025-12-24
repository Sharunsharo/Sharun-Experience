# How to Display Scan Results in Dashboard

## Quick Steps

### Step 1: Navigate to Dashboard Folder
```bash
cd dashboard
```

### Step 2: Install Dependencies (First Time Only)
```bash
npm install
```

### Step 3: Start the Dashboard Server
```bash
npm run dev
```

### Step 4: Open in Browser
The terminal will show a URL like:
```
➜  Local:   http://localhost:5173/
```

Open that URL in your browser to see the dashboard!

## Complete Workflow

### From Main Project Folder:

```bash
# 1. Run a scan (results auto-save to dashboard)
npm run a11y-check -- https://experience.com

# 2. Go to dashboard folder
cd dashboard

# 3. Install dependencies (only first time)
npm install

# 4. Start dashboard
npm run dev

# 5. Open browser to the URL shown (usually http://localhost:5173)
```

## Alternative: If Results Already Exist

If you already have `dashboard/public/scan-results.json`:

```bash
cd dashboard
npm install  # Only if not done before
npm run dev
```

Then open `http://localhost:5173` in your browser.

## Troubleshooting

### Dashboard shows "No scan results found"
- Make sure `dashboard/public/scan-results.json` exists
- Check that the file has valid JSON
- Try uploading the file manually in the dashboard

### Port already in use
- Vite will automatically use the next available port
- Check the terminal for the actual URL

### Dependencies not installed
- Run `npm install` in the dashboard folder
- Make sure you're in the `dashboard` directory, not the main project

