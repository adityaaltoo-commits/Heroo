import * as React from 'react';
import { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<Props, State> {
  public state: State;
  
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let errorMessage = "AN UNEXPECTED SYSTEM ERROR HAS OCCURRED.";
      let isFirestoreError = false;

      try {
        if (this.state.error?.message) {
          const parsed = JSON.parse(this.state.error.message);
          if (parsed.error && parsed.operationType) {
            errorMessage = `ACCESS DENIED: ${parsed.error.toUpperCase()}`;
            isFirestoreError = true;
          }
        }
      } catch (e) {
        // Not a JSON error message
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-black text-white p-6 font-sans">
          <div className="max-w-md w-full border border-neon-blue/20 bg-white/5 p-12 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-neon-blue animate-pulse" />
            
            <div className="w-20 h-20 bg-neon-blue/10 rounded-full flex items-center justify-center mx-auto mb-8">
              <AlertTriangle size={40} className="text-neon-blue" />
            </div>

            <h1 className="font-orbitron text-2xl font-black tracking-tighter uppercase mb-4">
              SYSTEM CRITICAL
            </h1>
            
            <p className="text-[10px] font-bold tracking-[0.2em] text-neon-blue mb-8 uppercase">
              {isFirestoreError ? 'SECURITY PROTOCOL BREACH' : 'KERNEL PANIC // ERROR DETECTED'}
            </p>

            <div className="p-4 bg-black/40 border border-white/5 mb-10">
              <p className="text-xs font-mono text-white/60 leading-relaxed">
                {errorMessage}
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <button 
                onClick={() => window.location.reload()}
                className="w-full flex items-center justify-center gap-3 py-4 bg-neon-blue text-black font-bold tracking-widest hover:scale-105 transition-all"
              >
                <RefreshCw size={18} /> REBOOT SYSTEM
              </button>
              
              <Link 
                to="/" 
                onClick={() => (this as any).setState({ hasError: false })}
                className="w-full flex items-center justify-center gap-3 py-4 border border-white/10 font-bold tracking-widest hover:bg-white/5 transition-all"
              >
                <Home size={18} /> RETURN TO BASE
              </Link>
            </div>

            <div className="mt-10 pt-8 border-t border-white/5">
              <p className="text-[8px] text-white/20 tracking-widest uppercase">
                ERROR LOGGED // STAND BY FOR ASSISTANCE
              </p>
            </div>
          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}

export default ErrorBoundary;
