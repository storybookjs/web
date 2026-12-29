interface VideoProps {
  /** URL of an MP4 file */
  src: string;
  className?: string;
  /** Shows the player's controls; the video then plays once instead of looping */
  controls?: boolean;
}

/**
 * A silent, autoplaying video, as used for short screen recordings. It loops,
 * unless it has controls.
 */
export function Video({ src, className, controls = false }: VideoProps) {
  return (
    <video
      autoPlay
      className={className}
      controls={controls}
      loop={!controls}
      muted
      playsInline
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
