import React, { useState, useEffect } from 'react';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function AnomalyBadge({ projectId, token }) {
  const [anomaly, setAnomaly] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnomaly() {
      try {
        setLoading(true);
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://buildops-api-33fl.onrender.com';
        const res = await fetch(`${API_BASE_URL}/projects/${projectId}/anomaly-check`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setAnomaly(data.anomaly);
        }
      } catch (err) {
        // Silent catch for anomaly component
      } finally {
        setLoading(false);
      }
    }

    if (projectId) {
      fetchAnomaly();
    }
  }, [projectId, token]);

  if (loading || !anomaly) return null;

  if (!anomaly.is_anomaly) {
    return (
      <div className="inline-flex items-center space-x-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-white text-brown-800 border border-beige-300 shadow-sm">
        <CheckCircle2 className="w-3.5 h-3.5 text-brown-700" />
        <span>Metrics Normal</span>
      </div>
    );
  }

  return (
    <div className="bg-brown-800 border border-white/25 rounded-2xl p-4 text-white space-y-2 font-medium shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 font-bold text-xs uppercase tracking-wider text-white">
          <ShieldAlert className="w-4 h-4 text-white" />
          <span>Isolation Forest Anomaly Detected</span>
        </div>
        <span className="text-[10px] font-bold bg-white text-brown-900 px-2.5 py-0.5 rounded-lg shadow-sm">
          Anomaly Score: {(anomaly.anomaly_score * 100).toFixed(1)}%
        </span>
      </div>
      {anomaly.detected_outliers && anomaly.detected_outliers.length > 0 && (
        <ul className="list-disc list-inside text-xs space-y-0.5 text-beige-100 pl-1 font-medium">
          {anomaly.detected_outliers.map((outlier, idx) => (
            <li key={idx}>{outlier}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
