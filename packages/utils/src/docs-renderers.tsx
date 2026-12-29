/**
 * *********************************************
 * ** List of renderers of the documentation  **
 * *********************************************
 *
 **/

export const renderers = [
  { id: "react", title: "React" },
  { id: "vue", title: "Vue" },
  { id: "angular", title: "Angular" },
  { id: "web-components", title: "Web Components" },
  { id: "react-native-web", title: "React Native Web" },
  { id: "ember", title: "Ember" },
  { id: "html", title: "HTML" },
  { id: "svelte", title: "Svelte" },
  { id: "preact", title: "Preact" },
  { id: "qwik", title: "Qwik" },
  { id: "solid", title: "Solid" },
] as const;

/**
 * Renderers whose frameworks export `definePreview`, which CSF 4 needs.
 * Snippets hide `renderer="common"` CSF 4 blocks for all other renderers.
 * Add a renderer here when its frameworks gain `definePreview`.
 */
export const csf4Renderers: readonly (typeof renderers)[number]['id'][] = [
  'react',
  'react-native-web',
  'vue',
  'angular',
  'svelte',
  'web-components',
  'solid',
];
