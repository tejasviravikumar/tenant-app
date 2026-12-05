package com.teyatowers.notification;

public final class NotificationDtos {
    private NotificationDtos() {}
    public record NotificationView(String id, String category, String title, String body,
                                   String resourceType, String resourceId, String readAt, String createdAt) {
        public static NotificationView from(NotificationRecord item) {
            return new NotificationView(item.getId(), item.getCategory(), item.getTitle(), item.getBody(),
                    item.getResourceType(), item.getResourceId(), item.getReadAt(), item.getCreatedAt());
        }
    }
    public record NotificationList(long unreadCount, java.util.List<NotificationView> items) {}
    public record DeviceRegistration(String expoPushToken, String platform) {}
    public record DeviceView(String id, String platform, boolean active) {}
}
