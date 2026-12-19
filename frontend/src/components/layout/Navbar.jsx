import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { 
  Trees, 
  Bell, 
  User, 
  LogOut, 
  ShieldCheck, 
  MapPin, 
  Users, 
  Camera, 
  LineChart, 
  QrCode, 
  Lightbulb, 
  CheckCircle2,
  ChevronDown
} from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAdmin, isCaretaker } = useAuth();
  const { unreadCount, notifications, markAsRead, markAllAsRead } = useNotifications();
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'URGENT': return 'badge-urgent';
      case 'HIGH': return 'badge-high';
      default: return 'badge-normal';
    }
  };

  return (
    <nav style={{
      backgroundColor: '#ffffff',
      borderBottom: '1px solid #e2e8f0',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
    }}>
      <div style={{
        maxWidth: '1300px',
        margin: '0 auto',
        padding: '0 20px',
        height: '70px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Brand Logo */}
        <Link to={isAdmin ? '/admin' : '/caretaker'} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #16a34a, #15803d)',
            color: '#fff',
            padding: '8px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(22, 163, 74, 0.3)'
          }}>
            <Trees size={24} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.25rem', color: '#14532d', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              TREEGUARD
            </div>
            <div style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748b', letterSpacing: '0.05em' }}>
              SMART TREE MONITORING
            </div>
          </div>
        </Link>

        {/* Navigation Links for Role */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {isAdmin && (
            <>
              <Link to="/admin" style={{ padding: '8px 14px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>
                Dashboard
              </Link>
              <Link to="/admin/trees" style={{ padding: '8px 14px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>
                Trees
              </Link>
              <Link to="/admin/caretakers" style={{ padding: '8px 14px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>
                Caretakers
              </Link>
              <Link to="/admin/recommendations" style={{ padding: '8px 14px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>
                Recommendations
              </Link>
            </>
          )}

          {isCaretaker && (
            <>
              <Link to="/caretaker" style={{ padding: '8px 14px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>
                Dashboard
              </Link>
              <Link to="/caretaker/trees" style={{ padding: '8px 14px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>
                My Trees
              </Link>
              <Link to="/caretaker/recommendations" style={{ padding: '8px 14px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>
                Recommendations
              </Link>
            </>
          )}
        </div>

        {/* User Info, Notifications & Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Notifications Dropdown */}
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => { setShowNotifMenu(!showNotifMenu); setShowUserMenu(false); }}
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                padding: '8px',
                borderRadius: '10px',
                color: '#334155',
                position: 'relative',
                display: 'flex',
                alignItems: 'center'
              }}
              title="Notifications"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-5px',
                  right: '-5px',
                  backgroundColor: '#dc2626',
                  color: 'white',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  borderRadius: '9999px',
                  padding: '2px 6px',
                  boxShadow: '0 2px 4px rgba(220, 38, 38, 0.4)'
                }}>
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Menu Popup */}
            {showNotifMenu && (
              <div style={{
                position: 'absolute',
                right: 0,
                top: '48px',
                width: '360px',
                maxHeight: '450px',
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
                zIndex: 1001,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column'
              }}>
                <div style={{
                  padding: '14px 18px',
                  borderBottom: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: '#f8fafc'
                }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1e293b' }}>
                    Alerts &amp; Notifications ({unreadCount} unread)
                  </div>
                  {unreadCount > 0 && (
                    <button 
                      onClick={markAllAsRead}
                      style={{ fontSize: '0.75rem', color: '#15803d', fontWeight: 600, background: 'none' }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div style={{ overflowY: 'auto', maxHeight: '350px' }}>
                  {notifications.length === 0 ? (
                    <div style={{ padding: '30px 20px', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
                      No notifications yet.
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div 
                        key={notif.id}
                        onClick={() => markAsRead(notif.id)}
                        style={{
                          padding: '12px 16px',
                          borderBottom: '1px solid #f1f5f9',
                          backgroundColor: notif.read ? '#ffffff' : '#f0fdf4',
                          cursor: 'pointer',
                          transition: 'background 0.2s'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <span className={`badge ${getPriorityBadgeClass(notif.priority)}`}>
                            {notif.priority}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                            {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#1e293b', marginBottom: '2px' }}>
                          {notif.title}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: 1.3 }}>
                          {notif.message}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Info & Role Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ textAlign: 'right', display: 'none', md: 'block' }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1e293b' }}>
                {user?.fullName || user?.username}
              </div>
              <div style={{
                fontSize: '0.7rem',
                fontWeight: 800,
                color: isAdmin ? '#166534' : '#047857',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                Role: {user?.role}
              </div>
            </div>

            <button
              onClick={handleLogout}
              style={{
                backgroundColor: '#fee2e2',
                color: '#b91c1c',
                padding: '8px 14px',
                borderRadius: '10px',
                fontWeight: 600,
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
              title="Logout"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;