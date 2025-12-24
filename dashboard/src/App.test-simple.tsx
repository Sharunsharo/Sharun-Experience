// Simple test component to verify React is working
export default function TestApp() {
  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f0f0f0',
      padding: '40px',
      fontFamily: 'system-ui, sans-serif'
    }}>
      <h1 style={{ color: '#333', fontSize: '32px' }}>
        ✅ React is Working!
      </h1>
      <p style={{ color: '#666', fontSize: '18px' }}>
        If you see this, React is rendering correctly.
      </p>
      <p style={{ color: '#999', fontSize: '14px', marginTop: '20px' }}>
        Check the browser console for any errors.
      </p>
    </div>
  );
}


