const frameworkNames: Record<string, string> = {
  html: 'HTML',
  'react-native': 'React Native',
  universal: 'All frameworks',
  'web-components': 'Web Components',
};

/** Logos that are not at `public/frameworks/logo-<framework>.svg` */
const frameworkLogos: Record<string, string> = {
  universal: '/icon-storybook.png',
};

/**
 * How a framework's directory name is written in prose, e.g. "React Native".
 * `universal` is the directory of a guide that applies to every framework.
 */
export function getFrameworkName(framework: string): string {
  return (
    frameworkNames[framework] ??
    `${framework.charAt(0).toUpperCase()}${framework.slice(1)}`
  );
}

/** Root-relative path of the framework's logo under `public/`, without the base path */
export function getFrameworkLogo(framework: string): string {
  return frameworkLogos[framework] ?? `/frameworks/logo-${framework}.svg`;
}
