package com.teyatowers.storage;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class StorageConfiguration {
    @Bean RestClient supabaseRestClient(RestClient.Builder builder) { return builder.build(); }
}
