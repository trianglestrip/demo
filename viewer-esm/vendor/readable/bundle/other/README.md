# other 模块标注

> 自动生成自 `scripts/annotate-other.mjs`。`other/` 包含 runtime helper、vendor helper、嵌套 webpack 局部模块以及 WebGI 符号别名。

- index 记录：192 条
- 已分类：192 条
- 实际文件存在：192 条

## 分类统计

| role | count |
|------|------:|
| css-runtime | 3 |
| math-lib | 9 |
| style-runtime | 7 |
| ui-lib | 1 |
| unknown | 2 |
| webgi-alias | 170 |

## css-runtime

| id | file | returned | deps | note |
|----|------|----------|------|------|
| 364 | `module-364.js` |  |  | css-loader list runtime |
| 537 | `module-537.js` | t |  | css-loader source-map stringifier |
| 645 | `module-645.js` |  |  | css-loader runtime with @supports/@layer |

## math-lib

| id | file | returned | deps | note |
|----|------|----------|------|------|
| 101 | `module-101.js` |  | 986 | cwise entry |
| 151 | `module-151.js` | t | 161 | cwise compiler |
| 161 | `module-161.js` |  |  | uniq helper |
| 49 | `module-49.js` | i | 101 | ndarray-ops entry |
| 49 | `module-49-module-49.js` | jt |  | ndarray-ops entry |
| 872 | `module-872.js` |  |  | is-buffer helper |
| 881 | `module-881.js` | n | 872, 981 | ndarray core |
| 981 | `module-981.js` | t |  | iota helper |
| 986 | `module-986.js` |  | 151 | cwise thunk |

## style-runtime

| id | file | returned | deps | note |
|----|------|----------|------|------|
| 155 | `module-155.js` |  |  | style-loader DOM/CSP/update helper |
| 216 | `module-216.js` |  |  | style-loader DOM/CSP/update helper |
| 578 | `module-578.js` | r |  | style-loader DOM/CSP/update helper |
| 589 | `module-589.js` |  |  | style-loader DOM/CSP/update helper |
| 795 | `module-795.js` |  |  | style-loader DOM/CSP/update helper |
| 827 | `module-827.js` |  |  | style-loader DOM/CSP/update helper |
| 990 | `module-990.js` |  |  | style-loader DOM/CSP/update helper |

## ui-lib

| id | file | returned | deps | note |
|----|------|----------|------|------|
| 333 | `module-333.js` | e | 0, 1, 2, 3, 4, 101, 151, 161, 872, 981, 986 | CSS keyframe helper bundle with nested ndarray/cwise modules |

## unknown

| id | file | returned | deps | note |
|----|------|----------|------|------|
| 626 | `module-626.js` |  |  | needs manual cross-reference against app-runtime.full.js |
| 636 | `module-636.js` |  |  | needs manual cross-reference against app-runtime.full.js |

## webgi-alias

