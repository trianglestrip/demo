export function createProjectFromConfig(config) {
  return {
    modelUrl: config.model,
    environment: config.environment,
    basePath: config.basePath || '',
  };
}

export function normalizeProject(project = {}) {
  return {
    modelUrl: project.modelUrl || project.model || '',
    environment: project.environment || 'gem_2',
    basePath: project.basePath || '',
  };
}

export function isStandaloneProject(project) {
  return !!project.modelUrl && !project.basePath;
}
