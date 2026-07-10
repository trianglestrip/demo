export const ENVIRONMENT_ASSETS = {
  gem_2: 'assets/gem_2.hdr',
};

export function resolveEnvironmentAsset(environment) {
  return ENVIRONMENT_ASSETS[environment] || environment;
}
