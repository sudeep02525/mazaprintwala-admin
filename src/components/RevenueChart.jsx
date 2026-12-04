'use client';

import React, { useState, useMemo } from 'react';
import { BarChart3, Trophy } from 'lucide-react';

const RANGE_OPTIONS = [
  { days: 7, label: '7d' },
  { days: 14, label: '14d' },
  { days: 30, label: '30d' },
];

const formatCurrency = (amount = 0) =>
  '₹' + Number(amount || 0).toLocaleString('en-IN');

const computeAxisScale = (peak) => {
  if (!peak || peak <= 0) {
    return { axisMax: 0, ticks: [0] };
  }
  const rawStep = peak / 3;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const fraction = rawStep / magnitude;
  let niceFraction = 1;
  if (fraction <= 1) niceFraction = 1;
  else if (fraction <= 1.5) niceFraction = 1.5;
  else if (fraction <= 2) niceFraction = 2;
  else if (fraction <= 2.5) niceFraction = 2.5;
  else if (fraction <= 3) niceFraction = 3;
  else if (fraction <= 5) niceFraction = 5;
  else niceFraction = 10;

  const step = Math.max(1, Math.round(niceFraction * magnitude));
  const axisMax = step * 3;
  return {
    axisMax,
    ticks: [axisMax, step * 2, step, 0],
  };
};

