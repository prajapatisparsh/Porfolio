import * as THREE from "three";

// Reads the first mesh of a .glb as a BufferGeometry: POSITION, NORMAL, optional TEXCOORD_0 and the index.
// Enough for the single-mesh parts in public/models (made with Sculta, see assets/3d), without shipping GLTFLoader.
// Goes through three's FileLoader and loading manager, so useLoader suspends and the loader's progress counts it.
export class GlbMeshLoader extends THREE.Loader<THREE.BufferGeometry> {
  load(url: string, onLoad: (g: THREE.BufferGeometry) => void, onProgress?: (e: ProgressEvent) => void, onError?: (e: unknown) => void) {
    new THREE.FileLoader(this.manager).setResponseType("arraybuffer").load(url, (buf) => {
      try { onLoad(parseGlbMesh(buf as ArrayBuffer)); } catch (e) { if (onError) onError(e); else throw e; }
    }, onProgress, onError);
  }
}

type Accessor = { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string };
const ARRAY: Record<number, Float32ArrayConstructor | Uint32ArrayConstructor | Uint16ArrayConstructor | Uint8ArrayConstructor> = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array };
const SIZE: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

export function parseGlbMesh(buf: ArrayBuffer): THREE.BufferGeometry {
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error("not a .glb");
  const jsonLen = dv.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jsonLen)));
  const binStart = 20 + jsonLen + 8; // BIN chunk header (length + type) follows the JSON chunk
  const prim = json.meshes[0].primitives[0];
  const read = (i: number) => {
    const a: Accessor = json.accessors[i], v = json.bufferViews[a.bufferView], Arr = ARRAY[a.componentType], n = SIZE[a.type];
    // copy out so the attribute does not keep the whole file alive and is correctly aligned
    const src = new Arr(buf.slice(binStart + (v.byteOffset ?? 0) + (a.byteOffset ?? 0), binStart + (v.byteOffset ?? 0) + (a.byteOffset ?? 0) + a.count * n * Arr.BYTES_PER_ELEMENT));
    return { array: src, itemSize: n };
  };
  const g = new THREE.BufferGeometry();
  for (const [name, attr] of [["POSITION", "position"], ["NORMAL", "normal"], ["TEXCOORD_0", "uv"]] as const) {
    if (prim.attributes[name] === undefined) continue;
    const { array, itemSize } = read(prim.attributes[name]);
    g.setAttribute(attr, new THREE.BufferAttribute(array, itemSize));
  }
  if (prim.indices !== undefined) g.setIndex(new THREE.BufferAttribute(read(prim.indices).array, 1));
  if (!g.getAttribute("normal")) g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}
