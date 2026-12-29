/**
 * Guide themes that cannot be expressed as a single colour. A guide opts in by
 * naming one of these as its `themeGradientName`; its `themeColor` stays the
 * solid fallback.
 */
export const guideGradients = {
  // Deep orange into raspberry: Storybook's coral and pink, each one step
  // deeper to carry white text. No gold stop, which would read brown in the
  // top corner.
  sunrise: 'linear-gradient(135deg, #EA580C 0%, #DB2777 100%)',
  // Dark alternative: pink and blue blobs in the corners over a navy base, in
  // the spirit of storybook.js.org's AI hero.
  aiAurora: [
    'radial-gradient(80% 60% at 105% -5%, rgba(255, 71, 133, 0.55), transparent 75%)',
    'radial-gradient(80% 60% at -5% 105%, rgba(31, 133, 252, 0.6), transparent 75%)',
    'radial-gradient(60% 50% at 70% 85%, rgba(252, 81, 31, 0.25), transparent 75%)',
    'linear-gradient(160deg, #0B1630 0%, #1A1440 60%, #241046 100%)',
  ].join(', '),
};

/**
 * The CSS background for a guide: the gradient named by `themeGradientName`
 * when there is one, otherwise the solid `themeColor`. An unknown name falls
 * back to the colour.
 */
export function getThemeBackground({
  themeColor,
  themeGradientName,
}: {
  themeColor: string;
  themeGradientName?: string | null;
}): string {
  return themeGradientName && isGradientName(themeGradientName)
    ? guideGradients[themeGradientName]
    : themeColor;
}

const isGradientName = (name: string): name is keyof typeof guideGradients =>
  Object.prototype.hasOwnProperty.call(guideGradients, name);
