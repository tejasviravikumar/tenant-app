package com.teyatowers.storage;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.storage")
public class SupabaseStorageProperties {
    private String supabaseUrl;
    private String serviceRoleKey;
    private String bucket;
    private int signedUrlSeconds = 60;
    public String getSupabaseUrl() { return supabaseUrl; }
    public void setSupabaseUrl(String value) { supabaseUrl = value; }
    public String getServiceRoleKey() { return serviceRoleKey; }
    public void setServiceRoleKey(String value) { serviceRoleKey = value; }
    public String getBucket() { return bucket; }
    public void setBucket(String value) { bucket = value; }
    public int getSignedUrlSeconds() { return signedUrlSeconds; }
    public void setSignedUrlSeconds(int value) { signedUrlSeconds = value; }
    public boolean isConfigured() {
        return supabaseUrl != null && !supabaseUrl.isBlank() && serviceRoleKey != null && !serviceRoleKey.isBlank()
                && bucket != null && !bucket.isBlank();
    }
}
