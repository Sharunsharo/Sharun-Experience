import type { ScanResult } from '../types';

interface SummaryCardProps {
  result: ScanResult;
}

export function SummaryCard({ result }: SummaryCardProps) {
  // Calculate impact counts from violations if not provided
  const impactCounts = {
    critical: result.criticalIssues || result.violations?.filter(v => v.impact === 'critical').length || 0,
    serious: result.seriousIssues || result.violations?.filter(v => v.impact === 'serious').length || 0,
    moderate: result.moderateIssues || result.violations?.filter(v => v.impact === 'moderate').length || 0,
    minor: result.minorIssues || result.violations?.filter(v => v.impact === 'minor').length || 0,
  };

  const totalElements = (result.violations || []).reduce(
    (sum, v) => sum + (v.nodes?.length || 0),
    0
  );

  const uniqueRules = new Set((result.violations || []).map((v) => v.id)).size;

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'critical':
        return { bg: '#fef2f2', border: '#fca5a5', text: '#991b1b', emoji: '🔴' };
      case 'serious':
        return { bg: '#fff7ed', border: '#fdba74', text: '#9a3412', emoji: '🟠' };
      case 'moderate':
        return { bg: '#fefce8', border: '#fde047', text: '#854d0e', emoji: '🟡' };
      case 'minor':
        return { bg: '#f0fdf4', border: '#86efac', text: '#166534', emoji: '🟢' };
      default:
        return { bg: '#f3f4f6', border: '#d1d5db', text: '#374151', emoji: '⚪' };
    }
  };

  const totalIssues = result.totalIssues || result.violations?.length || 0;
  const maxCount = Math.max(...Object.values(impactCounts));

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '16px',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      padding: '32px',
      marginBottom: '24px',
      border: '1px solid #e5e7eb'
    }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{
          fontSize: '28px',
          fontWeight: 'bold',
          color: '#111827',
          margin: 0,
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <span style={{ fontSize: '32px' }}>📊</span>
          Scan Summary
        </h2>
      </div>

      {/* Overall Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '32px'
      }}>
        {/* Total Issues */}
        <div style={{
          background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
          borderRadius: '12px',
          padding: '24px',
          color: 'white',
          boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.3)'
        }}>
          <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px', fontWeight: '500' }}>
            Total Issues
          </div>
          <div style={{ fontSize: '40px', fontWeight: 'bold', lineHeight: 1 }}>
            {totalIssues}
          </div>
        </div>

        {/* Unique Rules */}
        <div style={{
          background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
          borderRadius: '12px',
          padding: '24px',
          color: 'white',
          boxShadow: '0 4px 6px -1px rgba(139, 92, 246, 0.3)'
        }}>
          <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px', fontWeight: '500' }}>
            Unique Rules
          </div>
          <div style={{ fontSize: '40px', fontWeight: 'bold', lineHeight: 1 }}>
            {uniqueRules}
          </div>
        </div>

        {/* Affected Elements */}
        <div style={{
          background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
          borderRadius: '12px',
          padding: '24px',
          color: 'white',
          boxShadow: '0 4px 6px -1px rgba(99, 102, 241, 0.3)'
        }}>
          <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px', fontWeight: '500' }}>
            Affected Elements
          </div>
          <div style={{ fontSize: '40px', fontWeight: 'bold', lineHeight: 1 }}>
            {totalElements}
          </div>
        </div>
      </div>

      {/* Impact Breakdown */}
      <div>
        <h3 style={{
          fontSize: '20px',
          fontWeight: '600',
          color: '#374151',
          marginBottom: '20px'
        }}>
          Breakdown by Impact Level
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '16px'
        }}>
          {Object.entries(impactCounts).map(([impact, count]) => {
            if (count === 0) return null;
            const colors = getImpactColor(impact);
            const percentage = totalIssues > 0 ? ((count / totalIssues) * 100).toFixed(1) : '0';
            const barWidth = maxCount > 0 ? (count / maxCount) * 100 : 0;

            return (
              <div
                key={impact}
                style={{
                  backgroundColor: colors.bg,
                  border: `2px solid ${colors.border}`,
                  borderRadius: '12px',
                  padding: '20px',
                  transition: 'transform 0.2s',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '24px' }}>{colors.emoji}</span>
                  <span style={{
                    fontWeight: '600',
                    textTransform: 'capitalize',
                    color: colors.text,
                    fontSize: '16px'
                  }}>
                    {impact}
                  </span>
                </div>
                <div style={{
                  fontSize: '32px',
                  fontWeight: 'bold',
                  color: colors.text,
                  marginBottom: '8px'
                }}>
                  {count}
                </div>
                <div style={{
                  fontSize: '12px',
                  color: colors.text,
                  opacity: 0.8,
                  marginBottom: '8px'
                }}>
                  {percentage}% of total
                </div>
                {/* Progress bar */}
                <div style={{
                  width: '100%',
                  height: '6px',
                  backgroundColor: 'rgba(0,0,0,0.1)',
                  borderRadius: '3px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${barWidth}%`,
                    height: '100%',
                    backgroundColor: colors.border,
                    transition: 'width 0.3s ease'
                  }}></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Scan Info */}
      <div style={{
        marginTop: '32px',
        paddingTop: '24px',
        borderTop: '1px solid #e5e7eb'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '16px',
          fontSize: '14px',
          color: '#6b7280'
        }}>
          <div>
            <strong style={{ color: '#374151', display: 'block', marginBottom: '4px' }}>🌐 Scanned URL:</strong>
            <a
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: '#2563eb',
                textDecoration: 'none',
                wordBreak: 'break-all'
              }}
              onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
            >
              {result.url}
            </a>
          </div>
          <div>
            <strong style={{ color: '#374151', display: 'block', marginBottom: '4px' }}>🕒 Scan Time:</strong>
            {new Date(result.timestamp).toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  );
}
