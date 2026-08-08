/**
 * reverse-viewer debug UI — 后处理参数 + 点击 mesh 编辑材质
 */
import { Raycaster, Vector2, Color } from './viewer-readable.mjs';

const PLUGIN_TOGGLES = [
  { name: 'Bloom', label: 'Bloom' },
  { name: 'SSReflection', label: 'SSR 反射' },
  { name: 'SSAO', label: 'SSAO 环境遮蔽' },
  { name: 'Tonemap', label: 'Tonemap 色调映射' },
  { name: 'Progressive', label: 'Progressive 渐进' },
  { name: 'ChromaticAberration', label: '色差' },
  { name: 'Vignette', label: '暗角' },
  { name: 'FilmicGrain', label: '胶片颗粒' },
  { name: 'GammaCorrection', label: 'Gamma 校正' },
  { name: 'DepthOfField', label: '景深' },
  { name: 'SSGI', label: 'SSGI' },
  { name: 'SSContactShadows', label: '接触阴影' },
  { name: 'SSBevelPlugin', label: 'SSBevel' },
  { name: 'Ground', label: 'Ground 地面' },
  { name: 'CameraViews', label: '相机环视' },
  { name: 'Diamond', label: 'Diamond 钻石' },
];

const MATERIAL_PROPS = [
  { key: 'color', type: 'color', label: '颜色' },
  { key: 'roughness', type: 'slider', min: 0, max: 1, step: 0.01, label: '粗糙度' },
  { key: 'metalness', type: 'slider', min: 0, max: 1, step: 0.01, label: '金属度' },
  { key: 'transmission', type: 'slider', min: 0, max: 1, step: 0.01, label: '透射' },
  { key: 'envMapIntensity', type: 'slider', min: 0, max: 10, step: 0.1, label: '环境强度' },
  { key: 'opacity', type: 'slider', min: 0, max: 1, step: 0.01, label: '不透明度' },
  { key: 'ior', type: 'slider', min: 1, max: 3, step: 0.01, label: '折射率' },
  { key: 'thickness', type: 'slider', min: 0, max: 2, step: 0.01, label: '厚度' },
  { key: 'reflectivity', type: 'slider', min: 0, max: 1, step: 0.01, label: '反射率' },
  { key: 'gammaFactor', type: 'slider', min: 0, max: 10, step: 0.1, label: '色散系数' },
  { key: 'absorptionFactor', type: 'slider', min: 0, max: 1, step: 0.01, label: '吸收系数' },
  { key: 'rIndexDelta', type: 'slider', min: -0.1, max: 0.1, step: 0.001, label: '折射率差' },
  { key: 'side', type: 'select', options: [[0, 'Front 正面'], [1, 'Back 背面'], [2, 'Double 双面']], label: '面' },
  { key: 'depthWrite', type: 'checkbox', label: '深度写入' },
  { key: 'transparent', type: 'checkbox', label: '透明' },
];

