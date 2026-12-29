import { describe, expect, it } from 'vitest';
import { resolveActiveTab } from './get-active-tab';

const tab = (id: string) => ({ id, title: id });
const csf4AndCsf3 = [tab('CSF 4'), tab('CSF 3')];
const csf3Only = [tab('CSF 3')];

describe('resolveActiveTab', () => {
  it('returns null when there are no tabs', () => {
    expect(resolveActiveTab({ tabs: undefined, activeTab: 'CSF 4', preferences: [] })).toBeNull();
    expect(resolveActiveTab({ tabs: [], activeTab: 'CSF 4', preferences: [] })).toBeNull();
  });

  it('keeps the current tab when it is available', () => {
    expect(resolveActiveTab({ tabs: csf4AndCsf3, activeTab: 'CSF 3', preferences: [] })).toBe('CSF 3');
  });

  it('falls back to the first tab when the current tab is no longer available', () => {
    expect(resolveActiveTab({ tabs: csf3Only, activeTab: 'CSF 4', preferences: [] })).toBe('CSF 3');
    expect(
      resolveActiveTab({ tabs: [tab('Preview'), tab('Layout component')], activeTab: 'CSF 4', preferences: [] }),
    ).toBe('Preview');
  });

  it('falls back to the first tab when the remembered tab is not available', () => {
    expect(resolveActiveTab({ tabs: csf3Only, activeTab: 'CSF 4', preferences: ['CSF 4'] })).toBe('CSF 3');
  });

  it('prefers a remembered tab over the current tab', () => {
    expect(resolveActiveTab({ tabs: csf4AndCsf3, activeTab: 'CSF 3', preferences: ['CSF 4'] })).toBe('CSF 4');
  });

  it('restores the remembered tab when it becomes available again', () => {
    // Svelte (CSF 4) → Preact (CSF 3 only) → Svelte
    expect(resolveActiveTab({ tabs: csf3Only, activeTab: 'CSF 4', preferences: ['CSF 4'] })).toBe('CSF 3');
    expect(resolveActiveTab({ tabs: csf4AndCsf3, activeTab: 'CSF 3', preferences: ['CSF 4'] })).toBe('CSF 4');
  });

  it('matches a remembered tab by alias', () => {
    expect(
      resolveActiveTab({ tabs: [tab('CSF Next 🧪'), tab('CSF 3')], activeTab: null, preferences: ['CSF 4'] }),
    ).toBe('CSF Next 🧪');
  });
});
