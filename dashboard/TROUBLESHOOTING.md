# Dashboard Troubleshooting

## Dashboard Page is Empty

If the dashboard page appears empty, follow these steps:

### Step 1: Check Browser Console
1. Open your browser's Developer Tools (F12 or Cmd+Option+I)
2. Go to the "Console" tab
3. Look for any red error messages
4. Common errors:
   - `Failed to fetch` - The scan-results.json file isn't being served
   - `JSON parse error` - The file has invalid JSON
   - `Cannot read property 'violations'` - Data structure mismatch

### Step 2: Verify Scan Results File Exists
```bash
# From the main project folder
ls -la dashboard/public/scan-results.json
```

If the file doesn't exist:
```bash
# Run a scan to generate results
npm run a11y-check -- https://experience.com
```

### Step 3: Check File Content
```bash
# Check if file has valid JSON
cat dashboard/public/scan-results.json | head -20
```

The file should start with:
```json
{
  "url": "...",
  "timestamp": "...",
  "violations": [...]
}
```

### Step 4: Check Vite Dev Server
Make sure the dashboard is running:
```bash
cd dashboard
npm run dev
```

You should see:
```
➜  Local:   http://localhost:5173/
```

### Step 5: Try Manual Upload
1. Open the dashboard in your browser
2. If you see an upload option, try uploading the JSON file manually
3. The file is located at: `dashboard/public/scan-results.json`

### Step 6: Clear Browser Cache
1. Open browser DevTools (F12)
2. Right-click the refresh button
3. Select "Empty Cache and Hard Reload"

### Step 7: Check Network Tab
1. Open DevTools → Network tab
2. Refresh the page
3. Look for `scan-results.json` request
4. Check if it returns 200 (success) or 404 (not found)

## Common Issues

### Issue: "No scan results found"
**Solution:** Make sure you've run a scan first:
```bash
npm run a11y-check -- https://experience.com
```

### Issue: "Failed to fetch"
**Solution:** 
- Make sure the dashboard dev server is running
- Check that `dashboard/public/scan-results.json` exists
- Try accessing `http://localhost:5173/scan-results.json` directly in browser

### Issue: Dashboard shows but no data
**Solution:**
- Check browser console for errors
- Verify the JSON file has a `violations` array
- Try uploading the file manually using the upload button

### Issue: Port already in use
**Solution:**
- Vite will automatically use the next available port
- Check the terminal for the actual URL (might be 5174, 5175, etc.)

## Still Not Working?

1. **Check the browser console** - Most errors will show there
2. **Verify file path** - Make sure you're in the correct directory
3. **Restart the dev server** - Stop (Ctrl+C) and run `npm run dev` again
4. **Check file permissions** - Make sure the JSON file is readable

## Quick Test

To test if everything is working:

```bash
# 1. Run a scan
npm run a11y-check -- https://example.com

# 2. Start dashboard
cd dashboard
npm run dev

# 3. Open browser to http://localhost:5173
# 4. Check browser console (F12) for any errors
```


