export type FireButtonOptions = {
  sound?: boolean;
  volume?: number;
  respectReducedMotion?: boolean;
};

export type FireButtonHandle = {
  running: boolean;
  destroy: () => void;
  readonly sound: boolean;
  setSound: (on: boolean) => void;
  onSound: (listener: (on: boolean) => void) => () => void;
};

export function ignite(
  element: HTMLElement,
  options?: FireButtonOptions,
): FireButtonHandle;

export function createFireSound(
  context: AudioContext,
  volume?: number,
): unknown;
