interface VideoProps {
  /** URL of an MP4 file */
  src: string;
  className?: string;
}

/** A silent, looping, autoplaying video, as used for short screen recordings. */
export function Video({ src, className }: VideoProps) {
  return (
    <video autoPlay className={className} loop muted playsInline>
      <source src={src} type="video/mp4" />
    </video>
  );
}
