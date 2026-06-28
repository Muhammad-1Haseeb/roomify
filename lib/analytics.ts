type AnalyticsEvent = 'upload_started' | 'upload_completed' | 'render_started' | 'render_completed' | 'download_clicked' | 'share_clicked' | 'app_crashed' | 'limit_reached' | 'download_completed';

interface AnalyticsProperties {
    [key: string]: string | number | boolean | undefined;
}

export const trackEvent = (event: AnalyticsEvent, properties?: AnalyticsProperties) => {
    // In a real production app, this would send data to Mixpanel, PostHog, or Google Analytics.
    // For this portfolio/MVP, we log to console to demonstrate the architecture.

    // Check if we are in development or production
    const isDev = import.meta.env.DEV;

    const timestamp = new Date().toISOString();

    const payload = {
        event,
        timestamp,
        ...properties,
        userAgent: navigator.userAgent,
        screenSize: `${window.innerWidth}x${window.innerHeight}`
    };

    // Log to console with a distinctive prefix for visibility
    console.debug(`%c[Analytics] ${event}`, 'color: #f59e0b; font-weight: bold;', payload);

    // TODO: When budget allows, replace the line below with:
    // mixpanel.track(event, properties);
};
