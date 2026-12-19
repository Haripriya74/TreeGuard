import React from 'react';
import { useNotifications } from '../../context/NotificationContext';
import { Bell, CheckCheck } from 'lucide-react';

const NotificationsPage = () => {
  const { notifications, markAsRead, markAllAsRead } = useNotifications();

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#14532d' }}>
            Alerts &amp; Notifications Center (Module 6)
          </h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Urgent survival notifications, health alerts, and overdue inspection alerts
          </p>
        </div>
        <button onClick={markAllAsRead} className="btn-secondary" style={{ padding: '8px 14px', fontSize: '0.85rem' }}>
          <CheckCheck size={16} />
          <span>Mark All Read</span>
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {notifications.length === 0 ? (
          <div className="card" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
            No notifications in your inbox.
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className="card"
              onClick={() => markAsRead(n.id)}
              style={{
                backgroundColor: n.read ? '#ffffff' : '#f0fdf4',
                borderColor: n.read ? '#e2e8f0' : '#86efac',
                cursor: 'pointer',
                padding: '16px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span className={`badge badge-${n.priority?.toLowerCase()}`}>
                  {n.priority}
                </span>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  {new Date(n.createdAt).toLocaleString()}
                </span>
              </div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#0f172a', marginBottom: '4px' }}>
                {n.title}
              </div>
              <div style={{ fontSize: '0.85rem', color: '#475569' }}>
                {n.message}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;