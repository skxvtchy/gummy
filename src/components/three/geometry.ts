import * as THREE from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Gummy shapes are modelled as signed distance fields (smooth blobs that melt
// into each other, exactly like molded gelatin) and meshed once with marching
// cubes. Results are cached, so every scene shares the same geometry.

export type GummyShape = "bear" | "bolt" | "ring";

type SDF = (x: number, y: number, z: number) => number;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function smin(a: number, b: number, k: number) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

function sphere(x: number, y: number, z: number, cx: number, cy: number, cz: number, r: number) {
  return Math.hypot(x - cx, y - cy, z - cz) - r;
}

function ellipsoid(
  x: number,
  y: number,
  z: number,
  cx: number,
  cy: number,
  cz: number,
  rx: number,
  ry: number,
  rz: number,
) {
  const px = x - cx;
  const py = y - cy;
  const pz = z - cz;
  const k0 = Math.hypot(px / rx, py / ry, pz / rz);
  const k1 = Math.hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
  if (k1 === 0) return -Math.min(rx, ry, rz);
  return (k0 * (k0 - 1)) / k1;
}

function capsule(
  x: number,
  y: number,
  z: number,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  r: number,
) {
  const pax = x - ax;
  const pay = y - ay;
  const paz = z - az;
  const bax = bx - ax;
  const bay = by - ay;
  const baz = bz - az;
  const h = clamp((pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz), 0, 1);
  return Math.hypot(pax - bax * h, pay - bay * h, paz - baz * h) - r;
}

function polygon2d(px: number, py: number, verts: [number, number][]) {
  let d = (px - verts[0][0]) ** 2 + (py - verts[0][1]) ** 2;
  let s = 1;
  for (let i = 0, j = verts.length - 1; i < verts.length; j = i, i++) {
    const [vix, viy] = verts[i];
    const [vjx, vjy] = verts[j];
    const ex = vjx - vix;
    const ey = vjy - viy;
    const wx = px - vix;
    const wy = py - viy;
    const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1);
    const bx = wx - ex * t;
    const by = wy - ey * t;
    d = Math.min(d, bx * bx + by * by);
    const c1 = py >= viy;
    const c2 = py < vjy;
    const c3 = ex * wy > ey * wx;
    if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
  }
  return s * Math.sqrt(d);
}

/** A chubby, slightly flattened gummy bear. Faces +Z. */
const bearSDF: SDF = (x, y, z) => {
  const ax = Math.abs(x); // mirror for symmetric parts
  // belly + chest
  let d = ellipsoid(x, y, z, 0, -0.2, 0, 0.36, 0.42, 0.27);
  // head
  d = smin(d, ellipsoid(x, y, z, 0, 0.36, 0, 0.32, 0.27, 0.25), 0.14);
  // ears
  d = smin(d, sphere(ax, y, z, 0.22, 0.6, -0.02, 0.11), 0.06);
  // snout
  d = smin(d, ellipsoid(x, y, z, 0, 0.29, 0.2, 0.13, 0.095, 0.09), 0.07);
  // arms reaching forward a little
  d = smin(d, capsule(ax, y, z, 0.24, 0.02, 0.04, 0.39, -0.17, 0.11, 0.105), 0.09);
  // legs / feet
  d = smin(d, ellipsoid(ax, y, z, 0.2, -0.6, 0.05, 0.155, 0.165, 0.155), 0.09);
  // tummy bulge
  d = smin(d, ellipsoid(x, y, z, 0, -0.25, 0.12, 0.24, 0.26, 0.16), 0.1);
  return d;
};

const BOLT: [number, number][] = (
  [
    [0.02, 0.82],
    [0.42, 0.82],
    [0.12, 0.16],
    [0.44, 0.16],
    [-0.24, -0.86],
    [-0.04, -0.04],
    [-0.38, -0.04],
  ] as [number, number][]
).map(([x, y]) => [x * 0.78, y * 0.78]);

/** A puffy lightning bolt, the brand's signature gummy. */
const boltSDF: SDF = (x, y, z) => {
  const d2 = polygon2d(x, y, BOLT);
  // pillow-like extrusion: thicker in the middle, rounded edges
  const h = 0.05 + 0.06 * clamp(-d2 * 4, 0, 1);
  const wx = d2;
  const wy = Math.abs(z) - h;
  const outside = Math.hypot(Math.max(wx, 0), Math.max(wy, 0));
  const inside = Math.min(Math.max(wx, wy), 0);
  return outside + inside - 0.14;
};

