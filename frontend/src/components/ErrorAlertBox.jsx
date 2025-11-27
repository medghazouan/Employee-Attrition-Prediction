import { AlertCircle } from 'lucide-react';

export const ErrorAlertBox = ({ message }) => {
  return (
    <div className="mb-6 flex items-center gap-3 rounded-lg border border-red-400 bg-red-50 p-4 text-red-800">
      <AlertCircle size={20} className="flex-shrink-0 text-red-600" />
      <span className="text-sm">{message}</span>
    </div>
  );
};