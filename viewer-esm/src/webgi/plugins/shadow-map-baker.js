import { BasicShadowMap, Layers, NormalBlending, NoColorSpace, RGBAFormat, ShaderChunk, UnsignedByteType, Vector2, Vector3 } from '../three.js';
import { SimpleEventDispatcher } from '../core/plugin-base.js';
import { deserializeObject } from '../core/serialization.js';
import { FSShadowMaterial } from '../materials/fs-shadow-material.js';
import { ShaderMaterial2 } from '../materials/shader-materials.js';
import { shaderReplaceString } from '../materials/shader-utils.js';
import { defaultVertex, seperableShadowBlur } from '../rendering/pp-shaders.js';
import { setThreeRendererMode } from '../rendering/renderer-mode.js';
import { RandomizedDirectionalLight } from './randomized-directional-light.js';

export class ShadowMapBaker extends SimpleEventDispatcher {
  get attachedMesh() {
    return this._attachedMesh;
  }
  set attachedMesh(mesh) {
    if (this._attachedMesh !== mesh) {
      if (this._attachedMesh) this.cleanupMaterial();
      this._attachedMesh = mesh;
      if (this._attachedMesh) this._updateMaterial();
    }
  }
  get target() {
    return this._target;
  }
  get light() {
    return this._light;
  }

  constructor(viewer) {
    super();
    this.enabled = true;
    this._lightLayer = 5;
    this._frameNumber = 0;
    // Use one deterministic sample. Accumulating randomized light positions
    // makes the ground shadow visibly change during the initial render.
    this.maxFrameNumber = 1;
    this.smoothShadow = true;
    this.shadowMapType = BasicShadowMap;
    this.groundMapMode = 'aoMap';
    this.alphaVignette = true;
    this.alphaVignetteAxis = 'xy';
    this.shadowAutoUpdate = true;
    this._bakeCounter = 0;
    this.maxBakeCount = Infinity;
    this.materialExtension = {
      parsFragmentSnippet: () => `
        uniform float transitionOpacity;
        `,
      extraUniforms: {
        transitionOpacity: { value: 0.25 },
      },
      shaderExtender: (shader, material, renderer) => {
        if (this.groundMapMode === 'aoMap') {
          shader.fragmentShader = shaderReplaceString(shader.fragmentShader, '#include <aomap_fragment>',
            shaderReplaceString(ShaderChunk.aomap_fragment,
              'float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;',
              'float ambientOcclusion = ( mix(1., unpackRGBAToDepth(texture2D( aoMap, vAoMapUv ) ), transitionOpacity) - 1.0) * aoMapIntensity + 1.0;'));
        } else if (this.groundMapMode === 'map') {
          shader.fragmentShader = shaderReplaceString(shader.fragmentShader, '#include <map_fragment>',
            shaderReplaceString(ShaderChunk.map_fragment,
              'diffuseColor *= sampledDiffuseColor',
              'float groundShadow = mix(1., unpackRGBAToDepth(sampledDiffuseColor), transitionOpacity); diffuseColor.rgb *= groundShadow; diffuseColor.a *= max(0., 1.-groundShadow) * transitionOpacity;'));
        } else if (this.groundMapMode === 'alphaMap') {
          shader.fragmentShader = shaderReplaceString(shader.fragmentShader, '#include <alphamap_fragment>',
            shaderReplaceString(ShaderChunk.alphamap_fragment,
              'texture2D( alphaMap, vAlphaMapUv ).g',
              '1. - unpackRGBAToDepth( texture2D( alphaMap, vAlphaMapUv ) )', { replaceAll: true }));
        }
        shader.fragmentShader = shaderReplaceString(shader.fragmentShader, '#include <opaque_fragment>',
          `#include <opaque_fragment>
              #ifndef OPAQUE
                  #ifdef USE_AOMAP
                      #if NUM_DIR_LIGHT_SHADOWS > 0
                          // TODO find a better solution
                          float alphaMod = length(reflectedLight.directDiffuse)*4./float(NUM_DIR_LIGHT_SHADOWS);
                      #else
                          float alphaMod = 1.;
                      #endif
                      float t1 = 1. - ambientOcclusion;
                      float t2 = max(1. - alphaMod, 0.);
                      float t = t1 + t2;
                      gl_FragColor.a *= max(t, 0.);
                  #endif
              #endif
          `);
        if (this.alphaVignette && renderer.capabilities?.isWebGL2) {
          shader.defines.USE_UV = '';
          shader.fragmentShader = shaderReplaceString(shader.fragmentShader, '#include <opaque_fragment>',
            `#include <opaque_fragment>
                  #ifndef OPAQUE
                  float weight = 0.;
                  #ifdef USE_UV // why are we checking for this? this is always supposed to be true
                  weight = 2.*abs(length(0.5 - vUv.${this.alphaVignetteAxis}));
                  #endif
                  #if defined(USE_LIGHTMAP) || defined(USE_AOMAP)
                  weight = 2.*abs(length(0.5 - vAoMapUv.${this.alphaVignetteAxis}));
                  #endif
                  weight = min(1., max(0., weight))-0.5;
                  weight = min(1., max(0., 1.0-2.*weight));
                  weight = pow(weight, 1.5);
                  gl_FragColor.a *= weight;
                  gl_FragColor = saturate(gl_FragColor);
                  #endif
                  `);
        }
      },
      computeCacheKey: () => this.groundMapMode + '.' + this.alphaVignette + '.' + this.alphaVignetteAxis,
      onObjectRender: (_renderer, object) => {
        if (object.materialObject.userData.gMapMode !== this.groundMapMode) {
          object.materialObject.userData.gMapMode = this.groundMapMode;
          object.materialObject.needsUpdate = true;
        }
      },
      isCompatible: (material) => material.isMeshStandardMaterial2,
    };
    this._viewer = viewer;

    const light = new RandomizedDirectionalLight(16777215, 10, {
      near: 1.5,
      far: 20,
      bias: 0,
      frustumSize: 4,
      width: 1024,
      height: 1024,
      enabled: true,
      radius: 10,
      normalBias: 0,
    }, {
      direction: new Vector3(0.2, 1, 0.2).normalize(),
      spread: 0.9,
      focus: 1,
      distanceScale: 20,
      minDistanceScale: new Vector3(10, 10, 10),
      normalDirection: new Vector3(0, 1, 0),
    });
    light.shadow.camera.updateProjectionMatrix();
    light.layers.disableAll();
    light.layers.set(this._lightLayer);
    this._light = light;
    viewer.scene.addLight(this._light, { addToRoot: true });
    this._shadowMat = new FSShadowMaterial({
      color: '#ffffff',
      toneMapped: false,
      depthWrite: false,
      depthTest: false,
      premultipliedAlpha: false,
      opacity: 1,
      transparent: false,
      blending: NormalBlending,
    });
    this._shadowBlurMat = new ShaderMaterial2({
      uniforms: {
        colorTexture: { value: null },
        step: { value: 8 },
        size: { value: new Vector2(0.5, 0.5) },
        direction: { value: new Vector2(0.5, 0.5) },
      },
      vertexShader: defaultVertex,
      fragmentShader: seperableShadowBlur,
    });
  }

