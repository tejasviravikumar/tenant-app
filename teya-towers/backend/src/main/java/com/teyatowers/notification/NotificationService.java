package com.teyatowers.notification;

import com.teyatowers.common.ApiException;
import java.util.List;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {
    private final NotificationRepository notifications;
    private final UserDeviceRepository devices;
    private final ApplicationEventPublisher events;

    public NotificationService(NotificationRepository notifications, UserDeviceRepository devices, ApplicationEventPublisher events) {
        this.notifications = notifications;
        this.devices = devices;
        this.events = events;
    }

    @Transactional
    public NotificationRecord create(String recipient, String category, String title, String body, String resourceType, String resourceId) {
        NotificationRecord item = notifications.save(new NotificationRecord(recipient, category, title, body, resourceType, resourceId));
        events.publishEvent(new NotificationPushEvent(recipient, title, body, resourceType, resourceId));
        return item;
    }

    @Transactional
    public void notifyTenantApproval(String ownerId, String tenantId, String tenantName) {
        if (notifications.existsByRecipientUserIdAndCategoryAndResourceId(ownerId, "TENANT_APPROVAL", tenantId)) return;
        create(ownerId, "TENANT_APPROVAL", "Tenant approval needed",
                tenantName + " is waiting for you to review and approve their tenant profile.", "TENANT", tenantId);
    }

    @Transactional(readOnly = true)
    public NotificationDtos.NotificationList list(String userId) {
        List<NotificationDtos.NotificationView> items = notifications.findAllByRecipientUserIdAndReadAtIsNullOrderByCreatedAtDesc(userId)
                .stream().map(NotificationDtos.NotificationView::from).toList();
        return new NotificationDtos.NotificationList(notifications.countByRecipientUserIdAndReadAtIsNull(userId), items);
    }

    @Transactional
    public void markRead(String userId, String notificationId) {
        notifications.findByIdAndRecipientUserId(notificationId, userId)
                .orElseThrow(() -> ApiException.notFound("Notification not found."))
                .markRead();
    }

    @Transactional
    public void markAllRead(String userId) {
        notifications.findAllByRecipientUserIdAndReadAtIsNull(userId).forEach(NotificationRecord::markRead);
    }

    @Transactional
    public NotificationDtos.DeviceView registerDevice(String userId, NotificationDtos.DeviceRegistration request) {
        String token = request.expoPushToken() == null ? "" : request.expoPushToken().trim();
        if (!(token.startsWith("ExponentPushToken[") || token.startsWith("ExpoPushToken[")) || token.length() > 256) {
            throw new com.teyatowers.common.ApiException(org.springframework.http.HttpStatus.BAD_REQUEST, "INVALID_PUSH_TOKEN", "Register a valid Expo push token.");
        }
        String platform = request.platform() == null ? "" : request.platform().trim().toUpperCase(java.util.Locale.ROOT);
        if (!platform.equals("IOS") && !platform.equals("ANDROID")) {
            throw new com.teyatowers.common.ApiException(org.springframework.http.HttpStatus.BAD_REQUEST, "INVALID_PLATFORM", "Platform must be IOS or ANDROID.");
        }
        UserDevice device = devices.findByExpoPushToken(token).orElseGet(() -> new UserDevice(userId, token, platform));
        if (!device.getUserId().equals(userId)) throw ApiException.conflict("That device token is already registered to another account.");
        device.update(userId, platform);
        device = devices.save(device);
        return new NotificationDtos.DeviceView(device.getId(), platform, device.isActive());
    }

    @Transactional
    public void unregisterDevice(String userId, String deviceId) {
        devices.findByIdAndUserId(deviceId, userId).ifPresent(UserDevice::deactivate);
    }
}
