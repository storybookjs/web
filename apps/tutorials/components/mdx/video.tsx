import { Video as VideoElement } from '@repo/ui';
import { withBasePath } from '../../lib/base-path';

interface VideoProps {
  /** Root-relative URL of an MP4 file under `public/` */
  src: string;
  /** Width in pixels the video is shown at, centred; it shrinks to fit narrower screens */
  width?: number;
  /** Shows the player's controls; the video then plays once instead of looping */
  controls?: boolean;
}

/** A screen recording in tutorial content, served under the base path */
export function Video({ src, width, controls }: VideoProps) {
  if (width === undefined) {
    return (
      <VideoElement
        className="mb-6"
        controls={controls}
        src={withBasePath(src)}
      />
    );
  }

  return (
    <div className="mx-auto mb-6" style={{ maxWidth: width }}>
      <VideoElement
        className="w-full"
        controls={controls}
        src={withBasePath(src)}
      />
    </div>
  );
}
