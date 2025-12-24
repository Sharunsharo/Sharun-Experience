import { useState, useEffect, useMemo } from 'react';
import type { ScanResult, Violation, MultiScanResult } from './types';
import { SummaryCard } from './components/SummaryCard';
import { ViolationCard } from './components/ViolationCard';
import { SIMPLE_FIXES } from './simpleFixes';
import './App.css';

function App() {
  console.log('🎯 App function called');
  
  const [result, setResult] = useState<ScanResult | null>(null);
  const [multiResult, setMultiResult] = useState<MultiScanResult | null>(null);
  const [selectedUrlIndex, setSelectedUrlIndex] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'critical' | 'serious' | 'moderate' | 'minor'>('all');
  const [groupBy, setGroupBy] = useState<'impact' | 'rule'>('impact');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [urls, setUrls] = useState<string[]>(() => {
    const stored = localStorage.getItem('a11y-urls');
    return stored ? JSON.parse(stored) : ['https://www.experience.com/'];
  });
  const [newUrl, setNewUrl] = useState('');
  const [showUrlManager, setShowUrlManager] = useState(false);
  
  console.log('📊 App state - loading:', loading, 'error:', error, 'result:', result ? 'exists' : 'null');

  useEffect(() => {
    console.log('✅ App component mounted');
    console.log('🔍 Starting to load results...');
    loadResults().catch((err) => {
      console.error('❌ Error in loadResults:', err);
      setError(err instanceof Error ? err.message : 'Failed to load results');
      setLoading(false);
    });
  }, []);

  const loadResults = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Always try to load from the results file first (source of truth)
      // localStorage is just a cache
      try {
        console.log('🔍 Attempting to fetch /scan-results.json...');
        console.log('📍 Current URL:', window.location.href);
        
       const response = await fetch(
  `${import.meta.env.BASE_URL}scan-results.json`,
  {
    cache: 'no-cache',
    headers: { Accept: 'application/json' }
  }
);

        
        console.log('📡 Fetch response status:', response.status, response.statusText);
        
        if (response.ok) {
          const text = await response.text();
          console.log('📄 Raw response (first 500 chars):', text.substring(0, 500));
          
          try {
            const data = JSON.parse(text);
            console.log('✅ Parsed JSON successfully');
            console.log('📊 Data keys:', Object.keys(data));
            
            // Check if it's a multi-scan result
            if (data.scans && Array.isArray(data.scans)) {
              console.log('📊 Multi-scan result detected:', data.scans.length, 'URL(s)');
              setMultiResult(data);
              setResult(data.scans[selectedUrlIndex] || data.scans[0] || null);
              localStorage.setItem('a11y-scan-result', JSON.stringify(data));
              console.log('✅ Multi-scan results loaded successfully!');
            } else if (data && data.violations && Array.isArray(data.violations)) {
              console.log('📊 Single scan result detected');
              console.log('📊 Violations count:', data.violations.length);
              setResult(data);
              setMultiResult(null);
              localStorage.setItem('a11y-scan-result', JSON.stringify(data));
              console.log('✅ Results loaded and saved successfully!');
            } else {
              console.error('❌ Invalid data structure:', data);
              throw new Error(`Invalid data format: expected violations array or scans array`);
            }
          } catch (parseError) {
            console.error('❌ JSON parse error:', parseError);
            throw new Error(`Failed to parse JSON: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`);
          }
        } else if (response.status === 404) {
          console.error('❌ 404: File not found at /scan-results.json');
          // Fallback to localStorage if file doesn't exist
          const storedResult = localStorage.getItem('a11y-scan-result');
          if (storedResult) {
            try {
              const parsed = JSON.parse(storedResult);
              if (parsed.scans && Array.isArray(parsed.scans)) {
                setMultiResult(parsed);
                setResult(parsed.scans[selectedUrlIndex] || parsed.scans[0] || null);
              } else {
                setResult(parsed);
                setMultiResult(null);
              }
              setLoading(false);
              return;
            } catch (e) {
              console.error('Failed to parse localStorage data:', e);
              localStorage.removeItem('a11y-scan-result');
            }
          }
          throw new Error('File not found. Make sure scan-results.json is in dashboard/public/ folder and restart the Vite server.');
        } else {
          console.error('❌ HTTP Error:', response.status, response.statusText);
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
      } catch (fetchError) {
        console.error('❌ Fetch error details:', fetchError);
        // Fallback to localStorage on fetch error
        const storedResult = localStorage.getItem('a11y-scan-result');
        if (storedResult) {
          try {
            const parsed = JSON.parse(storedResult);
            if (parsed.scans && Array.isArray(parsed.scans)) {
              setMultiResult(parsed);
              setResult(parsed.scans[selectedUrlIndex] || parsed.scans[0] || null);
            } else {
              setResult(parsed);
              setMultiResult(null);
            }
            setLoading(false);
            return;
          } catch (e) {
            console.error('Failed to parse localStorage data:', e);
            localStorage.removeItem('a11y-scan-result');
          }
        }
        const errorMessage = fetchError instanceof Error 
          ? fetchError.message 
          : 'Failed to load scan results. Check browser console for details.';
        setError(errorMessage);
      }
    } catch (err) {
      console.error('Load results error:', err);
      setError(err instanceof Error ? err.message : 'Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          setResult(data);
          localStorage.setItem('a11y-scan-result', JSON.stringify(data));
          setError(null);
        } catch (err) {
          setError('Invalid JSON file');
        }
      };
      reader.readAsText(file);
    }
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  const handleAddUrl = () => {
    const trimmed = newUrl.trim();
    if (trimmed && (trimmed.startsWith('http://') || trimmed.startsWith('https://'))) {
      if (!urls.includes(trimmed)) {
        const updated = [...urls, trimmed];
        setUrls(updated);
        localStorage.setItem('a11y-urls', JSON.stringify(updated));
        setNewUrl('');
      } else {
        alert('URL already exists in the list');
      }
    } else {
      alert('Please enter a valid URL starting with http:// or https://');
    }
  };

  const handleRemoveUrl = (index: number) => {
    const updated = urls.filter((_, i) => i !== index);
    setUrls(updated);
    localStorage.setItem('a11y-urls', JSON.stringify(updated));
  };

  const handleScanUrls = async () => {
    if (urls.length === 0) return;
    
    // Show instruction to run CLI command
    const command = `npm run a11y-check --urls "${urls.join(',')}"`;
    const message = `To scan these URLs, run this command in your terminal:\n\n${command}\n\nOr save URLs to a file and use:\nnpm run a11y-check --file urls.txt`;
    
    alert(message);
    
    // Also copy to clipboard if possible
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(command);
        console.log('Command copied to clipboard');
      } catch (err) {
        console.error('Failed to copy to clipboard:', err);
      }
    }
  };

  const handleExportUrls = () => {
    const content = urls.join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'urls.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportUrls = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.txt';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target?.result as string;
          const importedUrls = content
            .split('\n')
            .map(line => line.trim())
            .filter(line => line && (line.startsWith('http://') || line.startsWith('https://')));
          
          if (importedUrls.length > 0) {
            const updated = [...new Set([...urls, ...importedUrls])];
            setUrls(updated);
            localStorage.setItem('a11y-urls', JSON.stringify(updated));
            alert(`Imported ${importedUrls.length} URL(s)`);
          } else {
            alert('No valid URLs found in file');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  // Memoized filtered and grouped violations
  const { filteredViolations, groupedViolations } = useMemo(() => {
    if (!result?.violations) {
      return { filteredViolations: [], groupedViolations: {} };
    }

    let filtered = result.violations.filter((v) => {
      const matchesFilter = filter === 'all' || v.impact === filter;
      const matchesSearch = searchQuery === '' || 
        v.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (SIMPLE_FIXES[v.id]?.title || '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });

    const grouped = groupBy === 'rule' 
      ? groupByRule(filtered)
      : groupByImpact(filtered);

    return { filteredViolations: filtered, groupedViolations: grouped };
  }, [result?.violations, filter, groupBy, searchQuery]);

  // Loading state
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        backgroundColor: '#f9fafb',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '64px',
            height: '64px',
            border: '4px solid #e5e7eb',
            borderTop: '4px solid #667eea',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 24px'
          }}></div>
          <p style={{ color: '#6b7280', fontSize: '18px', fontWeight: '500' }}>
            Loading scan results...
          </p>
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  // Error state
  if (error && !result) {
    console.log('❌ Showing error state:', error);
    return (
      <div style={{
        minHeight: '100vh',
        backgroundColor: '#f9fafb',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}>
        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
          padding: '40px',
          maxWidth: '600px',
          width: '100%',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '72px', marginBottom: '20px' }}>📊</div>
          <h1 style={{
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#111827',
            marginBottom: '16px'
          }}>
            Accessibility Dashboard
          </h1>
          <div style={{
            backgroundColor: '#fef2f2',
            border: '1px solid #fca5a5',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '24px'
          }}>
            <p style={{ color: '#dc2626', margin: 0, fontSize: '15px' }}>
              <strong>Error:</strong> {error}
            </p>
          </div>
          <div style={{ marginBottom: '24px' }}>
            <p style={{
              fontSize: '14px',
              color: '#374151',
              marginBottom: '12px',
              fontWeight: '500'
            }}>
              <strong>File Location:</strong> The file should be at:
            </p>
            <code style={{
              display: 'block',
              backgroundColor: '#f3f4f6',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '13px',
              marginBottom: '20px',
              wordBreak: 'break-all',
              textAlign: 'left'
            }}>
              dashboard/public/scan-results.json
            </code>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '12px'
            }}>
              Or upload the file directly:
            </label>
            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              style={{
                display: 'block',
                width: '100%',
                fontSize: '14px',
                padding: '12px',
                border: '2px dashed #d1d5db',
                borderRadius: '8px',
                backgroundColor: 'white',
                cursor: 'pointer',
                transition: 'border-color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = '#667eea'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
            />
          </div>
          <div style={{
            backgroundColor: '#eff6ff',
            border: '1px solid #93c5fd',
            borderRadius: '8px',
            padding: '12px',
            marginTop: '20px'
          }}>
            <p style={{ fontSize: '12px', color: '#1e40af', margin: 0 }}>
              <strong>Tip:</strong> Run <code style={{
                backgroundColor: '#dbeafe',
                padding: '2px 6px',
                borderRadius: '4px',
                fontSize: '11px'
              }}>npm run a11y-check --url YOUR_URL</code> from the main project folder.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    console.log('⚠️ No result, showing fallback UI');
    return (
      <div style={{
        minHeight: '100vh',
        backgroundColor: '#f9fafb',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}>
        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
          padding: '40px',
          maxWidth: '600px',
          width: '100%',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '72px', marginBottom: '20px' }}>📊</div>
          <h1 style={{
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#111827',
            marginBottom: '16px'
          }}>
            No Data Available
          </h1>
          <p style={{ color: '#6b7280', marginBottom: '24px', fontSize: '16px' }}>
            No scan results loaded. The app is working, but no data is available.
          </p>
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '12px'
            }}>
              Upload scan results (JSON file):
            </label>
            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              style={{
                display: 'block',
                width: '100%',
                fontSize: '14px',
                padding: '12px',
                border: '2px dashed #d1d5db',
                borderRadius: '8px',
                backgroundColor: 'white',
                cursor: 'pointer'
              }}
            />
          </div>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '12px 24px',
              backgroundColor: '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '15px',
              fontWeight: '600',
              marginTop: '12px'
            }}
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  console.log('✅ Result exists, rendering dashboard');
  const hasViolations = result.violations && result.violations.length > 0;

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f9fafb',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {/* Header */}
      <header style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        padding: '24px 0',
        color: 'white',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h1 style={{
                fontSize: '32px',
                fontWeight: 'bold',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <span style={{ fontSize: '36px' }}>🔍</span>
                Accessibility Dashboard
              </h1>
              <p style={{
                fontSize: '16px',
                marginTop: '8px',
                margin: 0,
                opacity: 0.9
              }}>
                Detailed accessibility scan results and insights
              </p>
            </div>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setShowUrlManager(!showUrlManager)}
                style={{
                  padding: '12px 24px',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(10px)',
                  color: 'white',
                  borderRadius: '10px',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  cursor: 'pointer',
                  fontSize: '15px',
                  fontWeight: '600',
                  transition: 'all 0.2s',
                  whiteSpace: 'nowrap'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                {showUrlManager ? '✕ Close' : '➕ Manage URLs'}
              </button>
              <button
                onClick={loadResults}
                style={{
                  padding: '12px 24px',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(10px)',
                  color: 'white',
                  borderRadius: '10px',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  cursor: 'pointer',
                  fontSize: '15px',
                  fontWeight: '600',
                  transition: 'all 0.2s',
                  whiteSpace: 'nowrap'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
                aria-label="Refresh scan results"
              >
                🔄 Refresh
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* URL Manager */}
      {showUrlManager && (
        <div style={{
          backgroundColor: 'white',
          borderBottom: '2px solid #e5e7eb',
          padding: '24px 20px',
          maxWidth: '1400px',
          margin: '0 auto'
        }}>
          <h2 style={{
            fontSize: '20px',
            fontWeight: '600',
            color: '#111827',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            🌐 Manage URLs to Scan
          </h2>
          
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <input
                type="text"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="Enter URL (e.g., https://example.com)"
                style={{
                  flex: 1,
                  padding: '10px 14px',
                  border: '2px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontFamily: 'system-ui, sans-serif'
                }}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && newUrl.trim()) {
                    handleAddUrl();
                  }
                }}
              />
              <button
                onClick={handleAddUrl}
                disabled={!newUrl.trim()}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: newUrl.trim() ? 'pointer' : 'not-allowed',
                  fontSize: '14px',
                  fontWeight: '600',
                  opacity: newUrl.trim() ? 1 : 0.5
                }}
              >
                ➕ Add
              </button>
            </div>
            
            <div style={{
              backgroundColor: '#f9fafb',
              borderRadius: '8px',
              padding: '16px',
              maxHeight: '200px',
              overflowY: 'auto'
            }}>
              {urls.length === 0 ? (
                <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>
                  No URLs added. Add URLs above to scan multiple websites.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {urls.map((url, index) => (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        backgroundColor: 'white',
                        borderRadius: '6px',
                        border: '1px solid #e5e7eb'
                      }}
                    >
                      <span style={{
                        fontSize: '14px',
                        color: '#111827',
                        flex: 1,
                        wordBreak: 'break-all'
                      }}>
                        {url}
                      </span>
                      <button
                        onClick={() => handleRemoveUrl(index)}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: '#ef4444',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: '600',
                          marginLeft: '12px'
                        }}
                      >
                        ✕ Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            paddingTop: '16px',
            borderTop: '1px solid #e5e7eb'
          }}>
            <button
              onClick={handleScanUrls}
              disabled={urls.length === 0}
              style={{
                padding: '12px 24px',
                backgroundColor: urls.length > 0 ? '#10b981' : '#9ca3af',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: urls.length > 0 ? 'pointer' : 'not-allowed',
                fontSize: '15px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              🔍 Scan {urls.length} URL{urls.length !== 1 ? 's' : ''}
            </button>
            <button
              onClick={handleExportUrls}
              disabled={urls.length === 0}
              style={{
                padding: '12px 24px',
                backgroundColor: urls.length > 0 ? '#3b82f6' : '#9ca3af',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: urls.length > 0 ? 'pointer' : 'not-allowed',
                fontSize: '15px',
                fontWeight: '600'
              }}
            >
              💾 Export URLs
            </button>
            <button
              onClick={handleImportUrls}
              style={{
                padding: '12px 24px',
                backgroundColor: '#8b5cf6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '15px',
                fontWeight: '600'
              }}
            >
              📥 Import URLs
            </button>
          </div>

          <div style={{
            marginTop: '16px',
            padding: '12px',
            backgroundColor: '#eff6ff',
            borderRadius: '8px',
            border: '1px solid #93c5fd'
          }}>
            <p style={{ fontSize: '13px', color: '#1e40af', margin: 0 }}>
              <strong>💡 Tip:</strong> After adding URLs, click "Scan URLs" to get the CLI command. 
              You can also export your URL list to a file and use it with: <code style={{
                backgroundColor: '#dbeafe',
                padding: '2px 6px',
                borderRadius: '4px',
                fontSize: '11px'
              }}>npm run a11y-check --file urls.txt</code>
            </p>
          </div>
        </div>
      )}

      <main style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '32px 20px',
        backgroundColor: '#f9fafb',
        minHeight: 'calc(100vh - 80px)'
      }}>
        {/* Multi-URL Selector */}
        {multiResult && multiResult.scans && multiResult.scans.length > 1 && (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            padding: '20px',
            marginBottom: '24px',
            border: '1px solid #e5e7eb'
          }}>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#111827',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              🌐 Multiple URLs Scanned ({multiResult.totalScans})
            </h3>
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              marginBottom: '16px'
            }}>
              {multiResult.scans.map((scan, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setSelectedUrlIndex(index);
                    setResult(scan);
                  }}
                  style={{
                    padding: '10px 16px',
                    backgroundColor: selectedUrlIndex === index ? '#667eea' : '#f3f4f6',
                    color: selectedUrlIndex === index ? 'white' : '#374151',
                    border: `2px solid ${selectedUrlIndex === index ? '#667eea' : '#d1d5db'}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: selectedUrlIndex === index ? '600' : '500',
                    transition: 'all 0.2s',
                    wordBreak: 'break-all',
                    maxWidth: '100%'
                  }}
                >
                  {scan.url || `URL ${index + 1}`}
                  <span style={{
                    marginLeft: '8px',
                    padding: '2px 8px',
                    backgroundColor: selectedUrlIndex === index ? 'rgba(255,255,255,0.2)' : '#e5e7eb',
                    borderRadius: '12px',
                    fontSize: '12px'
                  }}>
                    {scan.totalIssues || 0} issues
                  </span>
                </button>
              ))}
            </div>
            <div style={{
              backgroundColor: '#eff6ff',
              borderRadius: '8px',
              padding: '12px',
              border: '1px solid #93c5fd'
            }}>
              <p style={{ fontSize: '14px', color: '#1e40af', margin: 0 }}>
                <strong>📊 Aggregated Stats:</strong> {multiResult.totalIssues} total issues across {multiResult.totalScans} URL(s) | 
                🔴 {multiResult.aggregatedStats?.criticalIssues || 0} Critical | 
                🟠 {multiResult.aggregatedStats?.seriousIssues || 0} Serious | 
                🟡 {multiResult.aggregatedStats?.moderateIssues || 0} Moderate | 
                🟢 {multiResult.aggregatedStats?.minorIssues || 0} Minor
              </p>
            </div>
          </div>
        )}

        {/* Summary Card */}
        {hasViolations ? (
          <>
            <SummaryCard result={result} />

            {/* Search and Filters */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              padding: '24px',
              marginBottom: '24px',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px',
                alignItems: 'end'
              }}>
                {/* Search */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    🔍 Search Issues:
                  </label>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by rule ID, description, or title..."
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = '#667eea'}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
                  />
                </div>

                {/* Filter by Impact */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Filter by Impact:
                  </label>
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value as any)}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      backgroundColor: 'white',
                      cursor: 'pointer',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = '#667eea'}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
                  >
                    <option value="all">All Issues</option>
                    <option value="critical">🔴 Critical</option>
                    <option value="serious">🟠 Serious</option>
                    <option value="moderate">🟡 Moderate</option>
                    <option value="minor">🟢 Minor</option>
                  </select>
                </div>

                {/* Group by */}
      <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Group by:
                  </label>
                  <select
                    value={groupBy}
                    onChange={(e) => setGroupBy(e.target.value as any)}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      backgroundColor: 'white',
                      cursor: 'pointer',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = '#667eea'}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
                  >
                    <option value="impact">Impact Level</option>
                    <option value="rule">Rule Type</option>
                  </select>
                </div>

                {/* Results count */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  padding: '12px 0',
                  fontSize: '14px',
                  color: '#6b7280',
                  fontWeight: '500'
                }}>
                  Showing <strong style={{ color: '#111827', margin: '0 4px' }}>
                    {filteredViolations.length}
                  </strong> of <strong style={{ color: '#111827', margin: '0 4px' }}>
                    {result.violations.length}
                  </strong> issues
                </div>
      </div>

              {/* Clear search button */}
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  style={{
                    marginTop: '12px',
                    padding: '8px 16px',
                    backgroundColor: '#f3f4f6',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    color: '#374151',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.backgroundColor = '#e5e7eb';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.backgroundColor = '#f3f4f6';
                  }}
                >
                  ✕ Clear search
        </button>
              )}
            </div>
          </>
        ) : result.violations && result.violations.length === 0 ? (
          <div style={{
            backgroundColor: '#f0fdf4',
            border: '2px solid #86efac',
            borderRadius: '16px',
            padding: '64px 48px',
            marginBottom: '24px',
            textAlign: 'center',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}>
            <div style={{ fontSize: '96px', marginBottom: '24px' }}>✅</div>
            <h2 style={{
              fontSize: '36px',
              fontWeight: 'bold',
              color: '#166534',
              marginBottom: '16px'
            }}>
              No Issues Found!
            </h2>
            <p style={{
              color: '#16a34a',
              fontSize: '20px',
              margin: 0
            }}>
              Great job! The scanned page has no accessibility violations.
        </p>
      </div>
        ) : (
          <div style={{
            backgroundColor: '#fefce8',
            border: '2px solid #fde047',
            borderRadius: '12px',
            padding: '24px',
            marginBottom: '24px'
          }}>
            <h2 style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#854d0e',
              marginBottom: '12px'
            }}>
              ⚠️ Data Structure Issue
            </h2>
            <p style={{ color: '#ca8a04', marginBottom: '16px' }}>
              Result loaded but violations array is missing or invalid.
            </p>
            <details style={{ fontSize: '12px' }}>
              <summary style={{
                cursor: 'pointer',
                fontWeight: '600',
                marginBottom: '8px',
                color: '#854d0e'
              }}>
                Show raw data
              </summary>
              <pre style={{
                marginTop: '8px',
                backgroundColor: '#fef9c3',
                padding: '16px',
                borderRadius: '6px',
                overflow: 'auto',
                maxHeight: '384px',
                fontSize: '11px'
              }}>
                {JSON.stringify(result, null, 2)}
              </pre>
            </details>
          </div>
        )}

        {/* Violations List */}
        {hasViolations && (
          <>
            {filteredViolations.length === 0 ? (
              <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                padding: '64px 48px',
                textAlign: 'center',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{ fontSize: '64px', marginBottom: '16px' }}>🔍</div>
                <h2 style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: '#111827',
                  marginBottom: '8px'
                }}>
                  No matching issues found
                </h2>
                <p style={{ color: '#4b5563', fontSize: '16px', marginBottom: '16px' }}>
                  {searchQuery
                    ? `No issues match "${searchQuery}". Try a different search term.`
                    : filter !== 'all'
                    ? `No ${filter} issues found. Try selecting a different filter.`
                    : 'No issues found.'}
                </p>
                {(searchQuery || filter !== 'all') && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setFilter('all');
                    }}
                    style={{
                      padding: '10px 20px',
                      backgroundColor: '#667eea',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '500',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#5568d3'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#667eea'}
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div>
                {groupBy === 'impact' ? (
                  Object.entries(groupedViolations).map(([impact, violations]) => {
                    const colors = {
                      critical: { emoji: '🔴', color: '#dc2626' },
                      serious: { emoji: '🟠', color: '#ea580c' },
                      moderate: { emoji: '🟡', color: '#ca8a04' },
                      minor: { emoji: '🟢', color: '#16a34a' }
                    }[impact] || { emoji: '⚪', color: '#6b7280' };

                    const sectionId = `impact-${impact}`;
                    const isExpanded = expandedSections.has(sectionId);

                    return (
                      <div key={impact} style={{ marginBottom: '32px' }}>
                        <button
                          onClick={() => toggleSection(sectionId)}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '20px 24px',
                            backgroundColor: 'white',
                            border: `2px solid ${colors.color}40`,
                            borderRadius: '12px',
                            cursor: 'pointer',
                            marginBottom: '16px',
                            transition: 'all 0.2s',
                            textAlign: 'left'
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.backgroundColor = `${colors.color}10`;
                            e.currentTarget.style.transform = 'translateY(-2px)';
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.backgroundColor = 'white';
                            e.currentTarget.style.transform = 'translateY(0)';
                          }}
                          aria-expanded={isExpanded}
                        >
                          <h2 style={{
                            fontSize: '24px',
                            fontWeight: 'bold',
                            color: '#111827',
                            margin: 0,
                            textTransform: 'capitalize',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px'
                          }}>
                            <span style={{ fontSize: '28px' }}>{colors.emoji}</span>
                            <span>{impact} Issues</span>
                            <span style={{
                              fontSize: '18px',
                              fontWeight: '600',
                              color: colors.color,
                              marginLeft: '8px'
                            }}>
                              ({violations.length})
                            </span>
                          </h2>
                          <span style={{
                            fontSize: '20px',
                            transition: 'transform 0.2s',
                            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)'
                          }}>
                            ▼
                          </span>
                        </button>
                        {isExpanded && violations.map((v, i) => (
                          <ViolationCard
                            key={`${v.id}-${i}`}
                            violation={v}
                            index={filteredViolations.indexOf(v) + 1}
                          />
                        ))}
                      </div>
                    );
                  })
                ) : (
                  Object.entries(groupedViolations).map(([ruleId, violations]) => {
                    const simple = violations[0] ? SIMPLE_FIXES[violations[0].id] : null;
                    const sectionId = `rule-${ruleId}`;
                    const isExpanded = expandedSections.has(sectionId);

                    return (
                      <div key={ruleId} style={{ marginBottom: '32px' }}>
                        <button
                          onClick={() => toggleSection(sectionId)}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '20px 24px',
                            backgroundColor: 'white',
                            border: '2px solid #e5e7eb',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            marginBottom: '16px',
                            transition: 'all 0.2s',
                            textAlign: 'left'
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.backgroundColor = '#f9fafb';
                            e.currentTarget.style.transform = 'translateY(-2px)';
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.backgroundColor = 'white';
                            e.currentTarget.style.transform = 'translateY(0)';
                          }}
                          aria-expanded={isExpanded}
                        >
                          <h2 style={{
                            fontSize: '24px',
                            fontWeight: 'bold',
                            color: '#111827',
                            margin: 0,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            flex: 1
                          }}>
                            <span style={{ fontSize: '28px' }}>📋</span>
                            <span>{simple?.title || ruleId}</span>
                            <span style={{
                              fontSize: '18px',
                              fontWeight: '600',
                              color: '#6b7280',
                              marginLeft: '8px'
                            }}>
                              ({violations.length} occurrence{violations.length !== 1 ? 's' : ''})
                            </span>
                          </h2>
                          <span style={{
                            fontSize: '20px',
                            transition: 'transform 0.2s',
                            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)'
                          }}>
                            ▼
                          </span>
                        </button>
                        {isExpanded && violations.map((v, i) => (
                          <ViolationCard
                            key={`${v.id}-${i}`}
                            violation={v}
                            index={filteredViolations.indexOf(v) + 1}
                          />
                        ))}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer style={{
        backgroundColor: 'white',
        borderTop: '1px solid #e5e7eb',
        marginTop: '48px',
        padding: '32px 20px'
      }}>
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          textAlign: 'center',
          fontSize: '14px',
          color: '#6b7280'
        }}>
          <p style={{ margin: 0, marginBottom: '12px' }}>
            💡 Resources:{' '}
            <a
              href="https://www.w3.org/WAI/WCAG21/quickref/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: '#2563eb',
                textDecoration: 'none',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
            >
              WCAG Guidelines
            </a>
            {' • '}
            <a
              href="https://www.w3.org/WAI/ARIA/apg/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: '#2563eb',
                textDecoration: 'none',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
            >
              ARIA Practices
            </a>
            {' • '}
            <a
              href="https://github.com/dequelabs/axe-core"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: '#2563eb',
                textDecoration: 'none',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
            >
              axe-core Docs
            </a>
          </p>
          <p style={{ margin: '12px 0 0 0', fontSize: '12px', color: '#9ca3af' }}>
            Accessibility Quick Checker Dashboard
          </p>
        </div>
      </footer>
    </div>
  );
}

function groupByImpact(violations: Violation[]): Record<string, Violation[]> {
  return violations.reduce((acc, v) => {
    if (!acc[v.impact]) {
      acc[v.impact] = [];
    }
    acc[v.impact].push(v);
    return acc;
  }, {} as Record<string, Violation[]>);
}

function groupByRule(violations: Violation[]): Record<string, Violation[]> {
  return violations.reduce((acc, v) => {
    if (!acc[v.id]) {
      acc[v.id] = [];
    }
    acc[v.id].push(v);
    return acc;
  }, {} as Record<string, Violation[]>);
}

export default App;
