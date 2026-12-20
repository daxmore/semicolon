/**
 * Payments are currently in development — Stripe checkout is disabled.
 * Keep this stub so any future re-enablement has a clean hook boundary.
 */
export function useStripeCheckout() {
  return {
    mutate: () => {},
    isPending: false,
    error: null,
    disabled: true,
    message: 'We are currently in development — Payments & Pro plans coming soon.',
  };
}
