import React, { useState, useEffect, useRef } from 'react';
import { createProject, updateProject, previewNcaCategory } from '../../services/api';
import { X, AlertCircle, Save, Crown, ShieldCheck, Loader2 } from 'lucide-react';

const KENYAN_COUNTIES = [
  'Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Kiambu', 'Machakos', 'Uasin Gishu',
  'Kilifi', 'Kajiado', 'Meru', 'Nyeri', 'Kakamega', 'Murang\'a', 'Kericho', 'Bungoma', 'Laikipia'
];

const PROJECT_TYPES = [
  'Commercial', 'Residential', 'Infrastructure', 'Industrial', 'Institutional', 'Civil Works'
];

const NCA_GRADES = ['NCA 1', 'NCA 2', 'NCA 3', 'NCA 4', 'NCA 5', 'NCA 6', 'NCA 7', 'NCA 8'];

export default function ProjectModal({ isOpen, onClose, onSaved, projectToEdit }) {
  const [projectName, setProjectName] = useState('');
  const [projectType, setProjectType] = useState('Commercial');
  const [county, setCounty] = useState('Nairobi');
  const [ncaGrade, setNcaGrade] = useState('NCA 1');
  const [budget, setBudget] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // NCA live preview state
  const [ncaPreview, setNcaPreview] = useState(null);
  const [ncaLoading, setNcaLoading] = useState(false);
  const ncaDebounceRef = useRef(null);

  useEffect(() => {
    if (projectToEdit) {
      setProjectName(projectToEdit.project_name || '');
      setProjectType(projectToEdit.project_type || 'Commercial');
      setCounty(projectToEdit.county || 'Nairobi');
      setNcaGrade(projectToEdit.nca_contractor_grade || 'NCA 1');
      setBudget(projectToEdit.budget_ksh || '');
      setStartDate(projectToEdit.planned_start_date || '');
      setEndDate(projectToEdit.planned_end_date || '');
    } else {
      setProjectName('');
      setProjectType('Commercial');
      setCounty('Nairobi');
      setNcaGrade('NCA 1');
      setBudget('');
      setStartDate('');
      setEndDate('');
    }
    setError(null);
  }, [projectToEdit, isOpen]);

  // Live NCA Preview
  useEffect(() => {
    if (!isOpen) return;
    if (!budget || parseFloat(budget) <= 0) {
      setNcaPreview(null);
      return;
    }
    clearTimeout(ncaDebounceRef.current);
    ncaDebounceRef.current = setTimeout(async () => {
      setNcaLoading(true);
      try {
        const res = await previewNcaCategory({
          budget: parseFloat(budget),
          type: projectType,
          start: startDate || undefined,
          end: endDate || undefined,
        });
        setNcaPreview(res?.classification || null);
      } catch {
        setNcaPreview(null);
      } finally {
        setNcaLoading(false);
      }
    }, 600);

    return () => clearTimeout(ncaDebounceRef.current);
  }, [budget, projectType, startDate, endDate, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!projectName || !budget || !startDate || !endDate) {
      setError('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        project_name: projectName,
        project_type: projectType,
        county,
        nca_contractor_grade: ncaGrade,
        budget_ksh: parseFloat(budget),
        planned_start_date: startDate,
        planned_end_date: endDate
      };

      if (projectToEdit) {
        await updateProject(projectToEdit.project_id, payload);
      } else {
        await createProject(payload);
      }

      onSaved();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-brown-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5 relative border border-beige-300 ring-4 ring-white/50">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-beige-200 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-brown-800 text-white rounded-xl shadow-sm">
              <Crown className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-xl font-extrabold text-brown-900 tracking-tight">
              {projectToEdit ? 'Edit Construction Project' : 'Create Construction Project'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1.5 text-brown-400 hover:text-brown-900 hover:bg-beige-100 rounded-xl transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="bg-beige-100 border border-brown-600 rounded-xl p-3.5 flex items-start space-x-2 text-brown-900 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-brown-700" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Project Name */}
          <div>
            <label className="block text-xs font-bold text-brown-700 uppercase tracking-wider mb-1.5">Project Name *</label>
            <input
              type="text"
              required
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g. Nairobi High-Rise Commercial Tower"
              className="w-full bg-beige-50 border border-beige-300 focus:bg-white focus:border-brown-700 rounded-xl px-3.5 py-2.5 text-sm text-brown-900 placeholder-brown-400 focus:outline-none focus:ring-2 focus:ring-brown-700/15 transition"
            />
          </div>

          {/* Type & County Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-brown-700 uppercase tracking-wider mb-1.5">Project Type *</label>
              <select
                value={projectType}
                onChange={(e) => setProjectType(e.target.value)}
                className="w-full bg-beige-50 border border-beige-300 focus:bg-white focus:border-brown-700 rounded-xl px-3.5 py-2.5 text-sm text-brown-900 focus:outline-none font-medium"
              >
                {PROJECT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-brown-700 uppercase tracking-wider mb-1.5">County *</label>
              <select
                value={county}
                onChange={(e) => setCounty(e.target.value)}
                className="w-full bg-beige-50 border border-beige-300 focus:bg-white focus:border-brown-700 rounded-xl px-3.5 py-2.5 text-sm text-brown-900 focus:outline-none font-medium"
              >
                {KENYAN_COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Budget & NCA Grade Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-brown-700 uppercase tracking-wider mb-1.5">Budget (KSh) *</label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-xs text-brown-700 font-bold">KSh</span>
                <input
                  type="number"
                  required
                  step="0.01"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="450000000"
                  className="w-full bg-beige-50 border border-beige-300 focus:bg-white focus:border-brown-700 rounded-xl pl-12 pr-3.5 py-2.5 text-sm text-brown-900 placeholder-brown-400 focus:outline-none focus:ring-2 focus:ring-brown-700/15 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-brown-700 uppercase tracking-wider mb-1.5">NCA Contractor Grade</label>
              <select
                value={ncaGrade}
                onChange={(e) => setNcaGrade(e.target.value)}
                className="w-full bg-beige-50 border border-beige-300 focus:bg-white focus:border-brown-700 rounded-xl px-3.5 py-2.5 text-sm text-brown-900 focus:outline-none font-medium"
              >
                {NCA_GRADES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </div>

          {/* NCA Category Auto-Detected Preview */}
          {(ncaLoading || ncaPreview) && (
            <div className="bg-beige-50 border border-beige-300 rounded-xl p-3.5">
              <p className="text-[10px] text-brown-500 uppercase tracking-wider font-semibold mb-2 flex items-center space-x-1">
                <ShieldCheck className="w-3.5 h-3.5 text-brown-700" />
                <span>Auto-Detected NCA Project Category</span>
              </p>
              {ncaLoading ? (
                <div className="flex items-center space-x-2 text-brown-500 text-xs">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-brown-700" />
                  <span>Classifying…</span>
                </div>
              ) : ncaPreview ? (
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-brown-800 text-white shadow-sm">
                      {ncaPreview.category}
                    </span>
                    <span className="text-xs text-brown-800 font-semibold">{ncaPreview.uiLabel}</span>
                  </div>
                  <span className="text-[10px] font-bold text-brown-600 bg-white px-2 py-0.5 rounded-md border border-beige-300">
                    {ncaPreview.complexity}
                  </span>
                </div>
              ) : null}
            </div>
          )}

          {/* Dates Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-brown-700 uppercase tracking-wider mb-1.5">Planned Start Date *</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-beige-50 border border-beige-300 focus:bg-white focus:border-brown-700 rounded-xl px-3.5 py-2.5 text-sm text-brown-900 focus:outline-none font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brown-700 uppercase tracking-wider mb-1.5">Planned End Date *</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-beige-50 border border-beige-300 focus:bg-white focus:border-brown-700 rounded-xl px-3.5 py-2.5 text-sm text-brown-900 focus:outline-none font-medium"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 flex justify-end space-x-3 border-t border-beige-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-white border border-beige-300 hover:border-brown-400 text-brown-700 hover:text-brown-900 text-xs font-bold rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-brown-800 hover:bg-brown-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition border border-white/25 shadow-md disabled:opacity-50"
            >
              {submitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Save className="w-4 h-4 text-white" />
                  <span>{projectToEdit ? 'Save Changes' : 'Create Project'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
