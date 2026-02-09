import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { cn } from '@/utils/cn';

const ToastContext = createContext(null);

const typeConfig = {
    success: {
        icon: CheckCircle,
        className: 'border-green-200 bg-green-50 text-green-800',
        iconClassName: 'text-green-500',
    },
    error: {
        icon: AlertCircle,
        className: 'border-red-200 bg-red-50 text-red-800',
        iconClassName: 'text-red-500',
    },
    warning: {
        icon: AlertTriangle,
        className: 'border-yellow-200 bg-yellow-50 text-yellow-800',
        iconClassName: 'text-yellow-500',
    },
    info: {
        icon: Info,
        className: 'border-blue-200 bg-blue-50 text-blue-800',
        iconClassName: 'text-blue-500',
    },
};

function ToastItem({ id, title, message, type = 'info', onRemove }) {
    const config = typeConfig[type] || typeConfig.info;
    const Icon = config.icon;

    useEffect(() => {
        const timer = setTimeout(() => {
            onRemove(id);
        }, 5000);
        return () => clearTimeout(timer);
    }, [id, onRemove]);

    return (
        <div
            className={cn(
                'pointer-events-auto w-80 rounded-lg border p-4 shadow-lg transition-all duration-300 animate-in slide-in-from-right',
                config.className
            )}
            style={{
                animation: 'slideInRight 0.3s ease-out',
            }}
        >
            <div className="flex items-start gap-3">
                <Icon className={cn('mt-0.5 h-5 w-5 flex-shrink-0', config.iconClassName)} />
                <div className="flex-1">
                    {title && (
                        <p className="text-sm font-semibold">{title}</p>
                    )}
                    {message && (
                        <p className="mt-0.5 text-sm opacity-90">{message}</p>
                    )}
                </div>
                <button
                    onClick={() => onRemove(id)}
                    className="flex-shrink-0 rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const toast = useCallback(({ title, message, type = 'info' }) => {
        const id = crypto.randomUUID();
        setToasts((prev) => [...prev, { id, title, message, type }]);
    }, []);

    return (
        <ToastContext.Provider value={{ toast }}>
            {children}
            {createPortal(
                <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
                    {toasts.map((t) => (
                        <ToastItem
                            key={t.id}
                            {...t}
                            onRemove={removeToast}
                        />
                    ))}
                </div>,
                document.body
            )}
            <style>{`
                @keyframes slideInRight {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
            `}</style>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
}
