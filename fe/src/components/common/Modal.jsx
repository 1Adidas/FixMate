import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const Modal = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = 'max-w-lg',
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto print:static print:overflow-visible print:z-auto print:p-0">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity print:hidden"
        onClick={onClose}
      />

      <div className="relative z-10 flex min-h-full items-center justify-center p-3 sm:p-4 text-center print:static print:p-0 print:block">
        <div
          className={`w-full ${maxWidth} overflow-hidden rounded-xl bg-white text-left align-middle shadow-lg transition-all border border-slate-200 flex flex-col max-h-[90vh] print:max-h-none print:overflow-visible print:shadow-none print:border-0 print:rounded-none print:max-w-none print:w-full`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between px-5 py-3.5 border-b border-slate-200 shrink-0 bg-slate-50/50 print:hidden">
            <div>
              <h3 className="text-sm font-bold text-slate-900">{title}</h3>
              {description && (
                <p className="mt-0.5 text-xs text-slate-500">{description}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="px-5 py-4 overflow-y-auto flex-1 text-xs print:p-0 print:overflow-visible">{children}</div>

          {/* Footer */}
          {footer && (
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5 shrink-0 print:hidden">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Modal;
