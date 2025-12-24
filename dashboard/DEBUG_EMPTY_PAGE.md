# Debugging Empty Page Issue

If you see a blank/empty page at `http://localhost:5173/`, follow these steps:

## Step 1: Check Browser Console
1. Open DevTools (F12 or Cmd+Option+I)
2. Go to **Console** tab
3. Look for:
   - ✅ "🚀 React app initializing..."
   - ✅ "✅ React app rendered successfully"
   - ✅ "✅ App component mounted"
   - ❌ Any red error messages

## Step 2: Check Network Tab
1. In DevTools, go to **Network** tab
2. Refresh the page (F5)
3. Check if:
   - `main.tsx` loads successfully (status 200)
   - `App.tsx` loads successfully
   - `scan-results.json` loads (if it exists)

## Step 3: Verify Vite Server is Running
Make sure the dev server is running:
```bash
cd dashboard
npm run dev
```

You should see:
```
VITE v7.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
```

## Step 4: Check for JavaScript Errors
In the browser console, look for:
- Import errors
- Type errors
- Component errors
- Missing dependencies

## Step 5: Test Direct Access
Try accessing these URLs directly:
- `http://localhost:5173/src/main.tsx` - Should show the source code
- `http://localhost:5173/scan-results.json` - Should show JSON (if file exists)

## Step 6: Clear Cache and Restart
1. Stop the Vite server (Ctrl+C)
2. Clear browser cache (Cmd+Shift+Delete on Mac)
3. Restart server:
   ```bash
   cd dashboard
   npm run dev
   ```
4. Hard refresh browser (Cmd+Shift+R on Mac)

## Step 7: Check Component Imports
The app imports:
- `SummaryCard` from `./components/SummaryCard`
- `ViolationCard` from `./components/ViolationCard`
- `SIMPLE_FIXES` from `./simpleFixes`

Make sure these files exist and have no errors.

## Common Issues:

1. **React not mounting** - Check if `root` element exists in `index.html`
2. **Import errors** - Check browser console for module errors
3. **TypeScript errors** - Run `npm run build` to check for TS errors
4. **Missing dependencies** - Run `npm install` in dashboard folder

## Quick Test:
Open browser console and type:
```javascript
document.getElementById('root')
```

If it returns `null`, the HTML structure is wrong.
If it returns an element, React should be mounting there.


