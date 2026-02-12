package com.sc2006.g5.edufinder.service;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class GeminiServiceImpl implements GeminiService {

    private final RestClient restClient;
    private final String apiKey;

    public GeminiServiceImpl(@Value("${app.gemini.api-key}") String apiKey) {
        this.apiKey = apiKey;
        this.restClient = RestClient.builder()
                .baseUrl("https://generativelanguage.googleapis.com")
                .build();
    }

    @Override
    public String generateComparison(String schools, String userPrompt) {
        String fullPrompt = "You are a school recommending system. Scan the following schools "
                + schools
                + " and suggest the best school for this parent "
                + userPrompt
                + " justifying your choice in 3 sentences. If the user's prompt is insufficient, ask him for more details. If there is no clear winner, just choose one.";

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", fullPrompt)
                        ))
                )
        );

        Map<?, ?> response = restClient.post()
                .uri("/v1beta/models/gemini-2.5-flash:generateContent?key={key}", apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(requestBody)
                .retrieve()
                .body(Map.class);

        // Extract text from: candidates[0].content.parts[0].text
        List<?> candidates = (List<?>) response.get("candidates");
        Map<?, ?> candidate = (Map<?, ?>) candidates.get(0);
        Map<?, ?> content = (Map<?, ?>) candidate.get("content");
        List<?> parts = (List<?>) content.get("parts");
        Map<?, ?> part = (Map<?, ?>) parts.get(0);
        return (String) part.get("text");
    }

}
