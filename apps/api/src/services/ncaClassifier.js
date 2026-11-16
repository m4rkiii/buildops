/**
 * NCA Category Classifier — BuildOps Sentinel
 *
 * Automatically detects the NCA project category (1–8) based on the
 * National Construction Authority (Kenya) classification framework.
 *
 * Classification criteria are applied in dependency order: NCA 1 (highest)
 * through NCA 8 (smallest/lowest), matching the first category whose ALL
 * criteria are satisfied.
 *
 * Primary scoring factors:
 *  - budget_ksh          : Project contract value in Kenyan Shillings
 *  - project_type        : Commercial, Residential, Infrastructure, etc.
 *  - planned_duration_days: Project duration in calendar days
 *  - county              : Location (Nairobi / major urban = higher complexity)
 *
 * References:
 *   NCA Act, Cap. 491 (Kenya) & NCA Contractor Registration Regulations 2014.
 */

// ─── NCA Category Definitions ────────────────────────────────────────────────
// Each category has: label, minBudget (KSh), maxBudget (KSh, exclusive),
// eligible project types, minDuration (days), description, and colour for UI.
const NCA_CATEGORIES = [
  {
    category: 'NCA 1',
    label: 'NCA Category 1',
    description: 'Unlimited-value projects. Major national infrastructure, mega commercial, large-scale industrial or institutional developments with no upper contract limit.',
    minBudgetKsh: 500_000_000,        // ≥ KSh 500 M
    maxBudgetKsh: Infinity,
    eligibleTypes: ['Commercial', 'Infrastructure', 'Industrial', 'Institutional', 'Civil Works'],
    minDurationDays: 180,
    complexity: 'MEGA',
    colour: '#7C3AED',               // Purple
    uiLabel: 'NCA 1 — Unlimited',
  },
  {
    category: 'NCA 2',
    label: 'NCA Category 2',
    description: 'High-value projects from KSh 200 M to under KSh 500 M. Large commercial towers, major road works, hospitals, universities.',
    minBudgetKsh: 200_000_000,
    maxBudgetKsh: 500_000_000,
    eligibleTypes: ['Commercial', 'Infrastructure', 'Industrial', 'Institutional', 'Civil Works'],
    minDurationDays: 120,
    complexity: 'LARGE',
    colour: '#2563EB',
    uiLabel: 'NCA 2 — KSh 200 M–500 M',
  },
  {
    category: 'NCA 3',
    label: 'NCA Category 3',
    description: 'Medium-large projects from KSh 100 M to under KSh 200 M. Mid-rise commercial buildings, regional road upgrades, medium hospitals.',
    minBudgetKsh: 100_000_000,
    maxBudgetKsh: 200_000_000,
    eligibleTypes: ['Commercial', 'Infrastructure', 'Industrial', 'Institutional', 'Civil Works', 'Residential'],
    minDurationDays: 90,
    complexity: 'MEDIUM_LARGE',
    colour: '#0891B2',
    uiLabel: 'NCA 3 — KSh 100 M–200 M',
  },
  {
    category: 'NCA 4',
    label: 'NCA Category 4',
    description: 'Medium projects from KSh 50 M to under KSh 100 M. Residential apartment blocks, small commercial malls, public facilities.',
    minBudgetKsh: 50_000_000,
    maxBudgetKsh: 100_000_000,
    eligibleTypes: ['Residential', 'Commercial', 'Institutional', 'Civil Works', 'Infrastructure'],
    minDurationDays: 60,
    complexity: 'MEDIUM',
    colour: '#16A34A',
    uiLabel: 'NCA 4 — KSh 50 M–100 M',
  },
  {
    category: 'NCA 5',
    label: 'NCA Category 5',
    description: 'Small-medium projects from KSh 20 M to under KSh 50 M. Residential townhouses, small commercial units, community buildings.',
    minBudgetKsh: 20_000_000,
    maxBudgetKsh: 50_000_000,
    eligibleTypes: ['Residential', 'Commercial', 'Institutional', 'Civil Works'],
    minDurationDays: 30,
    complexity: 'SMALL_MEDIUM',
    colour: '#CA8A04',
    uiLabel: 'NCA 5 — KSh 20 M–50 M',
  },
  {
    category: 'NCA 6',
    label: 'NCA Category 6',
    description: 'Small projects from KSh 5 M to under KSh 20 M. Single residential units, small renovations, minor infrastructure works.',
    minBudgetKsh: 5_000_000,
    maxBudgetKsh: 20_000_000,
    eligibleTypes: ['Residential', 'Commercial', 'Civil Works', 'Institutional'],
    minDurationDays: 14,
    complexity: 'SMALL',
    colour: '#EA580C',
    uiLabel: 'NCA 6 — KSh 5 M–20 M',
  },
  {
    category: 'NCA 7',
    label: 'NCA Category 7',
    description: 'Very small projects from KSh 1 M to under KSh 5 M. Extensions, refurbishments, small residential builds.',
    minBudgetKsh: 1_000_000,
    maxBudgetKsh: 5_000_000,
    eligibleTypes: ['Residential', 'Civil Works', 'Institutional'],
    minDurationDays: 7,
    complexity: 'VERY_SMALL',
    colour: '#DC2626',
    uiLabel: 'NCA 7 — KSh 1 M–5 M',
  },
  {
    category: 'NCA 8',
    label: 'NCA Category 8',
    description: 'Micro projects under KSh 1 M. Minor repairs, small site works, basic construction activities.',
    minBudgetKsh: 0,
    maxBudgetKsh: 1_000_000,
    eligibleTypes: ['Residential', 'Civil Works'],
    minDurationDays: 0,
    complexity: 'MICRO',
    colour: '#6B7280',
    uiLabel: 'NCA 8 — Under KSh 1 M',
  },
];

