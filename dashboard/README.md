# Accessibility Dashboard

A beautiful, interactive dashboard for viewing accessibility scan results.

## Features

- 📊 **Summary Statistics** - Overview of all issues with breakdowns by impact and rule type
- 🎯 **Detailed Violations** - Each issue shows:
  - Impact level and priority
  - Description and why it matters
  - Step-by-step fix instructions
  - Code examples
  - Affected elements with HTML and selectors
- 🔍 **Filtering & Grouping** - Filter by impact level or group by rule type
- 📱 **Responsive Design** - Works on desktop and mobile devices

## Getting Started

### 1. Install Dependencies

```bash
cd dashboard
npm install
```

### 2. Run a Scan and Save Results

From the project root:

```bash
# Run scan and save to dashboard
npm run a11y-check --url https://example.com --output dashboard/public/scan-results.json

# Or let it auto-save (it will automatically save to dashboard/public/scan-results.json if dashboard exists)
npm run a11y-check --url https://example.com
```

### 3. Start the Dashboard

```bash
cd dashboard
npm run dev
```

The dashboard will be available at `http://localhost:5173` (or the port Vite assigns).

### 4. View Results

- The dashboard will automatically load results from `public/scan-results.json`
- You can also upload a JSON file directly in the dashboard
- Results are stored in browser localStorage for quick access

## Usage

### Loading Results

The dashboard supports three ways to load results:

1. **Automatic** - If `public/scan-results.json` exists, it loads automatically
2. **File Upload** - Click "Upload scan results" and select a JSON file
3. **LocalStorage** - Results are automatically saved to localStorage when loaded

### Filtering

- Use the "Filter by Impact" dropdown to show only specific impact levels
- Use "Group by" to organize issues by impact level or rule type

### Exporting Results

Results are saved in JSON format and can be:
- Viewed in the dashboard
- Shared with team members
- Used for CI/CD integration
- Archived for tracking improvements over time

## Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Tech Stack

- React 19
- TypeScript
- Tailwind CSS
- Vite
