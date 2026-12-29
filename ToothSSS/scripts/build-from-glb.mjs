#!/usr/bin/env node
/**
 * build-from-glb.mjs
 * Reads ToothSSS/assets/human-gums-and-teeth.glb, bakes thickness/AO per vertex,
 * and writes ToothSSS/assets/teeth.bin (TOOT v3) + copies textures.
 *
 * v3 layout (little-endian):
 *   0  uint32 magic 0x544f4f54 ('TOOT')
 *   4  uint32 version = 3
 *   8  uint32 vertexCount
 *   12 uint32 indexCount
 *   16 float32[10] * vertexCount: pos3, nrm3, uv2, thickness, ao
 *      uint32[indexCount] indices
 *
 * Usage: node scripts/build-from-glb.mjs
 */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const GLB = resolve(HERE, '..', 'assets', 'human-gums-and-teeth.glb');
const OUT = resolve(HERE, '..', 'assets', 'teeth.bin');

const clamp = (x,a,b)=>x<a?a:x>b?b:x;

function parseGlb(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  if (dv.getUint32(0,true) !== 0x46546c67) throw new Error('not glb');
  let off = 12;
  const chunks=[];
  while (off + 8 <= buf.length) {
    const len = dv.getUint32(off,true);
    const type = dv.getUint32(off+4,true);
    chunks.push({type, data: buf.slice(off+8, off+8+len)});
    off += 8 + len;
  }
  const json = JSON.parse(chunks.find(c=>c.type===0x4E4F534A).data.toString('utf8'));
  const bin = chunks.find(c=>c.type===0x004E4942).data;
  return {json, bin};
}

function readAccessor(json, bin, index) {
  const acc = json.accessors[index];
  const bv = json.bufferViews[acc.bufferView];
  const off = (bv.byteOffset||0) + (acc.byteOffset||0);
  const compCount = {SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[acc.type];
  const ctor = {5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[acc.componentType];
  const stride = bv.byteStride ? bv.byteStride / ctor.BYTES_PER_ELEMENT : compCount;
  // deinterleave if strided
  if (stride === compCount) {
    return {data:new ctor(bin.buffer, bin.byteOffset + off, acc.count * compCount), count:acc.count, compCount, acc};
  }
  const out = new ctor(acc.count * compCount);
  const src = new ctor(bin.buffer, bin.byteOffset + off, (acc.count - 1) * stride + compCount);
  for(let i=0;i<acc.count;i++) for(let c=0;c<compCount;c++) out[i*compCount+c]=src[i*stride+c];
  return {data:out, count:acc.count, compCount, acc};
}

// ---- simple triangle grid for raycasting ----
function buildTriGrid(positions, indices) {
  const triCount = indices.length/3;
  const bmin=[Infinity,Infinity,Infinity], bmax=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<positions.length;i+=3){
    for(let k=0;k<3;k++){ const v=positions[i+k]; if(v<bmin[k]) bmin[k]=v; if(v>bmax[k]) bmax[k]=v; }
  }
  const pad=0.5; for(let k=0;k<3;k++){ bmin[k]-=pad; bmax[k]+=pad; }
  const dims=[0,0,0];
  const size=[bmax[0]-bmin[0], bmax[1]-bmin[1], bmax[2]-bmin[2]];
  const targetCell = Math.max(size[0],size[1],size[2]) / 48;
  for(let k=0;k<3;k++) dims[k]=Math.max(1, Math.ceil(size[k]/targetCell));
  const cell=[size[0]/dims[0], size[1]/dims[1], size[2]/dims[2]];
  const buckets = Array(dims[0]*dims[1]*dims[2]).fill(null).map(()=>[]);
  const idx3=(ix,iy,iz)=>ix + dims[0]*(iy + dims[1]*iz);
  const clampi=(v,lo,hi)=>v<lo?lo:v>hi?hi:v;
  for(let t=0;t<triCount;t++){
    const i0=indices[t*3]*3, i1=indices[t*3+1]*3, i2=indices[t*3+2]*3;
    let mn=[Infinity,Infinity,Infinity], mx=[-Infinity,-Infinity,-Infinity];
    for(const i of [i0,i1,i2]) for(let k=0;k<3;k++){ const v=positions[i+k]; if(v<mn[k]) mn[k]=v; if(v>mx[k]) mx[k]=v; }
    const x0=clampi(Math.floor((mn[0]-bmin[0])/cell[0]),0,dims[0]-1);
    const x1=clampi(Math.floor((mx[0]-bmin[0])/cell[0]),0,dims[0]-1);
    const y0=clampi(Math.floor((mn[1]-bmin[1])/cell[1]),0,dims[1]-1);
    const y1=clampi(Math.floor((mx[1]-bmin[1])/cell[1]),0,dims[1]-1);
    const z0=clampi(Math.floor((mn[2]-bmin[2])/cell[2]),0,dims[2]-1);
    const z1=clampi(Math.floor((mx[2]-bmin[2])/cell[2]),0,dims[2]-1);
    for(let z=z0;z<=z1;z++) for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) buckets[idx3(x,y,z)].push(t);
  }
  return {bmin,bmax,dims,cell,buckets,positions,indices,triCount};
}

