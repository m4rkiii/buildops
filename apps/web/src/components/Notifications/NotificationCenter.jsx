import React, { useState, useEffect } from 'react';
import { getNotifications } from '../../services/api';
import { Bell, Smartphone, Clock, AlertTriangle, CheckCircle } from 'lucide-react';

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const data = await getNotifications();
      setNotifications(data.notifications || []);
    } catch (err) {
      console.warn('Failed to fetch notifications:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.length;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        data-testid="notification-bell"
        className="relative p-2.5 text-brown-800 bg-white border border-beige-300 hover:border-brown-400 hover:bg-beige-50 rounded-xl transition shadow-sm"
        title="SMS Alert Notification Center"
      >
        <Bell className="w-5 h-5 text-brown-800" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-brown-800 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-white shadow-sm">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl shadow-2xl z-50 overflow-hidden bg-white border border-beige-300 ring-4 ring-white/50">
          <div className="p-4 border-b border-beige-200 flex items-center justify-between bg-beige-50">
            <div className="flex items-center space-x-2">
              <Smartphone className="w-4 h-4 text-brown-800" />
              <h3 className="text-sm font-extrabold text-brown-900 tracking-tight">SMS Alert Logs</h3>
            </div>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-brown-800 text-white">
              {notifications.length} Alerts
            </span>
          </div>

          <div className="max-h-80 overflow-y-auto p-3.5 space-y-3 divide-y divide-beige-200">
            {loading && notifications.length === 0 ? (
              <p className="text-xs text-brown-500 text-center py-6 font-medium">Loading notification logs...</p>
            ) : notifications.length === 0 ? (
              <div className="text-center py-6 space-y-1.5">
                <CheckCircle className="w-6 h-6 text-brown-700 mx-auto" />
                <p className="text-xs font-bold text-brown-900">No SMS Alerts Dispatched</p>
                <p className="text-[10px] text-brown-500 font-medium">All project delay risks and cost overruns are within safe thresholds.</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div key={notif.notification_id} className="pt-3 first:pt-0 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-beige-100 text-brown-800 border border-beige-300 flex items-center space-x-1">
                      <AlertTriangle className="w-3 h-3 mr-1 text-brown-700" />
                      {notif.channel || 'SMS'}
                    </span>
                    <span className="text-[10px] text-brown-500 flex items-center space-x-1 font-medium">
                      <Clock className="w-3 h-3 mr-0.5 text-brown-400" />
                      {new Date(notif.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-brown-800 leading-snug font-mono bg-beige-50 p-2.5 rounded-xl border border-beige-200">
                    {notif.message}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
