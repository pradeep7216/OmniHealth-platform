import React, { useEffect, useState } from 'react';
import { X, Pill, Bell, ShieldAlert } from 'lucide-react';

export default function WhatsAppNotificationBanner({
  notification,
  onDismiss,
  onOpen,
}) {
  const [isLeaving, setIsLeaving] = useState(false);

  const duration = notification?.duration || 6000;

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      handleClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [notification, duration]);

  const handleClose = () => {
    setIsLeaving(true);
    setTimeout(() => {
      onDismiss(notification?.id);
    }, 250);
  };

  const handleAction = () => {
    if (onOpen && notification) {
      onOpen(notification);
    }
    handleClose();
  };

  if (!notification) return null;

  return (
    <div
      className={`fixed top-4 right-4 z-[9999] w-full max-w-sm transition-all duration-300 transform ${
        isLeaving
          ? 'opacity-0 translate-y-[-10px] scale-95'
          : 'opacity-100 translate-y-0 scale-100'
      }`}
    >
      <div className="bg-slate-900 text-slate-100 border border-slate-700/80 rounded-xl shadow-xl p-3.5 space-y-2 flex items-start space-x-3">
        {/* Simple Icon */}
        <div className="mt-0.5 shrink-0 bg-sky-500/10 border border-sky-500/20 p-2 rounded-lg text-sky-400">
          {notification.type === 'emergency' ? (
            <ShieldAlert className="w-4 h-4 text-red-400" />
          ) : notification.type === 'medicine' ? (
            <Pill className="w-4 h-4 text-sky-400" />
          ) : (
            <Bell className="w-4 h-4 text-sky-400" />
          )}
        </div>

        {/* Content Body */}
        <div
          onClick={handleAction}
          className="flex-1 cursor-pointer min-w-0"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white truncate">
              {notification.sender || notification.title || 'Reminder'}
            </h4>
            <span className="text-[10px] text-slate-400 shrink-0 ml-2">Just now</span>
          </div>
          <p className="text-xs text-slate-300 mt-1 line-clamp-2 leading-relaxed">
            {notification.message}
          </p>
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          className="text-slate-400 hover:text-white p-1 rounded-md transition-colors"
          title="Close"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