function rayTri(ox,oy,oz, dx,dy,dz, ax,ay,az, bx,by,bz, cx,cy,cz){
  const e1x=bx-ax,e1y=by-ay,e1z=bz-az, e2x=cx-ax,e2y=cy-ay,e2z=cz-az;
  const px=dy*e2z-dz*e2y, py=dz*e2x-dx*e2z, pz=dx*e2y-dy*e2x;
  const det=e1x*px+e1y*py+e1z*pz;
  if (Math.abs(det) < 1e-8) return -1;
  const inv=1/det;
  const tx=ox-ax, ty=oy-ay, tz=oz-az;
  const u=(tx*px+ty*py+tz*pz)*inv; if(u<0||u>1) return -1;
  const qx=ty*e1z-tz*e1y, qy=tz*e1x-tx*e1z, qz=tx*e1y-ty*e1x;
  const v=(dx*qx+dy*qy+dz*qz)*inv; if(v<0||u+v>1) return -1;
  const t=(e2x*qx+e2y*qy+e2z*qz)*inv;
  return t>1e-5 ? t : -1;
}

function raycast(grid, ox,oy,oz, dx,dy,dz, maxT=1e9){
  const {bmin,bmax,dims,cell,buckets,positions,indices}=grid;
  // march through grid cells (simple DDA)
  let tmin=0, tmax=maxT;
  for(let k=0;k<3;k++){
    const o=[ox,oy,oz][k], d=[dx,dy,dz][k], b0=bmin[k], b1=bmax[k];
    if (Math.abs(d) < 1e-8){ if(o<b0||o>b1) return -1; }
    else { let t1=(b0-o)/d, t2=(b1-o)/d; if(t1>t2){const tmp=t1;t1=t2;t2=tmp;} if(t1>tmin)tmin=t1; if(t2<tmax)tmax=t2; if(tmin>tmax) return -1; }
  }
  tmin=Math.max(tmin,0);
  let t = tmin + 1e-4;
  let px=ox+dx*t, py=oy+dy*t, pz=oz+dz*t;
  const stepX = dx===0?1e30:Math.abs(cell[0]/dx);
  const stepY = dy===0?1e30:Math.abs(cell[1]/dy);
  const stepZ = dz===0?1e30:Math.abs(cell[2]/dz);
  let ix = clamp(Math.floor((px-bmin[0])/cell[0]),0,dims[0]-1);
  let iy = clamp(Math.floor((py-bmin[1])/cell[1]),0,dims[1]-1);
  let iz = clamp(Math.floor((pz-bmin[2])/cell[2]),0,dims[2]-1);
  const dirX = dx>0?1:dx<0?-1:0, dirY=dy>0?1:dy<0?-1:0, dirZ=dz>0?1:dz<0?-1:0;
  const nextBoundary=(i,dir,b0,c,o,d)=>{ const nb = b0 + (dir>0?i+1:i)*c; return d===0?1e30:(nb-o)/d; };
  let tMaxX = nextBoundary(ix,dirX,bmin[0],cell[0],ox,dx);
  let tMaxY = nextBoundary(iy,dirY,bmin[1],cell[1],oy,dy);
  let tMaxZ = nextBoundary(iz,dirZ,bmin[2],cell[2],oz,dz);
  let best=-1;
  const seen = new Set(); // small local dedupe (by tri index) - cheap enough
  for(let steps=0; steps<dims[0]+dims[1]+dims[2]+4; steps++){
    if(ix<0||iy<0||iz<0||ix>=dims[0]||iy>=dims[1]||iz>=dims[2]) break;
    const bucket = buckets[ix + dims[0]*(iy + dims[1]*iz)];
    for(let bi=0; bi<bucket.length; bi++){
      const tri=bucket[bi];
      const a=indices[tri*3]*3,b=indices[tri*3+1]*3,c=indices[tri*3+2]*3;
      const hit = rayTri(ox,oy,oz,dx,dy,dz, positions[a],positions[a+1],positions[a+2], positions[b],positions[b+1],positions[b+2], positions[c],positions[c+1],positions[c+2]);
      if(hit>0 && hit<=maxT && (best<0||hit<best)) best=hit;
    }
    if(best>0){
      // if best is within current cell exit distance, safe to return
      const tExit = Math.min(tMaxX,tMaxY,tMaxZ) + 1e-4;
      if(best <= tExit) return best;
    }
    if(tMaxX < tMaxY){ if(tMaxX < tMaxZ){ ix+=dirX; t=tMaxX; tMaxX+=stepX; } else { iz+=dirZ; t=tMaxZ; tMaxZ+=stepZ; } }
    else { if(tMaxY < tMaxZ){ iy+=dirY; t=tMaxY; tMaxY+=stepY; } else { iz+=dirZ; t=tMaxZ; tMaxZ+=stepZ; } }
    if(t>tmax) break;
  }
  return best;
}

