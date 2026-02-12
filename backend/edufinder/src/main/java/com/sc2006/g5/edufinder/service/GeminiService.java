package com.sc2006.g5.edufinder.service;

/**
 * A service responsible for handling Gemini AI operations.
 * <p>
 * Provides methods to generate AI-powered school comparisons and recommendations.
 */
public interface GeminiService {

    /**
     * Generates an AI-powered comparison of schools based on the user's prompt.
     *
     * @param schools the schools data to compare
     * @param userPrompt the user's prompt describing their preferences and requirements
     * @return the AI-generated comparison result as a {@code String}
     */
    String generateComparison(String schools, String userPrompt);
}
