import React from 'react';
import { createPortal } from 'react-dom';

interface ModalPortalProps {
  lang: string;
  onBackdropClick?: () => void;
  children: React.ReactNode;
}

const ModalPortal: React.FC<ModalPortalProps> = ({ lang, onBackdropClick, children }) => {
  return createPortal(
    <div
      dir={lang === 'fa' ? 'rtl' : 'ltr'}
      onClick={(e) => {
        if (onBackdropClick && e.target === e.currentTarget) {
          onBackdropClick();
        }
      }}
      className="zd-surface-scope fixed inset-0 z-[120000] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
    >
      {children}
    </div>,
    document.body
  );
};

export default ModalPortal;