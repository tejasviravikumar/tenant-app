package com.teyatowers.notification;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.web.client.RestClient;

@Component
public class ExpoPushDispatcher {
    private static final Logger log = LoggerFactory.getLogger(ExpoPushDispatcher.class);
    private static final String EXPO_SEND_URL = "https://exp.host/--/api/v2/push/send";
    private final RestClient client;
    private final UserDeviceRepository devices;
    private final boolean enabled;

    public ExpoPushDispatcher(RestClient.Builder builder, UserDeviceRepository devices,
                              @Value("${app.expo-push.enabled}") boolean enabled) {
        this.client = builder.build();
        this.devices = devices;
        this.enabled = enabled;
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void dispatch(NotificationPushEvent event) {
        if (!enabled) return;
        List<UserDevice> registered = devices.findAllByUserIdAndActiveTrue(event.recipientUserId());
        if (registered.isEmpty()) return;
        for (int start = 0; start < registered.size(); start += 100) {
            List<UserDevice> batch = registered.subList(start, Math.min(start + 100, registered.size()));
            List<Map<String, Object>> messages = new ArrayList<>();
            batch.forEach(device -> {
                Map<String, Object> message = new HashMap<>();
                message.put("to", device.getExpoPushToken());
                message.put("title", event.title());
                message.put("body", event.body());
                message.put("sound", "default");
                message.put("priority", "high");
                message.put("data", Map.of("resourceType", safe(event.resourceType()), "resourceId", safe(event.resourceId())));
                messages.add(message);
            });
            try {
                JsonNode response = client.post().uri(EXPO_SEND_URL).body(messages).retrieve().body(JsonNode.class);
                JsonNode tickets = response == null ? null : response.path("data");
                if (tickets != null && tickets.isArray()) {
                    for (int index = 0; index < tickets.size() && index < batch.size(); index++) {
                        JsonNode ticket = tickets.get(index);
                        if ("error".equals(ticket.path("status").asText())
                                && "DeviceNotRegistered".equals(ticket.path("details").path("error").asText())) {
                            UserDevice inactive = batch.get(index);
                            inactive.deactivate();
                            devices.save(inactive);
                        }
                    }
                }
            } catch (Exception exception) {
                log.warn("Expo push delivery failed for a notification; the in-app record is retained.");
            }
        }
    }
    private static String safe(String value) { return value == null ? "" : value; }
}
