/**
 * Vercel Speed Insights initialization
 * 
 * This file imports and initializes Vercel Speed Insights for the application.
 * Speed Insights automatically tracks Core Web Vitals and performance metrics
 * when deployed to Vercel.
 * 
 * Documentation: https://vercel.com/docs/speed-insights
 * 
 * Note: Speed Insights only collects data in production environments.
 * No data is tracked during local development.
 */
import { injectSpeedInsights } from '@vercel/speed-insights';

// Initialize Speed Insights when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    injectSpeedInsights({
      debug: false, // Set to true to enable debug logging (development only)
    });
  });
} else {
  // DOM is already ready, initialize immediately
  injectSpeedInsights({
    debug: false,
  });
}
