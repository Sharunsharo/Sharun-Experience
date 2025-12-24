import type { Violation } from '../types';
import { SIMPLE_FIXES } from '../simpleFixes';
import { useState } from 'react';

interface ViolationCardProps {
  violation: Violation;
  index: number;
}

export function ViolationCard({ violation, index }: ViolationCardProps) {
  const [expanded, setExpanded] = useState(false);
  const simple = SIMPLE_FIXES[violation.id];

  const getImpactStyles = (impact: string) => {
    switch (impact) {
      case 'critical':
        return {
          border: '#ef4444',
          bg: '#fef2f2',
          badge: '#dc2626',
          text: '#991b1b',
          emoji: '🔴'
        };
      case 'serious':
        return {
          border: '#f97316',
          bg: '#fff7ed',
          badge: '#ea580c',
          text: '#9a3412',
          emoji: '🟠'
        };
      case 'moderate':
        return {
          border: '#eab308',
          bg: '#fefce8',
          badge: '#ca8a04',
          text: '#854d0e',
          emoji: '🟡'
        };
      case 'minor':
        return {
          border: '#22c55e',
          bg: '#f0fdf4',
          badge: '#16a34a',
          text: '#166534',
          emoji: '🟢'
        };
      default:
        return {
          border: '#6b7280',
          bg: '#f9fafb',
          badge: '#4b5563',
          text: '#374151',
          emoji: '⚪'
        };
    }
  };

  const styles = getImpactStyles(violation.impact);

  return (
    <div
      style={{
        borderLeft: `4px solid ${styles.border}`,
        backgroundColor: styles.bg,
        borderRadius: '12px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        padding: '24px',
        marginBottom: '20px',
        transition: 'all 0.3s ease',
        border: `1px solid ${styles.border}20`
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.15)';
        e.currentTarget.style.transform = 'translateX(4px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
        e.currentTarget.style.transform = 'translateX(0)';
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '28px' }}>{styles.emoji}</span>
            <h3 style={{
              fontSize: '22px',
              fontWeight: 'bold',
              color: '#111827',
              margin: 0,
              flex: 1
            }}>
              Issue #{index}: {simple?.title || violation.id}
            </h3>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span
              style={{
                backgroundColor: styles.badge,
                color: 'white',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '600',
                textTransform: 'uppercase'
              }}
            >
              {violation.impact}
            </span>
            {simple?.wcagLevel && (
              <span style={{
                backgroundColor: '#2563eb',
                color: 'white',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '600'
              }}>
                WCAG {simple.wcagLevel}
              </span>
            )}
            {simple?.priority && (
              <span style={{
                backgroundColor: '#8b5cf6',
                color: 'white',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '600',
                textTransform: 'uppercase'
              }}>
                {simple.priority} Priority
              </span>
            )}
            <span style={{
              backgroundColor: '#6b7280',
              color: 'white',
              padding: '6px 12px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '600'
            }}>
              {violation.nodes.length} element{violation.nodes.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Description */}
      <div style={{ marginBottom: '20px' }}>
        <h4 style={{
          fontSize: '14px',
          fontWeight: '600',
          color: '#374151',
          marginBottom: '8px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          📝 Description
        </h4>
        <p style={{
          color: '#4b5563',
          lineHeight: '1.6',
          margin: 0,
          fontSize: '15px'
        }}>
          {violation.description}
        </p>
      </div>

      {/* Why it matters */}
      {simple && (
        <div style={{ marginBottom: '20px' }}>
          <h4 style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            ❓ Why it matters
          </h4>
          <p style={{
            color: '#4b5563',
            lineHeight: '1.6',
            margin: 0,
            fontSize: '15px',
            backgroundColor: 'rgba(255,255,255,0.6)',
            padding: '12px',
            borderRadius: '8px'
          }}>
            {simple.why}
          </p>
        </div>
      )}

      {/* How to fix */}
      <div style={{ marginBottom: '20px' }}>
        <h4 style={{
          fontSize: '14px',
          fontWeight: '600',
          color: '#374151',
          marginBottom: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          🛠️ How to fix
        </h4>
        {simple ? (
          <ol style={{
            margin: 0,
            paddingLeft: '24px',
            color: '#4b5563',
            lineHeight: '1.8'
          }}>
            {simple.fix.map((fix, i) => (
              <li key={i} style={{ marginBottom: '8px', fontSize: '15px' }}>
                {fix}
              </li>
            ))}
          </ol>
        ) : (
          <p style={{
            color: '#4b5563',
            lineHeight: '1.6',
            margin: 0,
            fontSize: '15px'
          }}>
            {violation.help}
          </p>
        )}
      </div>

      {/* Code example */}
      {simple?.example && (
        <div style={{ marginBottom: '20px' }}>
          <h4 style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            📌 Code Example
          </h4>
          <pre style={{
            backgroundColor: '#1f2937',
            color: '#f3f4f6',
            padding: '16px',
            borderRadius: '8px',
            overflowX: 'auto',
            fontSize: '13px',
            lineHeight: '1.6',
            margin: 0,
            fontFamily: "'Courier New', monospace"
          }}>
            <code>{simple.example}</code>
          </pre>
        </div>
      )}

      {/* Affected elements */}
      {violation.nodes.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <button
            onClick={() => setExpanded(!expanded)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '12px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 0
            }}
          >
            <span>🔍</span>
            <span>Affected Elements ({violation.nodes.length})</span>
            <span style={{ fontSize: '12px' }}>{expanded ? '▼' : '▶'}</span>
          </button>
          {expanded && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {violation.nodes.slice(0, 5).map((node, i) => (
                <div
                  key={i}
                  style={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    padding: '16px'
                  }}
                >
                  <div style={{
                    fontSize: '12px',
                    color: '#6b7280',
                    marginBottom: '8px',
                    fontWeight: '500'
                  }}>
                    Element #{i + 1}:
                  </div>
                  <div style={{
                    fontSize: '12px',
                    fontFamily: "'Courier New', monospace",
                    backgroundColor: '#f3f4f6',
                    padding: '12px',
                    borderRadius: '6px',
                    marginBottom: '8px',
                    overflowX: 'auto',
                    color: '#1f2937'
                  }}>
                    {node.html.length > 200
                      ? node.html.substring(0, 200) + '...'
                      : node.html}
                  </div>
                  {node.target && node.target.length > 0 && (
                    <div style={{
                      fontSize: '11px',
                      color: '#6b7280',
                      fontFamily: "'Courier New', monospace"
                    }}>
                      <strong>Selector:</strong> {node.target.join(' > ')}
                    </div>
                  )}
                </div>
              ))}
              {violation.nodes.length > 5 && (
                <div style={{
                  fontSize: '13px',
                  color: '#6b7280',
                  fontStyle: 'italic',
                  textAlign: 'center',
                  padding: '8px'
                }}>
                  ... and {violation.nodes.length - 5} more element{violation.nodes.length - 5 !== 1 ? 's' : ''}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '16px',
        paddingTop: '16px',
        borderTop: '1px solid rgba(0,0,0,0.1)'
      }}>
        {violation.tags && violation.tags.length > 0 && (
          <div style={{ fontSize: '13px', color: '#6b7280' }}>
            <strong>Tags:</strong> {violation.tags.join(', ')}
          </div>
        )}
        <a
          href={violation.helpUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: '#2563eb',
            textDecoration: 'none',
            fontSize: '14px',
            fontWeight: '500',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
          onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
          onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
        >
          🔗 Learn more →
        </a>
      </div>
    </div>
  );
}
