import { MathUtils, Matrix4, Mesh, PerspectiveCamera, Plane, Vector2, Vector3, Vector4 } from '../three.js';
import { shaderReplaceString } from '../materials/shader-utils.js';
import { setThreeRendererMode } from '../rendering/renderer-mode.js';
import { poissonDiskSamples } from '../rendering/pp-shaders.js';

const randomHelpers = `
#ifndef BASIC_RANDOM_HELPERS
#define BASIC_RANDOM_HELPERS
uniform float frameCount;
float random(float n){return fract(sin(n)*43758.5453123);}
float random2(vec2 n,float x){n+=x;return fract(sin(dot(n.xy,vec2(12.9898,78.233)))*43758.5453);}
float random3(vec3 v){v=fract(v*443.8975);v+=dot(v,v.yzx+19.19);return fract((v.x+v.y)*v.z);}
float interleavedGradientNoise(const in vec2 fragCoord,const in float seed){vec3 magic=vec3(0.06711056,0.00583715,52.9829189);return fract(magic.z*fract(dot(fragCoord.xy+seed*vec2(2.083,4.867),magic.xy)));}
vec3 hash3(vec2 p){vec3 q=vec3(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)),dot(p,vec2(419.2,371.9)));return fract(sin(q)*43758.5453);}
#endif
`;

const reflectorSample = `
#ifndef D_sceneBoundingRadius
#define D_sceneBoundingRadius
uniform float sceneBoundingRadius;
#endif
varying vec4 vRefUv;
uniform sampler2D tRefDiffuse;
uniform vec2 tRefDiffuseSize;
float getSpecularMIPLevel(const in float roughness,const in float maxMIPLevel){
  float sigma=PI*roughness*roughness/(1.+roughness);
  float desiredMIPLevel=maxMIPLevel+log2(sigma);
  return clamp(desiredMIPLevel,0.,maxMIPLevel);
}
vec4 getReflectionColor(const in float roughness,const in float depthModifier){
  float mip=getSpecularMIPLevel(roughness+depthModifier,5.);
  vec4 color=texture2D(tRefDiffuse,vRefUv.xy/vRefUv.w,mip);
  float blurDist=saturate(2./(1.+pow(abs(vViewPosition.z),0.25)))*mip*32.*color.a;
  float rnd=PI2*interleavedGradientNoise(vUv.xy,frameCount);
  vec4 rotationMatrix=vec4(cos(rnd),-sin(rnd),0.,0.);
  rotationMatrix.z=-rotationMatrix.y;
  rotationMatrix.w=rotationMatrix.x;
  vec3 colorSum=color.rgb*color.a;
  float weightSum=0.001+color.a;
  vec2 ofs;
  setPds();
  #pragma unroll_loop_start
  for(int i=0;i<16;i++){
    ofs=poisson_disk_samples[UNROLLED_LOOP_INDEX];
    ofs=vec2(dot(ofs,rotationMatrix.xy),dot(ofs,rotationMatrix.zw));
    ofs=vRefUv.xy+vRefUv.w*blurDist*ofs/tRefDiffuseSize.xy;
    color=texture2D(tRefDiffuse,ofs/vRefUv.w,mip);
    colorSum+=color.rgb*color.a;
    weightSum+=color.a;
  }
  #pragma unroll_loop_end
  return vec4(colorSum/weightSum,1.);
}
`;

export class Reflector2 extends Mesh {
  _updateExtension() {
    this.transparentReflectionBackground = this.reflectorModePhysical;
    this.materialExtension?.setDirty?.();
  }

