import { useCallback, useState, useEffect } from "react";
import { checkRateLimit, recordUsage } from "../lib/puter.action";
import { trackEvent } from "../lib/analytics";

interface RateLimitState {
    tokens: number;
    lastRefill: number; // timestamp
}

const BUCKET_CAPACITY = 5;
const REFILL_RATE_MINUTES = 12; // 1 token every 12 mins = 5 tokens per hour
const REFILL_RATE_MS = REFILL_RATE_MINUTES * 60 * 1000;

export const useRateLimit = (isSignedIn: boolean) => {
    const [tokens, setTokens] = useState<number>(BUCKET_CAPACITY);
    const [cooldown, setCooldown] = useState<number>(0); // in minutes

    // Load / Initialize Token Bucket from localStorage
    const getClientBucket = (): RateLimitState => {
        try {
            const stored = localStorage.getItem("roomify_token_bucket");
            if (stored) {
                return JSON.parse(stored);
            }
        } catch (e) {
            console.error("Failed to load rate limit bucket", e);
        }
        return { tokens: BUCKET_CAPACITY, lastRefill: Date.now() };
    };

    const saveClientBucket = (state: RateLimitState) => {
        try {
            localStorage.setItem("roomify_token_bucket", JSON.stringify(state));
        } catch (e) {
            console.error("Failed to save rate limit bucket", e);
        }
    };

    // Refill client-side tokens based on time elapsed
    const refillTokens = useCallback(() => {
        const bucket = getClientBucket();
        const now = Date.now();
        const elapsedTime = now - bucket.lastRefill;

        if (elapsedTime >= REFILL_RATE_MS) {
            const tokensToAdd = Math.floor(elapsedTime / REFILL_RATE_MS);
            const newTokens = Math.min(BUCKET_CAPACITY, bucket.tokens + tokensToAdd);
            const newLastRefill = bucket.lastRefill + tokensToAdd * REFILL_RATE_MS;

            const newState = { tokens: newTokens, lastRefill: newLastRefill };
            saveClientBucket(newState);
            setTokens(newTokens);
            return newState;
        }

        setTokens(bucket.tokens);
        return bucket;
    }, []);

    // Check rate limit status (combining Local Token Bucket + Server DB limit)
    const verifyLimit = useCallback(async (): Promise<{ allowed: boolean; cooldownMin: number }> => {
        // 1. Check Local Token Bucket
        const bucket = refillTokens();

        if (bucket.tokens <= 0) {
            const now = Date.now();
            const nextRefillTime = bucket.lastRefill + REFILL_RATE_MS;
            const cooldownMs = Math.max(0, nextRefillTime - now);
            const cooldownMin = Math.ceil(cooldownMs / (60 * 1000));

            setCooldown(cooldownMin);
            trackEvent("limit_reached", { source: "client_bucket" });
            return { allowed: false, cooldownMin };
        }

        // 2. Check Server-side Rate Limit (if user is signed in)
        if (isSignedIn) {
            const serverCheck = await checkRateLimit();
            if (serverCheck.success && serverCheck.data) {
                const { allowed, cooldown: serverCooldown } = serverCheck.data;
                if (!allowed) {
                    setCooldown(serverCooldown);
                    trackEvent("limit_reached", { source: "server_limit" });
                    return { allowed: false, cooldownMin: serverCooldown };
                }
            }
        }

        setCooldown(0);
        return { allowed: true, cooldownMin: 0 };
    }, [isSignedIn, refillTokens]);

    // Consume a token from both local bucket and server DB
    const consumeToken = useCallback(async () => {
        // Consume local token
        const bucket = refillTokens();
        const newTokens = Math.max(0, bucket.tokens - 1);
        const newState = {
            tokens: newTokens,
            // Only reset lastRefill timestamp if we were full, or keep building it
            lastRefill: bucket.tokens === BUCKET_CAPACITY ? Date.now() : bucket.lastRefill,
        };
        saveClientBucket(newState);
        setTokens(newTokens);

        // Consume server token if signed in
        if (isSignedIn) {
            void recordUsage().catch(() => { });
        }
    }, [isSignedIn, refillTokens]);

    // Keep client state in sync
    useEffect(() => {
        refillTokens();
        // Poll to refill tokens every minute
        const interval = setInterval(refillTokens, 60000);
        return () => clearInterval(interval);
    }, [refillTokens]);

    return {
        tokens,
        cooldown,
        verifyLimit,
        consumeToken,
    };
};
