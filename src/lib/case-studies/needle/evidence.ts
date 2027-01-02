import { mount, unmount } from 'svelte';
import NeedleEvidence from './NeedleEvidence.svelte';

export function mountEvidence(target: HTMLElement) {
  const component = mount(NeedleEvidence, { target });
  return () => { void unmount(component); };
}