  constructor(geometry, target, clipBias = 0) {
    super(geometry);
    this.type = 'Reflector';
    this.isReflector2 = true;
    this.enabled = true;
    this.reflectorModePhysical = true;
    this.reflectionTargetNeedsUpdate = true;
    this.transparentReflectionBackground = true;
    this.materialExtension = {
      extraUniforms: {
        tRefDiffuse: { value: null },
        tRefDiffuseSize: { value: new Vector2() },
        refTextureMatrix: { value: null },
        frameCount: { value: 0 },
        sceneBoundingRadius: { value: 0 },
      },
      extraDefines: { USE_UV: '' },
      updaters: [],
      shaderExtender: (shader, material, renderer) => {
        if (!this.enabled) return;
        shader.vertexShader = shaderReplaceString(shader.vertexShader, 'void main() {', 'void main() {\nvRefUv = refTextureMatrix * vec4( position, 1.0 );');
        const marker = '#glMarker beforeModulation';
        shader.fragmentShader = shaderReplaceString(shader.fragmentShader, marker,
          `\n
          if(roughnessFactor < 0.95) {
            float d = 0.;
            vec4 refBaseColor = getReflectionColor(material.roughness, material.roughness * d);
            ${
              this.reflectorModePhysical
                ? `
            #if !defined(SSR_ENABLED) || SSR_ENABLED < 1
            vec3 specularColor = EnvironmentBRDF(geometryNormal, geometryViewDir, material.specularColor.rgb, material.specularF90, material.roughness);
            #endif
            reflectedLight.indirectSpecular = mix(vec3(reflectedLight.indirectSpecular), saturate(specularColor.rgb * refBaseColor.rgb), refBaseColor.a);
            `
                : `
            reflectedLight.indirectSpecular = saturate(diffuseColor.rgb * refBaseColor.rgb);
            diffuseColor.a *= refBaseColor.a;
            `
            }
          }
          ${marker}`);
      },
      parsVertexSnippet: () => this.enabled ? '\n\t\tuniform mat4 refTextureMatrix;\n\t\tvarying vec4 vRefUv;\n' : '',
      parsFragmentSnippet: () => this.enabled ? poissonDiskSamples + '\n' + randomHelpers + '\n' + reflectorSample : '',
      computeCacheKey: () => this.enabled + ' ' + (this.materialObject?.transparent ?? '') + ' ' + this.reflectorModePhysical + ' ',
      onObjectRender: (_renderer, { materialObject }) => {
        if (materialObject.userData.__lastTransparent !== materialObject.transparent) {
          materialObject.needsUpdate = true;
          materialObject.userData.__lastTransparent = materialObject.transparent;
        }
      },
      isCompatible: (material) => material.isMeshStandardMaterial2,
    };
    this.material = undefined;
    this._renderTarget = target;

    const plane = new Plane();
    const reflectorOffset = new Vector3();
    const viewDirection = new Vector3();
    const cameraLookAt = new Vector3(0, 0, -1);
    const normal = new Vector4();
    const reflectorWorldPosition = new Vector3();
    const cameraWorldPosition = new Vector3();
    const rotationMatrix = new Matrix4();
    const lookAtPosition = new Vector3();
    const clipPlane = new Vector4();
    const view = new Vector4();
    const textureMatrix = new Matrix4();
    const virtualCamera = new PerspectiveCamera();

    if (!MathUtils.isPowerOfTwo(target.texture.image.width) || !MathUtils.isPowerOfTwo(target.texture.image.height)) {
      this._renderTarget.texture.generateMipmaps = false;
    }

    this.onBeforeRender = (renderer, scene, camera) => {
      if (!this.enabled || !scene.userData.mainRenderPass) return;
      if (!this.reflectionTargetNeedsUpdate) return;

      const savedView = camera.view ? Object.assign({}, camera.view) : null;
      if (savedView && camera.clearViewOffset) camera.clearViewOffset();

      reflectorWorldPosition.setFromMatrixPosition(this.matrixWorld);
      cameraWorldPosition.setFromMatrixPosition(camera.matrixWorld);
      rotationMatrix.extractRotation(this.matrixWorld);

      viewDirection.set(0, 0, 1);
      viewDirection.applyMatrix4(rotationMatrix);
      reflectorOffset.subVectors(reflectorWorldPosition, cameraWorldPosition);
      if (reflectorOffset.dot(viewDirection) > 0) return;

      reflectorOffset.reflect(viewDirection).negate();
      reflectorOffset.add(reflectorWorldPosition);

      rotationMatrix.extractRotation(camera.matrixWorld);
      cameraLookAt.set(0, 0, -1);
      cameraLookAt.applyMatrix4(rotationMatrix);
      cameraLookAt.add(cameraWorldPosition);

      lookAtPosition.subVectors(reflectorWorldPosition, cameraLookAt);
      lookAtPosition.reflect(viewDirection).negate();
      lookAtPosition.add(reflectorWorldPosition);

      virtualCamera.position.copy(reflectorOffset);
      virtualCamera.up.set(0, 1, 0);
      virtualCamera.up.applyMatrix4(rotationMatrix);
      virtualCamera.up.reflect(viewDirection);
      virtualCamera.lookAt(lookAtPosition);
      virtualCamera.far = 2;
      virtualCamera.near = 0;
      virtualCamera.updateMatrixWorld();
      virtualCamera.projectionMatrix.copy(camera.projectionMatrix);

      textureMatrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
      textureMatrix.multiply(virtualCamera.projectionMatrix);
      textureMatrix.multiply(virtualCamera.matrixWorldInverse);
      textureMatrix.multiply(this.matrixWorld);

      plane.setFromNormalAndCoplanarPoint(viewDirection, reflectorWorldPosition);
      plane.applyMatrix4(virtualCamera.matrixWorldInverse);
      clipPlane.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);

      const projectionMatrix = virtualCamera.projectionMatrix;
      view.x = (Math.sign(clipPlane.x) + projectionMatrix.elements[8]) / projectionMatrix.elements[0];
      view.y = (Math.sign(clipPlane.y) + projectionMatrix.elements[9]) / projectionMatrix.elements[5];
      view.z = -1;
      view.w = (1 + projectionMatrix.elements[10]) / projectionMatrix.elements[14];
      clipPlane.multiplyScalar(2 / clipPlane.dot(view));
      projectionMatrix.elements[2] = clipPlane.x;
      projectionMatrix.elements[6] = clipPlane.y;
      projectionMatrix.elements[10] = clipPlane.z + 1 - clipBias;
      projectionMatrix.elements[14] = clipPlane.w;

      this.visible = false;

      const currentRenderTarget = renderer.getRenderTarget();
      const currentXrEnabled = renderer.xr.enabled;
      const currentShadowAutoUpdate = renderer.shadowMap.autoUpdate;
      renderer.xr.enabled = false;
      renderer.shadowMap.autoUpdate = false;
      renderer.setRenderTarget(this._renderTarget);
      renderer.state.buffers.depth.setMask(true);
      if (renderer.autoClear === false) renderer.clear();

      const background = scene.background;
      if (this.transparentReflectionBackground) scene.background = null;
      const flipBackground = !this.transparentReflectionBackground;
      if (background?.isTexture && flipBackground) {
        background.userData ||= {};
        background.userData.flipX = !background.userData.flipX;
      }

      setThreeRendererMode(renderer, {
        shadowMapRender: false,
        backgroundRender: flipBackground,
        opaqueRender: true,
        transparentRender: true,
        transmissionRender: false,
        screenSpaceRendering: false,
      }, () => renderer.render(scene, virtualCamera));

      if (background?.isTexture && flipBackground) {
        background.userData.flipX = !background.userData.flipX || undefined;
      }
      if (this.transparentReflectionBackground) scene.background = background;

      renderer.xr.enabled = currentXrEnabled;
      renderer.shadowMap.autoUpdate = currentShadowAutoUpdate;
      renderer.setRenderTarget(currentRenderTarget);
      if (savedView?.enabled && camera.setViewOffset) {
        camera.setViewOffset(savedView.fullWidth, savedView.fullHeight, savedView.offsetX, savedView.offsetY, savedView.width, savedView.height);
      }

      const currentViewport = camera.viewport;
      if (currentViewport !== undefined) renderer.state.viewport(currentViewport);

      this.visible = true;
      this.reflectionTargetNeedsUpdate = false;
    };

    this.textureMatrix = textureMatrix;
    this.materialExtension.extraUniforms.tRefDiffuse.value = this._renderTarget.texture;
    this.materialExtension.extraUniforms.tRefDiffuseSize.value = new Vector2(this._renderTarget.width, this._renderTarget.height);
    this.materialExtension.extraUniforms.refTextureMatrix.value = textureMatrix;
  }

  getRenderTarget() {
    return this._renderTarget;
  }
}

Reflector2.prototype.isReflector = true;
