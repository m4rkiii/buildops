import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Lock } from 'lucide-react';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-beige-100 flex items-center justify-center text-brown-600">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-4 border-brown-800 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium">Verifying authentication...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-beige-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-beige-300 rounded-2xl p-6 text-center space-y-4 shadow-lg">
          <div className="w-12 h-12 bg-beige-100 text-brown-800 rounded-full flex items-center justify-center mx-auto border border-beige-300">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-brown-900">Authentication Required</h2>
          <p className="text-sm text-brown-500">
            Please log in or create an account to access the BuildOps Sentinel dashboard.
          </p>
        </div>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen bg-beige-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-brown-300 rounded-2xl p-6 text-center space-y-4 shadow-lg">
          <div className="w-12 h-12 bg-beige-100 text-brown-800 rounded-full flex items-center justify-center mx-auto border border-brown-300">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-brown-900">Access Denied</h2>
          <p className="text-sm text-brown-500">
            Your role (<span className="text-brown-800 font-semibold">{user.role}</span>) is not authorized to access this section.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
