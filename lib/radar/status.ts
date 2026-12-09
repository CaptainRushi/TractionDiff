export type SignalStatus = 'new' | 'copied' | 'replied' | 'dismissed';

// docs/04: new → copied|replied|dismissed, copied → replied|dismissed.
const TRANSITIONS: Record<SignalStatus, SignalStatus[]> = {
  new: ['copied', 'replied', 'dismissed'],
  copied: ['replied', 'dismissed'],
  replied: [],
  dismissed: [],
};

export function canTransition(from: SignalStatus, to: SignalStatus): boolean {
  return TRANSITIONS[from].includes(to);
}