  dispose() {
    this._shadowMat.dispose();
    this._target = undefined;
    this.reset();
  }

  cleanupMaterial() {
    this._updateMaterial(true);
  }

  _groundMapModeChanged() {
    if (this._attachedMesh) {
      this.cleanupMaterial();
      this._updateMaterial();
      if (this.groundMapMode === 'alphaMap') this._attachedMesh.material.transparent = true;
      else this._attachedMesh.material.transparent = false;
    }
    this.reset();
  }

  _alphaVignetteChanged() {
    this.materialExtension?.setDirty?.();
    this._viewer?.setDirty();
  }

  fromJSON(data, meta) {
    deserializeObject(data, this, true, meta);
    this.reset();
    return this;
  }

  reset() {
    this._frameNumber = 0;
  }

  get frameNumber() {
    return this._frameNumber;
  }

  autoUpdateShadow() {
    if (!this.shadowAutoUpdate || this._bakeCounter >= this.maxBakeCount || !this.updateShadow()) return false;
    if (this._frameNumber === this.maxFrameNumber) {
      this.dispatchEvent({ type: 'shadowBaked', bakeCount: ++this._bakeCounter });
    } else if (this._frameNumber > 0 && this._frameNumber < this.maxFrameNumber) {
      this.dispatchEvent({ type: 'shadowBaking', progress: this._frameNumber / this.maxFrameNumber, bakeCount: this._bakeCounter });
    }
    return false;
  }

