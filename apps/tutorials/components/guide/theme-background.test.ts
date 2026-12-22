import { expect, test } from 'vitest';
import { getThemeBackground, guideGradients } from './theme-background';

test('uses the named gradient', () => {
  expect(
    getThemeBackground({ themeColor: '#EA580C', themeGradientName: 'sunrise' }),
  ).toBe(guideGradients.sunrise);
});
test('falls back to the colour for an unknown name', () => {
  expect(
    getThemeBackground({ themeColor: '#6F2CAC', themeGradientName: 'nope' }),
  ).toBe('#6F2CAC');
});
test('uses the colour when no gradient is named', () => {
  expect(getThemeBackground({ themeColor: '#6F2CAC' })).toBe('#6F2CAC');
});
test('ignores names inherited from Object.prototype', () => {
  expect(
    getThemeBackground({
      themeColor: '#6F2CAC',
      themeGradientName: 'toString',
    }),
  ).toBe('#6F2CAC');
});
