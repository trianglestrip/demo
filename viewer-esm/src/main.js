import { config } from './app/config.js';
import { Viewer, createProjectFromConfig, createViewerOptionsFromConfig } from './viewer/index.js';

async function bootstrap() {
  const status = document.getElementById('status');
  try {
    const viewer = new Viewer(
      document.getElementById('canvas'),
      createProjectFromConfig(config),
      createViewerOptionsFromConfig(config)
    );
    window.__viewer = viewer;
    await viewer.ready;
    if (status) {
      status.textContent = `WebGI ESM · ${config.pluginMode} 插件栈`;
    }
  } catch (error) {
    console.error('[viewer-esm] 启动失败:', error);
    if (status) {
      status.textContent = '启动失败，见控制台';
      status.style.background = 'rgba(180, 40, 40, 0.85)';
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