export function createDebugUI(viewer) {
  const panel = document.createElement('div');
  panel.id = 'debugPanel';
  panel.innerHTML = `
    <style>
      #debugPanel {
        position: fixed; top: 0; right: 0; width: 300px; height: 100%;
        background: rgba(20,20,24,0.92); color: #ddd; font: 12px/1.5 system-ui;
        overflow-y: auto; z-index: 1000; border-left: 1px solid #333; padding: 10px 12px;
        box-sizing: border-box;
      }
      #debugPanel h3 { margin: 12px 0 6px; font-size: 12px; color: #8cf; border-bottom: 1px solid #333; padding-bottom: 4px; }
      #debugPanel .row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 4px 0; }
      #debugPanel .row label { flex: 0 0 auto; }
      #debugPanel .row input[type=range] { flex: 1; }
      #debugPanel .row input[type=color] { width: 36px; height: 22px; border: 0; background: none; }
      #debugPanel .row input[type=checkbox] { width: 16px; height: 16px; }
      #debugPanel .val { width: 46px; text-align: right; color: #9cf; font-variant-numeric: tabular-nums; }
      #debugPanel .sel { background: rgba(255,255,255,0.08); border: 1px solid #444; color: #ddd; }
      #debugPanel .meshTitle { font-size: 12px; font-weight: 600; color: #fc8; word-break: break-all; }
      #debugPanel .hint { color: #888; font-size: 11px; }
      #debugPanel button { background:#2a2f3a; color:#ddd; border:1px solid #444; border-radius:4px; padding:2px 8px; cursor:pointer; }
    </style>
    <div class="meshTitle" id="dbgMeshTitle">点击场景中的 mesh 查看材质参数</div>
    <h3>后处理 / 配置</h3>
    <div id="dbgPlugins"></div>
    <h3>材质参数 <button id="dbgHighlight">高亮</button></h3>
    <div id="dbgMat"></div>
  `;
  document.body.appendChild(panel);

  const el = (id) => document.getElementById(id);
  const pluginBox = el('dbgPlugins');
  const matBox = el('dbgMat');

  let selectedMesh = null;
  let highlightMesh = null;

  const setDirty = () => { try { viewer.setDirty(); } catch (e) {} };

  // ---- 后处理插件控制 ----
  for (const def of PLUGIN_TOGGLES) {
    const p = viewer.getPluginByType?.(def.name);
    if (!p) continue;
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `<label>${def.label}</label><input type="checkbox">`;
    const cb = row.querySelector('input');
    cb.checked = !!p.enabled && p.enabled !== false;
    cb.addEventListener('change', () => {
      if ('enabled' in p) p.enabled = cb.checked;
      else if ('_enabledTemp' in p) p._enabledTemp = cb.checked;
      setDirty();
    });
    pluginBox.appendChild(row);
  }

  // Bloom 强度
  const bloom = viewer.getPluginByType?.('Bloom');
  if (bloom) {
    const mat = bloom.material || bloom.pass?.passObject?.material;
    if (mat && mat.uniforms) {
      for (const key of ['intensity', 'weight']) {
        if (!(key in mat.uniforms)) continue;
        const row = document.createElement('div');
        row.className = 'row';
        row.innerHTML = `<label>Bloom.${key}</label><input type="range" min="0" max="3" step="0.01"><span class="val"></span>`;
        const range = row.querySelector('input');
        range.value = mat.uniforms[key].value;
        row.querySelector('.val').textContent = (+range.value).toFixed(2);
        range.addEventListener('input', () => {
          mat.uniforms[key].value = +range.value;
          row.querySelector('.val').textContent = (+range.value).toFixed(2);
          setDirty();
        });
        pluginBox.appendChild(row);
      }
    }
  }

  // Tonemap：renderer.toneMapping 类型 + 曝光
  const tonemap = viewer.getPluginByType?.('Tonemap');
  if (tonemap) {
    const r = viewer.renderer?.rendererObject || viewer._renderer?._renderer;
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `<label>tonemapping</label><select class="sel"><option value="0">No</option><option value="1">Linear</option><option value="2">Reinhard</option><option value="3">Cineon</option><option value="4">ACES</option><option value="5">AgX</option><option value="6">Uncharted</option></select>`;
    const sel = row.querySelector('select');
    sel.value = String(r?.toneMapping ?? 0);
    sel.addEventListener('change', () => {
      if (r) { r.toneMapping = +sel.value; setDirty(); }
    });
    pluginBox.appendChild(row);
    const exRow = document.createElement('div');
    exRow.className = 'row';
    exRow.innerHTML = `<label>exposure</label><input type="range" min="0" max="5" step="0.05"><span class="val"></span>`;
    const ex = exRow.querySelector('input');
    ex.value = r?.toneMappingExposure ?? 1;
    exRow.querySelector('.val').textContent = (+ex.value).toFixed(2);
    ex.addEventListener('input', () => {
      if (r) r.toneMappingExposure = +ex.value;
      exRow.querySelector('.val').textContent = (+ex.value).toFixed(2);
      setDirty();
    });
    pluginBox.appendChild(exRow);
  }

  // Ground 细化
  const ground = viewer.getPluginByType?.('Ground');
  if (ground) {
    const extra = [
      ['groundReflection', '_oc_groundReflection', 'checkbox', null],
      ['size', '_oc_size', 'range', [1, 30, 0.5]],
      ['yOffset', '_oc_yOffset', 'range', [-2, 2, 0.05]],
      ['bakedShadows', '_oc_bakedShadows', 'checkbox', null],
    ];
    for (const [label, key, type, cfg] of extra) {
      if (!(key in ground)) continue;
      const row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = type === 'checkbox'
        ? `<label>Ground.${label}</label><input type="checkbox">`
        : `<label>Ground.${label}</label><input type="range" min="${cfg[0]}" max="${cfg[1]}" step="${cfg[2]}"><span class="val"></span>`;
      const input = row.querySelector('input');
      if (type === 'checkbox') {
        input.checked = !!ground[key];
        input.addEventListener('change', () => { ground[key] = input.checked; setDirty(); });
      } else {
        input.value = ground[key];
        row.querySelector('.val').textContent = (+input.value).toFixed(2);
        input.addEventListener('input', () => { ground[key] = +input.value; row.querySelector('.val').textContent = (+input.value).toFixed(2); setDirty(); });
      }
      pluginBox.appendChild(row);
    }
  }

  // ---- 点击拾取 mesh ----
  const raycaster = new Raycaster();
  const ndc = new Vector2();
  let downX = 0, downY = 0;

  const canvas = document.querySelector('canvas');
  canvas.addEventListener('pointerdown', (e) => { downX = e.clientX; downY = e.clientY; });
  canvas.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return; // 拖动不算点击
    pick(e);
  });

  function pick(e) {
    const cam = viewer.scene?.activeCamera?.cameraObject;
    const scene = viewer.scene?.modelObject || viewer.scene?.scene;
    if (!cam || !scene) return;
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, cam);
    const meshes = [];
    scene.traverse((o) => { if (o.isMesh) meshes.push(o); });
    const hits = raycaster.intersectObjects(meshes, false);
    const hit = hits[0]?.object;
    if (hit) selectMesh(hit);
  }

  function selectMesh(mesh) {
    selectedMesh = mesh;
    const mat = mesh.material;
    el('dbgMeshTitle').textContent = `${mesh.name || 'mesh'} · ${mat?.type || '?'} (${mesh.uuid.slice(0,8)})`;
    el('dbgHighlight').style.display = '';
    renderMaterialPanel(mat);
    setDirty();
  }

  function renderMaterialPanel(mat) {
    matBox.innerHTML = '';
    if (!mat) { matBox.innerHTML = '<div class="hint">无材质</div>'; return; }
    for (const def of MATERIAL_PROPS) {
      const obj = mat.materialObject ?? mat;
      if (!(def.key in obj)) continue;
      const row = document.createElement('div');
      row.className = 'row';
      let input;
      if (def.type === 'color') {
        row.innerHTML = `<label>${def.label}</label><input type="color">`;
        input = row.querySelector('input');
        const c = obj[def.key];
        if (c && typeof c.getHexString === 'function') input.value = '#' + c.getHexString();
        input.addEventListener('input', () => {
          const nc = obj[def.key] && obj[def.key].clone ? obj[def.key].clone() : new Color();
          nc.set(input.value);
          obj[def.key] = nc;
          setDirty();
        });
      } else if (def.type === 'checkbox') {
        row.innerHTML = `<label>${def.label}</label><input type="checkbox">`;
        input = row.querySelector('input');
        input.checked = !!obj[def.key];
        input.addEventListener('change', () => { obj[def.key] = input.checked; setDirty(); });
      } else if (def.type === 'select') {
        row.innerHTML = `<label>${def.label}</label><select class="sel">${def.options.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>`;
        input = row.querySelector('select');
        input.value = String(obj[def.key]);
        input.addEventListener('change', () => { obj[def.key] = +input.value; setDirty(); });
      } else {
        row.innerHTML = `<label>${def.label}</label><input type="range" min="${def.min}" max="${def.max}" step="${def.step}"><span class="val"></span>`;
        input = row.querySelector('input');
        input.value = obj[def.key];
        row.querySelector('.val').textContent = (+input.value).toFixed(def.step < 0.01 ? 3 : 2);
        input.addEventListener('input', () => {
          obj[def.key] = +input.value;
          row.querySelector('.val').textContent = (+input.value).toFixed(def.step < 0.01 ? 3 : 2);
          setDirty();
        });
      }
      matBox.appendChild(row);
    }
    if (!matBox.children.length) matBox.innerHTML = '<div class="hint">此材质无可调基础参数</div>';
  }

  // 导出材质参数 JSON
  el('dbgHighlight').addEventListener('click', () => {
    if (!selectedMesh) return;
    const mat = selectedMesh.material;
    const obj = mat?.materialObject ?? mat;
    if (!obj) return;
    const out = {};
    for (const def of MATERIAL_PROPS) {
      if (!(def.key in obj)) continue;
      const val = obj[def.key];
      if (def.key === 'color' && val && typeof val.getHexString === 'function') out[def.key] = '#' + val.getHexString();
      else if (typeof val === 'number') out[def.key] = Math.round(val * 10000) / 10000;
      else out[def.key] = val;
    }
    const json = JSON.stringify(out, null, 2);
    console.log('[material]', selectedMesh.name, json);
    try { navigator.clipboard?.writeText(json); } catch (e) {}
  });

  window.__dbgUI = { selectMesh };
  return { selectMesh };
}