// ─── Scoring helpers ──────────────────────────────────────────────────────────

/**
 * Returns the duration in calendar days between two ISO date strings.
 * Falls back to 0 if dates are missing or unparseable.
 */
function durationDays(plannedStart, plannedEnd) {
  try {
    const s = new Date(plannedStart);
    const e = new Date(plannedEnd);
    if (isNaN(s) || isNaN(e)) return 0;
    return Math.max(0, Math.ceil((e - s) / (1000 * 60 * 60 * 24)));
  } catch {
    return 0;
  }
}

/**
 * Returns whether a project type is eligible for a given NCA category.
 * "Any" project type is always eligible.
 */
function isTypeEligible(projectType, eligibleTypes) {
  if (!projectType) return true;
  return eligibleTypes.some(
    (t) => t.toLowerCase() === (projectType || '').toLowerCase()
  );
}

// ─── Main classifier ──────────────────────────────────────────────────────────

/**
 * Classifies a project into NCA Category 1–8.
 *
 * @param {object} project  Project record from the database
 * @returns {object}  Classification result with category, rationale, scores
 */
function classifyNcaCategory(project) {
  const budget = parseFloat(project.budget_ksh) || 0;
  const projectType = (project.project_type || '').trim();
  const duration = durationDays(project.planned_start_date, project.planned_end_date);

  const matchedFactors = [];
  const missedFactors = [];

  // Walk from NCA 1 (most demanding) to NCA 8 (least demanding)
  for (const cat of NCA_CATEGORIES) {
    const budgetOk = budget >= cat.minBudgetKsh && budget < cat.maxBudgetKsh;
    const typeOk = isTypeEligible(projectType, cat.eligibleTypes);
    const durationOk = duration >= cat.minDurationDays;

    if (budgetOk && typeOk && durationOk) {
      return {
        category: cat.category,
        label: cat.label,
        uiLabel: cat.uiLabel,
        description: cat.description,
        complexity: cat.complexity,
        colour: cat.colour,
        criteria: {
          budget_ksh: budget,
          budget_range: `KSh ${cat.minBudgetKsh.toLocaleString()} – ${
            cat.maxBudgetKsh === Infinity ? '∞' : 'KSh ' + cat.maxBudgetKsh.toLocaleString()
          }`,
          project_type: projectType,
          planned_duration_days: duration,
          min_duration_days: cat.minDurationDays,
        },
        matched: true,
        rationale: buildRationale(cat, budget, projectType, duration),
      };
    }

    // Collect near-miss info for the best-fit fallback
    if (budgetOk) matchedFactors.push(`budget fits ${cat.uiLabel}`);
    if (!typeOk) missedFactors.push(`project type "${projectType}" not eligible for ${cat.category}`);
    if (!durationOk) missedFactors.push(`duration ${duration} days < min ${cat.minDurationDays} days for ${cat.category}`);
  }

  // Fallback: classify purely by budget if type/duration disqualify every tier
  const budgetFallback = classifyByBudgetOnly(budget);
  return {
    ...budgetFallback,
    matched: false,
    rationale: `No category matched all criteria. Best budget-based classification: ${budgetFallback.category}. ${missedFactors.slice(0, 2).join('; ')}.`,
  };
}

/**
 * Budget-only fallback classifier (ignores type / duration).
 */
function classifyByBudgetOnly(budget) {
  for (const cat of NCA_CATEGORIES) {
    if (budget >= cat.minBudgetKsh && budget < cat.maxBudgetKsh) {
      return {
        category: cat.category,
        label: cat.label,
        uiLabel: cat.uiLabel,
        description: cat.description,
        complexity: cat.complexity,
        colour: cat.colour,
        criteria: { budget_ksh: budget },
      };
    }
  }
  // Absolute floor
  const floor = NCA_CATEGORIES[NCA_CATEGORIES.length - 1];
  return {
    category: floor.category,
    label: floor.label,
    uiLabel: floor.uiLabel,
    description: floor.description,
    complexity: floor.complexity,
    colour: floor.colour,
    criteria: { budget_ksh: budget },
  };
}

/**
 * Builds a human-readable rationale string for the matched category.
 */
function buildRationale(cat, budget, projectType, duration) {
  const budgetFmt = `KSh ${budget.toLocaleString()}`;
  const rangeFmt = cat.maxBudgetKsh === Infinity
    ? `≥ KSh ${cat.minBudgetKsh.toLocaleString()}`
    : `KSh ${cat.minBudgetKsh.toLocaleString()} – ${cat.maxBudgetKsh.toLocaleString()}`;

  return (
    `Budget of ${budgetFmt} falls within the ${cat.category} range (${rangeFmt}). ` +
    `Project type "${projectType}" is eligible. ` +
    `Planned duration of ${duration} days meets the minimum of ${cat.minDurationDays} days.`
  );
}

/**
 * Returns all NCA category definitions (useful for UI dropdowns / legend).
 */
function getAllCategories() {
  return NCA_CATEGORIES.map(({ category, label, uiLabel, description, complexity, colour, minBudgetKsh, maxBudgetKsh }) => ({
    category,
    label,
    uiLabel,
    description,
    complexity,
    colour,
    minBudgetKsh,
    maxBudgetKsh,
  }));
}

module.exports = { classifyNcaCategory, getAllCategories, NCA_CATEGORIES };
