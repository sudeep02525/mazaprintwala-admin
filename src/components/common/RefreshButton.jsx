'use client';

import React, { useState, useRef, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';

export default function RefreshButton({
  onClick,
  loading = false,
  label = '',
  title = 'Refresh',
  ariaLabel,
  className = 'p-2.5 rounded-xl border border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-main)]',
  iconClassName = 'w-4 h-4',
  disabled = false,
}) {
  const [pulseSpin, setPulseSpin] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const isSpinning = Boolean(loading || pulseSpin);

  const handleClick = (e) => {
    if (disabled || loading) return;
    setPulseSpin(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setPulseSpin(false);
    }, 650);
    if (onClick) onClick(e);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || loading}
      title={title || label || 'Refresh'}
      aria-label={ariaLabel || label || title || 'Refresh'}
      className={`${className} transition-all active:scale-95 cursor-pointer disabled:opacity-60`}
    >
      <RefreshCw
        className={`${iconClassName} transition-transform duration-300 ${
          isSpinning ? 'animate-spin text-[#0082CA]' : ''
        }`}
      />
      {label ? <span>{isSpinning && loading && label === 'Refresh' ? 'Refreshing...' : label}</span> : null}
    </button>
  );
}
