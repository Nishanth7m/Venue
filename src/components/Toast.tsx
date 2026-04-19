import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Info, AlertTriangle, XCircle, CheckCircle, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'info' | 'warning' | 'danger' | 'success';
  message: string;
}

interface ToastProps {
  toasts: ToastMessage[];
  removeToast: (id: string) => void;
}

export function Toast({ toasts, removeToast }: ToastProps) {
  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className={`pointer-events-auto flex items-center justify-between p-4 rounded-xl shadow-lg border ${
              toast.type === 'info' ? 'bg-bg-card border-accent-blue/30 text-accent-blue' :
              toast.type === 'warning' ? 'bg-bg-card border-accent-amber/30 text-accent-amber' :
              toast.type === 'danger' ? 'bg-bg-card border-accent-red/30 text-accent-red' :
              'bg-bg-card border-accent-green/30 text-accent-green'
            }`}
          >
            <div className="flex items-center gap-3">
              {toast.type === 'info' && <Info size={20} />}
              {toast.type === 'warning' && <AlertTriangle size={20} />}
              {toast.type === 'danger' && <XCircle size={20} />}
              {toast.type === 'success' && <CheckCircle size={20} />}
              <p className="text-sm font-medium text-text-primary">{toast.message}</p>
            </div>
            <button 
              onClick={() => removeToast(toast.id)}
              className="p-1 hover:bg-white/10 rounded-full transition-colors"
            >
              <X size={16} className="text-text-secondary" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
