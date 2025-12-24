# Dashboard Setup Guide

## Quick Start

### Step 1: Install Dashboard Dependencies

```bash
cd dashboard
npm install
```

This will install React, TypeScript, Tailwind CSS, and all required dependencies.

### Step 2: Run an Accessibility Scan

From the project root directory:

```bash
# Run a scan - results will auto-save to dashboard
npm run a11y-check --url https://experience.com

# Or explicitly save to dashboard
npm run a11y-check --url https://experience.com --output dashboard/public/scan-results.json
```

### Step 3: Start the Dashboard

```bash
cd dashboard
npm run dev
```

The dashboard will start at `http://localhost:5173` (or another port if 5173 is busy).

### Step 4: View Results

Open your browser and navigate to the URL shown in the terminal. The dashboard will automatically load the scan results!

## Features

✅ **Summary Dashboard** - See overall statistics at a glance
✅ **Detailed Issue Cards** - Each violation shows:
   - Impact level (Critical, Serious, Moderate, Minor)
   - Description and explanation
   - Step-by-step fix instructions
   - Code examples
   - Affected HTML elements
   - WCAG level and priority

✅ **Filtering** - Filter by impact level
✅ **Grouping** - Group issues by impact or rule type
✅ **File Upload** - Upload JSON results directly in the browser
✅ **Responsive** - Works on desktop and mobile

## Alternative: Upload Results Manually

If you have a JSON file with scan results:

1. Start the dashboard (`npm run dev` in the dashboard directory)
2. Click "Upload scan results" on the dashboard
3. Select your JSON file
4. Results will be displayed immediately

## Troubleshooting

### Dashboard shows "No scan results found"

- Make sure you've run a scan first
- Check that `dashboard/public/scan-results.json` exists
- Try uploading the JSON file manually

### Port already in use

- Vite will automatically use the next available port
- Check the terminal output for the actual URL

### Styling looks broken

- Make sure Tailwind CSS is installed: `npm install` in the dashboard directory
- Try clearing node_modules and reinstalling: `rm -rf node_modules && npm install`

## Development

To modify the dashboard:

1. Edit files in `dashboard/src/`
2. The dev server will hot-reload automatically
3. Components are in `dashboard/src/components/`
4. Styles use Tailwind CSS - see `tailwind.config.js`

## Production Build

To build for production:

```bash
cd dashboard
npm run build
npm run preview
```

