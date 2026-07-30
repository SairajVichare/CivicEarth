package com.civicearth.service;

import com.civicearth.model.Notification;
import com.civicearth.model.NotificationType;
import com.civicearth.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    public Notification createNotification(String recipientId, String senderId, String senderUsername,
                                           String senderProfilePicture, NotificationType type, String postId, String message) {
        // Prevent duplicate notification to self
        if (recipientId.equals(senderId)) {
            return null;
        }

        Notification notification = Notification.builder()
                .recipientId(recipientId)
                .senderId(senderId)
                .senderUsername(senderUsername)
                .senderProfilePicture(senderProfilePicture)
                .type(type)
                .postId(postId)
                .message(message)
                .read(false)
                .createdAt(Instant.now())
                .build();

        return notificationRepository.save(notification);
    }

    public List<Notification> getNotificationsForUser(String userId) {
        return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(userId);
    }

    public long getUnreadCount(String userId) {
        return notificationRepository.countByRecipientIdAndReadFalse(userId);
    }

    public void markAllAsRead(String userId) {
        List<Notification> notifications = notificationRepository.findByRecipientIdOrderByCreatedAtDesc(userId);
        for (Notification notification : notifications) {
            if (!notification.isRead()) {
                notification.setRead(true);
                notificationRepository.save(notification);
            }
        }
    }
}
