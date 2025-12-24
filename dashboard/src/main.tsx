import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Ensure root element exists
const rootElement = document.getElementById('root');

if (!rootElement) {
  // Create root if it doesn't exist
  const newRoot = document.createElement('div');
  newRoot.id = 'root';
  document.body.appendChild(newRoot);
  console.error('⚠️ Root element not found, created one');
}

const root = rootElement || document.getElementById('root')!;

// Add a simple test to verify React is working
console.log('🚀 React app initializing...');
console.log('📍 Root element:', root);
console.log('📍 Root element parent:', root.parentElement);

// Add a visible test element first to verify DOM is accessible
const testDiv = document.createElement('div');
testDiv.id = 'react-loading-test';
testDiv.style.cssText = 'position: fixed; top: 0; left: 0; right: 0; padding: 20px; background: #667eea; color: white; font-family: system-ui; z-index: 9999; text-align: center;';
testDiv.textContent = '🔄 Loading React app...';
document.body.appendChild(testDiv);

// Remove test element after React loads
setTimeout(() => {
  const testEl = document.getElementById('react-loading-test');
  if (testEl) testEl.remove();
}, 1000);

try {
  const root = createRoot(rootElement || document.getElementById('root')!);
  
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
  
  console.log('✅ React app rendered successfully');
  
  // Remove test element after render
  setTimeout(() => {
    const testEl = document.getElementById('react-loading-test');
    if (testEl) testEl.remove();
  }, 500);
  
} catch (error) {
  console.error('❌ Failed to render React app:', error);
  
  // Remove test element
  const testEl = document.getElementById('react-loading-test');
  if (testEl) testEl.remove();
  
  // Show error
  const rootEl = document.getElementById('root');
  if (rootEl) {
    rootEl.innerHTML = `
      <div style="padding: 40px; text-align: center; font-family: system-ui, sans-serif; background: #fff; min-height: 100vh;">
        <h1 style="color: #dc2626; font-size: 32px; margin-bottom: 16px;">⚠️ Application Error</h1>
        <p style="color: #6b7280; font-size: 18px; margin-bottom: 24px;">Failed to load the application. Check the browser console for details.</p>
        <pre style="background: #f3f4f6; padding: 16px; border-radius: 8px; margin: 20px auto; max-width: 600px; text-align: left; overflow: auto; color: #111; font-size: 12px;">
          ${error instanceof Error ? error.message : String(error)}
          ${error instanceof Error && error.stack ? '\n\n' + error.stack : ''}
        </pre>
        <button onclick="window.location.reload()" style="padding: 12px 24px; background: #667eea; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 15px; font-weight: 600; margin-top: 20px;">
          Reload Page
        </button>
      </div>
    `;
  }
}
