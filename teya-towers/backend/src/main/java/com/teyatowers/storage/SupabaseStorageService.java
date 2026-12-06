package com.teyatowers.storage;

import com.fasterxml.jackson.databind.JsonNode;
import com.teyatowers.common.ApiException;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.util.UriUtils;

@Service
public class SupabaseStorageService {
    private static final Logger log = LoggerFactory.getLogger(SupabaseStorageService.class);
    private final RestClient restClient;
    private final SupabaseStorageProperties properties;

    public SupabaseStorageService(RestClient supabaseRestClient, SupabaseStorageProperties properties) {
        this.restClient = supabaseRestClient;
        this.properties = properties;
    }

    public void uploadPrivateObject(String objectKey, byte[] content, String contentType) {
        requireConfigured();
        try {
            restClient.post()
                    .uri(objectUrl("object", objectKey))
                    .headers(headers -> {
                        headers.set("apikey", properties.getServiceRoleKey());
                        headers.setBearerAuth(properties.getServiceRoleKey());
                        headers.setContentType(MediaType.parseMediaType(contentType));
                        headers.set("x-upsert", "false");
                    })
                    .body(content)
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientResponseException exception) {
            log.warn("Supabase object upload failed with HTTP {}.", exception.getStatusCode().value());
            throw ApiException.unavailable("Private file storage is unavailable. Try again.");
        } catch (Exception exception) {
            log.warn("Supabase object upload failed.");
            throw ApiException.unavailable("Private file storage is unavailable. Try again.");
        }
    }

    public String createSignedReadUrl(String objectKey) {
        return createSignedReadUrl(objectKey, properties.getSignedUrlSeconds());
    }

    public String createSignedReadUrl(String objectKey, int expiresInSeconds) {
        requireConfigured();
        try {
            JsonNode response = restClient.post()
                    .uri(objectUrl("object/sign", objectKey))
                    .headers(headers -> {
                        headers.set("apikey", properties.getServiceRoleKey());
                        headers.setBearerAuth(properties.getServiceRoleKey());
                    })
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("expiresIn", expiresInSeconds))
                    .retrieve()
                    .body(JsonNode.class);
            String signedPath = response == null ? null : response.path("signedURL").asText(null);
            if (signedPath == null || signedPath.isBlank()) throw ApiException.unavailable("Private file storage returned no signed URL.");
            if (signedPath.startsWith("https://") || signedPath.startsWith("http://")) return signedPath;
            String base = properties.getSupabaseUrl().replaceAll("/+$", "");
            if (signedPath.startsWith("/storage/v1/")) return base + signedPath;
            if (signedPath.startsWith("/")) return base + "/storage/v1" + signedPath;
            return base + "/storage/v1/" + signedPath;
        } catch (ApiException exception) {
            throw exception;
        } catch (RestClientResponseException exception) {
            log.warn("Supabase signed URL request failed with HTTP {}.", exception.getStatusCode().value());
            throw ApiException.unavailable("Private file storage is unavailable. Try again.");
        } catch (Exception exception) {
            log.warn("Supabase signed URL request failed.");
            throw ApiException.unavailable("Private file storage is unavailable. Try again.");
        }
    }

    public void deletePrivateObject(String objectKey) {
        if (!properties.isConfigured()) return;
        try {
            restClient.delete().uri(objectUrl("object", objectKey))
                    .headers(headers -> {
                        headers.set("apikey", properties.getServiceRoleKey());
                        headers.setBearerAuth(properties.getServiceRoleKey());
                    })
                    .retrieve().toBodilessEntity();
        } catch (Exception exception) {
            log.warn("Could not remove an unreferenced private storage object.");
        }
    }

    private String objectUrl(String endpoint, String objectKey) {
        String base = properties.getSupabaseUrl().replaceAll("/+$", "");
        String bucket = UriUtils.encodePathSegment(properties.getBucket(), StandardCharsets.UTF_8);
        String key = UriUtils.encodePath(objectKey, StandardCharsets.UTF_8);
        return base + "/storage/v1/" + endpoint + "/" + bucket + "/" + key;
    }

    private void requireConfigured() {
        if (!properties.isConfigured()) throw ApiException.unavailable("Supabase private storage is not configured on the server.");
    }
}
