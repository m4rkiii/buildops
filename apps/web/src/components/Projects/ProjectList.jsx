import React, { useState, useEffect } from 'react';
import { getProjects, deleteProject } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ProjectModal from './ProjectModal';
import NcaCategoryBadge from './NcaCategoryBadge';
import { Building2, Plus, MapPin, Calendar, ShieldCheck, Edit3, Trash2, AlertTriangle, CheckCircle2, AlertOctagon, ShieldAlert, Search, Crown } from 'lucide-react';

export default function ProjectList({ onSelectProject }) {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [gradeFilter, setGradeFilter] = useState('ALL');

  const isNcaRegulator = user && user.role === 'nca_regulator';

  const fetchProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProjects();
      const list = data.projects || [];
      const seenIds = new Set();
      const seenNames = new Set();
      const unique = [];
      for (const p of list) {
        if (!p || !p.project_id) continue;
        const normName = (p.project_name || '').trim().toLowerCase();
        if (!seenIds.has(p.project_id) && !seenNames.has(normName)) {
          seenIds.add(p.project_id);
          seenNames.add(normName);
          unique.push(p);
        }
      }
      setProjects(unique);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateNew = () => {
    if (isNcaRegulator) return;
    setProjectToEdit(null);
    setIsModalOpen(true);
  };

  const handleEdit = (project, e) => {
    e.stopPropagation();
    if (isNcaRegulator) return;
    setProjectToEdit(project);
    setIsModalOpen(true);
  };

  const handleDelete = async (projectId, projectName, e) => {
    e.stopPropagation();
    if (isNcaRegulator) return;
    if (window.confirm(`Are you sure you want to delete "${projectName}"?`)) {
      setProjects(prev => prev.filter(p => p.project_id !== projectId && p.project_name !== projectName));
      try {
        await deleteProject(projectId);
      } catch (err) {
        console.warn('Delete project warning:', err.message);
      } finally {
        fetchProjects();
      }
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      maximumFractionDigits: 0
    }).format(val);
  };

  const renderRiskBadge = (riskData) => {
    if (!riskData) {
      return (
        <span data-testid="risk-score-badge" className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10px] font-semibold bg-beige-100 text-brown-500 border border-beige-300">
          N/A
        </span>
      );
    }

    const probPct = (riskData.delay_risk_score * 100).toFixed(1);
    const level = riskData.risk_level || 'LOW';

    switch (level) {
      case 'HIGH':
        return (
          <span data-testid="risk-score-badge" className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-brown-800 text-white border border-brown-800 shadow-sm">
            <AlertOctagon className="w-3 h-3 mr-1 text-white" />
            HIGH ({probPct}%)
          </span>
        );
      case 'MEDIUM':
        return (
          <span data-testid="risk-score-badge" className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10px] font-semibold bg-beige-200 text-brown-800 border border-brown-400">
            <AlertTriangle className="w-3 h-3 mr-1 text-brown-700" />
            MEDIUM ({probPct}%)
          </span>
        );
      default:
        return (
          <span data-testid="risk-score-badge" className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10px] font-semibold bg-white text-brown-700 border border-beige-300">
            <CheckCircle2 className="w-3 h-3 mr-1 text-brown-600" />
            LOW ({probPct}%)
          </span>
        );
    }
  };

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.project_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.county.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.project_type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGrade = gradeFilter === 'ALL' || p.nca_contractor_grade === gradeFilter;
    return matchesSearch && matchesGrade;
  });

  return (
    <div className="space-y-6">
      {/* NCA Regulator Read-Only Portal Banner */}
      {isNcaRegulator && (
        <div data-testid="nca-portal-banner" className="bg-brown-800 border border-white/20 rounded-2xl p-5 flex items-center justify-between text-xs text-white shadow-lg shadow-brown-900/15">
          <div className="flex items-center space-x-3.5">
            <div className="p-2 bg-white/10 rounded-xl border border-white/20 shrink-0">
              <ShieldAlert className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-sm text-white">National Construction Authority (NCA) Regulatory Audit Portal</span>
              <p className="text-[11px] text-beige-200 mt-0.5">
                You possess nationwide compliance inspection privileges. All project mutations and deletions are restricted.
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-white text-brown-900 font-bold text-[10px] uppercase tracking-wider shrink-0 shadow-sm">
            NCA Authorized Inspector
          </span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 card-aserre rounded-2xl p-6">
        <div>
          <h2 className="text-2xl font-extrabold text-brown-900 tracking-tight flex items-center space-x-2.5">
            <div className="p-2 bg-beige-100 rounded-xl border border-beige-300">
              <Crown className="w-5 h-5 text-brown-800" />
            </div>
            <span>{isNcaRegulator ? 'Nationwide Construction Audit Registry' : 'Active Construction Portfolio'}</span>
          </h2>
          <p className="text-xs text-brown-500 mt-1.5 font-medium">
            Real-time project tracking, predictive risk scores, and milestone progression
          </p>
        </div>

        {!isNcaRegulator && (
          <button
            onClick={handleCreateNew}
            className="bg-brown-800 hover:bg-brown-700 text-white text-xs font-bold px-5 py-3 rounded-xl flex items-center justify-center space-x-2 transition self-start sm:self-auto border border-white/25 shadow-md shadow-brown-900/15"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>New Project</span>
          </button>
        )}
      </div>

      {/* Compliance Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-4 rounded-2xl border border-beige-300 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-brown-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search projects by name, county, or type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-beige-50 border border-beige-300 focus:bg-white focus:border-brown-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-brown-900 placeholder-brown-400 focus:outline-none focus:ring-2 focus:ring-brown-700/15 transition"
          />
        </div>

        <div className="sm:w-48">
          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="w-full bg-beige-50 border border-beige-300 focus:bg-white focus:border-brown-700 rounded-xl px-3.5 py-2.5 text-xs text-brown-900 focus:outline-none font-semibold"
          >
            <option value="ALL">All NCA Grades</option>
            <option value="NCA 1">NCA 1</option>
            <option value="NCA 2">NCA 2</option>
            <option value="NCA 3">NCA 3</option>
            <option value="NCA 4">NCA 4</option>
            <option value="NCA 5">NCA 5</option>
            <option value="NCA 6">NCA 6</option>
            <option value="NCA 7">NCA 7</option>
            <option value="NCA 8">NCA 8</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="bg-white border border-brown-600 text-brown-900 p-4 rounded-2xl text-xs flex items-center space-x-2 font-bold shadow-sm">
          <AlertTriangle className="w-4 h-4 shrink-0 text-brown-700" />
          <span>Failed to load projects: {error}</span>
        </div>
      )}

      {/* Projects Grid */}
      {loading ? (
        <div className="py-16 flex justify-center items-center text-brown-500">
          <div className="flex flex-col items-center space-y-3">
            <div className="w-8 h-8 border-4 border-brown-800 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-semibold">Fetching construction projects...</p>
          </div>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-white border border-dashed border-beige-400 rounded-2xl p-12 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 bg-beige-100 text-brown-800 rounded-full flex items-center justify-center mx-auto border border-beige-300">
            <Building2 className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-brown-900 tracking-tight">No Matching Projects Found</h3>
            <p className="text-xs text-brown-500 max-w-sm mx-auto font-medium">
              {isNcaRegulator ? 'No projects match your current compliance filter criteria.' : 'Create your first project to start tracking milestone completion and predictive risk indicators.'}
            </p>
          </div>
          {!isNcaRegulator && (
            <button
              onClick={handleCreateNew}
              className="bg-brown-800 hover:bg-brown-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl inline-flex items-center space-x-1.5 transition shadow-md"
            >
              <Plus className="w-4 h-4 text-white" />
              <span>Add First Project</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((proj) => (
            <div
              key={proj.project_id}
              onClick={() => onSelectProject(proj)}
              className="card-aserre rounded-2xl p-6 flex flex-col justify-between cursor-pointer group"
            >
              <div className="space-y-4">
                {/* Header Badge */}
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-brown-800 text-white uppercase tracking-wider shadow-sm">
                    {proj.project_type}
                  </span>
                  {!isNcaRegulator && (
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={(e) => handleEdit(proj, e)}
                        title="Edit Project"
                        className="p-1.5 text-brown-400 hover:text-brown-900 hover:bg-beige-100 rounded-lg transition"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(proj.project_id, proj.project_name, e)}
                        title="Delete Project"
                        className="p-1.5 text-brown-400 hover:text-brown-900 hover:bg-beige-100 rounded-lg transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Title */}
                <h3 className="text-xl font-extrabold text-brown-900 group-hover:text-brown-600 transition leading-snug tracking-tight">
                  {proj.project_name}
                </h3>

                {/* Location & Grade */}
                <div className="flex items-center flex-wrap gap-2.5 text-xs text-brown-500 font-medium">
                  <span className="flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-brown-700" />
                    <span>{proj.county} County</span>
                  </span>
                  {proj.nca_contractor_grade && (
                    <span className="flex items-center space-x-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-brown-700" />
                      <span>{proj.nca_contractor_grade}</span>
                    </span>
                  )}
                  <NcaCategoryBadge projectId={proj.project_id} compact={true} />
                </div>

                {/* Budget */}
                <div className="bg-beige-50 rounded-xl p-3.5 border border-beige-200 flex items-center justify-between">
                  <span className="text-[11px] text-brown-500 uppercase font-bold tracking-wider">Budget</span>
                  <span className="text-sm font-extrabold text-brown-900">
                    {formatCurrency(proj.budget_ksh)}
                  </span>
                </div>

                {/* Dates */}
                <div className="flex items-center space-x-1.5 text-[11px] text-brown-500 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-brown-400" />
                  <span>
                    {proj.planned_start_date} &rarr; {proj.planned_end_date}
                  </span>
                </div>

                {/* Real Live ML Risk & Cost Overrun Badges */}
                <div className="bg-beige-50 border border-beige-200 rounded-xl p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-brown-500 text-[11px] font-semibold">AI Delay Risk</span>
                    {renderRiskBadge(proj.risk_score)}
                  </div>
                  {proj.risk_score && proj.risk_score.cost_overrun_pct !== undefined && (
                    <div className="flex items-center justify-between border-t border-beige-200 pt-2">
                      <span className="text-brown-500 text-[11px] font-semibold">Est. Cost Overrun</span>
                      <span
                        data-testid="cost-overrun-badge"
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10px] font-bold ${
                          proj.risk_score.cost_overrun_pct > 10.0
                            ? 'bg-brown-800 text-white border border-brown-800'
                            : proj.risk_score.cost_overrun_pct > 3.0
                            ? 'bg-beige-200 text-brown-800 border border-brown-400'
                            : 'bg-white text-brown-700 border border-beige-300'
                        }`}
                      >
                        +{proj.risk_score.cost_overrun_pct}%
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {!isNcaRegulator && (
        <ProjectModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSaved={fetchProjects}
          projectToEdit={projectToEdit}
        />
      )}
    </div>
  );
}