| id | file | returned | deps | note |
|----|------|----------|------|------|
| 0 | `module-0.js` | Un |  | alias wrapper returning Un |
| 0 | `module-0-module-0.js` | progress |  | alias wrapper returning progress |
| 0 | `module-0-module-0.js` | progress |  | alias wrapper returning progress |
| 0 | `module-0-module-0.js` | progress |  | alias wrapper returning progress |
| 0 | `module-0-module-0.js` | progress |  | alias wrapper returning progress |
| 0 | `module-0-module-0.js` | progress |  | alias wrapper returning progress |
| 0 | `module-0-module-0.js` | progress |  | alias wrapper returning progress |
| 0 | `module-0-module-0.js` | progress |  | alias wrapper returning progress |
| 0 | `module-0-module-0.js` | progress |  | alias wrapper returning progress |
| 0 | `module-0-module-0.js` | progress |  | alias wrapper returning progress |
| 0 | `module-0-module-0.js` | progress |  | alias wrapper returning progress |
| 0 | `module-0-module-0.js` | progress |  | alias wrapper returning progress |
| 0 | `module-0-module-0.js` | progress |  | alias wrapper returning progress |
| 0 | `module-0-module-0.js` | progress |  | alias wrapper returning progress |
| 0 | `module-0-module-0.js` | progress |  | alias wrapper returning progress |
| 0 | `module-00.js` | addBloomData |  | alias wrapper returning addBloomData |
| 0 | `module-0-module-0.js` | progress |  | alias wrapper returning progress |
| 0 | `module-0-module-0.js` | progress |  | alias wrapper returning progress |
| 0 | `module-00-module-00.js` | uiVector |  | alias wrapper returning uiVector |
| 1 | `module-1.js` | Nn |  | alias wrapper returning Nn |
| 1 | `module-1-module-1.js` | combineDofShader |  | alias wrapper returning combineDofShader |
| 1 | `module-1-module-1.js` | combineDofShader |  | alias wrapper returning combineDofShader |
| 1 | `module-1-module-1.js` | combineDofShader |  | alias wrapper returning combineDofShader |
| 1 | `module-1-module-1.js` | combineDofShader |  | alias wrapper returning combineDofShader |
| 1 | `module-1-module-1.js` | combineDofShader |  | alias wrapper returning combineDofShader |
| 1 | `module-1-module-1.js` | combineDofShader |  | alias wrapper returning combineDofShader |
| 1 | `module-1-module-1.js` | combineDofShader |  | alias wrapper returning combineDofShader |
| 1 | `module-1-module-1.js` | combineDofShader |  | alias wrapper returning combineDofShader |
| 1 | `module-01.js` | et |  | alias wrapper returning et |
| 15 | `module-15.js` | unzip |  | alias wrapper returning unzip |
| 16 | `module-16.js` | KTXLoadPlugin |  | alias wrapper returning KTXLoadPlugin |
| 17 | `module-17.js` | copyMaterialUserData |  | alias wrapper returning copyMaterialUserData |
| 186 | `module-186.js` | r |  | alias wrapper returning r |
| 2 | `module-2.js` | Du |  | alias wrapper returning Du |
| 2 | `module-2-module-2.js` | smooth |  | alias wrapper returning smooth |
| 2 | `module-2-module-2.js` | smooth |  | alias wrapper returning smooth |
| 2 | `module-2-module-2.js` | smooth |  | alias wrapper returning smooth |
| 2 | `module-2-module-2.js` | smooth |  | alias wrapper returning smooth |
| 2 | `module-2-module-2.js` | smooth |  | alias wrapper returning smooth |
| 2 | `module-2-module-2.js` | smooth |  | alias wrapper returning smooth |
| 2 | `module-2-module-2.js` | smooth |  | alias wrapper returning smooth |
| 2 | `module-2-module-2.js` | smooth |  | alias wrapper returning smooth |
| 2 | `module-2-module-2.js` | smooth |  | alias wrapper returning smooth |
| 2 | `module-2-module-2.js` | smooth |  | alias wrapper returning smooth |
| 2 | `module-2-module-2.js` | smooth |  | alias wrapper returning smooth |
| 2 | `module-2-module-2.js` | smooth |  | alias wrapper returning smooth |
| 20 | `module-20.js` | Gu |  | alias wrapper returning Gu |
| 23 | `module-23.js` | wt |  | alias wrapper returning wt |
| 282 | `module-282.js` | r |  | alias wrapper returning r |
| 3 | `module-3.js` | Dt |  | alias wrapper returning Dt |
| 3 | `module-3-module-3.js` | serializable |  | alias wrapper returning serializable |
| 3 | `module-3-module-3.js` | serializable |  | alias wrapper returning serializable |
| 3 | `module-3-module-3.js` | serializable |  | alias wrapper returning serializable |
| 3 | `module-03.js` | GammaCorrectionExtension |  | alias wrapper returning GammaCorrectionExtension |
| 3 | `module-3-module-3.js` | serializable |  | alias wrapper returning serializable |
| 3 | `module-3-module-3.js` | serializable |  | alias wrapper returning serializable |
| 3 | `module-3-module-3.js` | serializable |  | alias wrapper returning serializable |
| 30 | `module-30.js` | GLTFKHRMaterialVariantsPlugin |  | alias wrapper returning GLTFKHRMaterialVariantsPlugin |
| 31 | `module-31.js` | LineSegmentsGeometry |  | alias wrapper returning LineSegmentsGeometry |
| 379 | `module-379.js` | r |  | alias wrapper returning r |
| 391 | `module-391.js` | s |  | alias wrapper returning s |
| 4 | `module-4.js` | xo |  | alias wrapper returning xo |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 4 | `module-4-module-4.js` | _t |  | alias wrapper returning _t |
| 44 | `module-44.js` | GLTFLoader2 |  | alias wrapper returning GLTFLoader2 |
| 46 | `module-46.js` | Nc |  | alias wrapper returning Nc |
| 46 | `module-46-module-46.js` | SimpleTextPlugin |  | alias wrapper returning SimpleTextPlugin |
| 5 | `module-5.js` | a |  | alias wrapper returning a |
| 5 | `module-5-module-5.js` | toIndexedGeometry |  | alias wrapper returning toIndexedGeometry |
| 5 | `module-5-module-5.js` | toIndexedGeometry |  | alias wrapper returning toIndexedGeometry |
| 5 | `module-5-module-5.js` | toIndexedGeometry |  | alias wrapper returning toIndexedGeometry |
| 5 | `module-5-module-5.js` | toIndexedGeometry |  | alias wrapper returning toIndexedGeometry |
| 5 | `module-5-module-5.js` | toIndexedGeometry |  | alias wrapper returning toIndexedGeometry |
| 5 | `module-5-module-5.js` | toIndexedGeometry |  | alias wrapper returning toIndexedGeometry |
| 5 | `module-5-module-5.js` | toIndexedGeometry |  | alias wrapper returning toIndexedGeometry |
| 5 | `module-5-module-5.js` | toIndexedGeometry |  | alias wrapper returning toIndexedGeometry |
| 5 | `module-5-module-5.js` | toIndexedGeometry |  | alias wrapper returning toIndexedGeometry |
| 5 | `module-5-module-5.js` | toIndexedGeometry |  | alias wrapper returning toIndexedGeometry |
| 5 | `module-5-module-5.js` | toIndexedGeometry |  | alias wrapper returning toIndexedGeometry |
| 5 | `module-5-module-5.js` | toIndexedGeometry |  | alias wrapper returning toIndexedGeometry |
| 5 | `module-5-module-5.js` | toIndexedGeometry |  | alias wrapper returning toIndexedGeometry |
| 52 | `module-52.js` | Y |  | alias wrapper returning Y |
| 52 | `module-52-module-52.js` | Qe |  | alias wrapper returning Qe |
| 58 | `module-58.js` | Co |  | alias wrapper returning Co |
| 58 | `module-58-module-58.js` | isAnimatableType |  | alias wrapper returning isAnimatableType |
| 58 | `module-58-module-58.js` | isAnimatableType |  | alias wrapper returning isAnimatableType |
| 6 | `module-6.js` | Je |  | alias wrapper returning Je |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 6 | `module-6-module-6.js` | zip |  | alias wrapper returning zip |
| 67 | `module-67.js` | animateObject |  | alias wrapper returning animateObject |
| 69 | `module-69.js` | Gi |  | alias wrapper returning Gi |
| 7 | `module-7.js` | fr |  | alias wrapper returning fr |
| 7 | `module-7-module-7.js` | wrap |  | alias wrapper returning wrap |
| 7 | `module-7-module-7.js` | wrap |  | alias wrapper returning wrap |
| 7 | `module-7-module-7.js` | wrap |  | alias wrapper returning wrap |
| 7 | `module-7-module-7.js` | wrap |  | alias wrapper returning wrap |
| 7 | `module-7-module-7.js` | wrap |  | alias wrapper returning wrap |
| 7 | `module-7-module-7.js` | wrap |  | alias wrapper returning wrap |
| 7 | `module-7-module-7.js` | wrap |  | alias wrapper returning wrap |
| 7 | `module-7-module-7.js` | wrap |  | alias wrapper returning wrap |
| 7 | `module-7-module-7.js` | wrap |  | alias wrapper returning wrap |
| 7 | `module-7-module-7.js` | wrap |  | alias wrapper returning wrap |
| 7 | `module-07.js` | OrbitControls3 |  | alias wrapper returning OrbitControls3 |
| 7 | `module-7-module-7.js` | wrap |  | alias wrapper returning wrap |
| 7 | `module-7-module-7.js` | wrap |  | alias wrapper returning wrap |
| 7 | `module-7-module-7.js` | wrap |  | alias wrapper returning wrap |
| 7 | `module-7-module-7.js` | wrap |  | alias wrapper returning wrap |
| 73 | `module-73.js` | textureToCanvas |  | alias wrapper returning textureToCanvas |
| 74 | `module-74.js` | FFMPEGRecorder |  | alias wrapper returning FFMPEGRecorder |
| 8 | `module-8.js` | dh |  | alias wrapper returning dh |
| 8 | `module-8-module-8.js` | mixComplex |  | alias wrapper returning mixComplex |
| 8 | `module-8-module-8.js` | mixComplex |  | alias wrapper returning mixComplex |
| 8 | `module-8-module-8.js` | mixComplex |  | alias wrapper returning mixComplex |
| 8 | `module-8-module-8.js` | mixComplex |  | alias wrapper returning mixComplex |
| 8 | `module-8-module-8.js` | mixComplex |  | alias wrapper returning mixComplex |
| 8 | `module-8-module-8.js` | mixComplex |  | alias wrapper returning mixComplex |
| 8 | `module-8-module-8.js` | mixComplex |  | alias wrapper returning mixComplex |
| 8 | `module-8-module-8.js` | mixComplex |  | alias wrapper returning mixComplex |
| 8 | `module-8-module-8.js` | mixComplex |  | alias wrapper returning mixComplex |
| 80 | `module-80.js` | X |  | alias wrapper returning X |
| 9 | `module-9.js` | Ae |  | alias wrapper returning Ae |
| 9 | `module-9-module-9.js` | it |  | alias wrapper returning it |
| 9 | `module-9-module-9.js` | it |  | alias wrapper returning it |
| 9 | `module-9-module-9.js` | it |  | alias wrapper returning it |
| 9 | `module-9-module-9.js` | it |  | alias wrapper returning it |
| 9 | `module-9-module-9.js` | it |  | alias wrapper returning it |
| 9 | `module-9-module-9.js` | it |  | alias wrapper returning it |
| 9 | `module-9-module-9.js` | it |  | alias wrapper returning it |
| 9 | `module-9-module-9.js` | it |  | alias wrapper returning it |
| 9 | `module-9-module-9.js` | it |  | alias wrapper returning it |
| 9 | `module-9-module-9.js` | it |  | alias wrapper returning it |
| 9 | `module-9-module-9.js` | it |  | alias wrapper returning it |
| 9 | `module-9-module-9.js` | it |  | alias wrapper returning it |
| 9 | `module-9-module-9.js` | it |  | alias wrapper returning it |
| 9 | `module-9-module-9.js` | it |  | alias wrapper returning it |
| 90 | `module-90.js` | Ye |  | alias wrapper returning Ye |
| 98 | `module-98.js` | write |  | alias wrapper returning write |
