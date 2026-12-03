/* Shared helpers for per-town set-dressing modules. */
import * as THREE from 'three';
export const GOLD = new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: .85, roughness: .28, emissive: 0x4a3000, emissiveIntensity: .6 });
export const glowMat = (c, op) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false });
