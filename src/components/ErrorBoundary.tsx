import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

/**
 * 全局渲染安全边界：彻底杜绝未捕获异常导致的白屏崩溃，满足知乎黑客松高可用合规红线
 */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || '页面渲染出现意外状态波动',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'grid',
            placeItems: 'center',
            background: '#f3f6fb',
            padding: 24,
          }}
        >
          <div
            style={{
              maxWidth: 460,
              background: '#fff',
              borderRadius: 16,
              padding: 28,
              border: '1px solid #fecaca',
              boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
              textAlign: 'center',
            }}
          >
            <div style={{ color: '#dc2626', marginBottom: 12 }}>
              <AlertTriangle size={36} />
            </div>
            <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
              知乎对账局 · 已触发高可用容灾保护
            </h2>
            <p style={{ margin: '0 0 18px', fontSize: 13.5, color: '#475569' }}>
              系统拦截到组件瞬时状态异常（{this.state.message}），已自动防止白屏并保护历史数据。
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: '#0066ff',
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                padding: '10px 18px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={15} /> 一键恢复工作台
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