  updateShadow() {
    if (!this.enabled) return false;
    const mesh = this._attachedMesh;
    if (!mesh) return false;
    if (this._frameNumber >= this.maxFrameNumber) return false;
    ++this._frameNumber;

    const size = 1024;
    if (!this._target) {
      this._target = this._viewer.renderer.createTarget({
        type: UnsignedByteType,
        depthBuffer: false,
        size: new Vector2(size, size),
        sizeMultiplier: undefined,
        colorSpace: NoColorSpace,
        format: RGBAFormat,
      });
    }

    if (this._frameNumber < 3) this._light.randomizePosition(0, 1, 0);
    else this._light.randomizePosition(this._frameNumber);

    mesh.castShadow = false;

    const rendererObject = this._viewer.renderer.rendererObject;
    const shadowMap = rendererObject.shadowMap;
    const shadowMapType = shadowMap.type;
    const needsUpdate = shadowMap.needsUpdate;
    const autoUpdate = shadowMap.autoUpdate;
    shadowMap.type = this.shadowMapType;
    shadowMap.needsUpdate = true;
    shadowMap.autoUpdate = false;

    const scene = this._viewer.scene;
    const hiddenLayers = new Layers();
    hiddenLayers.disableAll();
    scene.modelObject.traverse((object) => {
      if (object.isLight && object !== this._light.lightObject) {
        object.userData.__gp_layers = object.layers;
        object.layers = hiddenLayers;
      }
    });

    const camera = scene.activeCamera.cameraObject;
    if (camera.layers.mask & 1 << this._lightLayer) throw 'Camera can render pseudo directional light, check layers';
    camera.layers.enable(this._lightLayer);
    mesh.layers.disable(this._lightLayer);
    setThreeRendererMode(rendererObject, {
      shadowMapRender: true,
      backgroundRender: false,
      sceneRender: false,
    }, () => this._viewer.renderer.renderScene(scene));
    camera.layers.disable(this._lightLayer);

    const cameraLayersMask = camera.layers.mask;
    camera.layers.set(this._lightLayer);
    mesh.layers.enable(this._lightLayer);

    const tempTarget = this._viewer.renderer.getTempTarget({
      type: UnsignedByteType,
      depthBuffer: false,
      size: new Vector2(size, size),
      colorSpace: NoColorSpace,
      format: RGBAFormat,
    });
    const tempColorSpace = tempTarget.texture.colorSpace;
    tempTarget.texture.colorSpace = NoColorSpace;
    this._viewer.renderer.blit(this._target.texture, tempTarget, { clear: true });

    {
      const meshMaterial = mesh.material;
      const frustumCulled = mesh.frustumCulled;
      const currentRenderTarget = rendererObject.getRenderTarget();
      const activeCubeFace = rendererObject.getActiveCubeFace();
      const activeMipmapLevel = rendererObject.getActiveMipmapLevel();
      mesh.material = this._shadowMat;
      mesh.frustumCulled = false;
      rendererObject.setRenderTarget(this._target);
      const blend = false;
      this._shadowMat.opacity = blend ? 1 / this.maxFrameNumber : Math.max(1 / this.maxFrameNumber, 1 / this._frameNumber);
      this._shadowMat.lastFrameTexture = tempTarget.texture;
      this._shadowMat.needsUpdate = true;
      setThreeRendererMode(rendererObject, {
        shadowMapRender: false,
        backgroundRender: false,
        opaqueRender: true,
        transparentRender: false,
        transmissionRender: false,
      }, () => this._viewer.renderer.renderScene(scene));
      rendererObject.setRenderTarget(currentRenderTarget, activeCubeFace, activeMipmapLevel);
      mesh.frustumCulled = frustumCulled;
      mesh.material = meshMaterial;
      if (this.smoothShadow) this._applySmoothFilter(this._target, tempTarget);
    }

    tempTarget.texture.colorSpace = tempColorSpace;
    this._viewer.renderer.releaseTempTarget(tempTarget);
    mesh.layers.disable(this._lightLayer);
    camera.layers.mask = cameraLayersMask;
    scene.modelObject.traverse((object) => {
      if (object.isLight && object !== this._light.lightObject) {
        object.layers = object.userData.__gp_layers;
        delete object.userData.__gp_layers;
      }
    });
    shadowMap.type = shadowMapType;
    shadowMap.needsUpdate = needsUpdate;
    shadowMap.autoUpdate = autoUpdate;
    mesh.castShadow = true;
    if (this._frameNumber < 3 || (this._frameNumber > Math.min(100, this.maxFrameNumber) && this._frameNumber % 4 === 0)) {
      this._updateMaterial();
      this._viewer.setDirty();
      mesh.dispatchEvent({ type: 'materialUpdate' });
    }
    return true;
  }

  _updateMaterial(cleanup = false) {
    if (!this._attachedMesh) return;
    const material = this._attachedMesh.material;
    if (cleanup) {
      if (material.alphaMap === this._target?.texture) material.alphaMap = null;
      if (material.aoMap === this._target?.texture) material.aoMap = null;
      if (material.map === this._target?.texture) material.map = null;
    } else if (this._target) {
      if (this.groundMapMode === 'alphaMap') material.alphaMap = this._target.texture;
      if (this.groundMapMode === 'aoMap') material.aoMap = this._target.texture;
      if (this.groundMapMode === 'map') material.map = this._target.texture;
    }
    if (material) {
      material.userData.ALPHA_I_RGBA_PACKING = !cleanup && this.groundMapMode === 'alphaMap';
      material.alphaTest = cleanup || this.groundMapMode !== 'alphaMap' ? 0 : 0.01;
      material.needsUpdate = true;
    }
  }

  _applySmoothFilter(target, tempTarget) {
    this._shadowBlurMat.uniforms.colorTexture.value = target.texture;
    this._shadowBlurMat.uniforms.direction.value.set(1, 0);
    this._shadowBlurMat.uniforms.size.value.set(target.width, target.height);
    this._viewer.renderer.blit(undefined, tempTarget, { material: this._shadowBlurMat });
    this._shadowBlurMat.uniforms.colorTexture.value = tempTarget.texture;
    this._shadowBlurMat.uniforms.direction.value.set(0, 1);
    this._shadowBlurMat.uniforms.size.value.set(tempTarget.width, tempTarget.height);
    this._viewer.renderer.blit(undefined, target, { material: this._shadowBlurMat });
  }
}
