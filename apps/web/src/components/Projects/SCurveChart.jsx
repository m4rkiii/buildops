import React from 'react';
import { TrendingUp } from 'lucide-react';

export default function SCurveChart({ project }) {
  if (!project) return null;

  const budget = parseFloat(project.budget_ksh || 450000000);
  const costOverrunPct = project.risk_score ? project.risk_score.cost_overrun_pct : 4.2;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      maximumFractionDigits: 0
    }).format(val);
  };

  // Generate 6 Quarterly S-Curve Data Points (Planned vs Actual vs AI Forecast)
  const timelinePoints = [
    { period: 'Q1 2026', planned: budget * 0.10, actual: budget * 0.09, forecast: budget * 0.10 },
    { period: 'Q2 2026', planned: budget * 0.30, actual: budget * 0.28, forecast: budget * 0.31 },
    { period: 'Q3 2026', planned: budget * 0.55, actual: budget * 0.51, forecast: budget * 0.58 },
    { period: 'Q4 2026', planned: budget * 0.75, actual: null, forecast: budget * 0.81 },
    { period: 'Q1 2027', planned: budget * 0.90, actual: null, forecast: budget * 0.97 },
    { period: 'Q2 2027', planned: budget * 1.00, actual: null, forecast: budget * (1 + costOverrunPct / 100) },
  ];

  return (
    <div className="bg-white rounded-3xl p-6 shadow-lg shadow-brown-900/5 space-y-5 border border-beige-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-beige-200 pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-brown-800 text-white rounded-xl shadow-sm">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-brown-900 tracking-tight">
              Financial Cash Flow S-Curve &amp; Burn Trajectory
            </h3>
            <p className="text-xs text-brown-500">
              Planned Cumulative Spend vs Actual Milestone Expenses vs AI Forecasted Trajectory
            </p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-4 text-xs font-semibold">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-beige-400"></span>
            <span className="text-brown-600">Planned Baseline</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-brown-800"></span>
            <span className="text-brown-600">Actual Spend</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-brown-400"></span>
            <span className="text-brown-600">AI Forecast</span>
          </div>
        </div>
      </div>

      {/* S-Curve Quarterly Breakdown Bars */}
      <div className="space-y-4 pt-2">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {timelinePoints.map((pt, idx) => {
            const plannedHeight = (pt.planned / (budget * 1.15)) * 100;
            const actualHeight = pt.actual ? (pt.actual / (budget * 1.15)) * 100 : 0;
            const forecastHeight = (pt.forecast / (budget * 1.15)) * 100;

            return (
              <div key={idx} className="bg-beige-50 p-3.5 rounded-2xl border border-beige-200 flex flex-col justify-between space-y-3">
                <div className="text-center border-b border-beige-200 pb-1.5">
                  <span className="text-xs font-bold text-brown-900">{pt.period}</span>
                </div>

                {/* Vertical Visual Bars */}
                <div className="h-28 flex items-end justify-center space-x-1.5 pt-2 px-1">
                  {/* Planned Bar */}
                  <div
                    style={{ height: `${plannedHeight}%` }}
                    className="w-3 bg-beige-400 rounded-t-md transition-all"
                    title={`Planned: ${formatCurrency(pt.planned)}`}
                  ></div>

                  {/* Actual Bar */}
                  {pt.actual !== null && (
                    <div
                      style={{ height: `${actualHeight}%` }}
                      className="w-3 bg-brown-800 rounded-t-md transition-all shadow-sm"
                      title={`Actual: ${formatCurrency(pt.actual)}`}
                    ></div>
                  )}

                  {/* AI Forecast Bar */}
                  <div
                    style={{ height: `${forecastHeight}%` }}
                    className="w-3 bg-brown-400 rounded-t-md transition-all"
                    title={`Forecast: ${formatCurrency(pt.forecast)}`}
                  ></div>
                </div>

                <div className="text-[10px] text-center text-brown-700 font-mono font-semibold bg-white py-1 px-1.5 rounded-lg border border-beige-200">
                  {formatCurrency(pt.forecast)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
