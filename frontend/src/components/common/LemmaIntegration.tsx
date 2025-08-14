import React, { useEffect } from 'react';

declare global {
  interface Window {
    Lemma: {
      verify: () => void;
      authenticate: () => Promise<{ verified: boolean }>;
      status: () => any;
      cleanup?: () => void;
    };
    gtag?: (command: string, eventName: string, parameters?: any) => void;
    lemmaIntegrationInitialized?: boolean;
    lemmaScriptLoaded?: boolean;
  }
}

const LemmaIntegration: React.FC = () => {
  useEffect(() => {
    // Prevent multiple initializations
    if (window.lemmaIntegrationInitialized) {
      console.log('⚠️ Lemma integration already initialized, skipping...');
      return;
    }
    
    window.lemmaIntegrationInitialized = true;
    console.log('🚀 Initializing Lemma integration (once only)');

    // Aggressive shield cleanup function
    const aggressiveShieldCleanup = () => {
      // Remove ALL Lemma-generated elements to start fresh
      const lemmaElements = document.querySelectorAll('[class*="lemma"], [id*="lemma"], .verification-overlay, .bot-shield');
      console.log(`🧹 Removing ${lemmaElements.length} existing Lemma elements`);
      lemmaElements.forEach(el => el.remove());
      
      // Clear any Lemma intervals/timers that might be creating duplicates
      if (window.Lemma && window.Lemma.cleanup) {
        window.Lemma.cleanup();
      }
    };

    // Clean up before initializing
    aggressiveShieldCleanup();

    // Listen for Lemma ready event
    const handleLemmaReady = (event: any) => {
      console.log('🏠 Lemma federation active for REI Central platform');
      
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

    // Set up MutationObserver to prevent duplicate shields
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1) { // Element node
            const element = node as Element;
            // If this is a Lemma shield/overlay
            if (element.classList.contains('lemma-shield') || 
                element.classList.contains('verification-overlay') ||
                element.classList.contains('bot-shield') ||
                element.id?.includes('lemma')) {
              
              // Check if we already have a shield for the same protected element
              const protectedElement = element.closest('[data-lemma-protect]') || 
                                     document.querySelector(`[data-lemma-id="${element.getAttribute('data-target-id')}"]`);
              
              if (protectedElement) {
                const existingShields = protectedElement.querySelectorAll('.lemma-shield, .verification-overlay, .bot-shield');
                if (existingShields.length > 1) {
                  console.log('🛡️ Preventing duplicate shield creation');
                  element.remove();
                  return;
                }
              }
            }
          }
        });
      });
    });

    // Start observing
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Add event listeners (once only)
    window.addEventListener('lemma:ready', handleLemmaReady);
    window.addEventListener('lemma:auth-update', handleAuthUpdate);

    // Cleanup function for this effect
    return () => {
      console.log('🧹 Lemma integration cleanup');
      observer.disconnect();
      window.removeEventListener('lemma:ready', handleLemmaReady);
      window.removeEventListener('lemma:auth-update', handleAuthUpdate);
      // Don't reset the initialization flag to prevent re-initialization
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
