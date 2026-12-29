/** Tells <NavigationProgress /> that a page change has started. */
export function onRouterTransitionStart(url: string) {
  const loading = new URL(url, location.href).pathname !== location.pathname;
  // Next.js calls this inside a React transition, so wait a tick or the bar only renders once the page is ready.
  setTimeout(() => window.dispatchEvent(new CustomEvent("navigation-start", { detail: loading })));
}
