import React, { useEffect } from 'react';

declare global {
  interface Window {
    Lemma: {
      verify: () => void;
      authenticate: () => Promise<{ verified: boolean }>;
      status: () => any;
    };
    gtag?: (command: string, eventName: string, parameters?: any) => void;
  }
}

const LemmaIntegration: React.FC = () => {
  useEffect(() => {
    // Cleanup function to prevent duplicate shields
    const cleanupLemmaShields = () => {
      // Remove duplicate shields that may have been created
      const shields = document.querySelectorAll('[id*="lemma-shield"], [class*="lemma-shield"]');
      const protectedElements = document.querySelectorAll('[data-lemma-protect]');
      
      // If we have more shields than protected elements, remove duplicates
      if (shields.length > protectedElements.length) {
        console.log(`🧹 Cleaning up ${shields.length - protectedElements.length} duplicate Lemma shields`);
        for (let i = protectedElements.length; i < shields.length; i++) {
          shields[i].remove();
        }
      }
    };

    // Listen for Lemma ready event
    const handleLemmaReady = (event: any) => {
      console.log('🏠 Lemma federation active for REI Central platform');
      
      // Cleanup any duplicates after Lemma initializes
      setTimeout(cleanupLemmaShields, 1000);
      
      // Custom logic after authentication
      if (event.detail?.authenticated) {
        console.log('✅ User authenticated via Lemma federation');
      } else {
        console.log('🔐 User needs verification via Lemma federation');
      }
    };

    // Listen for authentication updates
    const handleAuthUpdate = (event: any) => {
      console.log('🔄 Lemma auth status changed:', event.detail);
      
      // Track in analytics if available
      if (typeof window.gtag !== 'undefined') {
        window.gtag('event', 'lemma_authentication', {
          'authenticated': event.detail?.verified || false,
          'timing': event.detail?.timing || 0
        });
      }
    };

    // Add event listeners
    window.addEventListener('lemma:ready', handleLemmaReady);
    window.addEventListener('lemma:auth-update', handleAuthUpdate);

    // Periodic cleanup to prevent shield buildup
    const cleanupInterval = setInterval(() => {
      cleanupLemmaShields();
    }, 5000); // Clean up every 5 seconds

    // Cleanup on route changes or page navigation
    const handleRouteChange = () => {
      setTimeout(cleanupLemmaShields, 500);
    };
    
    // Listen for React Router navigation
    window.addEventListener('popstate', handleRouteChange);

    // Cleanup
    return () => {
      window.removeEventListener('lemma:ready', handleLemmaReady);
      window.removeEventListener('lemma:auth-update', handleAuthUpdate);
      window.removeEventListener('popstate', handleRouteChange);
      clearInterval(cleanupInterval);
    };
  }, []);

  // Check if Lemma is loaded (for debugging)
  useEffect(() => {
    const checkLemmaStatus = () => {
      if (typeof window.Lemma !== 'undefined') {
        console.log('✅ Lemma federation script loaded successfully');
        console.log('🔍 Lemma status:', window.Lemma.status());
      } else {
        console.log('⏳ Waiting for Lemma federation script to load...');
      }
    };

    // Check immediately and after a short delay
    checkLemmaStatus();
    const timer = setTimeout(checkLemmaStatus, 2000);

    return () => clearTimeout(timer);
  }, []);

  return null; // This component doesn't render anything visible
};

export default LemmaIntegration;
