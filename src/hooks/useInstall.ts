import { useSyncExternalStore } from 'react';
import { getInstallSnapshot, promptInstall, subscribeInstall } from '../lib/pwaInstall';

export function useInstall() {
  const state = useSyncExternalStore(subscribeInstall, getInstallSnapshot);
  return { ...state, install: promptInstall };
}