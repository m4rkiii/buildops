import React, { useState, useEffect, useCallback } from 'react';
import { ShieldCheck, ChevronDown, ChevronUp, Loader2, AlertCircle, Info } from 'lucide-react';
import { getNcaCategory } from '../../services/api';

/**
 * NcaCategoryBadge
 *
 * Displays the auto-detected NCA Category (1–8) for a saved project.
 * Shows the category badge, budget range, rationale, and an expandable
 * criteria breakdown.
 */
export default function NcaCategoryBadge({ projectId, compact = false }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(false);

  const load = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getNcaCategory(projectId);
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="flex items-center space-x-2 text-brown-400 text-xs">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-brown-600" />
        <span>Detecting NCA category…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center space-x-2 text-brown-400 text-xs">
        <AlertCircle className="w-3.5 h-3.5" />
        <span>NCA detection unavailable</span>
      </div>
    );
  }

  if (!data?.classification) return null;

  const { classification } = data;

  // Compact inline badge (used in ProjectList cards)
  if (compact) {
    return (
      <span
        className="inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-md border bg-white text-brown-800 border-beige-300 shadow-sm"
        title={classification.description}
      >
        <ShieldCheck className="w-3 h-3 text-brown-700" />
        <span>{classification.category}</span>
      </span>
    );
  }

  // Full card (used in ProjectDetail)
  return (
    <div className="bg-white border border-beige-300 rounded-2xl shadow-md shadow-brown-900/5 overflow-hidden">
      {/* Header */}
      <div
        className={`flex items-center justify-between p-5 cursor-pointer select-none hover:bg-beige-50/70 transition ${
          expanded ? 'border-b border-beige-200' : ''
        }`}
        onClick={() => setExpanded((x) => !x)}
      >
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-brown-800 text-white shadow-sm">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-brown-800 text-white">
                {classification.category}
              </span>
              {!classification.matched && (
                <span className="text-[10px] text-brown-600 bg-beige-100 border border-beige-300 px-2 py-0.5 rounded-md font-semibold">
                  budget-based estimate
                </span>
              )}
            </div>
            <p className="text-brown-900 font-bold text-sm mt-1">{classification.label}</p>
            <p className="text-brown-500 text-xs mt-0.5 font-medium">{classification.uiLabel}</p>
          </div>
        </div>

        <button className="p-1.5 text-brown-400 hover:text-brown-800 bg-beige-50 border border-beige-200 rounded-lg transition">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Expandable details */}
      {expanded && (
        <div className="p-5 space-y-4 bg-white">
          <p className="text-brown-600 text-xs leading-relaxed">{classification.description}</p>

          {classification.rationale && (
            <div className="bg-beige-50 border border-beige-300 rounded-xl p-3.5 flex items-start space-x-2.5">
              <Info className="w-4 h-4 text-brown-700 shrink-0 mt-0.5" />
              <p className="text-xs text-brown-800 leading-relaxed font-medium">{classification.rationale}</p>
            </div>
          )}

          {classification.criteria && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {classification.criteria.budget_range && (
                <CriteriaCard label="Budget Range" value={classification.criteria.budget_range} />
              )}
              {classification.criteria.budget_ksh !== undefined && (
                <CriteriaCard
                  label="Project Budget"
                  value={`KSh ${Number(classification.criteria.budget_ksh).toLocaleString()}`}
                />
              )}
              {classification.criteria.project_type && (
                <CriteriaCard label="Project Type" value={classification.criteria.project_type} />
              )}
              {classification.criteria.planned_duration_days !== undefined && (
                <CriteriaCard
                  label="Duration"
                  value={`${classification.criteria.planned_duration_days} days`}
                />
              )}
              {classification.criteria.min_duration_days !== undefined && (
                <CriteriaCard
                  label="Min. Required"
                  value={`${classification.criteria.min_duration_days} days`}
                />
              )}
              <CriteriaCard label="Complexity" value={classification.complexity} />
            </div>
          )}

          <CategoryScaleLegend current={classification.category} allCategories={data.all_categories} />
        </div>
      )}
    </div>
  );
}

function CriteriaCard({ label, value }) {
  return (
    <div className="bg-beige-50 border border-beige-200 rounded-xl p-3 space-y-1">
      <p className="text-[10px] text-brown-500 uppercase tracking-wider font-semibold">{label}</p>
      <p className="text-xs font-bold text-brown-900 truncate">{value}</p>
    </div>
  );
}

function CategoryScaleLegend({ current, allCategories }) {
  if (!allCategories?.length) return null;

  return (
    <div className="pt-3 border-t border-beige-200">
      <p className="text-[10px] text-brown-500 uppercase tracking-wider font-semibold mb-2">NCA Classification Scale</p>
      <div className="flex items-center gap-1.5 flex-wrap">
        {allCategories.map((cat) => {
          const isCurrent = cat.category === current;
          return (
            <span
              key={cat.category}
              title={cat.uiLabel}
              className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition ${
                isCurrent
                  ? 'bg-brown-800 text-white shadow-sm'
                  : 'bg-beige-100 text-brown-600 border border-beige-300'
              }`}
            >
              {cat.category}
            </span>
          );
        })}
        <span className="text-[10px] text-brown-400 ml-1 font-medium">← Largest · Smallest →</span>
      </div>
    </div>
  );
}
