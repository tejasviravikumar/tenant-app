package com.teyatowers.notification;

public record NotificationPushEvent(String recipientUserId, String title, String body,
                                    String resourceType, String resourceId) {}
