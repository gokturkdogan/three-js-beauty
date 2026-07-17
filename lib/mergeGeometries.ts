import * as THREE from "three";

/**
 * Minimal position/normal geometry merge — avoids pulling in the full
 * three/examples BufferGeometryUtils for a single helper. Input geometries are
 * disposed after being copied.
 */
export function mergeGeometries(
  geometries: THREE.BufferGeometry[]
): THREE.BufferGeometry {
  const merged = new THREE.BufferGeometry();
  let vertexCount = 0;
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];

  for (const geo of geometries) {
    const pos = geo.attributes.position;
    const nor = geo.attributes.normal;
    for (let i = 0; i < pos.count; i++) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      if (nor) normals.push(nor.getX(i), nor.getY(i), nor.getZ(i));
    }
    const idx = geo.index;
    if (idx) {
      for (let i = 0; i < idx.count; i++) {
        indices.push(idx.getX(i) + vertexCount);
      }
    }
    vertexCount += pos.count;
    geo.dispose();
  }

  merged.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  if (normals.length) {
    merged.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  }
  if (indices.length) merged.setIndex(indices);
  merged.computeVertexNormals();
  return merged;
}
