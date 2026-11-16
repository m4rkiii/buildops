import React, { useState, useEffect, useCallback } from 'react';
import { ShieldCheck, ChevronDown, ChevronUp, Loader2, AlertCircle, Info } from 'lucide-react';
import { getNcaCategory } from '../../services/api';

/**
 * NcaCategoryBadge
 *
 * Displays the auto-detected NCA Category (1–8) for a saved project.
 * Shows the category badge, budget range, rationale, and an expandable
 * criteria breakdown.
 *
 * Props:
 *  - projectId {string}  UUID of the project
 *  - compact   {bool}    If true, renders a compact inline badge only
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
      <div className="flex items-center space-x-2 text-zinc-500 text-xs">
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
        <span>Detecting NCA category…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center space-x-2 text-zinc-500 text-xs">
        <AlertCircle className="w-3.5 h-3.5" />
        <span>NCA detection unavailable</span>
      </div>
    );
  }

  if (!data?.classification) return null;

  const { classification } = data;
  const colour = classification.colour || '#6B7280';

  // ── Compact inline badge (used in ProjectList cards) ──────────────────────
  if (compact) {
    return (
      <span
        className="inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-md border"
        style={{
          color: colour,
          borderColor: colour + '55',
          backgroundColor: colour + '18',
        }}
        title={classification.description}
      >
        <ShieldCheck className="w-3 h-3" style={{ color: colour }} />
        <span>{classification.category}</span>
      </span>
    );
  }

  // ── Full card (used in ProjectDetail) ─────────────────────────────────────
  return (
    <div
      className="bg-zinc-950 border rounded-2xl shadow-xl overflow-hidden"
      style={{ borderColor: colour + '44' }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between p-5 cursor-pointer select-none"
        onClick={() => setExpanded((x) => !x)}
        style={{ borderBottom: expanded ? `1px solid ${colour}33` : 'none' }}
      >
        <div className="flex items-center space-x-3">
          {/* Category icon */}
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: colour + '22', border: `1px solid ${colour}44` }}
          >
            <ShieldCheck className="w-5 h-5" style={{ color: colour }} />
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <span
                className="text-xs font-bold px-2.5 py-0.5 rounded-md"
                style={{ backgroundColor: colour + '22', color: colour, border: `1px solid ${colour}44` }}
              >
                {classification.category}
              </span>
              {!classification.matched && (
                <span className="text-[10px] text-zinc-500 bg-zinc-900 border border-zinc-800 px-1.5 py-0.5 rounded">
                  budget-based estimate
                </span>
              )}
            </div>
            <p className="text-white font-semibold text-sm mt-0.5">{classification.label}</p>
            <p className="text-zinc-400 text-xs mt-0.5">{classification.uiLabel}</p>
          </div>
        </div>

        <button className="text-zinc-500 hover:text-zinc-300 transition">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Expandable details */}
      {expanded && (
        <div className="p-5 space-y-4">
          {/* Description */}
          <p className="text-zinc-400 text-xs leading-relaxed">{classification.description}</p>

          {/* Rationale */}
          {classification.rationale && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 flex items-start space-x-2.5">
              <Info className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
              <p className="text-xs text-zinc-300 leading-relaxed">{classification.rationale}</p>
            </div>
          )}

          {/* Criteria grid */}
          {classification.criteria && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {classification.criteria.budget_range && (
                <CriteriaCard label="Budget Range" value={classification.criteria.budget_range} colour={colour} />
              )}
              {classification.criteria.budget_ksh !== undefined && (
                <CriteriaCard
                  label="Project Budget"
                  value={`KSh ${Number(classification.criteria.budget_ksh).toLocaleString()}`}
                  colour={colour}
                />
              )}
              {classification.criteria.project_type && (
                <CriteriaCard label="Project Type" value={classification.criteria.project_type} colour={colour} />
              )}
              {classification.criteria.planned_duration_days !== undefined && (
                <CriteriaCard
                  label="Duration"
                  value={`${classification.criteria.planned_duration_days} days`}
                  colour={colour}
                />
              )}
              {classification.criteria.min_duration_days !== undefined && (
                <CriteriaCard
                  label="Min. Required"
                  value={`${classification.criteria.min_duration_days} days`}
                  colour={colour}
                />
              )}
              <CriteriaCard label="Complexity" value={classification.complexity} colour={colour} />
            </div>
          )}

          {/* Category scale legend */}
          <CategoryScaleLegend current={classification.category} allCategories={data.all_categories} />
        </div>
      )}
    </div>
  );
}

function CriteriaCard({ label, value, colour }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 space-y-1">
      <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">{label}</p>
      <p className="text-xs font-bold text-white truncate">{value}</p>
    </div>
  );
}

function CategoryScaleLegend({ current, allCategories }) {
  if (!allCategories?.length) return null;

  return (
    <div className="pt-2 border-t border-zinc-800">
      <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold mb-2">NCA Classification Scale</p>
      <div className="flex items-center gap-1 flex-wrap">
        {allCategories.map((cat) => {
          const isCurrent = cat.category === current;
          return (
            <span
              key={cat.category}
              title={cat.uiLabel}
              className="text-[10px] font-bold px-2 py-0.5 rounded transition"
              style={
                isCurrent
                  ? { backgroundColor: cat.colour, color: '#fff' }
                  : { backgroundColor: cat.colour + '22', color: cat.colour + 'bb', border: `1px solid ${cat.colour}33` }
              }
            >
              {cat.category}
            </span>
          );
        })}
        <span className="text-[10px] text-zinc-600 ml-1">← Largest · Smallest →</span>
      </div>
    </div>
  );
}
