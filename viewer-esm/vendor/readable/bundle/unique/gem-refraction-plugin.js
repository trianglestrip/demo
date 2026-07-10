/**
 * @layer unique
 * @file gem-refraction-plugin.js
 * @size 31300 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let GemRefractionPass = class extends RenderPass {
  constructor(e, t, r) {
    super(e, t, r, new Color(0, 0, 0), 1), this.enabled = !0, this.needsSwap = !1
  }
  render(e, t, r, n, i) {
    this.enabled && super.render(e, t, r, n, i)
  }
};
GemRefractionPass_decorate([uiToggle("Enabled")], GemRefractionPass.prototype, "enabled", void 0),
  GemRefractionPass = GemRefractionPass_decorate([uiFolder("Gem Refraction")], GemRefractionPass);
var blurrefraction =
  "uniform sampler2D colorTexture;uniform vec2 direction;uniform float frameCount;varying vec2 vUv;vec4 cubic_cb(float v){vec4 n=vec4(1.,2.,3.,4.)-v;vec4 s=n*n*n;float x=s.x;float y=s.y-4.*s.x;float z=s.z-4.*s.y+6.*s.x;float w=6.-x-y-z;return vec4(x,y,z,w)*(1./6.);}vec4 textureBicubic_cb(sampler2D sampler,vec2 texCoords){vec2 texSize=vec2(textureSize(sampler,0));vec2 invTexSize=1./texSize;texCoords=texCoords*texSize-0.5;vec2 fxy=fract(texCoords);texCoords-=fxy;vec4 xcubic=cubic_cb(fxy.x);vec4 ycubic=cubic_cb(fxy.y);vec4 c=texCoords.xxyy+vec2(-0.5,+1.5).xyxy;vec4 s=vec4(xcubic.xz+xcubic.yw,ycubic.xz+ycubic.yw);vec4 offset=c+vec4(xcubic.yw,ycubic.yw)/s;offset*=invTexSize.xxyy;vec4 sample0=texture2D(sampler,offset.xz);vec4 sample1=texture2D(sampler,offset.yz);vec4 sample2=texture2D(sampler,offset.xw);vec4 sample3=texture2D(sampler,offset.yw);float sx=s.x/(s.x+s.y);float sy=s.z/(s.z+s.w);return mix(mix(sample3,sample2,sx),mix(sample1,sample0,sx),sy);}float getBlurRadius(in float number){return mod(number,32.);}float getDiamondFlag(in float number){return mod(floor(number/pow(2.,5.)),2.);}float getClampFlag(in float number){return mod(floor(number/pow(2.,6.)),2.);}vec4 sampleColorMask(sampler2D sampler,vec2 uv,vec2 offset,in float gaussianWeight,inout float weightSum){vec4 mask=getGBufferExtras(uv);float radius=getBlurRadius(mask.r*255.)*mask.g;vec4 mask1=getGBufferExtras(uv+offset*radius);float diamondMask=getDiamondFlag(mask1.r*255.);float maskWeight=gaussianWeight*max(1.-diamondMask,0.01);weightSum+=maskWeight;float clampFlag=getClampFlag(mask.r*255.);float clampVal=mix(1e5,0.7,clampFlag);return maskWeight*clamp(texture2D(sampler,uv+offset*radius),vec4(0.),vec4(clampVal));}void main(){vec4 sum=vec4(0.,0.,0.,1.);if(getDepth(vUv)>0.99)discard;float weightSum=0.;sum+=sampleColorMask(colorTexture,vUv,-3.*direction,0.071,weightSum);sum+=sampleColorMask(colorTexture,vUv,-2.*direction,0.131,weightSum);sum+=sampleColorMask(colorTexture,vUv,-1.*direction,0.19,weightSum);sum+=sampleColorMask(colorTexture,vUv,vec2(0.),0.216,weightSum);sum+=sampleColorMask(colorTexture,vUv,1.*direction,0.19,weightSum);sum+=sampleColorMask(colorTexture,vUv,2.*direction,0.131,weightSum);sum+=sampleColorMask(colorTexture,vUv,3.*direction,0.071,weightSum);sum.rgb/=weightSum;gl_FragColor=vec4(sum.rgb,1.);}",
  packMipmapShader =
  "varying vec2 vUv;vec4 RGBM16ToLinear1(in vec4 value){return vec4(value.rgb*value.a*16.,1.);}vec4 LinearToRGBM16_1(in vec4 value){float maxRGB=max(value.r,max(value.g,value.b));float M=clamp(maxRGB/16.,0.,1.);M=ceil(M*255.)/255.;return vec4(value.rgb/(M*16.),M);}void main(){float yRange=floor(1.-log2(1.-vUv.y))-1.;float powRange=pow(2.,yRange+1.);vec2 texCoord=vec2(0.5*powRange*vUv.x,2.-powRange*(1.-vUv.y));vec4 color=vec4(0.);if(yRange<0.01){color=(texture2D(Texture,texCoord));}else if(yRange<1.01){color=(texture2D(TextureBlur1,texCoord));}else if(yRange<2.01){color=(texture2D(TextureBlur2,texCoord));}else if(yRange<3.01){color=(texture2D(TextureBlur3,texCoord));}else if(yRange<4.01){color=(texture2D(TextureBlur4,texCoord));}else if(yRange<5.01){color=(texture2D(TextureBlur5,texCoord));}else if(yRange<6.01){color=(texture2D(TextureBlur6,texCoord));}gl_FragColor=color;}",
  seperableBlurShader =
  "varying vec2 vUv;uniform vec2 texSize;uniform vec2 direction;uniform bool clampFlag;vec4 RGBM16ToLinear1(in vec4 value){return vec4(value.rgb*value.a*16.,1.);}vec4 LinearToRGBM16_1(in vec4 value){float maxRGB=max(value.r,max(value.g,value.b));float M=clamp(maxRGB/16.,0.,1.);M=ceil(M*255.)/255.;return vec4(value.rgb/(M*16.),M);}int getDiamondBit(in int number){\n#ifdef WebGL2Context\nreturn(number/32)%2;\n#else\nreturn int(mod(floor(float(number)/32.),2.));\n#endif\n}float gaussianPdf(in float x,in float sigma){return 0.39894*exp(-0.5*x*x/(sigma*sigma))/sigma;}vec4 Sample(sampler2D sampler,vec2 uv){vec4 color=RGBM16ToLinear1(texture2D(sampler,uv));float clampVal=mix(1e5,1.,clampFlag);color=clamp(color,vec4(0.),vec4(clampVal));return color;}vec4 SampleBox(sampler2D sampler,vec2 uv,float delta){vec4 o=vec2(-delta,delta).xxyy/texSize.xyxy;vec4 s=Sample(sampler,uv+o.xy)+Sample(sampler,uv+o.zy)+Sample(sampler,uv+o.xw)+Sample(sampler,uv+o.zw);return s*0.25;}int getBloomBit(in int number){\n#ifdef WebGL2Context\nreturn(number/4)%2;\n#else\nreturn int(mod(floor(float(number)/4.),2.));\n#endif\n}void main(){vec2 invSize=2./texSize;float fSigma=float(SIGMA);float weightSum=gaussianPdf(0.,fSigma);vec4 diffuseSum;float delta=0.5;{diffuseSum=(SampleBox(colorTexture1,vUv,delta))*weightSum;for(int i=1;i<KERNEL_RADIUS;i++){float x=float(i);float w=gaussianPdf(x,fSigma);vec2 uvOffset=direction*invSize*x;vec2 tempUv1=vUv+uvOffset;vec2 tempUv2=vUv-uvOffset;float limit1=0.;float limit2=1.;vec4 sample1=(Sample(colorTexture1,vUv+uvOffset));vec4 sample2=(Sample(colorTexture1,vUv-uvOffset));diffuseSum+=(sample1+sample2)*w;weightSum+=2.*w;}gl_FragColor=diffuseSum/weightSum;gl_FragColor=LinearToRGBM16_1(gl_FragColor);}}",
  MipMapBlurPass_decorate = function(e, t, r, n) {
    var i, o = arguments.length,
      s = o < 3 ? t : null === n ? n = Object.getOwnPropertyDescriptor(t, r) : n;
    if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) s = Reflect.decorate(e,
      t, r, n);
    else
      for (var a = e.length - 1; a >= 0; a--)(i = e[a]) && (s = (o < 3 ? i(s) : o > 3 ? i(t, r, s) :
        i(t, r)) || s);
    return o > 3 && s && Object.defineProperty(t, r, s), s
  };
let MipMapBlurPass = class extends ShaderPass2 {
  constructor() {
    super({
          vertexShader: CopyShader.vertexShader,
          uniforms: {
            Texture: {
              value: null
            },
            TextureBlur1: {
              value: null
            },
            TextureBlur2: {
              value: null
            },
            TextureBlur3: {
              value: null
            },
            TextureBlur4: {
              value: null
            },
            TextureBlur5: {
              value: null
            },
            TextureBlur6: {
              value: null
            }
          },
          fragmentShader: packMipmapShader
        }, "Texture", "TextureBlur1", "TextureBlur2", "TextureBlur3", "TextureBlur4",
        "TextureBlur5", "TextureBlur6"), this.uiConfig = void 0, this
      ._separableBlurMaterials = [], this._mipmapRTArray = [], this._nMips = 6, this.prefilter =
      new three_module.Vector4 /* IUQ */(2, .5, 0, 0), this.intensity = .5, this.clear = !0, this.userData = {
        setDirty: () => {
          this.setDirty()
        }
      }, this.needsSwap = !1
  }
  _blurRenderTarget(e, t) {
    const r = t,
      n = e.baseRenderer;
    for (let e = 0; e < this._nMips; e++) {
      let i = .5;
      const o = n.getTempTarget({
        sizeMultiplier: i,
        generateMipmaps: !1,
        type: three_module.HalfFloatType /* ix0 */,
        depthBuffer: !1,
        minFilter: three_module.LinearFilter /* k6q */,
        magFilter: three_module.LinearFilter /* k6q */
      });
      o.texture.wrapS = three_module.RepeatWrapping /* GJx */, o.texture.wrapT = three_module.RepeatWrapping /* GJx */, this
        ._separableBlurMaterials[e].uniforms.colorTexture1.value = r.texture, this
        ._separableBlurMaterials[e].uniforms.texSize.value = new three_module.Vector2 /* I9Y */(t.width * i, t
          .height * i), this._separableBlurMaterials[e].uniforms.direction.value =
        new three_module.Vector2 /* I9Y */(1, 0), n.blit(void 0, o, {
          material: this._separableBlurMaterials[e]
        }), this._separableBlurMaterials[e].uniforms.colorTexture1.value = o.texture, this
        ._separableBlurMaterials[e].uniforms.direction.value = new three_module.Vector2 /* I9Y */(0, 1), n
        .blit(void 0, this._mipmapRTArray[e], {
          material: this._separableBlurMaterials[e]
        }), n.releaseTempTarget(o), i /= 2
    }
  }
  render(e, t, r, n, i) {
    if (!this.enabled) return;
    const o = e.baseRenderer,
      s = r.width || 1,
      a = r.height || 1;
    this._mipMapRT || (this._mipMapRT = o.createTarget({
        depthBuffer: !0,
        type: three_module.UnsignedByteType /* OUM */,
        minFilter: three_module.LinearFilter /* k6q */,
        magFilter: three_module.LinearFilter /* k6q */,
        generateMipmaps: !1,
        size: {
          width: s,
          height: 2 * a
        }
      }), this._mipMapRT.texture.wrapS = three_module.RepeatWrapping /* GJx */, this._mipMapRT.texture.wrapT =
      three_module.RepeatWrapping /* GJx */, this._initBlurMaterials(o)), this.clear = !0;
    const l = e.autoClear;
    e.autoClear = !1, r && this._blurRenderTarget(e, r), this.uniforms.Texture.value = r
      .texture, this.uniforms.TextureBlur1.value = this._mipmapRTArray[0].texture, this.uniforms
      .TextureBlur2.value = this._mipmapRTArray[1].texture, this.uniforms.TextureBlur3.value =
      this._mipmapRTArray[2].texture, this.uniforms.TextureBlur4.value = this._mipmapRTArray[3]
      .texture, this.uniforms.TextureBlur5.value = this._mipmapRTArray[4].texture, this.uniforms
      .TextureBlur6.value = this._mipmapRTArray[5].texture, super.render(e, this._mipMapRT, r,
        n, i), e.autoClear = l
  }
  _initBlurMaterials(e) {
    const t = [3, 5, 7, 9, 11, 13];
    for (let r = 0; r < this._nMips; r++) {
      let n = .5;
      this._mipmapRTArray[r] = e.createTarget({
          sizeMultiplier: n,
          depthBuffer: !1,
          type: three_module.HalfFloatType /* ix0 */,
          minFilter: three_module.LinearFilter /* k6q */,
          magFilter: three_module.LinearFilter /* k6q */,
          generateMipmaps: !1
        }), this._mipmapRTArray[r].texture.wrapS = three_module.RepeatWrapping /* GJx */, this._mipmapRTArray[r]
        .texture.wrapT = three_module.RepeatWrapping /* GJx */, n /= 2, this._separableBlurMaterials[r] =
        patchShaderEncodingSupport({
          uniforms: {
            colorTexture1: {
              value: null
            },
            texSize: {
              value: new three_module.Vector2 /* I9Y */
            },
            direction: {
              value: new three_module.Vector2 /* I9Y */
            },
            SamplerFunc: {
              value: 1
            },
            clampFlag: {
              value: !1
            },
            tGBufferFlags: {
              value: null
            },
            tNormalDepth: {
              value: null
            }
          },
          defines: {
            KERNEL_RADIUS: t[r],
            SIGMA: t[r]
          },
          vertexShader: defaultVertex,
          fragmentShader: `\n            \n                ${unpackGbuffer}\n\n                ${seperableBlurShader}\n            `
        }, "colorTexture1")
    }
  }
  getRenderTarget() {
    return this._mipMapRT
  }
  clampHDR(e) {
    for (const t of this._separableBlurMaterials) t.uniforms.clampFlag.value = e
  }
  updateShaderProps(e) {
    if (e)
      for (const t of this._separableBlurMaterials) e.updateShaderProperties(t)
  }
};
MipMapBlurPass_decorate([uniform()], MipMapBlurPass.prototype, "prefilter", void 0),
  MipMapBlurPass_decorate([uiSlider("Intensity", [0, 3]), serialize(), uniform()], MipMapBlurPass
    .prototype, "intensity", void 0), MipMapBlurPass = MipMapBlurPass_decorate([uiFolder(
    "MipMapBlurPass")], MipMapBlurPass);