/** A fat sugar ring. Lies in the XY plane. */
const ringSDF: SDF = (x, y, z) => {
  const q = Math.hypot(x, y) - 0.52;
  return Math.hypot(q, z * 1.15) - 0.26;
};

// `bounds` are box half-extents that fully contain the shape. Cells well
// outside the box skip the (expensive) exact SDF.
const SHAPES: Record<GummyShape, { sdf: SDF; resolution: number; bounds: [number, number, number] }> = {
  bear: { sdf: bearSDF, resolution: 88, bounds: [0.52, 0.8, 0.33] },
  bolt: { sdf: boltSDF, resolution: 68, bounds: [0.5, 0.84, 0.25] },
  ring: { sdf: ringSDF, resolution: 60, bounds: [0.8, 0.8, 0.25] },
};

function gradient(sdf: SDF, x: number, y: number, z: number, out: THREE.Vector3) {
  const e = 0.002;
  out.set(
    sdf(x + e, y, z) - sdf(x - e, y, z),
    sdf(x, y + e, z) - sdf(x, y - e, z),
    sdf(x, y, z + e) - sdf(x, y, z - e),
  );
  return out.normalize();
}

function boxDistance(x: number, y: number, z: number, b: [number, number, number]) {
  const qx = Math.abs(x) - b[0];
  const qy = Math.abs(y) - b[1];
  const qz = Math.abs(z) - b[2];
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0);
}

function meshSDF(sdf: SDF, resolution: number, bounds: [number, number, number]): THREE.BufferGeometry {
  const mc = new MarchingCubes(resolution, new THREE.MeshBasicMaterial(), false, false, 160000);
  const size = mc.size;
  const half = size / 2;
  const field = mc.field;
  mc.isolation = 0;
  for (let z = 0; z < size; z++) {
    const fz = (z - half) / half;
    for (let y = 0; y < size; y++) {
      const fy = (y - half) / half;
      const row = z * size * size + y * size;
      for (let x = 0; x < size; x++) {
        const fx = (x - half) / half;
        const box = boxDistance(fx, fy, fz, bounds);
        // positive inside, negative outside
        field[row + x] = box > 0.06 ? -box : -sdf(fx, fy, fz);
      }
    }
  }
  mc.update();

  const count = mc.count;
  const positions = mc.positionArray.slice(0, count * 3);
  const normals = new Float32Array(count * 3);
  const n = new THREE.Vector3();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const face = new THREE.Vector3();

  for (let i = 0; i < count; i += 3) {
    a.fromArray(positions, i * 3);
    b.fromArray(positions, i * 3 + 3);
    c.fromArray(positions, i * 3 + 6);
    // make winding agree with the outward SDF normal
    face.subVectors(c, b).cross(a.clone().sub(b));
    const cx = (a.x + b.x + c.x) / 3;
    const cy = (a.y + b.y + c.y) / 3;
    const cz = (a.z + b.z + c.z) / 3;
    gradient(sdf, cx, cy, cz, n);
    if (face.dot(n) < 0) {
      positions.set([c.x, c.y, c.z], i * 3 + 3);
      positions.set([b.x, b.y, b.z], i * 3 + 6);
    }
  }
  for (let i = 0; i < count; i++) {
    gradient(sdf, positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2], n);
    normals.set([n.x, n.y, n.z], i * 3);
  }

  mc.geometry.dispose();
  (mc.material as THREE.Material).dispose();

  let geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  geo = mergeVertices(geo, 1e-5);
  geo.computeBoundingSphere();
  geo.computeBoundingBox();
  return geo;
}

const cache = new Map<GummyShape, THREE.BufferGeometry>();

export function getGummyGeometry(shape: GummyShape): THREE.BufferGeometry {
  let geo = cache.get(shape);
  if (!geo) {
    const { sdf, resolution, bounds } = SHAPES[shape];
    geo = meshSDF(sdf, resolution, bounds);
    cache.set(shape, geo);
  }
  return geo;
}
