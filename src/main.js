/**
 * Main application bootstrap and view router (Mothership Hub <-> Science Portals).
 */
import { mountHubView } from './hub/hubView.js';
import { PORTALS } from './core/portalRegistry.js';

const appRoot = document.getElementById('app');
let activeView = null;

function openHub() {
  if (activeView && activeView.unmount) {
    activeView.unmount();
  }
  activeView = mountHubView(appRoot, {
    onOpenPortal: openPortal,
  });
}

function openPortal(portalId) {
  const portal = PORTALS.find((p) => p.id === portalId && p.unlocked && typeof p.mount === 'function');
  if (!portal) {
    openHub();
    return;
  }

  if (activeView && activeView.unmount) {
    activeView.unmount();
  }

  activeView = portal.mount(appRoot, {
    onExitToHub: openHub,
  });
}

openHub();