var gemInclusions =
  "uniform float blurRadius;uniform vec2 screenSize;uniform vec4 scaleParams;uniform bool clampFlag;uniform vec4 noiseParams;\n#if defined(ROUGHNESS_MAP) && ROUGHNESS_MAP > 0\nuniform sampler2D tRoughnessMap;\n#endif\n#if defined(INCLUSION_MAP) && INCLUSION_MAP > 0\nuniform sampler2D tInclusionMap;\n#endif\n#if defined(INC_ROUGHNESS_MAP) && INC_ROUGHNESS_MAP > 0\nuniform sampler2D tIncRouhnessMap;\n#endif\n#if defined(NORMAL_MAP) && NORMAL_MAP > 0\nuniform sampler2D tBumpMap;\n#endif\n#if defined(INCLUSION_NORMAL_MAP) && INCLUSION_NORMAL_MAP > 0\nuniform sampler2D tInclusionNormalMap;\n#endif\nuniform float surfaceRoughness;uniform sampler2D refractionSamplerMap;\n#if NORMAL_MAP > 0\nvec2 dHdxy_fwd(in vec2 uv){vec2 dSTdx=dFdx(uv);vec2 dSTdy=dFdy(uv);float Hll=scaleParams.y*texture2D(tBumpMap,uv).x;float dBx=scaleParams.y*texture2D(tBumpMap,uv+dSTdx).x-Hll;float dBy=scaleParams.y*texture2D(tBumpMap,uv+dSTdy).x-Hll;return vec2(dBx,dBy);}vec3 perturbNormalArb(vec3 surf_pos,vec3 surf_norm,vec2 dHdxy,float faceDirection){vec3 vSigmaX=dFdx(surf_pos.xyz);vec3 vSigmaY=dFdy(surf_pos.xyz);vec3 vN=surf_norm;vec3 R1=cross(vSigmaY,vN);vec3 R2=cross(vN,vSigmaX);float fDet=dot(vSigmaX,R1)*faceDirection;vec3 vGrad=sign(fDet)*(dHdxy.x*R1+dHdxy.y*R2);return normalize(abs(fDet)*surf_norm-vGrad);}\n#endif\nfloat rand(float n){return fract(sin(n)*43758.5453123);}float rand1(vec2 n){return fract(sin(dot(n,vec2(12.9898,4.1414)))*4375.5453);}float noise(float p){float fl=floor(p);float fc=fract(p);return mix(rand(fl),rand(fl+1.),fc);}float noise1(vec2 n){const vec2 d=vec2(0.,1.);vec2 b=floor(n),f=smoothstep(vec2(0.),vec2(1.),fract(n));return mix(mix(rand1(b),rand1(b+d.yx),f.x),mix(rand1(b+d.xy),rand1(b+d.yy),f.x),f.y);}mat3 GetTangentBasis(vec3 TangentZ){vec3 up=vec3(0.,1.,1.);vec3 TangentX=normalize(cross((dot(TangentZ,up))<0.8?up:vec3(1.,0.,0.),TangentZ));vec3 TangentY=cross(TangentZ,TangentX);return mat3(TangentX,TangentY,TangentZ);}vec4 RGBM16ToLinear1(in vec4 value){return vec4(value.rgb*value.a*16.,1.);}vec4 LinearToRGBM16_1(in vec4 value){float maxRGB=max(value.r,max(value.g,value.b));float M=clamp(maxRGB/16.,0.,1.);M=ceil(M*255.)/255.;return vec4(value.rgb/(M*16.),M);}vec4 Sample(in sampler2D mipMapTexture,vec2 uv){vec4 color=texture2D(mipMapTexture,uv);return RGBM16ToLinear1(color);}vec4 SampleBox(in sampler2D mipMapTexture,in vec2 textureSize,vec2 uv,float delta){vec4 o=vec2(-delta,delta).xxyy/textureSize.xyxy;vec4 s=Sample(mipMapTexture,uv+o.xy)+Sample(mipMapTexture,uv+o.zy)+Sample(mipMapTexture,uv+o.xw)+Sample(mipMapTexture,uv+o.zw);return s*0.25;}vec4 SampleMipMap(in sampler2D mipMapTexture,in vec2 uvCoord,in vec2 textureSize,float roughness){float maxMipLevel=6.;float mipLevel=maxMipLevel*min(1.,roughness);float lowerMipLevel=floor(mipLevel);float t=mipLevel-lowerMipLevel;float higherMipLevel=min(lowerMipLevel+1.,maxMipLevel);float powLevel=pow(2.,higherMipLevel);vec2 texelSize=2.*powLevel/textureSize;vec2 uv=max(min(uvCoord,1.-texelSize),texelSize);vec2 uvLower=vec2(2.*uv.x,powLevel-2.+uv.y)/powLevel;powLevel*=2.;vec2 uvHigher=vec2(2.*uv.x,powLevel-2.+uv.y)/powLevel;vec4 outColor=mix(Sample(mipMapTexture,uvLower),Sample(mipMapTexture,uvHigher),t);vec4 outColor1=(texture2D(mipMapTexture,uvCoord));return(outColor);}void getNormalAndRoughness(inout vec3 normal,inout float roughness){mat3 basis=GetTangentBasis(normal);vec3 transformedPos=vWorldPosition*basis;vec2 uvSurface=0.5*scaleParams.x*transformedPos.xy/radius;roughness=surfaceRoughness*7.;\n#if ROUGHNESS_MAP > 0\nroughness*=texture2D(tRoughnessMap,uvSurface).r;\n#endif\n#if NORMAL_MAP > 0\nvec3 perturbedNormal=texture2D(tBumpMap,uvSurface).rgb*2.-1.;perturbedNormal.xy*=scaleParams.y;perturbedNormal=normalize(basis*perturbedNormal);normal=perturbedNormal;\n#endif\n}vec4 sampleRefractionColor(in vec3 position,float roughness){vec4 ndcPos=projectionMatrix*viewMatrix*vec4(position,1.);vec2 refractionCoords=ndcPos.xy/ndcPos.w;refractionCoords+=1.;refractionCoords/=2.;float radiusModifier=clamp(3./(1.+pow(vViewPosition.z,0.5)),0.,1.);vec4 color=SampleMipMap(refractionSamplerMap,refractionCoords,screenSize,roughness*blurRadius*radiusModifier);return color;float clampVal=mix(1e5,0.5,clampFlag);color=clamp(color,vec4(0.),vec4(clampVal));return color;return(texture2D(refractionSamplerMap,refractionCoords));}void getInclusionColorNormal(vec3 intersectedPos,vec3 hitNormal,inout vec3 inclusionColor,inout vec3 inclusionNormal,inout float roughnessVol){mat3 basis=GetTangentBasis(hitNormal);vec3 transformedPos=intersectedPos*basis;inclusionColor=vec3(1.);\n#if INCLUSION_MAP > 0\ninclusionColor=texture2D(tInclusionMap,0.5*scaleParams.w*transformedPos.xy/radius).rgb;\n#endif\n#if INC_ROUGHNESS_MAP > 0\nroughnessVol=texture2D(tIncRouhnessMap,0.5*scaleParams.w*transformedPos.xy/radius).r*7.;\n#endif\n#if INCLUSION_NORMAL_MAP > 0\ninclusionNormal=texture2D(tInclusionNormalMap,0.5*scaleParams.w*transformedPos.xy/radius).rgb;inclusionNormal=2.*inclusionNormal-1.;inclusionNormal.xy*=scaleParams.z;inclusionNormal=normalize(basis*inclusionNormal);\n#endif\n}float mod289(float x){return x-floor(x*(1./noiseParams.y))*noiseParams.y;}vec4 mod289(vec4 x){return x-floor(x*(1./noiseParams.z))*noiseParams.z;}vec4 perm(vec4 x){return mod289(((x*noiseParams.w)+1.)*x);}float noise2(vec3 p){vec3 a=floor(p);vec3 d=p-a;d=d*d*(3.-2.*d);vec4 b=a.xxyy+vec4(0.,1.,0.,1.);vec4 k1=perm(b.xyxy);vec4 k2=perm(k1.xyxy+b.zzww);vec4 c=k2+a.zzzz;vec4 k3=perm(c);vec4 k4=perm(c+1.);vec4 o1=fract(k3*(1./41.));vec4 o2=fract(k4*(1./41.));vec4 o3=o2*d.z+o1*(1.-d.z);vec2 o4=o3.yw*d.x+o3.xz*(1.-d.x);return o4.y*d.y+o4.x*(1.-d.y);}";

