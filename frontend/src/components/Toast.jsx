/**
 * Toast.jsx
 * Custom notification UI component - replaces browser alerts
 * Supports success, error, warning, and info types
 */

import { useWallet } from '../context/WalletContext';

// Icon components for different toast types
const Icons = {
    success: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
    ),
    error: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
    ),
    warning: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
    ),
    info: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    ),
};

// Color classes for each toast type
const colorClasses = {
    success: 'bg-green-500/20 border-green-500/50 text-green-400',
    error: 'bg-red-500/20 border-red-500/50 text-red-400',
    warning: 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400',
    info: 'bg-blue-500/20 border-blue-500/50 text-blue-400',
};

const iconBgClasses = {
    success: 'bg-green-500/30',
    error: 'bg-red-500/30',
    warning: 'bg-yellow-500/30',
    info: 'bg-blue-500/30',
};

// Single toast item component
const ToastItem = ({ toast, onRemove }) => {
    const Icon = Icons[toast.type] || Icons.info;

    return (
        <div
            className={`
        flex items-center gap-3 p-4 rounded-xl border backdrop-blur-md
        animate-slide-in shadow-lg min-w-[300px] max-w-[400px]
        ${colorClasses[toast.type] || colorClasses.info}
      `}
        >
            {/* Icon */}
            <div className={`p-2 rounded-lg ${iconBgClasses[toast.type] || iconBgClasses.info}`}>
                <Icon />
            </div>

            {/* Message */}
            <p className="flex-1 text-sm font-medium">{toast.message}</p>

            {/* Close button */}
            <button
                onClick={() => onRemove(toast.id)}
                className="p-1 rounded-lg hover:bg-white/10 transition-colors"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
    );
};

// Toast container component
const ToastContainer = () => {
    const { toasts, removeToast } = useWallet();

    if (toasts.length === 0) return null;

    return (
        <div className="fixed top-4 right-4 z-50 flex flex-col gap-3">
            {toasts.map((toast) => (
                <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
            ))}
        </div>
    );
};

export default ToastContainer;
