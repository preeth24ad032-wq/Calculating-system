import React, { useEffect, useState } from 'react';
import { Bell, Plus, Trash2, CheckCircle } from 'lucide-react';

export default function Notifications() {
const [notifications, setNotifications] = useState(() => {
try {
return JSON.parse(localStorage.getItem('vtu_notifications') || '[]');
} catch {
return [];
}
});

const [title, setTitle] = useState('');
const [date, setDate] = useState('');
const [type, setType] = useState('Reminder');

useEffect(() => {
localStorage.setItem('vtu_notifications', JSON.stringify(notifications));
}, [notifications]);

const addNotification = (e) => {
e.preventDefault();
if (!title.trim()) return;

const newNotification = {
  id: Date.now(),
  title: title.trim(),
  date,
  type,
  read: false
};

setNotifications((previous) => [newNotification, ...previous]);
setTitle('');
setDate('');
setType('Reminder');

};

const markAsRead = (id) => {
setNotifications((previous) =>
previous.map((item) =>
item.id === id ? { ...item, read: true } : item
)
);
};

const deleteNotification = (id) => {
setNotifications((previous) =>
previous.filter((item) => item.id !== id)
);
};

return (
<div className="space-y-6">
<div className="vtu-card overflow-hidden">
<div className="vtu-card-header flex items-center gap-2">
<Bell className="w-5 h-5" />
Notifications & Reminders
</div>

    <form onSubmit={addNotification} className="p-4 sm:p-6 space-y-4">
      <h3 className="font-bold text-[#003366]">Create New Reminder</h3>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Enter reminder title"
        className="w-full border border-[#ced4da] rounded p-3 text-sm"
        required
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border border-[#ced4da] rounded p-3 text-sm"
        />

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="w-full border border-[#ced4da] rounded p-3 text-sm"
        >
          <option>Reminder</option>
          <option>Exam</option>
          <option>Assignment</option>
          <option>Registration</option>
          <option>Academic Update</option>
        </select>
      </div>

      <button
        type="submit"
        className="vtu-btn-primary flex items-center gap-2"
      >
        <Plus className="w-4 h-4" />
        Add Reminder
      </button>
    </form>
  </div>

  <div className="vtu-card overflow-hidden">
    <div className="vtu-card-header flex justify-between items-center">
      <span>My Notifications</span>
      <span>{notifications.filter((item) => !item.read).length} Unread</span>
    </div>

    <div className="p-4 space-y-3">
      {notifications.length === 0 ? (
        <p className="text-sm text-[#6c757d] text-center py-6">
          No notifications yet. Add your first reminder!
        </p>
      ) : (
        notifications.map((item) => (
          <div
            key={item.id}
            className={`border rounded p-4 ${
              item.read ? 'border-[#dee2e6]' : 'border-blue-300 bg-blue-50'
            }`}
          >
            <div className="flex justify-between gap-3">
              <div>
                <h3 className="font-bold text-[#003366]">
                  {item.title}
                </h3>
                <p className="text-xs text-[#6c757d] mt-1">
                  {item.type}
                  {item.date ? ` · ${item.date}` : ''}
                </p>
                <p className="text-xs mt-2">
                  {item.read ? 'Read' : 'Unread'}
                </p>
              </div>

              <div className="flex items-start gap-3">
                {!item.read && (
                  <button
                    type="button"
                    onClick={() => markAsRead(item.id)}
                    className="text-green-600"
                    aria-label="Mark as read"
                    title="Mark as read"
                  >
                    <CheckCircle className="w-5 h-5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => deleteNotification(item.id)}
                  className="text-red-600"
                  aria-label="Delete notification"
                  title="Delete notification"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  </div>
</div>

);
}