export default function RevenueChart({ timeline = [] }) {
  const [rangeDays, setRangeDays] = useState(30);
  const [hoveredDate, setHoveredDate] = useState(null);

  const visibleData = useMemo(() => {
    if (!Array.isArray(timeline) || timeline.length === 0) return [];
    return timeline.slice(-rangeDays);
  }, [timeline, rangeDays]);

  const summary = useMemo(() => {
    let revenue = 0;
    let orders = 0;
    let peakDay = null;

    visibleData.forEach((day) => {
      const dayRev = Number(day.revenue || 0);
      const dayOrders = Number(day.orders || 0);
      revenue += dayRev;
      orders += dayOrders;
      if (dayRev > 0 && (!peakDay || dayRev > peakDay.revenue)) {
        peakDay = { ...day, revenue: dayRev, orders: dayOrders };
      }
    });

    const avgOrderValue = orders > 0 ? Math.round(revenue / orders) : 0;
    return {
      revenue,
      orders,
      avgOrderValue,
      peakDay,
      hasSales: revenue > 0,
    };
  }, [visibleData]);

  const { axisMax, ticks } = useMemo(
    () => computeAxisScale(summary.peakDay?.revenue || 0),
    [summary.peakDay]
  );

  const startLabel = visibleData[0]?.label || '';
  const midLabel = visibleData[Math.floor(visibleData.length / 2)]?.label || '';
  const endLabel = visibleData[visibleData.length - 1]?.label
    ? `Today (${visibleData[visibleData.length - 1].label})`
    : 'Today';

  return (
    <div className="mt-5 space-y-4">
      {/* Totals for Selected Range + 7 / 14 / 30 Day Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          <div>
            <span className="text-[var(--text-muted)] font-medium">Range revenue: </span>
            <span className="font-bold text-[var(--text-main)]">{formatCurrency(summary.revenue)}</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] font-medium">Paid orders: </span>
            <span className="font-bold text-[var(--text-main)]">{summary.orders}</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] font-medium">Avg order: </span>
            <span className="font-bold text-[var(--text-main)]">
              {summary.orders > 0 ? formatCurrency(summary.avgOrderValue) : '—'}
            </span>
          </div>
        </div>

        <div
          role="group"
          aria-label="Revenue chart time range"
          className="inline-flex items-center p-1 bg-[var(--bg-subtle)] rounded-lg border border-[var(--border)] self-start sm:self-auto"
        >
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.days}
              type="button"
              onClick={() => {
                setRangeDays(opt.days);
                setHoveredDate(null);
              }}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-all cursor-pointer ${
                rangeDays === opt.days
                  ? 'bg-[var(--bg-card)] text-[var(--text-main)] shadow-2xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Empty State or Daily Bars Plot */}
      {!summary.hasSales ? (
        <div className="h-52 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)]/40 flex flex-col items-center justify-center text-center px-6">
          <div className="w-10 h-10 rounded-full bg-[var(--bg-card)] border border-[var(--border)] flex items-center justify-center mb-3 text-[var(--text-faint)]">
            <BarChart3 className="w-5 h-5" />
          </div>
          <p className="text-sm font-bold text-[var(--text-main)]">
            No paid orders in the last {rangeDays} days
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1 max-w-sm">
            Completed paid storefront orders will appear here as daily revenue bars once customers check out.
          </p>
        </div>
      ) : (
        <div>
          <div className="grid grid-cols-[auto_1fr] gap-x-3 pt-6">
            {/* Left Y-Axis (4 Rupee Ticks from busiest day down to ₹0) */}
            <div className="h-44 flex flex-col justify-between items-end text-[10px] font-semibold text-[var(--text-faint)] tabular-nums select-none">
              {ticks.map((val, idx) => (
                <span key={`${val}-${idx}`} className="leading-none">
                  {formatCurrency(val)}
                </span>
              ))}
            </div>

            {/* Plot Area */}
            <div className="relative h-44 flex items-end gap-1 sm:gap-1.5 border-b border-[var(--border)]">
              {/* 4 Horizontal Dashed Reference Gridlines aligned with Y ticks */}
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
                {ticks.map((_, idx) => (
                  <div
                    key={idx}
                    className={`w-full ${
                      idx === ticks.length - 1
                        ? 'border-b border-transparent'
                        : 'border-t border-dashed border-[var(--border)]'
                    }`}
                  />
                ))}
              </div>

              {/* Daily Bars (one per day; short grey stub on zero days) */}
              {visibleData.map((day, index) => {
                const rev = Number(day.revenue || 0);
                const orders = Number(day.orders || 0);
                const isHovered = hoveredDate === day.date;
                const heightPct = axisMax > 0 && rev > 0 ? Math.max((rev / axisMax) * 100, 4) : 0;

                // Keep tooltip inside chart horizontal bounds near edges
                let tooltipAlignClass = 'left-1/2 -translate-x-1/2';
                if (index <= 1) tooltipAlignClass = 'left-0';
                else if (index >= visibleData.length - 2) tooltipAlignClass = 'right-0';

                return (
                  <div
                    key={day.date}
                    tabIndex={0}
                    onMouseEnter={() => setHoveredDate(day.date)}
                    onMouseLeave={() => setHoveredDate(null)}
                    onFocus={() => setHoveredDate(day.date)}
                    onBlur={() => setHoveredDate(null)}
                    className="relative flex-1 h-full flex items-end justify-center group cursor-pointer focus:outline-none"
                  >
                    {/* Tooltip positioned directly above the hovered bar */}
                    {isHovered && (
                      <div
                        className={`pointer-events-none absolute bottom-full mb-2 z-20 whitespace-nowrap rounded-lg bg-[var(--text-main)] text-[var(--bg-card)] px-2.5 py-1.5 text-[11px] shadow-lg border border-[var(--border)] ${tooltipAlignClass}`}
                      >
                        <p className="font-bold leading-tight">{day.label}</p>
                        <p className="opacity-85 tabular-nums mt-0.5">
                          {formatCurrency(rev)} &bull; {orders} order{orders !== 1 ? 's' : ''}
                        </p>
                      </div>
                    )}

                    {rev > 0 ? (
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`relative z-10 w-full rounded-t-sm transition-colors duration-150 ${
                          isHovered ? 'bg-[#0068A2]' : 'bg-[#0082CA]'
                        }`}
                      />
                    ) : (
                      <div
                        className={`relative z-10 w-full h-[3px] rounded-t-xs transition-colors duration-150 ${
                          isHovered ? 'bg-[var(--text-muted)]' : 'bg-[var(--border-strong)]/60'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* X-Axis Date Labels (aligned strictly under the plot area) */}
            <div aria-hidden="true" />
            <div className="flex items-center justify-between text-[11px] text-[var(--text-faint)] font-medium pt-2.5">
              <span>{startLabel}</span>
              {visibleData.length > 7 && <span>{midLabel}</span>}
              <span>{endLabel}</span>
            </div>
          </div>

          {/* Best Day Summary Line */}
          {summary.peakDay && (
            <div className="mt-3 pt-2.5 border-t border-[var(--border)] flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>
                Best day:{' '}
                <span className="font-bold text-[var(--text-main)]">{summary.peakDay.label}</span>
                {' — '}
                <span className="font-bold text-[var(--text-main)]">
                  {formatCurrency(summary.peakDay.revenue)}
                </span>
                {' '}({summary.peakDay.orders} paid order{summary.peakDay.orders !== 1 ? 's' : ''})
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
