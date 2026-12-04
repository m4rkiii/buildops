import React, { useState, useEffect } from 'react';
import MilestoneList from '../Milestones/MilestoneList';
import AIDigestModal from '../Reports/AIDigestModal';
import ScheduleForecastCard from './ScheduleForecastCard';
import AnomalyBadge from './AnomalyBadge';
import ScenarioSimulatorCard from './ScenarioSimulatorCard';
import SCurveChart from './SCurveChart';
import ExecutivePdfExporter from '../Reports/ExecutivePdfExporter';
import ProjectModal from './ProjectModal';
import NcaCategoryBadge from './NcaCategoryBadge';
import { getProjectById } from '../../services/api';
import { ArrowLeft, MapPin, DollarSign, Calendar, AlertCircle, CheckCircle2, TrendingUp, AlertOctagon, AlertTriangle, Cpu, Edit3 } from 'lucide-react';

export default function ProjectDetail({ project, onBack, token }) {
  const [currentProject, setCurrentProject] = useState(project);
  const [isDigestOpen, setIsDigestOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const authToken = token || localStorage.getItem('buildops_token') || localStorage.getItem('token');

  useEffect(() => {
    setCurrentProject(project);
  }, [project]);

  const refreshProject = async () => {
    if (!currentProject?.project_id) return;
    try {
      const data = await getProjectById(currentProject.project_id);
      if (data && data.project) {
        setCurrentProject(data.project);
      }
    } catch (err) {
      console.warn('[ProjectDetail] Auto-refresh warning:', err.message);
    }
  };

  if (!currentProject) return null;

  const activeProj = currentProject;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      maximumFractionDigits: 0
    }).format(val);
  };

  const risk = activeProj.risk_score;
  const riskProbPct = risk ? (risk.delay_risk_score * 100).toFixed(1) : '12.0';
  const riskLevel = risk ? risk.risk_level : 'LOW';

  const renderRiskMetric = () => {
    switch (riskLevel) {
      case 'HIGH':
        return (
          <div className="flex items-center space-x-2 mt-1">
            <span className="text-xl font-extrabold text-brown-900">{riskProbPct}%</span>
            <span data-testid="risk-score-badge" className="text-[10px] text-white bg-brown-800 px-2 py-0.5 rounded-lg border border-brown-800 font-semibold flex items-center shadow-sm">
              <AlertOctagon className="w-3 h-3 mr-1" /> HIGH
            </span>
          </div>
        );
      case 'MEDIUM':
        return (
          <div className="flex items-center space-x-2 mt-1">
            <span className="text-xl font-extrabold text-brown-900">{riskProbPct}%</span>
            <span data-testid="risk-score-badge" className="text-[10px] text-brown-800 bg-beige-200 px-2 py-0.5 rounded-lg border border-brown-400 font-semibold flex items-center">
              <AlertTriangle className="w-3 h-3 mr-1" /> MEDIUM
            </span>
          </div>
        );
      default:
        return (
          <div className="flex items-center space-x-2 mt-1">
            <span className="text-xl font-extrabold text-brown-900">{riskProbPct}%</span>
            <span data-testid="risk-score-badge" className="text-[10px] text-brown-700 bg-white px-2 py-0.5 rounded-lg border border-beige-300 font-semibold flex items-center shadow-sm">
              <CheckCircle2 className="w-3 h-3 mr-1" /> LOW
            </span>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Navigation Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center space-x-2 text-xs font-semibold text-brown-700 hover:text-brown-900 transition-colors bg-white border border-beige-300 hover:border-brown-400 px-4 py-2.5 rounded-xl shadow-sm w-fit"
        >
          <ArrowLeft className="w-4 h-4 text-brown-700" />
          <span>Back to Project Dashboard</span>
        </button>

        <div className="flex items-center flex-wrap gap-2.5">
          <button
            onClick={() => setIsEditModalOpen(true)}
            className="px-3.5 py-2.5 bg-white hover:bg-beige-50 text-brown-800 border border-beige-300 hover:border-brown-400 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-colors shadow-sm"
            title="Edit Project Details"
          >
            <Edit3 className="w-4 h-4 text-brown-700" />
            <span>Edit Project</span>
          </button>

          <ExecutivePdfExporter project={activeProj} />

          <button
            onClick={() => setIsDigestOpen(true)}
            data-testid="generate-digest-btn"
            className="bg-brown-800 hover:bg-brown-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center space-x-2 transition-colors shadow-md shadow-brown-900/15 border border-white/25"
          >
            <Cpu className="w-4 h-4" />
            <span>Generate AI Executive Digest</span>
          </button>
        </div>
      </div>

      {/* Anomaly Warning Banner */}
      <AnomalyBadge projectId={activeProj.project_id} token={authToken} />

      {/* Hero Header Card */}
      <div className="bg-white border border-beige-300 rounded-3xl p-7 shadow-lg shadow-brown-900/5 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-beige-200 pb-5">
          <div className="space-y-1.5">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-brown-800 text-white uppercase tracking-wider shadow-sm">
                {activeProj.project_type}
              </span>
              {activeProj.nca_contractor_grade && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-beige-100 text-brown-800 border border-beige-300">
                  {activeProj.nca_contractor_grade}
                </span>
              )}
            </div>
            <h1 className="text-3xl font-extrabold text-brown-900 tracking-tight">{activeProj.project_name}</h1>
            <p className="text-xs text-brown-500 flex items-center space-x-1.5 font-medium">
              <MapPin className="w-3.5 h-3.5 text-brown-600" />
              <span>{activeProj.county} County, Kenya</span>
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-beige-100 text-brown-800 border border-beige-300 shadow-sm">
              <CheckCircle2 className="w-4 h-4 mr-1.5 text-brown-700" />
              Project Active
            </span>
          </div>
        </div>

        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          {/* Total Budget */}
          <div className="bg-beige-50 border border-beige-200 rounded-2xl p-4 space-y-1">
            <span className="text-xs text-brown-500 uppercase font-semibold tracking-wider flex items-center space-x-1">
              <DollarSign className="w-3.5 h-3.5 text-brown-600" />
              <span>Total Project Budget</span>
            </span>
            <div className="text-xl font-extrabold text-brown-900">{formatCurrency(activeProj.budget_ksh)}</div>
          </div>

          {/* Timeline */}
          <div className="bg-beige-50 border border-beige-200 rounded-2xl p-4 space-y-1">
            <span className="text-xs text-brown-500 uppercase font-semibold tracking-wider flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5 text-brown-600" />
              <span>Planned Duration</span>
            </span>
            <div className="text-xs font-bold text-brown-900 mt-1">
              {activeProj.planned_start_date} &rarr; {activeProj.planned_end_date}
            </div>
          </div>

          {/* AI Delay Risk Score */}
          <div className="bg-beige-50 border border-beige-200 rounded-2xl p-4 space-y-1">
            <span className="text-xs text-brown-500 uppercase font-semibold tracking-wider flex items-center space-x-1">
              <AlertCircle className="w-3.5 h-3.5 text-brown-600" />
              <span>AI Ensemble Risk</span>
            </span>
            {renderRiskMetric()}
          </div>

          {/* Cost Overrun Forecast */}
          <div className="bg-beige-50 border border-beige-200 rounded-2xl p-4 space-y-1">
            <span className="text-xs text-brown-500 uppercase font-semibold tracking-wider flex items-center space-x-1">
              <TrendingUp className="w-3.5 h-3.5 text-brown-600" />
              <span>Cost Overrun Forecast</span>
            </span>
            {risk && risk.cost_overrun_pct !== undefined ? (
              <div>
                <div data-testid="cost-overrun-badge" className="text-xl font-extrabold text-brown-900">
                  +{risk.cost_overrun_pct}% Est.
                </div>
                <div className="text-[10px] text-brown-500 font-mono mt-0.5">
                  Est. {formatCurrency(risk.estimated_overrun_ksh || (activeProj.budget_ksh * (risk.cost_overrun_pct / 100)))} overrun
                </div>
              </div>
            ) : (
              <div className="text-lg font-bold text-brown-400">N/A</div>
            )}
          </div>
        </div>
      </div>

      {/* Interactive What-If Scenario Simulator & AI Copilot */}
      <ScenarioSimulatorCard project={activeProj} token={authToken} />

      {/* NCA Category Auto-Detection */}
      <NcaCategoryBadge projectId={activeProj.project_id} />

      {/* Financial Cash Flow S-Curve & Burn Trajectory Chart */}
      <SCurveChart project={activeProj} />

      {/* Schedule Forecast Card (ML) */}
      <ScheduleForecastCard projectId={activeProj.project_id} token={authToken} />

      {/* Milestone Timeline Component */}
      <MilestoneList projectId={activeProj.project_id} onMilestoneChanged={refreshProject} />

      {/* AI Executive Digest Modal */}
      <AIDigestModal
        isOpen={isDigestOpen}
        onClose={() => setIsDigestOpen(false)}
        projectId={activeProj.project_id}
        projectName={activeProj.project_name}
      />

      {/* Edit Project Modal */}
      <ProjectModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSaved={refreshProject}
        projectToEdit={activeProj}
      />
    </div>
  );
}
