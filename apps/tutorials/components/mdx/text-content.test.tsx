import { mdxComponents } from '@repo/ui';
import { expect, test } from 'vitest';
import { textContent } from './text-content';

test('joins nested text and inline code', () => {
  expect(
    textContent(
      <p>
        Run <code>pnpm exec storybook</code> now.
      </p>,
    ),
  ).toBe('Run pnpm exec storybook now.');
});

test('collapses whitespace across paragraphs', () => {
  expect(
    textContent(
      <>
        <p>One</p>
        {'\n\n'}
        <p>Two</p>
      </>,
    ),
  ).toBe('One Two');
});

test('ignores booleans, null and numbers render as text', () => {
  expect(
    textContent(
      <p>
        {null}
        {false}
        {3} items
      </p>,
    ),
  ).toBe('3 items');
});

test('keeps adjacent blocks apart', () => {
  expect(
    textContent([
      <mdxComponents.p key="1">One</mdxComponents.p>,
      <mdxComponents.ul key="2">
        <mdxComponents.li>Two</mdxComponents.li>
        <mdxComponents.li>
          <code>three</code>.
        </mdxComponents.li>
      </mdxComponents.ul>,
    ]),
  ).toBe('One Two three.');
});
