import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { notificationApi } from '../api/notificationApi';
import { useAuth } from './AuthContext';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);

  const refreshNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const countRes = await notificationApi.getUnreadCount();
      setUnreadCount(countRes.unreadCount || 0);

      const list = await notificationApi.getMyNotifications();
      setNotifications(list || []);
    } catch (e) {
      console.error('Failed to load notifications', e);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      refreshNotifications();
      const interval = setInterval(refreshNotifications, 15000); // check every 15s
      return () => clearInterval(interval);
    }
  }, [user, refreshNotifications]);

  const markAsRead = async (id) => {
    try {
      await notificationApi.markAsRead(id);
      refreshNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      refreshNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <NotificationContext.Provider value={{ unreadCount, notifications, refreshNotifications, markAsRead, markAllAsRead }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);