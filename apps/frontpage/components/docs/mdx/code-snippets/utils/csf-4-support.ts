import { csf4Renderers, renderers } from '@repo/utils';
import { tabAliases } from './get-tab-variants';

const csf4TabNames = tabAliases.find((group) => group.includes('CSF 4')) ?? ['CSF 4'];

const decode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

/** True for tab titles such as "CSF 4", "CSF Next 🧪", or "Vite (CSF 4)" */
export const isCsf4Tab = (tabTitle?: string | null) => {
  if (!tabTitle) return false;
  const title = decode(tabTitle);
  return csf4TabNames.some((name) => title.includes(name));
};

/** A null renderer means the preference is not loaded yet, so nothing is hidden */
export const rendererSupportsCsf4 = (renderer: string | null) =>
  !renderer || (csf4Renderers as readonly string[]).includes(renderer);

export const getCsf4UnsupportedMessage = (renderer: string | null) => {
  const title = renderers.find((r) => r.id === renderer)?.title ?? renderer ?? '';
  return `This example uses CSF 4, which ${title} does not support. Use CSF 3 instead.`;
};
