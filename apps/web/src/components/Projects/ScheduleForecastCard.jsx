import React, { useState, useEffect } from 'react';
import { Calendar, Clock, AlertTriangle, TrendingUp } from 'lucide-react';

export default function ScheduleForecastCard({ projectId, token }) {
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchForecast() {
      try {
        setLoading(true);
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://buildops-api-33fl.onrender.com';
        const res = await fetch(`${API_BASE_URL}/projects/${projectId}/schedule-forecast`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setForecast(data.forecast);
        } else {
          setError('Failed to load schedule forecast');
        }
      } catch (err) {
        setError('Network error fetching schedule forecast');
      } finally {
        setLoading(false);
      }
    }

    if (projectId) {
      fetchForecast();
    }
  }, [projectId, token]);

  if (loading) {
    return (
      <div className="bg-white border border-beige-300 rounded-2xl p-5 animate-pulse space-y-2 shadow-sm">
        <div className="h-4 bg-beige-200 rounded w-1/3"></div>
        <div className="h-6 bg-beige-200 rounded w-1/2"></div>
      </div>
    );
  }

  if (error || !forecast) {
    return null;
  }

  const drift = forecast.estimated_schedule_drift_days || 0;
  const isDelayed = drift > 0;

  return (
    <div className="bg-white border border-beige-300 rounded-2xl p-6 shadow-md shadow-brown-900/5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-beige-100 rounded-xl border border-beige-300">
            <Calendar className="w-4 h-4 text-brown-800" />
          </div>
          <h3 className="text-xs font-bold text-brown-900 uppercase tracking-wider">
            Prophet Schedule Forecast (ML)
          </h3>
        </div>
        <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-brown-800 text-white shadow-sm">
          {forecast.confidence_level} CONFIDENCE
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
        <div className="bg-beige-50 border border-beige-200 rounded-xl p-3.5">
          <span className="text-[11px] text-brown-500 flex items-center space-x-1 font-semibold">
            <Clock className="w-3.5 h-3.5 text-brown-700" />
            <span>Projected Completion</span>
          </span>
          <div className="text-base font-extrabold text-brown-900 mt-1">
            {forecast.projected_completion_date}
          </div>
        </div>

        <div className="bg-beige-50 border border-beige-200 rounded-xl p-3.5">
          <span className="text-[11px] text-brown-500 flex items-center space-x-1 font-semibold">
            <AlertTriangle className="w-3.5 h-3.5 text-brown-700" />
            <span>Estimated Drift</span>
          </span>
          <div className="text-base font-extrabold mt-1 text-brown-900">
            {isDelayed ? `+${drift} days` : 'On Schedule'}
          </div>
        </div>

        <div className="bg-beige-50 border border-beige-200 rounded-xl p-3.5">
          <span className="text-[11px] text-brown-500 flex items-center space-x-1 font-semibold">
            <TrendingUp className="w-3.5 h-3.5 text-brown-700" />
            <span>Pace (Milestones/Mo)</span>
          </span>
          <div className="text-base font-extrabold text-brown-900 mt-1">
            {forecast.velocity_rate_milestones_per_month} / mo
          </div>
        </div>
      </div>
    </div>
  );
}
