/// <reference types="vite/client" />
import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import sample from './__fixtures__/sample.mp4?url';
import { Video } from './video';

const meta = preview.meta({
  title: 'MDX/Video',
  component: Video,
  parameters: { layout: 'padded' },
  args: { src: sample },
});

export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const video = canvasElement.querySelector('video');
    await expect(video).not.toBeNull();
    await expect(video?.autoplay).toBe(true);
    await expect(video?.loop).toBe(true);
    await expect(video?.muted).toBe(true);
    await expect(video?.playsInline).toBe(true);
    await expect(video).toHaveAttribute('loop');
    await expect(video).not.toHaveAttribute('controls');
    const source = video?.querySelector('source');
    await expect(source?.getAttribute('type')).toBe('video/mp4');
    await expect(source?.getAttribute('src')).toBe(sample);
  },
});

export const WithControls = meta.story({
  args: { controls: true },
  play: async ({ canvasElement }) => {
    const video = canvasElement.querySelector('video');
    await expect(video).toHaveAttribute('controls');
    await expect(video).not.toHaveAttribute('loop');
    await expect(video?.autoplay).toBe(true);
    await expect(video?.muted).toBe(true);
    await expect(video?.playsInline).toBe(true);
  },
});

export const WithClassName = meta.story({
  args: { className: 'ui-mb-6 ui-rounded-lg' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('video')).toHaveClass(
      'ui-mb-6',
      'ui-rounded-lg',
    );
  },
});