function updateMapProps(e) {
  e && (e.minFilter = three_module.LinearMipmapLinearFilter /* NZq */, e.magFilter = three_module.LinearFilter /* k6q */, e.wrapS = three_module.RepeatWrapping /* GJx */,
    e.wrapT = three_module.RepeatWrapping /* GJx */, e.needsUpdate = !0)
}
class GemRefractionPlugin extends GenericFilterPlugin {
  passCtor(e) {
    this._gemRefractionTarget = e.renderer.createTarget({
        depthBuffer: !0,
        type: three_module.UnsignedByteType /* OUM */,
        minFilter: three_module.LinearFilter /* k6q */,
        magFilter: three_module.LinearFilter /* k6q */,
        generateMipmaps: !1
      }), this._gemRefractionTarget.texture.name = "gemRefractionBuffer", this
      ._gemRefractionTarget.texture.generateMipmaps = !1;
    const t = this._gemRefractionTarget,
      r = e.scene.activeCamera,
      n = patchShaderEncodingSupport({
        uniforms: {
          colorTexture: {
            value: null
          },
          tGBufferExtras: {
            value: null
          },
          direction: {
            value: new three_module.Vector2 /* I9Y */
          },
          tNormalDepth: {
            value: null
          }
        },
        vertexShader: defaultVertex,
        fragmentShader: `\n            \n            ${unpackGbuffer}\n\n            ${blurrefraction}\n            `
      });
    this._blurMaterial = n;
    const i = e.getPluginByType("debug");
    i && i.addTexture("refractionBuffer", (() => this._gemRefractionTarget.texture), [840, 50,
      400, 200
    ]), this._mipmapBlurPass = new MipMapBlurPass;
    const o = this;
    return new class extends GemRefractionPass {
      constructor() {
        super(...arguments), this._refreshEnvMaps = !0
      }
      render(e, n, i, s, a) {
        var l, c;
        let u = !1,
          d = 0;
        const p = r.cameraObject.layers.mask;
        r.cameraObject.layers.set(6);
        const h = e.getRenderTarget(),
          m = e.getActiveCubeFace(),
          _ = e.getActiveMipmapLevel();
        this.scene && (this.scene.traverse((e => {
          e instanceof three_module.Mesh /* eaF */ && (e.material.isDiamondMaterial && (u = o
              ._hasInclusionExtension(e.material)), e.material.isDiamondMaterial &&
            u && (e.material.transmissionMode = 1, e.material.refractionSamplerMap =
              void 0, e.layers.enable(6), u = !0, d++))
        })), d > 0 ? (o.hasInclusionMaterials = !0, this._refreshEnvMaps && (null === (c =
              null === (l = o._viewer) || void 0 === l ? void 0 : l.getPlugin(
                DiamondPlugin)) || void 0 === c || c.refreshEnvMaps(), this
            ._refreshEnvMaps = !1), setThreeRendererMode(e, {
            shadowMapRender: !1,
            backgroundRender: !1,
            opaqueRender: !0,
            transparentRender: !1,
            transmissionRender: !0,
            mainRenderPass: !1
          }, (() => super.render(e, n, t, s, a))), o._mipmapBlurPass.render(e, n, t, s,
          a)) : o.hasInclusionMaterials = !1, this.scene.traverse((e => {
          e instanceof three_module.Mesh /* eaF */ && (e.material.isDiamondMaterial && (u = o
              ._hasInclusionExtension(e.material)), e.material.isDiamondMaterial &&
            u ? (e.layers.disable(6), e.material.refractionSamplerMap = o
              ._mipmapBlurPass.getRenderTarget().texture, e.material
              .transmissionMode = 0) : e.material.transmissionMode = 2)
        })), r.cameraObject.layers.mask = p, e.setRenderTarget(h, m, _))
      }
    }
  }
  _hasInclusionExtension(e) {
    var t, r;
    return null === (r = null === (t = e.materialObject.userData) || void 0 === t ? void 0 : t
      ._gemInclusions) || void 0 === r ? void 0 : r.hasInclusions
  }
  _loaderCreate({
    loader: e
  }) {
    e.isGLTFLoader2 && e.register((e => new GLTFMaterialsGemInclusionsExtensionImport(e, this
      ._viewer)))
  }
  async onAdded(e) {
    var t, r, n, i, o, s;
    await super.onAdded(e);
    const a = e.getPlugin(AssetManagerPlugin);
    return null === (t = null == a ? void 0 : a.materials) || void 0 === t || t
      .registerMaterialExtension(this.materialExtension), null === (r = null == a ? void 0 : a
        .importer) || void 0 === r || r.addEventListener("loaderCreate", this._loaderCreate),
      null === (o = null === (i = null === (n = null == a ? void 0 : a.exporter) || void 0 === n ?
        void 0 : n.getExporter("gltf", "glb")) || void 0 === i ? void 0 : i.extensions) ||
      void 0 === o || o.push(glTFMaterialsGemInclusionsExtensionExport), null === (s = e
        .getPlugin(GBufferPlugin)) || void 0 === s || s.registerGBufferUpdater(this
      .updateGBuffer), super.onAdded(e)
  }
  _blurRefractionTarget(e, t, r) {
    var n, i, o, s;
    const a = e.baseRenderer,
      l = {
        minFilter: three_module.LinearFilter /* k6q */,
        magFilter: three_module.LinearFilter /* k6q */,
        type: three_module.HalfFloatType /* ix0 */,
        encoding: three_module.LinearSRGBColorSpace /* Zr2 */,
        sizeMultiplier: 1,
        isAntialiased: !1,
        format: three_module.RGBAFormat /* GWd */,
        depthBuffer: !1,
        generateMipmaps: !1
      },
      c = a.getTempTarget(l),
      u = null !== (i = null === (n = c.texture.image) || void 0 === n ? void 0 : n.width) &&
      void 0 !== i ? i : 1,
      d = null !== (s = null === (o = c.texture.image) || void 0 === o ? void 0 : o.height) &&
      void 0 !== s ? s : 1;
    r.uniforms.colorTexture.value = t.texture, r.uniforms.direction.value.set(1 / u, 0 / d), a
      .blit(void 0, c, {
        material: r
      }), r.uniforms.colorTexture.value = c.texture, r.uniforms.direction.value.set(0 / u, 1 / d),
      a.blit(void 0, t, {
        material: r
      }), a.releaseTempTarget(c)
  }
  _update(e) {
    var t, r;
    if (!super._update(e)) return !1;
    const n = this.pass.passObject;
    return n.scene = e.scene.modelObject, n.camera = e.scene.activeCamera.cameraObject, this
      ._blurMaterial && (null === (t = e.getPlugin(GBufferPlugin)) || void 0 === t || t
        .updateShaderProperties(this._blurMaterial)), null === (r = this._mipmapBlurPass) ||
      void 0 === r || r.updateShaderProps(e.getPlugin(GBufferPlugin)), !0
  }
  updateGBuffer(e, t) {
    e instanceof three_module.Mesh /* eaF */ && e.material && (e.material.isDiamondMaterial ? t.w =
      updateBit(t.w, 4, 0) : t.w = updateBit(t.w, 4, 1))
  }
  constructor(e = !0, t = !0) {
    super(), this.passId = "gemRefractionBuffer", this._beforeFilters = ["render"], this
      ._afterFilters = ["gbuffer"], this._requiredFilters = ["render"], this.dependencies = [
        AssetManagerPlugin, DiamondPlugin
      ], this.hasInclusionMaterials = !1, this.setDirty = () => {
        var e;
        null === (e = this._viewer) || void 0 === e || e.setDirty()
      }, this._defines = {
        ROUGHNESS_MAP: 0,
        INCLUSION_MAP: 0,
        NORMAL_MAP: 0,
        MAP: 0
      }, this._uniforms = {
        blurRadius: {
          value: 0
        },
        surfaceRoughness: {
          value: 0
        },
        clampFlag: {
          value: !1
        },
        useInclusion: {
          value: !1
        },
        scaleParams: {
          value: new three_module.Vector4 /* IUQ */(1, 1, 1, 1)
        },
        noiseParams: {
          value: new three_module.Vector4 /* IUQ */(1, 1, 1, 1)
        },
        tIncRouhnessMap: {
          value: null
        },
        tInclusionMap: {
          value: null
        },
        tRoughnessMap: {
          value: null
        },
        tBumpMap: {
          value: null
        },
        tInclusionNormalMap: {
          value: null
        },
        refractionSamplerMap: {
          value: null
        }
      }, this.materialExtension = {
        parsFragmentSnippet: (e, t) => {
          var r;
          return this.enabled && (null === (r = null == t ? void 0 : t.materialObject.userData
            ._gemInclusions) || void 0 === r ? void 0 : r.hasInclusions) ? "\n        " : ""
        },
        shaderExtender: (e, t, r) => {
          var n;
          if (!this.enabled || !(null === (n = t.materialObject.userData._gemInclusions) ||
              void 0 === n ? void 0 : n.hasInclusions)) return;
          e.fragmentShader = e.fragmentShader.replace("#glMarker diamondFragFlag",
            gemInclusions), e.fragmentShader = e.fragmentShader.replace(
            "#glMarker inclusionsColorNormalTag",
            "getInclusionColorNormal(intersectedPos, hitNormal, inclusionColor, inclusionNormal, roughnessVol);"
            );
          let i = "#if INCLUSION_NORMAL_MAP > 0 \nmappedNormal = inclusionNormal; \n#endif";
          e.fragmentShader = e.fragmentShader.replace("#glMarker inclusionsTag2", i), i =
            "if(transmissionMode == 0 || transmissionMode == 2)getNormalAndRoughness(normalizedNormal, roughness); reflectedDirection = reflect(viewVector, normalizedNormal);",
            e.fragmentShader = e.fragmentShader.replace("#glMarker inclusionsTag3", i), i =
            "return pow(noise2(vec3(origin.xy, totalDistance)), 2.);", e.fragmentShader = e
            .fragmentShader.replace("#glMarker modRougnessTag1", i), i =
            "if(transmissionMode == 0) { modRoughness = getRoughnessModifier(vWorldPosition, viewVector, normalizedNormal); modRoughness += roughness; modRoughness = max(min(modRoughness, 1.), 0.); if(noiseParams.x < 0.01)modRoughness = roughness; refractionColor = sampleRefractionColor(vWorldPosition.xyz, modRoughness).rgb;}",
            e.fragmentShader = e.fragmentShader.replace("#glMarker modRougnessTag2", i), i =
            "gl_FragColor = LinearToRGBM16_1( gl_FragColor );", e.fragmentShader = e
            .fragmentShader.replace("#include <colorspace_fragment>", i), i =
            "roughnessVol = getVolumeRoughnessLod(intersectedPos, mappedNormal);", e
            .fragmentShader = e.fragmentShader.replace("#glMarker volumeRoughnessLodTag1", i),
            i = "roughnessVol = getVolumeRoughnessLod(intersectedPos, mappedNormal);", e
            .fragmentShader = e.fragmentShader.replace("#glMarker volumeRoughnessLodTag2", i)
        },
        onObjectRender: (e, t) => {
          var r;
          const n = t.materialObject.userData,
            i = null == n ? void 0 : n._gemInclusions;
          if (!(null == i ? void 0 : i.hasInclusions)) return;
          this._uniforms.blurRadius.value = i.blurRadius, this._uniforms.clampFlag.value = i
            .clampFlag, this._uniforms.useInclusion.value = i.useInclusion, this._uniforms
            .scaleParams.value.x = i.surfaceScale, this._uniforms.scaleParams.value.y = i
            .bumpScale, this._uniforms.scaleParams.value.z = i.normalScale, this._uniforms
            .scaleParams.value.w = i.inclusionScale, this._uniforms.noiseParams.value.x = i
            .variableBlur, this._uniforms.noiseParams.value.y = 1289 * i.variableParam1, this
            ._uniforms.noiseParams.value.z = 1289 * i.variableParam2, this._uniforms.noiseParams
            .value.w = 34 * i.variableParam3, this._uniforms.tInclusionMap.value = i
            ._inclusionMap, this._uniforms.tRoughnessMap.value = i._roughnessMap, this._uniforms
            .surfaceRoughness.value = i.surfaceRoughness, this._uniforms.tInclusionNormalMap
            .value = i._inclusionNormalMap, this._uniforms.tBumpMap.value = i._normalMap, this
            ._uniforms.tIncRouhnessMap.value = i._incRoughnessMap, this._mipmapBlurPass
            .getRenderTarget() && (this._uniforms.refractionSamplerMap.value = this
              ._mipmapBlurPass.getRenderTarget().texture), null === (r = this
            ._mipmapBlurPass) || void 0 === r || r.clampHDR(i.clampFlag);
          let o = i._roughnessMap ? 1 : 0;
          t.materialObject.defines.ROUGHNESS_MAP !== o && (t.materialObject.defines
              .ROUGHNESS_MAP = o, t.materialObject.needsUpdate = !0), o = i._inclusionMap ? 1 :
            0, t.materialObject.defines.INCLUSION_MAP !== o && (t.materialObject.defines
              .INCLUSION_MAP = o, t.materialObject.needsUpdate = !0), o = i._normalMap ? 1 : 0,
            t.materialObject.defines.NORMAL_MAP !== o && (t.materialObject.defines.NORMAL_MAP =
              o, t.materialObject.needsUpdate = !0), o = i._inclusionNormalMap ? 1 : 0, t
            .materialObject.defines.INCLUSION_NORMAL_MAP !== o && (t.materialObject.defines
              .INCLUSION_NORMAL_MAP = o, t.materialObject.needsUpdate = !0), o = i
            ._incRoughnessMap ? 1 : 0, t.materialObject.defines.INC_ROUGHNESS_MAP !== o && (t
              .materialObject.defines.INC_ROUGHNESS_MAP = o, t.materialObject.needsUpdate = !0)
        },
        extraUniforms: {
          ...this._uniforms
        },
        computeCacheKey: e => {
          var t, r;
          return (this.enabled ? "1" : "0") + ((null === (r = null === (t = e.materialObject
              .userData) || void 0 === t ? void 0 : t._gemInclusions) || void 0 === r ?
            void 0 : r.hasInclusions) ? "1" : "0")
        },
        isCompatible: e => e.isDiamondMaterial,
        updaters: () => [],
        getUiConfig: e => {
          const t = this._viewer,
            r = {
              type: "folder",
              label: "Inclusions",
              children: [{
                type: "checkbox",
                label: "Enabled",
                get value() {
                  var t;
                  return (null === (t = e.materialObject.userData._gemInclusions) ||
                    void 0 === t ? void 0 : t.hasInclusions) || !1
                },
                set value(n) {
                  var i, o;
                  n !== (null === (i = e.materialObject.userData._gemInclusions) ||
                    void 0 === i ? void 0 : i.hasInclusions) && (n ? addGemInclusions(e
                      .materialObject) || t.alert("Cannot add Gem inclusions.") : e
                    .materialObject.userData._gemInclusions && (e.materialObject
                      .userData._gemInclusions.hasInclusions = !1, e.materialObject
                      .needsUpdate = !0), null === (o = r.uiRefresh) || void 0 === o ||
                    o.call(r, "postFrame", !0))
                },
                onChange: this.setDirty
              }, () => ({
                type: "slider",
                bounds: [0, 1],
                label: "VariableBlur",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._gemInclusions) ||
                    void 0 === t ? void 0 : t.hasInclusions)
                },
                property: [e.materialObject.userData._gemInclusions, "variableBlur"],
                onChange: this.setDirty
              }), () => ({
                type: "slider",
                bounds: [0, 10],
                stepSize: .01,
                label: "VariableParam1",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._gemInclusions) ||
                    void 0 === t ? void 0 : t.hasInclusions)
                },
                property: [e.materialObject.userData._gemInclusions, "variableParam2"],
                onChange: this.setDirty
              }), () => ({
                type: "slider",
                bounds: [0, 10],
                stepSize: .01,
                label: "VariableParam2",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._gemInclusions) ||
                    void 0 === t ? void 0 : t.hasInclusions)
                },
                property: [e.materialObject.userData._gemInclusions, "variableParam3"],
                onChange: this.setDirty
              }), () => ({
                type: "slider",
                bounds: [0, 1],
                label: "blurRadius",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._gemInclusions) ||
                    void 0 === t ? void 0 : t.hasInclusions)
                },
                property: [e.materialObject.userData._gemInclusions, "blurRadius"],
                onChange: this.setDirty
              }), () => ({
                type: "checkbox",
                label: "ClampHDR",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._gemInclusions) ||
                    void 0 === t ? void 0 : t.hasInclusions)
                },
                property: [e.materialObject.userData._gemInclusions, "clampFlag"],
                onChange: this.setDirty
              }), () => ({
                type: "slider",
                bounds: [0, 10],
                label: "SurfaceScale",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._gemInclusions) ||
                    void 0 === t ? void 0 : t.hasInclusions)
                },
                property: [e.materialObject.userData._gemInclusions, "surfaceScale"],
                onChange: this.setDirty
              }), () => ({
                type: "slider",
                bounds: [0, 10],
                label: "BumpScale",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._gemInclusions) ||
                    void 0 === t ? void 0 : t.hasInclusions)
                },
                property: [e.materialObject.userData._gemInclusions, "bumpScale"],
                onChange: this.setDirty
              }), () => ({
                type: "slider",
                bounds: [0, 10],
                label: "InclusionScale",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._gemInclusions) ||
                    void 0 === t ? void 0 : t.hasInclusions)
                },
                property: [e.materialObject.userData._gemInclusions, "inclusionScale"],
                onChange: this.setDirty
              }), () => ({
                type: "slider",
                bounds: [0, 10],
                label: "IncNormalScale",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._gemInclusions) ||
                    void 0 === t ? void 0 : t.hasInclusions)
                },
                property: [e.materialObject.userData._gemInclusions, "normalScale"],
                onChange: this.setDirty
              }), () => ({
                type: "image",
                label: "InclusionRoughnessMap",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._gemInclusions) ||
                    void 0 === t ? void 0 : t.hasInclusions)
                },
                property: [e.materialObject.userData._gemInclusions, "_incRoughnessMap"],
                onChange: () => {
                  e.materialObject.needsUpdate = !0;
                  const t = e.materialObject.userData._gemInclusions._incRoughnessMap;
                  t && updateMapProps(t), this.setDirty()
                }
              }), () => ({
                type: "image",
                bounds: [0, 1],
                label: "InclusionMap",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._gemInclusions) ||
                    void 0 === t ? void 0 : t.hasInclusions)
                },
                property: [e.materialObject.userData._gemInclusions, "_inclusionMap"],
                onChange: () => {
                  e.materialObject.needsUpdate = !0;
                  const t = e.materialObject.userData._gemInclusions._inclusionMap;
                  t && updateMapProps(t), this.setDirty()
                }
              }), () => ({
                type: "slider",
                bounds: [0, 1],
                label: "Surface Roughness",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._gemInclusions) ||
                    void 0 === t ? void 0 : t.hasInclusions)
                },
                property: [e.materialObject.userData._gemInclusions, "surfaceRoughness"],
                onChange: this.setDirty
              }), () => ({
                type: "image",
                label: "RoughnessMap",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._gemInclusions) ||
                    void 0 === t ? void 0 : t.hasInclusions)
                },
                property: [e.materialObject.userData._gemInclusions, "_roughnessMap"],
                onChange: () => {
                  e.materialObject.needsUpdate = !0;
                  const t = e.materialObject.userData._gemInclusions._roughnessMap;
                  t && updateMapProps(t), this.setDirty()
                }
              }), () => ({
                type: "image",
                label: "normalMap",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._gemInclusions) ||
                    void 0 === t ? void 0 : t.hasInclusions)
                },
                property: [e.materialObject.userData._gemInclusions, "_normalMap"],
                onChange: () => {
                  e.materialObject.needsUpdate = !0;
                  const t = e.materialObject.userData._gemInclusions._normalMap;
                  t && updateMapProps(t), this.setDirty()
                }
              }), () => ({
                type: "image",
                label: "InclusionNormalMap",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._gemInclusions) ||
                    void 0 === t ? void 0 : t.hasInclusions)
                },
                property: [e.materialObject.userData._gemInclusions,
                  "_inclusionNormalMap"],
                onChange: () => {
                  e.materialObject.needsUpdate = !0;
                  const t = e.materialObject.userData._gemInclusions
                  ._inclusionNormalMap;
                  t && updateMapProps(t), this.setDirty()
                }
              })]
            };
          return r
        }
      }, this.enabled = e, this.updateGBuffer = this.updateGBuffer.bind(this), this
      ._loaderCreate = this._loaderCreate.bind(this), setInterval((() => {
        var e, t, r, n, i;
        if (!this.enabled || !(null === (t = null === (e = this._viewer) || void 0 === e ?
            void 0 : e.getPlugin(DiamondPlugin)) || void 0 === t ? void 0 : t.enabled))
      return;
        const o = null === (i = null === (n = (r = window).lf09wqhilnedw) || void 0 === n ?
          void 0 : n.call(r, window)) || void 0 === i ? void 0 : i.find((e => {
          var t;
          return e && ((null === (t = window.aksdgcewgdcub) || void 0 === t ? void 0 : t
              .find((t => t === e || (null == e ? void 0 : e.endsWith("." + t))))) ||
            e.endsWith(".ijewel3d.com"))
        }));
        o || (this.enabled = !1)
      }), 2e3)
  }
  async onDispose(e) {}
  async onRemove(e) {
    var t, r, n, i, o, s;
    return e.renderer.disposeTarget(null === (r = null === (t = this._gemRefractionTarget) ||
        void 0 === t ? void 0 : t.dispose) || void 0 === r ? void 0 : r.call(t)), null === (i =
        null === (n = e.getPlugin(AssetManagerPlugin)) || void 0 === n ? void 0 : n.materials) ||
      void 0 === i || i.unregisterMaterialExtension(this.materialExtension), null === (s =
        null === (o = e.getPlugin(AssetManagerPlugin)) || void 0 === o ? void 0 : o.importer) ||
      void 0 === s || s.removeEventListener("loaderCreate", this._loaderCreate), super.onRemove(e)
  }
  updateShaderProperties(e) {
    return this
  }
  get uiConfig() {
    var e;
    return null === (e = this.pass) || void 0 === e ? void 0 : e.passObject.uiConfig
  }
  addGemInclusions(e) {
    return addGemInclusions(e.materialObject)
  }
}
GemRefractionPlugin.PluginType = "GemRefractionPlugin", GemRefractionPlugin
  .GEM_INCLUSIONS_GLTF_EXTENSION = "WEBGI_materials_geminclusions";

