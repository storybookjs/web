import { Video as VideoElement } from '@repo/ui';
import { withBasePath } from '../../lib/base-path';

interface VideoProps {
  /** Root-relative URL of an MP4 file under `public/` */
  src: string;
}

/** A screen recording in tutorial content, served under the base path */
export function Video({ src }: VideoProps) {
  return <VideoElement className="mb-6" src={withBasePath(src)} />;
}
