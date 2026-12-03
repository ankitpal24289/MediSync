import Notification from '../models/Notification.js';

/**
 * Service to create in-app notification in MongoDB and emit via Socket.IO
 * @param {Object} params
 * @param {string|ObjectId} params.recipient - User ID of recipient
 * @param {string|ObjectId} [params.sender] - Optional User ID of sender
 * @param {string} params.type - Notification category enum
 * @param {string} params.title - Short alert header
 * @param {string} params.message - Descriptive alert body
 * @param {string} [params.link] - Action URL to redirect patient/doctor
 * @param {Object} [params.metadata] - Extra context (appointmentId, etc.)
 * @param {Object} [params.io] - Optional Socket.IO server instance
 */
export const sendNotification = async ({
  recipient,
  sender = null,
  type,
  title,
  message,
  link = '',
  metadata = {},
  io = null,
}) => {
  try {
    if (!recipient || !title || !message) {
      console.warn('[NotificationService] Missing required fields for notification.');
      return null;
    }

    const notification = await Notification.create({
      recipient,
      sender,
      type,
      title,
      message,
      link,
      metadata,
    });

    // If Socket.IO is provided, emit real-time event to user's private room
    if (io) {
      const room = `user:${recipient.toString()}`;
      io.to(room).emit('notification:new', {
        notification,
      });
      console.log(`[NotificationService] Emitted notification:new to ${room}`);
    }

    return notification;
  } catch (error) {
    console.error('[NotificationService] Error creating notification:', error.message);
    return null;
  }
};

export default {
  sendNotification,
};
