import { EquirectangularReflectionMapping, ShaderLib, Vector3 } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { shaderReplaceString } from '../materials/shader-utils.js';
import { serialize, uiToggle, uiSlider, uiVector, uiFolder } from '../core/remaining-stubs.js';

const hdriGroundProj = "#ifdef HDRi_GROUND_PROJ\nfloat intersectPlane1(const in vec3 r0,const in vec3 rd,const in vec3 n,const in vec3 p0){float t=dot(p0-r0,n)/(dot(n,rd)+1e-6);return t<0.?1000.:t;}float intersectSphere1(in vec3 ro,in vec3 rd,in vec3 sph,in float rad){vec3 oc=ro-sph;float b=dot(oc,rd);float c=dot(oc,oc)-rad*rad;float t=b*b-c;return t<0.?t:-b+sqrt(t);}\n#define PI_HALF  1.5707963267948966\nuniform float worldRadius;uniform float tripodHeight;uniform vec3 originPosition;vec3 hdriProject(){vec3 p=normalize(vWorldDirection);vec3 camPos=cameraPosition;camPos.y-=tripodHeight;float t=intersectSphere1(camPos,p,originPosition,worldRadius);if(t>0.){float t2=intersectPlane1(camPos,p,vec3(0,-1,0),originPosition+vec3(0.,-tripodHeight,0.));p=(camPos+min(t,t2)*p)/worldRadius;}else p=vec3(0.,1.,0.);return p;}\n#endif\n";

export let HDRiGroundPlugin = class extends AViewerPlugin {
    constructor(enabled = false) {
        super();
        this.enabled = false;
        this.worldRadius = 100;
        this.tripodHeight = 10;
        this.originPosition = new Vector3(0, 0, 0);
        this._paramsChanged = this._paramsChanged.bind(this);
        this.enabled = enabled;
        this.addEventListener('deserialize', this._paramsChanged);
    }
    _paramsChanged() {
        if (!this._viewer) return;
        const bg = this._viewer.scene.background;
        if (this.enabled && bg !== this._viewer.scene.environment && bg !== 'environment') {
            if (bg && bg.isDataTexture) {
                bg.mapping = EquirectangularReflectionMapping;
            } else {
                if (confirm('Background must be same as environment, do you want to change it?')) {
                    const r = this._viewer.getPluginByType('SimpleBackgroundEnvUiPlugin1');
                    if (r) {
                        r.envmapBg = true;
                        if (r.uiConfig && r.uiConfig.uiRefresh) r.uiConfig.uiRefresh('postFrame', true);
                    } else {
                        this._viewer.scene.setBackground('environment');
                    }
                } else {
                    this.enabled = false;
                }
            }
        }
        const boxMesh = this._viewer.renderer.rendererObject.background?.getBoxMesh2 ? this._viewer.renderer.rendererObject.background.getBoxMesh2() : null;
        const boxMat = boxMesh ? boxMesh.material : null;
        const uniforms = (boxMat && boxMat.uniforms) || ShaderLib.backgroundCube.uniforms;
        if (!uniforms.tripodHeight) uniforms.tripodHeight = { value: 1 };
        if (!uniforms.worldRadius) uniforms.worldRadius = { value: 1 };
        if (!uniforms.originPosition) uniforms.originPosition = { value: new Vector3() };
        uniforms.tripodHeight.value = this.tripodHeight;
        uniforms.worldRadius.value = this.worldRadius;
        uniforms.originPosition.value.copy(this.originPosition);
        if (boxMat) {
            if (!this.enabled && boxMat.defines.HDRi_GROUND_PROJ) delete boxMat.defines.HDRi_GROUND_PROJ;
            else if (this.enabled) { boxMat.defines.HDRi_GROUND_PROJ = '1'; }
            boxMat.needsUpdate = true;
        }
        this._viewer.setDirty();
    }
    async onAdded(viewer) {
        await super.onAdded(viewer);
        if (viewer.renderer.rendererObject.background?.getBoxMesh?.() && viewer.renderer.rendererObject.background.getBoxMesh()) {
            viewer.console.error('HDRi Ground Plugin must be added before setting any cube or env map');
        }
        if (!ShaderLib.backgroundCube.fragmentShader.includes('#ifdef HDRi_GROUND_PROJ')) {
            ShaderLib.backgroundCube.fragmentShader = shaderReplaceString(
                ShaderLib.backgroundCube.fragmentShader,
                'void main() {',
                hdriGroundProj,
                { prepend: true }
            );
            ShaderLib.backgroundCube.fragmentShader = shaderReplaceString(
                ShaderLib.backgroundCube.fragmentShader,
                'vec3 vReflect = vWorldDirection;',
                '\nvec3 vReflect = \n#ifdef HDRi_GROUND_PROJ\nhdriProject()\n#else\nvWorldDirection\n#endif\n;\n'
            );
        }
        viewer.scene.addEventListener('environmentChanged', this._paramsChanged);
    }
};
HDRiGroundPlugin.PluginType = 'HDRiGroundPlugin';
