import { LocalImage } from '@repo/ui/server';
import type { ReactElement } from 'react';
import { expect, test } from 'vitest';
import { Img } from './img';

type Element = ReactElement<{ src?: string; alt?: string }>;

test('an existing file renders LocalImage with its path', () => {
  const element = Img({
    src: '/frameworks/logo-react.svg',
    alt: 'React',
  }) as Element;

  expect(element.type).toBe(LocalImage);
  expect(element.props.src).toBe('/tutorials/frameworks/logo-react.svg');
  expect(element.props.alt).toBe('React');
});

test('a missing file renders a plain img in its place', () => {
  const element = Img({
    src: '/ai-ready-ds-guide/droppy.png',
    alt: 'Droppy DS',
  }) as Element;

  expect(element.type).toBe('img');
  expect(element.props.src).toBe('/tutorials/ai-ready-ds-guide/droppy.png');
  expect(element.props.alt).toBe('Droppy DS');
});

test('remote images are unchanged', () => {
  const element = Img({
    src: 'https://example.com/picture.png',
    alt: 'Picture',
  }) as Element;

  expect(element.type).toBe('img');
  expect(element.props.src).toBe('https://example.com/picture.png');
  expect(element.props.alt).toBe('Picture');
});
