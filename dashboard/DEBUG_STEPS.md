# Debug Steps for Empty Dashboard

## The file exists at: `dashboard/public/scan-results.json`

But the dashboard is still empty. Follow these steps:

### Step 1: Open Browser Console
1. Open the dashboard in your browser (http://localhost:5173)
2. Press **F12** (or Cmd+Option+I on Mac) to open DevTools
3. Go to the **Console** tab

### Step 2: Check for Errors
Look for:
- ❌ Red error messages
- ⚠️ Yellow warnings
- 📝 Console logs starting with "App mounted" or "Attempting to fetch"

### Step 3: Check Network Tab
1. In DevTools, go to **Network** tab
2. Refresh the page (F5)
3. Look for `scan-results.json` in the list
4. Click on it and check:
   - **Status**: Should be `200` (success) or `404` (not found)
   - **Response**: Should show the JSON data

### Step 4: Test Direct Access
In your browser, try accessing:
```
http://localhost:5173/scan-results.json
```

**Expected:**
- ✅ You see the JSON data = File is being served correctly
- ❌ 404 error = File path issue

### Step 5: Check File Location
Make sure the file is at:
```
/Users/sharun/Desktop/a11y-quick-checker/dashboard/public/scan-results.json
```

NOT at:
- ❌ `dashboard/src/scan-results.json`
- ❌ `dashboard/scan-results.json`
- ❌ `public/scan-results.json` (in root)

### Step 6: Restart Vite Server
1. Stop the server (Ctrl+C in terminal)
2. Restart it:
   ```bash
   cd dashboard
   npm run dev
   ```
3. Refresh browser

### Step 7: Use Manual Upload
If fetch still fails:
1. The dashboard should show an upload button
2. Click "Upload scan results"
3. Select the file: `dashboard/public/scan-results.json`
4. This will load it directly

### Step 8: Check JSON Validity
The file should start with:
```json
{
  "url": "...",
  "timestamp": "...",
  "violations": [...]
}
```

If it's invalid JSON, the upload will fail.

## Most Common Issues:

1. **File not being served by Vite** → Restart Vite server
2. **404 error** → File in wrong location
3. **CORS error** → Shouldn't happen with Vite, but check console
4. **Invalid JSON** → Check file content
5. **JavaScript error** → Check console for red errors

## Quick Test:

Open browser console and type:
```javascript
fetch('/scan-results.json')
  .then(r => r.json())
  .then(data => console.log('Success!', data))
  .catch(err => console.error('Error!', err))
```

This will tell you if the file is accessible.