function main(){
  const glb = readFileSync(GLB);
  const {json,bin} = parseGlb(glb);
  const prim = json.meshes[0].primitives[0];
  const posA = readAccessor(json,bin,prim.attributes.POSITION);
  const nrmA = readAccessor(json,bin,prim.attributes.NORMAL);
  const uvA  = readAccessor(json,bin,prim.attributes.TEXCOORD_0);
  const idxA = readAccessor(json,bin,prim.indices);
  const n = posA.count;
  const positions = new Float32Array(posA.data); // copy
  const normals = new Float32Array(nrmA.data);
  const uvs = new Float32Array(uvA.data);
  const indices = idxA.data instanceof Uint32Array ? new Uint32Array(idxA.data) : new Uint32Array(Array.from(idxA.data));

  // center and scale to similar size as previous demo (width ~62mm)
  let mn=[Infinity,Infinity,Infinity], mx=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<n;i++){ for(let k=0;k<3;k++){ const v=positions[i*3+k]; if(v<mn[k]) mn[k]=v; if(v>mx[k]) mx[k]=v; } }
  const size=[mx[0]-mn[0], mx[1]-mn[1], mx[2]-mn[2]];
  const center=[(mn[0]+mx[0])/2,(mn[1]+mx[1])/2,(mn[2]+mx[2])/2];
  // model appears to be y up/down? bounds show y [-0.487,0.486] (height) and z [-0.854,0.849] depth and x width [-0.946,0.946]
  // Our scene expects y up with height ~30mm, width ~60-70mm. Scale by width.
  const targetWidth = 64.0;
  const scale = targetWidth / size[0];
  for(let i=0;i<n;i++){
    positions[i*3+0] = (positions[i*3+0]-center[0]) * scale;
    positions[i*3+1] = (positions[i*3+1]-center[1]) * scale;
    positions[i*3+2] = (positions[i*3+2]-center[2]) * scale;
    // keep normals as-is (assuming uniform scale); normalize
    const nx=normals[i*3], ny=normals[i*3+1], nz=normals[i*3+2];
    const l=Math.hypot(nx,ny,nz)||1; normals[i*3]=nx/l; normals[i*3+1]=ny/l; normals[i*3+2]=nz/l;
  }
  // recompute bounds
  mn=[Infinity,Infinity,Infinity]; mx=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<n;i++){ for(let k=0;k<3;k++){ const v=positions[i*3+k]; if(v<mn[k]) mn[k]=v; if(v>mx[k]) mx[k]=v; } }
  console.log('[glb]', {verts:n, tris:indices.length/3, size:size.map(v=>+(v*scale).toFixed(2)), min:mn.map(v=>+v.toFixed(2)), max:mx.map(v=>+v.toFixed(2))});

  console.log('[bake] building grid...');
  const grid = buildTriGrid(positions, indices);
  console.log('[bake] grid', grid.dims, 'cells');

  const thickness = new Float32Array(n);
  const ao = new Float32Array(n);
  let tMin=1e9,tMax=0,tSum=0,aoSum=0;
  for(let i=0;i<n;i++){
    const x=positions[i*3], y=positions[i*3+1], z=positions[i*3+2];
    const nx=normals[i*3], ny=normals[i*3+1], nz=normals[i*3+2];
    // thickness: cast inward (-normal)
    const eps=0.03;
    const hit = raycast(grid, x-nx*eps, y-ny*eps, z-nz*eps, -nx,-ny,-nz, 80);
    const th = hit>0 ? clamp(hit+eps, 0.2, 80) : 6.0; // fallback
    thickness[i]=th; tSum+=th; if(th<tMin)tMin=th; if(th>tMax)tMax=th;
    // AO: few hemisphere rays using simple deterministic basis
    // build tangent frame
    const ax = Math.abs(nx) > 0.9 ? 0 : 1, ay = Math.abs(nx) > 0.9 ? 1 : 0, az = 0;
    // t1 = normalize(cross(n, a))
    let t1x=ny*az-nz*ay, t1y=nz*ax-nx*az, t1z=nx*ay-ny*ax;
    let tl=Math.hypot(t1x,t1y,t1z)||1; t1x/=tl; t1y/=tl; t1z/=tl;
    let t2x=ny*t1z-nz*t1y, t2y=nz*t1x-nx*t1z, t2z=nx*t1y-ny*t1x;
    // AO：余弦加权半球采样（16 向，捕捉牙缝 / 龈沟遮蔽）
    let occ = 0;
    const NAO = 16;
    for (let s = 0; s < NAO; s++) {
      const u = (s + 0.5) / NAO;
      const st = Math.sqrt(u), ct = Math.sqrt(Math.max(0, 1 - u));
      const theta = s * 2.399963229728653;
      const lx = st * Math.cos(theta), ly = st * Math.sin(theta), lz = ct;
      const dx = t1x * lx + t2x * ly + nx * lz;
      const dy = t1y * lx + t2y * ly + ny * lz;
      const dz = t1z * lx + t2z * ly + nz * lz;
      const h = raycast(grid, x + nx * 0.06, y + ny * 0.06, z + nz * 0.06, dx, dy, dz, 6.0);
      if (h > 0) occ += 1 - clamp(h / 6.0, 0, 1);
    }
    const aoV = clamp(1 - 1.25 * (occ / NAO), 0.28, 1.0);
    ao[i]=aoV; aoSum+=aoV;
    if((i+1)%2000===0) console.log(`[bake] ${i+1}/${n}`);
  }
  console.log('[bake] thickness', {min:+tMin.toFixed(2), avg:+(tSum/n).toFixed(2), max:+tMax.toFixed(2)});
  console.log('[bake] ao avg', +(aoSum/n).toFixed(2));

  // write v3
  const strideFloats = 10;
  const headerBytes = 16;
  const out = new ArrayBuffer(headerBytes + n*strideFloats*4 + indices.length*4);
  const dv = new DataView(out);
  dv.setUint32(0,0x544f4f54,true);
  dv.setUint32(4,3,true);
  dv.setUint32(8,n,true);
  dv.setUint32(12,indices.length,true);
  const f32 = new Float32Array(out, headerBytes, n*strideFloats);
  for(let i=0;i<n;i++){
    const o=i*strideFloats;
    f32[o]=positions[i*3]; f32[o+1]=positions[i*3+1]; f32[o+2]=positions[i*3+2];
    f32[o+3]=normals[i*3]; f32[o+4]=normals[i*3+1]; f32[o+5]=normals[i*3+2];
    f32[o+6]=uvs[i*2]; f32[o+7]=uvs[i*2+1];
    f32[o+8]=thickness[i]; f32[o+9]=ao[i];
  }
  new Uint32Array(out, headerBytes + n*strideFloats*4, indices.length).set(indices);
  writeFileSync(OUT, Buffer.from(out));
  console.log('[out]', OUT, (out.byteLength/1024).toFixed(0), 'KB');
}

main();
