package com.college.grievancehub.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.ConsumptionProbe;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.lang.NonNull;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Rate Limiting Interceptor using Bucket4j.
 * Applies per-IP rate limits with different thresholds for different endpoint groups.
 *
 * Rate limits:
 * - Login endpoint (/api/auth/login):    5 requests per minute
 * - Register endpoint (/api/auth/register): 3 requests per hour
 * - All other endpoints:                 100 requests per minute
 *
 * Uses in-memory ConcurrentHashMap — no Redis required.
 */
@Component
public class RateLimitInterceptor implements HandlerInterceptor {

    private static final Logger logger = LoggerFactory.getLogger(RateLimitInterceptor.class);
    private final ObjectMapper objectMapper = new ObjectMapper();

    // Stores rate limit buckets keyed by "IP:endpointGroup"
    private final ConcurrentHashMap<String, Bucket> buckets = new ConcurrentHashMap<>();

    @Override
    public boolean preHandle(@NonNull HttpServletRequest request,
                             @NonNull HttpServletResponse response,
                             @NonNull Object handler) throws Exception {

        String clientIp = getClientIp(request);
        String endpointGroup = getEndpointGroup(request.getRequestURI());
        String bucketKey = clientIp + ":" + endpointGroup;

        // Get or create a bucket for this IP + endpoint group
        Bucket bucket = buckets.computeIfAbsent(bucketKey, k -> createBucket(endpointGroup));

        // Try to consume one token
        ConsumptionProbe probe = bucket.tryConsumeAndReturnRemaining(1);

        if (probe.isConsumed()) {
            // Request allowed — add rate limit headers for client visibility
            response.addHeader("X-Rate-Limit-Remaining", String.valueOf(probe.getRemainingTokens()));
            return true;
        } else {
            // Request blocked — rate limit exceeded
            long waitTimeSeconds = probe.getNanosToWaitForRefill() / 1_000_000_000;
            logger.warn("Rate limit exceeded for IP: {} on endpoint group: {} — retry after {} seconds",
                    clientIp, endpointGroup, waitTimeSeconds);

            sendRateLimitResponse(response, waitTimeSeconds);
            return false;
        }
    }

    /**
     * Determine which endpoint group a URI belongs to.
     *
     * @param uri Request URI
     * @return Endpoint group name
     */
    private String getEndpointGroup(String uri) {
        if (uri.contains("/api/auth/login")) {
            return "login";
        } else if (uri.contains("/api/auth/register")) {
            return "register";
        } else {
            return "general";
        }
    }

    /**
     * Create a Bucket4j bucket with the appropriate rate limit for the endpoint group.
     *
     * @param endpointGroup Endpoint group name
     * @return Configured Bucket
     */
    private Bucket createBucket(String endpointGroup) {
        Bandwidth bandwidth = switch (endpointGroup) {
            case "login" ->
                // 5 requests per minute for login (brute-force protection)
                    Bandwidth.builder()
                            .capacity(5)
                            .refillGreedy(5, Duration.ofMinutes(1))
                            .build();
            case "register" ->
                // 3 requests per hour for registration (spam protection)
                    Bandwidth.builder()
                            .capacity(3)
                            .refillGreedy(3, Duration.ofHours(1))
                            .build();
            default ->
                // 100 requests per minute for everything else
                    Bandwidth.builder()
                            .capacity(100)
                            .refillGreedy(100, Duration.ofMinutes(1))
                            .build();
        };

        return Bucket.builder().addLimit(bandwidth).build();
    }

    /**
     * Extract client IP address, handling proxies (X-Forwarded-For).
     *
     * @param request HTTP request
     * @return Client IP address
     */
    private String getClientIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            // Take the first IP in the chain (original client)
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }

    /**
     * Send a 429 Too Many Requests response with Retry-After header.
     *
     * @param response      HTTP response
     * @param retryAfterSec Seconds until the client can retry
     */
    private void sendRateLimitResponse(HttpServletResponse response, long retryAfterSec) throws IOException {
        response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.addHeader("Retry-After", String.valueOf(retryAfterSec));

        Map<String, Object> body = new HashMap<>();
        body.put("status", 429);
        body.put("error", "Too Many Requests");
        body.put("message", "Rate limit exceeded. Please try again after " + retryAfterSec + " seconds.");
        body.put("retryAfterSeconds", retryAfterSec);

        objectMapper.writeValue(response.getOutputStream(), body);
    }
}
