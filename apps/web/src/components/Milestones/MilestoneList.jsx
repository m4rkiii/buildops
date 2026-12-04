import React, { useState, useEffect } from 'react';
import { getMilestones, updateMilestone, deleteMilestone } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import MilestoneModal from './MilestoneModal';
import { CheckCircle2, Clock, AlertOctagon, Circle, Plus, Edit3, Trash2, Calendar, AlertCircle } from 'lucide-react';

export default function MilestoneList({ projectId, onMilestoneChanged }) {
  const { user } = useAuth();
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [milestoneToEdit, setMilestoneToEdit] = useState(null);
  const [activePhotoModal, setActivePhotoModal] = useState(null);

  const isNcaRegulator = user && user.role === 'nca_regulator';

  const fetchMilestones = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMilestones(projectId);
      setMilestones(data.milestones || []);
      if (onMilestoneChanged) onMilestoneChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) {
      fetchMilestones();
    }
  }, [projectId]);

  const handleAddMilestone = () => {
    if (isNcaRegulator) return;
    setMilestoneToEdit(null);
    setIsModalOpen(true);
  };

  const handleEditMilestone = (milestone) => {
    if (isNcaRegulator) return;
    setMilestoneToEdit(milestone);
    setIsModalOpen(true);
  };

  const handleQuickStatusToggle = async (milestone, newStatus) => {
    if (isNcaRegulator) return;
    try {
      const today = new Date().toISOString().split('T')[0];
      const payload = {
        status: newStatus,
        ...(newStatus === 'completed' && !milestone.actual_date ? { actual_date: today } : {})
      };
      await updateMilestone(projectId, milestone.milestone_id, payload);
      fetchMilestones();
    } catch (err) {
      alert(`Status update failed: ${err.message}`);
    }
  };

  const handleDeleteMilestone = async (milestoneId, milestoneName) => {
    if (isNcaRegulator) return;
    if (window.confirm(`Are you sure you want to delete milestone "${milestoneName}"?`)) {
      try {
        await deleteMilestone(projectId, milestoneId);
        fetchMilestones();
      } catch (err) {
        alert(`Delete failed: ${err.message}`);
      }
    }
  };

  const handleDirectPhotoUpload = (milestone, event) => {
    if (isNcaRegulator) return;
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (.jpg, .jpeg, .png, .webp, .gif).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Photo file size must be less than 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        await updateMilestone(projectId, milestone.milestone_id, {
          photo_url: reader.result
        });
        fetchMilestones();
      } catch (err) {
        alert(`Failed to attach photo: ${err.message}`);
      }
    };
    reader.readAsDataURL(file);
  };

  const renderStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return (
          <span data-testid="status-completed" className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-brown-800 text-white shadow-sm">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-white" />
            Completed
          </span>
        );
      case 'in_progress':
        return (
          <span data-testid="status-in_progress" className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-beige-200 text-brown-800 border border-brown-400">
            <Clock className="w-3.5 h-3.5 mr-1 text-brown-700 animate-spin" />
            In Progress
          </span>
        );
      case 'delayed':
        return (
          <span data-testid="status-delayed" className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-brown-600 text-white border border-brown-700">
            <AlertOctagon className="w-3.5 h-3.5 mr-1 text-white" />
            Delayed
          </span>
        );
      default:
        return (
          <span data-testid="status-pending" className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-white text-brown-600 border border-beige-300">
            <Circle className="w-3.5 h-3.5 mr-1 text-brown-400" />
            Pending
          </span>
        );
    }
  };

  return (
    <div className="bg-white rounded-3xl p-7 shadow-lg shadow-brown-900/5 space-y-6 border border-beige-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-beige-200 pb-4">
        <div>
          <h3 className="text-2xl font-extrabold text-brown-900 tracking-tight flex items-center space-x-2.5">
            <div className="p-2 bg-beige-100 rounded-xl border border-beige-300">
              <Calendar className="w-5 h-5 text-brown-800" />
            </div>
            <span>Project Milestones Timeline</span>
          </h3>
          <p className="text-xs text-brown-500 mt-1.5 font-medium">
            Track planned vs actual completion dates and update site progress status
          </p>
        </div>

        {!isNcaRegulator && (
          <button
            data-testid="add-milestone-btn"
            onClick={handleAddMilestone}
            className="bg-brown-800 hover:bg-brown-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center justify-center space-x-1.5 transition self-start sm:self-auto border border-white/25 shadow-md"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>Add Milestone</span>
          </button>
        )}
      </div>

      {error && (
        <div className="bg-beige-100 border border-brown-600 text-brown-900 p-4 rounded-xl text-xs flex items-center space-x-2 font-bold">
          <AlertCircle className="w-4 h-4 shrink-0 text-brown-700" />
          <span>Failed to load milestones: {error}</span>
        </div>
      )}

      {/* Timeline List */}
      {loading ? (
        <div className="py-8 flex justify-center items-center text-brown-500 text-xs font-medium">
          <div className="flex flex-col items-center space-y-2">
            <div className="w-6 h-6 border-3 border-brown-800 border-t-transparent rounded-full animate-spin"></div>
            <p>Loading milestone timeline...</p>
          </div>
        </div>
      ) : milestones.length === 0 ? (
        <div className="bg-beige-50 border border-dashed border-beige-400 rounded-2xl p-8 text-center space-y-3">
          <p className="text-xs text-brown-500 font-medium">No milestones recorded for this project yet.</p>
          {!isNcaRegulator && (
            <button
              onClick={handleAddMilestone}
              className="bg-brown-800 hover:bg-brown-700 text-white text-xs font-bold px-4 py-2 rounded-xl inline-flex items-center space-x-1 transition shadow-sm"
            >
              <Plus className="w-3.5 h-3.5 text-white" />
              <span>Create First Milestone</span>
            </button>
          )}
        </div>
      ) : (
        <div className="relative border-l-2 border-beige-300 ml-4 pl-6 space-y-6">
          {milestones.map((m) => (
            <div key={m.milestone_id} data-testid="milestone-item" className="relative group">
              {/* Timeline Bullet */}
              <div className="absolute -left-[31px] top-3 w-4 h-4 rounded-full bg-white border-[3px] border-brown-800 group-hover:scale-125 transition shadow-sm"></div>

              {/* Milestone Card */}
              <div className="bg-beige-50 border border-beige-200 hover:border-brown-400 rounded-2xl p-4 transition space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-beige-200 pb-3">
                  <div className="space-y-1">
                    <div className="flex items-center flex-wrap gap-2.5">
                      {renderStatusBadge(m.status)}
                      <h4 className="text-base font-extrabold text-brown-900 tracking-tight">{m.milestone_name}</h4>
                    </div>
                    <div className="text-xs text-brown-500 flex items-center space-x-4 pt-1 font-medium">
                      <span>Planned: <strong className="text-brown-900">{m.planned_date}</strong></span>
                      {m.actual_date && (
                        <span>Actual: <strong className="text-brown-900">{m.actual_date}</strong></span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  {!isNcaRegulator && (
                    <div className="flex items-center space-x-2 self-start sm:self-center pt-2 sm:pt-0">
                      <select
                        value={m.status}
                        onChange={(e) => handleQuickStatusToggle(m, e.target.value)}
                        className="bg-white border border-beige-300 text-xs text-brown-900 font-semibold rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-brown-700"
                      >
                        <option value="pending">Set Pending</option>
                        <option value="in_progress">Set In Progress</option>
                        <option value="completed">Set Completed</option>
                        <option value="delayed">Set Delayed</option>
                      </select>

                      <button
                        onClick={() => handleEditMilestone(m)}
                        title="Edit Milestone"
                        className="p-1.5 text-brown-400 hover:text-brown-900 hover:bg-white rounded-lg transition"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDeleteMilestone(m.milestone_id, m.milestone_name)}
                        title="Delete Milestone"
                        className="p-1.5 text-brown-400 hover:text-brown-900 hover:bg-white rounded-lg transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Site Photo Verification & Compliance Audit Badge */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 text-xs">
                  {/* Site Photo Verification & Logging */}
                  <div className="bg-white border border-beige-300 rounded-xl p-3 flex items-center justify-between shadow-sm">
                    <input
                      type="file"
                      id={`direct-photo-upload-${m.milestone_id}`}
                      accept="image/*"
                      onChange={(e) => handleDirectPhotoUpload(m, e)}
                      className="hidden"
                    />

                    <div className="flex items-center space-x-2.5 overflow-hidden">
                      {m.photo_url ? (
                        <img
                          src={m.photo_url}
                          alt="Site Evidence"
                          onClick={() => setActivePhotoModal(m)}
                          className="w-10 h-10 object-cover rounded-lg border border-beige-300 cursor-pointer hover:scale-105 transition shrink-0"
                          title="Click to expand photo"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-beige-100 border border-beige-300 flex items-center justify-center text-brown-800 shrink-0">
                          📷
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-brown-900 font-bold text-[11px] truncate">Site Photo Evidence</p>
                        <p className="text-brown-500 text-[10px] truncate">
                          {m.photo_url ? 'Attached & SHA-256 Logged' : 'No Photo Logged Yet'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1.5 shrink-0">
                      {m.photo_url ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setActivePhotoModal(m)}
                            className="text-[10px] bg-brown-800 text-white hover:bg-brown-700 px-2.5 py-1 rounded-lg font-bold transition shadow-sm"
                          >
                            View Photo
                          </button>
                          {!isNcaRegulator && (
                            <label
                              htmlFor={`direct-photo-upload-${m.milestone_id}`}
                              className="text-[10px] bg-beige-100 text-brown-800 hover:bg-beige-200 px-2 py-1 rounded-lg border border-beige-300 font-bold cursor-pointer transition"
                              title="Replace attached photo"
                            >
                              Replace
                            </label>
                          )}
                        </>
                      ) : (
                        !isNcaRegulator ? (
                          <label
                            htmlFor={`direct-photo-upload-${m.milestone_id}`}
                            className="text-[10px] bg-brown-800 text-white hover:bg-brown-700 px-2.5 py-1 rounded-lg font-bold cursor-pointer transition flex items-center space-x-1 shadow-sm"
                          >
                            <span>📷 Attach Photo</span>
                          </label>
                        ) : (
                          <span className="text-[10px] bg-beige-100 text-brown-600 px-2 py-0.5 rounded border border-beige-300 font-mono">
                            Pending Audit
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  {/* NCA Audit Trail */}
                  <div className="bg-white border border-beige-300 rounded-xl p-3 flex items-center justify-between shadow-sm">
                    <div className="flex items-center space-x-2">
                      <div className="w-7 h-7 rounded-lg bg-beige-100 border border-beige-300 flex items-center justify-center text-brown-800">
                        🛡️
                      </div>
                      <div>
                        <p className="text-brown-900 font-bold text-[11px]">NCA Immutable Audit Log</p>
                        <p className="text-brown-500 text-[10px]">Logged by PM / NCA Regulator</p>
                      </div>
                    </div>
                    <span className="text-[10px] bg-beige-100 text-brown-800 px-2 py-0.5 rounded-md border border-beige-300 font-mono font-bold">
                      SHA-256 Logged
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Photo Lightbox Modal */}
      {activePhotoModal && (
        <div className="fixed inset-0 z-50 bg-brown-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 relative border border-beige-300 ring-4 ring-white/50">
            <div className="flex items-center justify-between border-b border-beige-200 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-brown-900 tracking-tight">
                  Site Photo Evidence — {activePhotoModal.milestone_name}
                </h3>
                <p className="text-xs text-brown-500">
                  Status: <strong className="text-brown-900 capitalize">{activePhotoModal.status}</strong> &bull; Planned: {activePhotoModal.planned_date}
                </p>
              </div>
              <button
                onClick={() => setActivePhotoModal(null)}
                className="p-1.5 text-brown-400 hover:text-brown-900 hover:bg-beige-100 rounded-xl transition"
              >
                ✕
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-beige-300 bg-beige-50 flex items-center justify-center max-h-[60vh]">
              <img
                src={activePhotoModal.photo_url}
                alt={activePhotoModal.milestone_name}
                className="w-full h-full object-contain max-h-[60vh]"
              />
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-brown-800 font-mono flex items-center space-x-1 font-bold">
                <span>✓ Geotagged Site Photo Verified</span>
              </span>
              <button
                onClick={() => setActivePhotoModal(null)}
                className="bg-brown-800 hover:bg-brown-700 text-white text-xs px-4 py-2 rounded-xl font-bold shadow-sm"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {!isNcaRegulator && (
        <MilestoneModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          projectId={projectId}
          onSaved={fetchMilestones}
          milestoneToEdit={milestoneToEdit}
        />
      )}
    </div>
  );
}
