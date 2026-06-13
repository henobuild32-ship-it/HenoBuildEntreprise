'use client';

import { useRef, useMemo, useCallback, useEffect, useState, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import { CountryData, DRCProvince } from '@/lib/geoData';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────
type GeoMode = 'world' | 'africa' | 'drc';

interface Globe3DProps {
  mode: GeoMode;
  focusCoords: [number, number] | null;
  countries: CountryData[];
  provinces: DRCProvince[];
  networkNodes: { name: string; coords: number[]; type: 'active' | 'expanding' | 'target'; score: number }[];
  onCountryClick: (country: CountryData) => void;
  onProvinceClick: (province: DRCProvince) => void;
  showNetwork: boolean;
}

/** Minimal GeoJSON feature shape used for border rendering */
interface GeoFeature {
  type: string;
  id?: string | number;
  properties: { name?: string };
  geometry: { type: string; coordinates: number[][][] | number[][][][] };
}

// ─────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────
const GLOBE_RADIUS = 2;
const BORDER_RADIUS = GLOBE_RADIUS * 1.001;

const TEXTURES = {
  dayMap: 'https://unpkg.com/three-globe@2.31.1/example/img/earth-blue-marble.jpg',
  nightMap: 'https://unpkg.com/three-globe@2.31.1/example/img/earth-night.jpg',
  bumpMap: 'https://unpkg.com/three-globe@2.31.1/example/img/earth-topology.png',
  specularMap: 'https://unpkg.com/three-globe@2.31.1/example/img/earth-water.png',
  cloudMap: 'https://unpkg.com/three-globe@2.31.1/example/img/earth-clouds.png',
};

const GEOJSON_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

const AFRICAN_COUNTRY_NAMES = new Set([
  'Democratic Republic of Congo', 'Republic of Congo', 'Angola', 'Nigeria', 'South Africa',
  'Kenya', 'Ethiopia', 'Egypt', 'Tanzania', 'Ghana', 'Cameroon', 'Senegal', 'Rwanda',
  'Uganda', 'Morocco', 'Mozambique', 'Madagascar', 'Ivory Coast', 'Zambia', 'Zimbabwe',
]);

/** Pre-defined meaningful network routes (indices into networkNodes) */
const NETWORK_CONNECTIONS: [number, number][] = [
  [0, 1], [0, 11], [0, 12], [0, 13], [0, 14],
  [1, 12], [1, 11], [11, 14],
  [0, 2], [0, 3], [1, 4], [11, 5],
  [2, 5], [3, 5],
  [2, 6], [3, 8], [4, 8], [6, 7], [7, 9], [4, 10],
];

// ─────────────────────────────────────────────────────────────
// Helper functions
// ─────────────────────────────────────────────────────────────

/** Convert latitude / longitude to a 3D position on a sphere */
function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
}

/** Create great-circle arc points elevated above the globe surface */
function createArcPoints(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number,
  segments: number = 64,
): THREE.Vector3[] {
  const start = latLngToVector3(startLat, startLng, GLOBE_RADIUS).normalize();
  const end = latLngToVector3(endLat, endLng, GLOBE_RADIUS).normalize();
  const angle = start.angleTo(end);

  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;

    let point: THREE.Vector3;
    if (angle < 0.001) {
      point = start.clone();
    } else {
      const sinAngle = Math.sin(angle);
      const a = Math.sin((1 - t) * angle) / sinAngle;
      const b = Math.sin(t * angle) / sinAngle;
      point = new THREE.Vector3(
        a * start.x + b * end.x,
        a * start.y + b * end.y,
        a * start.z + b * end.z,
      );
    }

    const elevation = Math.sin(t * Math.PI) * angle * 0.25;
    point.multiplyScalar(GLOBE_RADIUS + elevation * 0.3);

    points.push(point);
  }
  return points;
}

/** Add line-segment vertices from a GeoJSON coordinate ring */
function addRingSegments(ring: number[][], positions: number[]) {
  for (let i = 0; i < ring.length - 1; i++) {
    const [lng1, lat1] = ring[i];
    const [lng2, lat2] = ring[i + 1];
    const p1 = latLngToVector3(lat1, lng1, BORDER_RADIUS);
    const p2 = latLngToVector3(lat2, lng2, BORDER_RADIUS);
    positions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
  }
}

/** Build a THREE.BufferGeometry containing all border segments from GeoJSON features */
function createBorderGeometry(features: GeoFeature[]): THREE.BufferGeometry {
  const positions: number[] = [];

  features.forEach((f) => {
    const { geometry } = f;
    if (geometry.type === 'Polygon') {
      (geometry.coordinates as number[][][]).forEach((ring) => addRingSegments(ring, positions));
    } else if (geometry.type === 'MultiPolygon') {
      (geometry.coordinates as number[][][][]).forEach((polygon) =>
        polygon.forEach((ring) => addRingSegments(ring, positions)),
      );
    }
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return geo;
}

// ─────────────────────────────────────────────────────────────
// UPGRADED Shader strings
// ─────────────────────────────────────────────────────────────

const earthVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec2 vUv;
  varying vec3 vWorldPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const earthFragmentShader = /* glsl */ `
  uniform sampler2D dayMap;
  uniform sampler2D nightMap;
  uniform sampler2D bumpMap;
  uniform sampler2D specularMap;
  uniform vec3 sunDirection;
  uniform float uTime;
  uniform float uMode;

  varying vec3 vNormal;
  varying vec2 vUv;
  varying vec3 vWorldPosition;

  // ─── Noise functions for ocean shimmer ───
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.0;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 sunDir = normalize(sunDirection);
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);

    // ─── Texture sampling ───
    float bump = texture2D(bumpMap, vUv).r;
    float specMask = texture2D(specularMap, vUv).r; // 1.0 = water, 0.0 = land
    vec3 dayColor = texture2D(dayMap, vUv).rgb;
    vec3 nightColor = texture2D(nightMap, vUv).rgb;

    // ─── Day / night blending with cinematic terminator ───
    float sunDot = dot(normal, sunDir);
    float dayFactor = smoothstep(-0.2, 0.45, sunDot);

    // ─── OCEAN REALISM: depth-based coloring ───
    float waterLum = dot(dayColor, vec3(0.299, 0.587, 0.114));

    // Ocean color palette
    vec3 deepOcean    = vec3(0.000, 0.114, 0.239); // #001D3D
    vec3 oceanBlue    = vec3(0.000, 0.208, 0.400); // #003566
    vec3 tropical     = vec3(0.000, 0.588, 0.780); // #0096C7
    vec3 coastalCyan  = vec3(0.282, 0.792, 0.890); // #48CAE4
    vec3 shallowWater = vec3(0.565, 0.878, 0.937); // #90E0EF

    // Map water luminance to depth (darker texture = deeper ocean)
    float depth = 1.0 - waterLum;
    depth = smoothstep(0.15, 0.95, depth);

    vec3 oceanColor;
    if (depth > 0.7) {
      oceanColor = mix(oceanBlue, deepOcean, (depth - 0.7) / 0.3);
    } else if (depth > 0.4) {
      oceanColor = mix(tropical, oceanBlue, (depth - 0.4) / 0.3);
    } else if (depth > 0.15) {
      oceanColor = mix(coastalCyan, tropical, (depth - 0.15) / 0.25);
    } else {
      oceanColor = mix(shallowWater, coastalCyan, depth / 0.15);
    }

    // Coastal transition: blend lighter at land-water boundary
    float coastalBlend = smoothstep(0.3, 0.65, specMask) * (1.0 - smoothstep(0.65, 1.0, specMask));
    oceanColor = mix(oceanColor, shallowWater * 1.1, coastalBlend * 0.5);

    // Apply ocean coloring to water pixels
    dayColor = mix(dayColor, oceanColor, specMask * 0.7);

    // ─── OCEAN: animated sun glitter & shimmer ───
    if (specMask > 0.3) {
      // Sun glitter — concentrated sparkles
      vec2 shimmerUV = vUv * 180.0 + vec2(uTime * 0.025, uTime * 0.018);
      float shimmerNoise = fbm(shimmerUV);
      float glitter = pow(max(shimmerNoise, 0.0), 6.0) * 3.0 * dayFactor;

      // Moving specular highlights on water
      vec3 halfDir = normalize(sunDir + viewDir);
      float specPower = 128.0;
      float spec = pow(max(dot(normal, halfDir), 0.0), specPower);
      float movingSpec = spec * (0.7 + 0.3 * sin(uTime * 2.5 + vUv.x * 60.0 + vUv.y * 40.0));

      // Water surface ripple variation
      float ripple = noise(vUv * 120.0 + uTime * 0.04) * 0.04;

      dayColor += vec3(1.0, 0.97, 0.90) * (movingSpec + glitter) * 0.55 * specMask;
      dayColor += vec3(0.35, 0.65, 0.85) * ripple * specMask * dayFactor;

      // Broad specular on water (lower power = wider highlight)
      float broadSpec = pow(max(dot(normal, halfDir), 0.0), 32.0) * specMask * dayFactor;
      dayColor += vec3(0.7, 0.85, 1.0) * broadSpec * 0.25;
    }

    // ─── TERRAIN REALISM: biome-specific enhancements ───
    dayColor *= 0.82 + 0.18 * bump; // Bump-driven terrain variation
    float landMask = 1.0 - specMask;

    // Sahara Desert (lat ~15-35N, lng ~15W-35E)
    float saharaLat = smoothstep(0.28, 0.36, vUv.y) * (1.0 - smoothstep(0.40, 0.47, vUv.y));
    float saharaLng = smoothstep(0.40, 0.48, vUv.x) * (1.0 - smoothstep(0.58, 0.66, vUv.x));
    float saharaMask = saharaLat * saharaLng * landMask;
    vec3 saharaTint = vec3(0.92, 0.78, 0.48);
    dayColor = mix(dayColor, dayColor * saharaTint * 1.25, saharaMask * 0.4);

    // Arabian Desert
    float arabLat = smoothstep(0.30, 0.38, vUv.y) * (1.0 - smoothstep(0.42, 0.48, vUv.y));
    float arabLng = smoothstep(0.58, 0.64, vUv.x) * (1.0 - smoothstep(0.70, 0.76, vUv.x));
    float arabMask = arabLat * arabLng * landMask;
    dayColor = mix(dayColor, dayColor * vec3(0.90, 0.76, 0.50) * 1.2, arabMask * 0.3);

    // Congo Rainforest (lat ~5N-5S, lng ~15-30E)
    float congoLat = smoothstep(0.47, 0.52, vUv.y) * (1.0 - smoothstep(0.56, 0.61, vUv.y));
    float congoLng = smoothstep(0.51, 0.55, vUv.x) * (1.0 - smoothstep(0.63, 0.68, vUv.x));
    float congoMask = congoLat * congoLng * landMask;
    vec3 congoTint = vec3(0.12, 0.52, 0.08);
    dayColor = mix(dayColor, dayColor * congoTint * 1.45, congoMask * 0.45);

    // Amazon Rainforest
    float amazonLat = smoothstep(0.42, 0.48, vUv.y) * (1.0 - smoothstep(0.54, 0.60, vUv.y));
    float amazonLng = smoothstep(0.22, 0.28, vUv.x) * (1.0 - smoothstep(0.36, 0.42, vUv.x));
    float amazonMask = amazonLat * amazonLng * landMask;
    dayColor = mix(dayColor, dayColor * vec3(0.10, 0.50, 0.06) * 1.4, amazonMask * 0.35);

    // East African Highlands
    float eaLat = smoothstep(0.47, 0.52, vUv.y) * (1.0 - smoothstep(0.56, 0.62, vUv.y));
    float eaLng = smoothstep(0.56, 0.60, vUv.x) * (1.0 - smoothstep(0.64, 0.68, vUv.x));
    float eaMask = eaLat * eaLng * landMask * smoothstep(0.4, 0.7, bump);
    dayColor = mix(dayColor, dayColor * vec3(0.55, 0.50, 0.35) * 1.15, eaMask * 0.25);

    // Mountain regions (high bump on land)
    float mountainMask = smoothstep(0.55, 0.85, bump) * landMask;
    vec3 mountainTint = vec3(0.72, 0.65, 0.55); // Rocky brown
    dayColor = mix(dayColor, dayColor * mountainTint, mountainMask * 0.3);

    // Snow-covered areas (high latitude + high bump)
    float northSnow = smoothstep(0.82, 0.96, vUv.y) * smoothstep(0.35, 0.65, bump) * landMask;
    float southSnow = (1.0 - smoothstep(0.0, 0.06, vUv.y)) * smoothstep(0.35, 0.65, bump) * landMask;
    float snowMask = max(northSnow, southSnow);
    vec3 snowTint = vec3(1.15, 1.12, 1.08);
    dayColor = mix(dayColor, dayColor * snowTint, snowMask * 0.4);

    // Grasslands (medium latitudes, medium bump, on land)
    float grassMask = smoothstep(0.3, 0.5, bump) * (1.0 - smoothstep(0.5, 0.7, bump)) * landMask;
    grassMask *= smoothstep(0.15, 0.3, vUv.y) * (1.0 - smoothstep(0.75, 0.9, vUv.y));
    grassMask *= (1.0 - saharaMask) * (1.0 - congoMask);
    dayColor = mix(dayColor, dayColor * vec3(0.65, 0.72, 0.35) * 1.1, grassMask * 0.15);

    // ─── NIGHT SIDE: enhanced city lights ───
    nightColor *= 2.4; // Stronger city light boost
    nightColor *= vec3(1.15, 0.92, 0.65); // Warm amber glow

    // Add subtle ambient night illumination
    float nightAmbient = 0.008;
    nightColor += vec3(nightAmbient * 0.5, nightAmbient * 0.6, nightAmbient * 1.2);

    // ─── Blend day and night ───
    vec3 color = mix(nightColor, dayColor, dayFactor);

    // ─── Specular on water (main highlight) ───
    vec3 halfDir2 = normalize(sunDir + viewDir);
    float mainSpec = pow(max(dot(normal, halfDir2), 0.0), 64.0) * specMask * dayFactor;
    color += vec3(1.0, 0.97, 0.92) * mainSpec * 0.4;

    // ─── ATMOSPHERE rim glow (Fresnel with sun-aware coloring) ───
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.5);

    // Sun-aware atmosphere: blue on day, sunset tints near terminator, dim on night
    vec3 dayAtmosColor = vec3(0.3, 0.6, 1.0);
    vec3 sunsetAtmosColor = vec3(0.85, 0.4, 0.15);
    float sunsetFactor = smoothstep(-0.05, 0.2, sunDot) * (1.0 - smoothstep(0.2, 0.5, sunDot));
    vec3 atmosColor = mix(dayAtmosColor, sunsetAtmosColor, sunsetFactor * 0.5);
    color += atmosColor * fresnel * 0.32 * dayFactor;

    // Night-side rim: subtle blue glow
    color += vec3(0.04, 0.10, 0.30) * fresnel * 0.18 * (1.0 - dayFactor);

    // ─── MODE-SPECIFIC REGIONAL HIGHLIGHTS ───
    if (uMode > 0.5) {
      // Africa: broader, smoother highlight
      float aLat = smoothstep(0.0, 0.25, 1.0 - abs(vUv.y - 0.54) * 3.5);
      float aLng = smoothstep(0.0, 0.25, 1.0 - abs(vUv.x - 0.54) * 4.0);
      float africaGlow = aLat * aLng;
      color += vec3(0.0, 0.96, 1.0) * 0.055 * africaGlow * dayFactor;
      // Enhance Africa land colors
      color += vec3(0.0, 0.45, 0.25) * 0.04 * africaGlow * landMask * dayFactor;
      // African lakes: subtle blue highlights
      float lakeRegion = smoothstep(0.0, 0.1, 1.0 - abs(vUv.y - 0.52) * 8.0)
                       * smoothstep(0.0, 0.1, 1.0 - abs(vUv.x - 0.57) * 7.0);
      color += vec3(0.0, 0.3, 0.6) * 0.08 * lakeRegion * specMask * dayFactor;
    }
    if (uMode > 1.5) {
      // DRC: focused emerald glow
      float dLat = smoothstep(0.0, 0.18, 1.0 - abs(vUv.y - 0.555) * 8.0);
      float dLng = smoothstep(0.0, 0.18, 1.0 - abs(vUv.x - 0.555) * 7.0);
      float drcGlow = dLat * dLng;
      color += vec3(0.06, 0.72, 0.51) * 0.14 * drcGlow * dayFactor;

      // Congo Rainforest enhancement in DRC mode
      float cLat = smoothstep(0.0, 0.12, 1.0 - abs(vUv.y - 0.55) * 6.0);
      float cLng = smoothstep(0.0, 0.12, 1.0 - abs(vUv.x - 0.56) * 5.0);
      color += vec3(0.04, 0.38, 0.06) * 0.22 * cLat * cLng * landMask * dayFactor;

      // River hints (procedural subtle blue lines in rainforest)
      float riverNoise = noise(vUv * 350.0);
      float riverMask = smoothstep(0.47, 0.52, riverNoise) * cLat * cLng * landMask;
      color += vec3(0.08, 0.25, 0.45) * 0.18 * riverMask * dayFactor;

      // Lake highlight
      float lakeGlow = smoothstep(0.0, 0.06, 1.0 - abs(vUv.y - 0.53) * 12.0)
                      * smoothstep(0.0, 0.06, 1.0 - abs(vUv.x - 0.57) * 10.0);
      color += vec3(0.0, 0.4, 0.7) * 0.12 * lakeGlow * specMask * dayFactor;
    }

    // ─── Subtle vignette for depth ───
    float vignette = 1.0 - fresnel * 0.08;
    color *= vignette;

    gl_FragColor = vec4(color, 1.0);
  }
`;

// ─── Cloud Shaders (custom — replaces meshStandardMaterial) ───

const cloudVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec2 vUv;
  varying vec3 vWorldPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const cloudFragmentShader = /* glsl */ `
  uniform sampler2D cloudMap;
  uniform vec3 sunDirection;
  uniform float uTime;

  varying vec3 vNormal;
  varying vec2 vUv;
  varying vec3 vWorldPosition;

  // Simple noise for animation
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 sunDir = normalize(sunDirection);
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);

    // Sample cloud density from texture
    float density = texture2D(cloudMap, vUv).r;

    // Skip empty areas for performance
    if (density < 0.04) discard;

    // Animate density subtly — clouds shift and morph
    float animOffset = noise(vUv * 8.0 + uTime * 0.06) * 0.06;
    density = clamp(density + animOffset, 0.0, 1.0);

    // Day/night shading
    float sunDot = dot(normal, sunDir);
    float dayFactor = smoothstep(-0.1, 0.35, sunDot);

    // Cloud color: brilliant white on day side, very dim on night side
    vec3 dayCloud = vec3(0.97, 0.97, 1.0);
    vec3 nightCloud = vec3(0.015, 0.02, 0.05);
    vec3 cloudColor = mix(nightCloud, dayCloud, dayFactor);

    // Warm tint near terminator (sunset on clouds)
    float terminator = smoothstep(-0.05, 0.15, sunDot) * (1.0 - smoothstep(0.15, 0.45, sunDot));
    cloudColor = mix(cloudColor, vec3(1.0, 0.72, 0.42), terminator * 0.45);

    // Fresnel: clouds at edge are more transparent (volumetric feel)
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.0);

    // Cloud opacity: dense clouds opaque, thin clouds transparent
    float alpha = density * (0.55 * dayFactor + 0.06 * (1.0 - dayFactor));
    alpha *= (1.0 - fresnel * 0.5);

    // Specular highlight on cloud tops from sun
    vec3 halfDir = normalize(sunDir + viewDir);
    float spec = pow(max(dot(normal, halfDir), 0.0), 24.0) * density * dayFactor;
    cloudColor += vec3(1.0, 0.98, 0.95) * spec * 0.35;

    // Cloud shadow: slightly darken on the side away from sun
    float shadow = smoothstep(-0.3, 0.2, sunDot) * 0.3 + 0.7;
    cloudColor *= shadow;

    gl_FragColor = vec4(cloudColor, alpha);
  }
`;

// ─── Atmosphere Shaders (upgraded — sun-aware Rayleigh scattering) ───

const atmosphereVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 sunDirection;
  uniform float uTime;

  varying vec3 vNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    vec3 normal = normalize(vNormal);
    vec3 sunDir = normalize(sunDirection);

    // Fresnel intensity with wider falloff
    float fresnel = pow(0.72 - dot(normal, viewDir), 3.0);

    // Sun-aware Rayleigh scattering
    float sunDot = dot(normal, sunDir);

    // Day side: bright blue
    vec3 dayAtmos = vec3(0.3, 0.6, 1.0);
    // Sunset/sunrise: orange-red
    vec3 sunsetAtmos = vec3(0.95, 0.4, 0.08);
    // Night: very dim blue
    vec3 nightAtmos = vec3(0.04, 0.08, 0.25);

    float dayFactor = smoothstep(-0.2, 0.5, sunDot);
    float sunsetFactor = smoothstep(-0.08, 0.15, sunDot) * (1.0 - smoothstep(0.15, 0.4, sunDot));

    vec3 color = mix(nightAtmos, dayAtmos, dayFactor);
    color = mix(color, sunsetAtmos, sunsetFactor * 0.65);

    // Slight breathing animation for aliveness
    float pulse = 1.0 + sin(uTime * 0.4) * 0.015;

    float alpha = fresnel * 0.58 * pulse;

    gl_FragColor = vec4(color, alpha);
  }
`;

// ─── Star Field Shaders (upgraded — color variation, milky way) ───

const starVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aStarColor;
  uniform float uTime;
  varying float vAlpha;
  varying vec3 vStarColor;

  void main() {
    // Twinkling with varied speed
    float twinkle = sin(uTime * 1.2 + aPhase * 6.2831) * 0.25 + 0.75;
    vAlpha = twinkle;
    vStarColor = aStarColor;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (250.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const starFragmentShader = /* glsl */ `
  varying float vAlpha;
  varying vec3 vStarColor;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    // Soft glow falloff
    float alpha = (1.0 - smoothstep(0.0, 0.5, dist)) * vAlpha * 0.92;
    // Slight bright core
    float core = 1.0 - smoothstep(0.0, 0.15, dist);
    vec3 color = mix(vStarColor, vec3(1.0), core * 0.3);
    gl_FragColor = vec4(color, alpha);
  }
`;

// ─────────────────────────────────────────────────────────────
// Fallback sphere while textures load
// ─────────────────────────────────────────────────────────────
function FallbackSphere() {
  return (
    <mesh>
      <sphereGeometry args={[GLOBE_RADIUS, 32, 32]} />
      <meshStandardMaterial color="#0a1628" roughness={1} />
    </mesh>
  );
}

// ─────────────────────────────────────────────────────────────
// Earth Sphere — Premium satellite-quality shader
// ─────────────────────────────────────────────────────────────
function EarthSphere({ mode }: { mode: GeoMode }) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const [textures, setTextures] = useState<{
    dayMap: THREE.Texture | null;
    nightMap: THREE.Texture | null;
    bumpMap: THREE.Texture | null;
    specularMap: THREE.Texture | null;
  }>({ dayMap: null, nightMap: null, bumpMap: null, specularMap: null });

  // Load textures manually with error handling
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    const loaded: Record<string, THREE.Texture> = {};
    let mounted = true;

    const loadTexture = (url: string, key: string) => {
      return new Promise<void>((resolve) => {
        loader.load(
          url,
          (texture) => {
            if (mounted) {
              texture.anisotropy = 8;
              loaded[key] = texture;
              resolve();
            }
          },
          undefined,
          () => resolve(),
        );
      });
    };

    Promise.all([
      loadTexture(TEXTURES.dayMap, 'dayMap'),
      loadTexture(TEXTURES.nightMap, 'nightMap'),
      loadTexture(TEXTURES.bumpMap, 'bumpMap'),
      loadTexture(TEXTURES.specularMap, 'specularMap'),
    ]).then(() => {
      if (mounted) {
        setTextures({
          dayMap: loaded.dayMap || null,
          nightMap: loaded.nightMap || null,
          bumpMap: loaded.bumpMap || null,
          specularMap: loaded.specularMap || null,
        });
      }
    });

    return () => { mounted = false; };
  }, []);

  // Mode uniform update
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uMode.value = mode === 'world' ? 0 : mode === 'africa' ? 1 : 2;
    }
  }, [mode]);

  // Animate sun direction + time
  useFrame((state) => {
    if (materialRef.current) {
      const t = state.clock.elapsedTime;
      materialRef.current.uniforms.uTime.value = t;
      const sunAngle = t * 0.05;
      const sunDir = materialRef.current.uniforms.sunDirection.value as THREE.Vector3;
      sunDir.set(Math.cos(sunAngle), 0.3, Math.sin(sunAngle)).normalize();
    }
  });

  // Create uniforms object once — useState for stable reference
  const [uniforms] = useState(() => ({
    dayMap: { value: null as THREE.Texture | null },
    nightMap: { value: null as THREE.Texture | null },
    bumpMap: { value: null as THREE.Texture | null },
    specularMap: { value: null as THREE.Texture | null },
    sunDirection: { value: new THREE.Vector3(1, 0.3, 0.5).normalize() },
    uTime: { value: 0 },
    uMode: { value: 0 },
  }));

  // Set textures when loaded (mutating uniform values is standard Three.js pattern)
  useEffect(() => {
    /* eslint-disable react-hooks/immutability */
    uniforms.dayMap.value = textures.dayMap;
    uniforms.nightMap.value = textures.nightMap;
    uniforms.bumpMap.value = textures.bumpMap;
    uniforms.specularMap.value = textures.specularMap;
    /* eslint-enable react-hooks/immutability */
  }, [textures, uniforms]);

  return (
    <mesh>
      <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={earthVertexShader}
        fragmentShader={earthFragmentShader}
      />
    </mesh>
  );
}

// ─────────────────────────────────────────────────────────────
// Cloud Layer — custom volumetric shader with day/night
// ─────────────────────────────────────────────────────────────
function CloudLayer() {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const [cloudTexture, setCloudTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let mounted = true;
    loader.load(
      TEXTURES.cloudMap,
      (texture) => {
        if (mounted) {
          texture.anisotropy = 8;
          setCloudTexture(texture);
        }
      },
      undefined,
      () => {},
    );
    return () => { mounted = false; };
  }, []);

  // Animate cloud rotation and shader time
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.008;
    }
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      const sunAngle = state.clock.elapsedTime * 0.05;
      const sunDir = materialRef.current.uniforms.sunDirection.value as THREE.Vector3;
      sunDir.set(Math.cos(sunAngle), 0.3, Math.sin(sunAngle)).normalize();
    }
  });

  // Cloud uniforms — useState for stable reference
  const [cloudUniforms] = useState(() => ({
    cloudMap: { value: null as THREE.Texture | null },
    sunDirection: { value: new THREE.Vector3(1, 0.3, 0.5).normalize() },
    uTime: { value: 0 },
  }));

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    cloudUniforms.cloudMap.value = cloudTexture;
  }, [cloudTexture, cloudUniforms]);

  if (!cloudTexture) return null;

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[GLOBE_RADIUS * 1.007, 64, 64]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={cloudUniforms}
        vertexShader={cloudVertexShader}
        fragmentShader={cloudFragmentShader}
        transparent
        depthWrite={false}
        side={THREE.FrontSide}
      />
    </mesh>
  );
}

// ─────────────────────────────────────────────────────────────
// Atmosphere — sun-aware Rayleigh scattering glow
// ─────────────────────────────────────────────────────────────
function Atmosphere() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const atmosUniforms = useMemo(() => ({
    sunDirection: { value: new THREE.Vector3(1, 0.3, 0.5).normalize() },
    uTime: { value: 0 },
  }), []);

  useFrame((state) => {
    if (materialRef.current) {
      const sunAngle = state.clock.elapsedTime * 0.05;
      const sunDir = atmosUniforms.sunDirection.value as THREE.Vector3;
      sunDir.set(Math.cos(sunAngle), 0.3, Math.sin(sunAngle)).normalize();
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh>
      <sphereGeometry args={[GLOBE_RADIUS * 1.15, 48, 48]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={atmosUniforms}
        transparent
        depthWrite={false}
        side={THREE.BackSide}
        vertexShader={atmosphereVertexShader}
        fragmentShader={atmosphereFragmentShader}
      />
    </mesh>
  );
}

// ─────────────────────────────────────────────────────────────
// Outer Atmosphere Glow — subtle second layer for depth
// ─────────────────────────────────────────────────────────────
function OuterAtmosphereGlow() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const outerUniforms = useMemo(() => ({
    sunDirection: { value: new THREE.Vector3(1, 0.3, 0.5).normalize() },
    uTime: { value: 0 },
  }), []);

  useFrame((state) => {
    if (materialRef.current) {
      const sunAngle = state.clock.elapsedTime * 0.05;
      const sunDir = outerUniforms.sunDirection.value as THREE.Vector3;
      sunDir.set(Math.cos(sunAngle), 0.3, Math.sin(sunAngle)).normalize();
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh>
      <sphereGeometry args={[GLOBE_RADIUS * 1.25, 32, 32]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={outerUniforms}
        transparent
        depthWrite={false}
        side={THREE.BackSide}
        vertexShader={atmosphereVertexShader}
        fragmentShader={atmosphereFragmentShader}
      />
    </mesh>
  );
}

// ─────────────────────────────────────────────────────────────
// Star Field — upgraded with color variation and milky way
// ─────────────────────────────────────────────────────────────
function StarField() {
  const REGULAR_STARS = 8000;
  const MILKY_WAY_STARS = 3000;
  const TOTAL_STARS = REGULAR_STARS + MILKY_WAY_STARS;
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(TOTAL_STARS * 3);
    const sizes = new Float32Array(TOTAL_STARS);
    const phases = new Float32Array(TOTAL_STARS);
    const colors = new Float32Array(TOTAL_STARS * 3);

    // Regular stars with color variation
    for (let i = 0; i < REGULAR_STARS; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 30 + Math.random() * 70;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
      sizes[i] = 0.3 + Math.random() * 1.8;
      phases[i] = Math.random();

      // Star color based on temperature distribution
      const temp = Math.random();
      if (temp < 0.08) {
        // Hot blue-white stars
        colors[i * 3] = 0.65; colors[i * 3 + 1] = 0.78; colors[i * 3 + 2] = 1.0;
        sizes[i] *= 1.3;
      } else if (temp < 0.65) {
        // White stars
        colors[i * 3] = 0.95; colors[i * 3 + 1] = 0.95; colors[i * 3 + 2] = 1.0;
      } else if (temp < 0.88) {
        // Yellow stars
        colors[i * 3] = 1.0; colors[i * 3 + 1] = 0.92; colors[i * 3 + 2] = 0.65;
      } else {
        // Orange-red stars
        colors[i * 3] = 1.0; colors[i * 3 + 1] = 0.65; colors[i * 3 + 2] = 0.4;
        sizes[i] *= 0.8;
      }
    }

    // Milky Way band — concentrated in a tilted plane
    const tiltAngle = 1.1; // ~63 degrees tilt
    const cosT = Math.cos(tiltAngle);
    const sinT = Math.sin(tiltAngle);
    for (let i = REGULAR_STARS; i < TOTAL_STARS; i++) {
      const theta = Math.random() * Math.PI * 2;
      const spread = (Math.random() - 0.5) * 0.35;
      const phi = Math.PI / 2 + spread;
      const r = 35 + Math.random() * 50;

      let x = r * Math.sin(phi) * Math.cos(theta);
      let y = r * Math.sin(phi) * Math.sin(theta);
      let z = r * Math.cos(phi);

      // Rotate around X axis to tilt the galactic plane
      const newY = y * cosT - z * sinT;
      const newZ = y * sinT + z * cosT;

      positions[i * 3] = x;
      positions[i * 3 + 1] = newY;
      positions[i * 3 + 2] = newZ;

      sizes[i] = 0.12 + Math.random() * 0.55;
      phases[i] = Math.random();

      // Milky way colors — slightly warmer, denser appearance
      const mwTemp = Math.random();
      if (mwTemp < 0.3) {
        colors[i * 3] = 0.75; colors[i * 3 + 1] = 0.78; colors[i * 3 + 2] = 1.0;
      } else if (mwTemp < 0.7) {
        colors[i * 3] = 0.90; colors[i * 3 + 1] = 0.88; colors[i * 3 + 2] = 0.95;
      } else {
        colors[i * 3] = 1.0; colors[i * 3 + 1] = 0.88; colors[i * 3 + 2] = 0.70;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1));
    geo.setAttribute('aStarColor', new THREE.Float32BufferAttribute(colors, 3));
    return geo;
  }, []);

  const starUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <points geometry={geometry}>
      <shaderMaterial
        ref={materialRef}
        uniforms={starUniforms}
        vertexShader={starVertexShader}
        fragmentShader={starFragmentShader}
        transparent
        depthWrite={false}
      />
    </points>
  );
}

// ─────────────────────────────────────────────────────────────
// Deep Space Background — subtle nebula gradient sphere
// ─────────────────────────────────────────────────────────────
function DeepSpaceBackground() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const spaceUniforms = useMemo(() => ({
    uTime: { value: 0 },
  }), []);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh renderOrder={-10}>
      <sphereGeometry args={[120, 32, 32]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={spaceUniforms}
        side={THREE.BackSide}
        depthWrite={false}
        vertexShader={/* glsl */ `
          varying vec3 vDirection;
          void main() {
            vDirection = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={/* glsl */ `
          uniform float uTime;
          varying vec3 vDirection;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
          }
          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            float a = hash(i);
            float b = hash(i + vec2(1.0, 0.0));
            float c = hash(i + vec2(0.0, 1.0));
            float d = hash(i + vec2(1.0, 1.0));
            return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
          }
          float fbm(vec2 p) {
            float v = 0.0;
            float a = 0.5;
            for (int i = 0; i < 4; i++) {
              v += a * noise(p);
              p *= 2.0;
              a *= 0.5;
            }
            return v;
          }

          void main() {
            vec3 dir = normalize(vDirection);
            vec2 uv = vec2(atan(dir.z, dir.x) / 6.2831 + 0.5, asin(dir.y) / 3.14159 + 0.5);

            // Deep space base color
            vec3 space = vec3(0.003, 0.003, 0.012);

            // Subtle nebula patches
            float n1 = fbm(uv * 2.5 + 0.3);
            float n2 = fbm(uv * 4.0 + 1.7);

            vec3 nebula1 = vec3(0.06, 0.01, 0.10) * n1 * n1; // Purple
            vec3 nebula2 = vec3(0.00, 0.03, 0.08) * n2 * n2; // Deep blue
            vec3 nebula3 = vec3(0.04, 0.02, 0.0) * fbm(uv * 3.5 + 2.5) * 0.3; // Warm dust

            space += nebula1 + nebula2 + nebula3;

            gl_FragColor = vec4(space, 1.0);
          }
        `}
      />
    </mesh>
  );
}

// ─────────────────────────────────────────────────────────────
// Country Borders — with glow effect for highlighted countries
// ─────────────────────────────────────────────────────────────
interface CountryBordersProps {
  hoveredCountry: string | null;
  selectedCountry: string | null;
  mode: GeoMode;
}

function CountryBorders({ hoveredCountry, selectedCountry, mode }: CountryBordersProps) {
  const [geoFeatures, setGeoFeatures] = useState<GeoFeature[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Fetch TopoJSON and convert to GeoJSON
  useEffect(() => {
    let cancelled = false;
    fetch(GEOJSON_URL)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        try {
          const topology = data as Topology;
          const geoJson = feature(topology, topology.objects.countries as GeometryCollection);
          const features = (geoJson as unknown as { features: GeoFeature[] }).features || [];
          setGeoFeatures(features);
        } catch (err) {
          console.error('Failed to parse TopoJSON:', err);
        }
        setLoaded(true);
      })
      .catch((err) => {
        console.error('Failed to fetch country borders:', err);
        setLoaded(true);
      });
    return () => { cancelled = true; };
  }, []);

  // Base border geometry (all countries)
  const baseGeometry = useMemo(
    () => (loaded && geoFeatures.length > 0 ? createBorderGeometry(geoFeatures) : null),
    [geoFeatures, loaded],
  );

  // Highlighted country border geometry
  const highlightGeometry = useMemo(() => {
    const targetName = hoveredCountry || selectedCountry;
    if (!targetName || geoFeatures.length === 0) return null;

    const match = geoFeatures.find((f) => {
      const name = f.properties?.name;
      return name && targetName.toLowerCase().includes(name.toLowerCase());
    });
    if (!match) return null;
    return createBorderGeometry([match]);
  }, [geoFeatures, hoveredCountry, selectedCountry]);

  // Glow border — slightly elevated for depth effect
  const glowGeometry = useMemo(() => {
    const targetName = selectedCountry;
    if (!targetName || geoFeatures.length === 0) return null;

    const match = geoFeatures.find((f) => {
      const name = f.properties?.name;
      return name && targetName.toLowerCase().includes(name.toLowerCase());
    });
    if (!match) return null;

    // Create geometry at slightly higher radius for glow layer
    const GLOW_RADIUS = GLOBE_RADIUS * 1.003;
    const positions: number[] = [];

    const addRingGlow = (ring: number[][]) => {
      for (let i = 0; i < ring.length - 1; i++) {
        const [lng1, lat1] = ring[i];
        const [lng2, lat2] = ring[i + 1];
        const p1 = latLngToVector3(lat1, lng1, GLOW_RADIUS);
        const p2 = latLngToVector3(lat2, lng2, GLOW_RADIUS);
        positions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
      }
    };

    const { geometry } = match;
    if (geometry.type === 'Polygon') {
      (geometry.coordinates as number[][][]).forEach((ring) => addRingGlow(ring));
    } else if (geometry.type === 'MultiPolygon') {
      (geometry.coordinates as number[][][][]).forEach((polygon) =>
        polygon.forEach((ring) => addRingGlow(ring)),
      );
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    return geo;
  }, [geoFeatures, selectedCountry]);

  // Determine border opacity based on mode
  const borderOpacity = mode === 'drc' ? 0.08 : mode === 'africa' ? 0.14 : 0.18;

  if (!baseGeometry) return null;

  return (
    <group>
      {/* All country borders */}
      <lineSegments geometry={baseGeometry} renderOrder={1}>
        <lineBasicMaterial color="#00f5ff" transparent opacity={borderOpacity} depthWrite={false} />
      </lineSegments>

      {/* Hovered country border — cyan glow */}
      {highlightGeometry && !selectedCountry && (
        <>
          <lineSegments geometry={highlightGeometry} renderOrder={2}>
            <lineBasicMaterial
              color="#00f5ff"
              transparent
              opacity={0.65}
              depthWrite={false}
            />
          </lineSegments>
          {/* Wider glow layer */}
          <lineSegments geometry={highlightGeometry} renderOrder={2}>
            <lineBasicMaterial
              color="#00f5ff"
              transparent
              opacity={0.2}
              depthWrite={false}
              linewidth={2}
            />
          </lineSegments>
        </>
      )}

      {/* Selected country border — emerald glow with outer glow layer */}
      {selectedCountry && highlightGeometry && (
        <>
          <lineSegments geometry={highlightGeometry} renderOrder={2}>
            <lineBasicMaterial
              color="#10b981"
              transparent
              opacity={0.85}
              depthWrite={false}
            />
          </lineSegments>
          {/* Outer glow at slightly higher radius */}
          {glowGeometry && (
            <lineSegments geometry={glowGeometry} renderOrder={2}>
              <lineBasicMaterial
                color="#10b981"
                transparent
                opacity={0.3}
                depthWrite={false}
              />
            </lineSegments>
          )}
        </>
      )}
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// Country Surface Glow — subtle illumination under hovered/selected country
// ─────────────────────────────────────────────────────────────
interface CountrySurfaceGlowProps {
  hoveredCountry: string | null;
  selectedCountry: string | null;
  countries: CountryData[];
}

function CountrySurfaceGlow({ hoveredCountry, selectedCountry, countries }: CountrySurfaceGlowProps) {
  const targetName = selectedCountry || hoveredCountry;
  const country = targetName ? countries.find((c) => c.name === targetName) : null;

  if (!country) return null;

  const pos = latLngToVector3(country.coords[0], country.coords[1], GLOBE_RADIUS * 1.002);
  const isDRC = country.name === 'Democratic Republic of Congo';
  const color = selectedCountry ? '#10b981' : '#00f5ff';

  return (
    <group position={pos}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0, isDRC ? 0.15 : 0.1, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.12}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// Country Markers — interactive dots at country capitals
// ─────────────────────────────────────────────────────────────
interface CountryMarkersProps {
  countries: CountryData[];
  onCountryClick: (c: CountryData) => void;
  onHover: (name: string | null) => void;
  selectedCountry: string | null;
  mode: GeoMode;
}

function CountryMarkers({ countries, onCountryClick, onHover, selectedCountry, mode }: CountryMarkersProps) {
  const markers = useMemo(() => {
    return countries.map((country) => {
      const pos = latLngToVector3(country.coords[0], country.coords[1], GLOBE_RADIUS * 1.012);
      const isDRC = country.name === 'Democratic Republic of Congo';
      const isAfrican = AFRICAN_COUNTRY_NAMES.has(country.name);
      const isVisible = mode === 'world' || isAfrican;
      return { country, pos, isDRC, isAfrican, isVisible };
    });
  }, [countries, mode]);

  return (
    <group>
      {markers.map(({ country, pos, isDRC, isAfrican, isVisible }) => (
        <CountryMarkerDot
          key={country.name}
          country={country}
          position={pos}
          isDRC={isDRC}
          isAfrican={isAfrican}
          isVisible={isVisible}
          isSelected={selectedCountry === country.name}
          onClick={onCountryClick}
          onHover={onHover}
        />
      ))}
    </group>
  );
}

interface CountryMarkerDotProps {
  country: CountryData;
  position: THREE.Vector3;
  isDRC: boolean;
  isAfrican: boolean;
  isVisible: boolean;
  isSelected: boolean;
  onClick: (c: CountryData) => void;
  onHover: (name: string | null) => void;
}

function CountryMarkerDot({
  country,
  position,
  isDRC,
  isAfrican,
  isVisible,
  isSelected,
  onClick,
  onHover,
}: CountryMarkerDotProps) {
  const [hovered, setHovered] = useState(false);
  const ringRef = useRef<THREE.Mesh>(null);

  const markerSize = isDRC ? 0.045 : isAfrican ? 0.03 : 0.02;
  const color = isDRC ? '#10b981' : isAfrican ? '#00f5ff' : '#8b5cf6';

  useFrame((state) => {
    if (ringRef.current && isDRC) {
      const pulse = Math.sin(state.clock.elapsedTime * 2) * 0.008 + 0.05;
      ringRef.current.scale.setScalar(1 + pulse / 0.05);
      (ringRef.current.material as THREE.MeshBasicMaterial).opacity =
        0.3 + Math.sin(state.clock.elapsedTime * 2) * 0.15;
    }
    if (ringRef.current && isSelected) {
      const pulse = Math.sin(state.clock.elapsedTime * 3) * 0.01 + 0.06;
      ringRef.current.scale.setScalar(1 + pulse / 0.06);
    }
  });

  if (!isVisible) return null;

  return (
    <group position={position}>
      {/* Marker sphere */}
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onClick(country);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHover(country.name);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          onHover(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[hovered ? markerSize * 1.3 : markerSize, 16, 16]} />
        <meshBasicMaterial
          color={hovered || isSelected ? '#ffffff' : color}
          transparent
          opacity={hovered ? 1 : 0.9}
        />
      </mesh>

      {/* Pulse ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[markerSize * 1.5, markerSize * 2.2, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={isDRC ? 0.4 : isSelected ? 0.35 : 0.2}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Hover label */}
      {hovered && (
        <Html distanceFactor={8} position={[0, markerSize * 3, 0]} center>
          <div
            style={{
              background: 'rgba(5,5,16,0.88)',
              border: `1px solid ${color}`,
              borderRadius: 6,
              padding: '3px 8px',
              color: '#fff',
              fontSize: 11,
              fontFamily: 'monospace',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              boxShadow: `0 0 10px ${color}88`,
            }}
          >
            {country.name}
          </div>
        </Html>
      )}
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// Province Markers — DRC province markers with connections
// ─────────────────────────────────────────────────────────────
interface ProvinceMarkersProps {
  provinces: DRCProvince[];
  onProvinceClick: (p: DRCProvince) => void;
  selectedProvince: string | null;
}

function ProvinceMarkers({ provinces, onProvinceClick, selectedProvince }: ProvinceMarkersProps) {
  const connections = useMemo(() => {
    const result: [number, number][] = [];
    for (let i = 0; i < provinces.length; i++) {
      for (let j = i + 1; j < provinces.length; j++) {
        const dlat = provinces[i].coords[0] - provinces[j].coords[0];
        const dlng = provinces[i].coords[1] - provinces[j].coords[1];
        const dist = Math.sqrt(dlat * dlat + dlng * dlng);
        if (dist < 5) result.push([i, j]);
      }
    }
    return result;
  }, [provinces]);

  const connectionGeometry = useMemo(() => {
    const positions: number[] = [];
    connections.forEach(([i, j]) => {
      const p1 = latLngToVector3(provinces[i].coords[0], provinces[i].coords[1], GLOBE_RADIUS * 1.008);
      const p2 = latLngToVector3(provinces[j].coords[0], provinces[j].coords[1], GLOBE_RADIUS * 1.008);
      positions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    return geo;
  }, [provinces, connections]);

  return (
    <group>
      {/* Province connection lines */}
      <lineSegments geometry={connectionGeometry}>
        <lineBasicMaterial color="#10b981" transparent opacity={0.12} depthWrite={false} />
      </lineSegments>

      {/* Province markers */}
      {provinces.map((province) => (
        <ProvinceMarkerDot
          key={province.id}
          province={province}
          isSelected={selectedProvince === province.name}
          onClick={onProvinceClick}
        />
      ))}
    </group>
  );
}

interface ProvinceMarkerDotProps {
  province: DRCProvince;
  isSelected: boolean;
  onClick: (p: DRCProvince) => void;
}

function ProvinceMarkerDot({ province, isSelected, onClick }: ProvinceMarkerDotProps) {
  const [hovered, setHovered] = useState(false);
  const ringRef = useRef<THREE.Mesh>(null);
  const pos = latLngToVector3(province.coords[0], province.coords[1], GLOBE_RADIUS * 1.012);

  useFrame((state) => {
    if (ringRef.current && isSelected) {
      const pulse = Math.sin(state.clock.elapsedTime * 3) * 0.008 + 0.035;
      ringRef.current.scale.setScalar(1 + pulse / 0.035);
    }
  });

  return (
    <group position={pos}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onClick(province);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[hovered ? 0.038 : 0.028, 16, 16]} />
        <meshBasicMaterial
          color={hovered || isSelected ? '#ffffff' : '#10b981'}
          transparent
          opacity={0.9}
        />
      </mesh>

      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.035, 0.055, 32]} />
        <meshBasicMaterial
          color="#10b981"
          transparent
          opacity={isSelected ? 0.4 : 0.2}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {hovered && (
        <Html distanceFactor={6} position={[0, 0.08, 0]} center>
          <div
            style={{
              background: 'rgba(5,5,16,0.88)',
              border: '1px solid #10b981',
              borderRadius: 6,
              padding: '3px 8px',
              color: '#fff',
              fontSize: 10,
              fontFamily: 'monospace',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              boxShadow: '0 0 10px #10b98188',
            }}
          >
            {province.name}
          </div>
        </Html>
      )}
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// Network Routes — animated arc connections with energy pulses
// ─────────────────────────────────────────────────────────────
interface NetworkRoutesProps {
  nodes: Globe3DProps['networkNodes'];
  visible: boolean;
}

interface ArcData {
  points: THREE.Vector3[];
  curve: THREE.CatmullRomCurve3;
  color: string;
  isActive: boolean;
}

function NetworkRoutes({ nodes, visible }: NetworkRoutesProps) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseGroupRef = useRef<THREE.Group>(null);

  const arcsData = useMemo(() => {
    if (!visible) return [];

    const result: ArcData[] = [];
    NETWORK_CONNECTIONS.forEach(([i, j]) => {
      if (i >= nodes.length || j >= nodes.length) return;
      const startNode = nodes[i];
      const endNode = nodes[j];

      const points = createArcPoints(
        startNode.coords[0], startNode.coords[1],
        endNode.coords[0], endNode.coords[1],
      );

      const curve = new THREE.CatmullRomCurve3(points);
      const bothActive = startNode.type === 'active' && endNode.type === 'active';
      const anyExpanding = startNode.type === 'expanding' || endNode.type === 'expanding';

      let color = '#8b5cf6';
      if (bothActive) color = '#00f5ff';
      else if (anyExpanding) color = '#10b981';

      result.push({ points, curve, color, isActive: bothActive });
    });
    return result;
  }, [nodes, visible]);

  useEffect(() => {
    if (!groupRef.current) return;

    while (groupRef.current.children.length > 0) {
      const child = groupRef.current.children[0] as THREE.Line;
      groupRef.current.remove(child);
      child.geometry?.dispose();
      (child.material as THREE.Material)?.dispose();
    }

    arcsData.forEach((arc) => {
      const geo = new THREE.BufferGeometry().setFromPoints(arc.points);
      const mat = new THREE.LineBasicMaterial({
        color: arc.color,
        transparent: true,
        opacity: arc.isActive ? 0.4 : 0.2,
        depthWrite: false,
      });
      const line = new THREE.Line(geo, mat);
      groupRef.current!.add(line);
    });
  }, [arcsData]);

  const pulseData = useMemo(() => {
    if (!visible) return [];
    const pulses: { curve: THREE.CatmullRomCurve3; progress: number; speed: number; color: string }[] = [];
    arcsData.forEach((arc) => {
      const count = arc.isActive ? 2 : 1;
      for (let i = 0; i < count; i++) {
        pulses.push({
          curve: arc.curve,
          progress: Math.random(),
          speed: 0.08 + Math.random() * 0.12,
          color: arc.color,
        });
      }
    });
    return pulses;
  }, [arcsData, visible]);

  useFrame((_, delta) => {
    if (!pulseGroupRef.current) return;
    pulseGroupRef.current.children.forEach((child, i) => {
      if (i >= pulseData.length) return;
      const pd = pulseData[i];
      pd.progress = (pd.progress + delta * pd.speed) % 1;
      const point = pd.curve.getPointAt(pd.progress);
      child.position.copy(point);
    });
  });

  const nodeMarkers = useMemo(() => {
    return nodes.map((node) => {
      const pos = latLngToVector3(node.coords[0], node.coords[1], GLOBE_RADIUS * 1.015);
      const size = node.type === 'active' ? 0.04 : node.type === 'expanding' ? 0.03 : 0.02;
      const color = node.type === 'active' ? '#00f5ff' : node.type === 'expanding' ? '#8b5cf6' : '#10b981';
      return { pos, size, color, name: node.name, type: node.type };
    });
  }, [nodes]);

  if (!visible) return null;

  return (
    <group>
      <group ref={groupRef} />

      <group ref={pulseGroupRef}>
        {pulseData.map((pd, i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.012, 8, 8]} />
            <meshBasicMaterial color={pd.color} transparent opacity={0.85} />
          </mesh>
        ))}
      </group>

      {nodeMarkers.map((m, i) => (
        <NetworkNodeMarker key={i} position={m.pos} size={m.size} color={m.color} name={m.name} type={m.type} />
      ))}
    </group>
  );
}

function NetworkNodeMarker({
  position,
  size,
  color,
  name,
  type,
}: {
  position: THREE.Vector3;
  size: number;
  color: string;
  name: string;
  type: string;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (ringRef.current && type === 'active') {
      const pulse = Math.sin(state.clock.elapsedTime * 2.5) * 0.3 + 0.7;
      (ringRef.current.material as THREE.MeshBasicMaterial).opacity = 0.15 + pulse * 0.2;
      ringRef.current.scale.setScalar(0.8 + pulse * 0.4);
    }
  });

  return (
    <group position={position}>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[hovered ? size * 1.3 : size, 16, 16]} />
        <meshBasicMaterial color={hovered ? '#ffffff' : color} transparent opacity={0.9} />
      </mesh>

      {type === 'active' && (
        <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[size * 2, size * 3, 32]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.25}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {hovered && (
        <Html distanceFactor={8} position={[0, size * 4, 0]} center>
          <div
            style={{
              background: 'rgba(5,5,16,0.88)',
              border: `1px solid ${color}`,
              borderRadius: 6,
              padding: '3px 8px',
              color: '#fff',
              fontSize: 10,
              fontFamily: 'monospace',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              boxShadow: `0 0 10px ${color}88`,
            }}
          >
            {name}
          </div>
        </Html>
      )}
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// Camera Controller — smooth cinematic transitions
// ─────────────────────────────────────────────────────────────
interface CameraControllerProps {
  focusCoords: [number, number] | null;
  mode: GeoMode;
}

function CameraController({ focusCoords, mode }: CameraControllerProps) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 0, 5));
  const isTransitioning = useRef(false);

  useEffect(() => {
    if (focusCoords) {
      const surfacePoint = latLngToVector3(focusCoords[0], focusCoords[1], GLOBE_RADIUS);
      const direction = surfacePoint.clone().normalize();
      let distance: number;
      if (mode === 'drc') distance = 1.2;
      else if (mode === 'africa') distance = 2.0;
      else distance = 3.0;
      targetPos.current.copy(direction.multiplyScalar(GLOBE_RADIUS + distance));
      isTransitioning.current = true;
    } else {
      if (mode === 'drc') targetPos.current.set(0, 0, 3.5);
      else if (mode === 'africa') targetPos.current.set(0, 0, 4.2);
      else targetPos.current.set(0, 0, 5);
      isTransitioning.current = true;
    }
  }, [focusCoords, mode]);

  useFrame(() => {
    if (isTransitioning.current) {
      camera.position.lerp(targetPos.current, 0.025);
      if (camera.position.distanceTo(targetPos.current) < 0.01) {
        isTransitioning.current = false;
      }
    }
    camera.lookAt(0, 0, 0);
  });

  return null;
}

// ─────────────────────────────────────────────────────────────
// Lights — enhanced ambient + directional sun + fill lights
// ─────────────────────────────────────────────────────────────
function Lights() {
  const dirLightRef = useRef<THREE.DirectionalLight>(null);

  useFrame((state) => {
    if (dirLightRef.current) {
      const t = state.clock.elapsedTime * 0.05;
      dirLightRef.current.position.set(Math.cos(t) * 5, 3, Math.sin(t) * 5);
    }
  });

  return (
    <>
      <ambientLight intensity={0.06} />
      <directionalLight ref={dirLightRef} intensity={1.5} color="#ffeedd" />
      <pointLight position={[-5, -3, -5]} intensity={0.12} color="#8b5cf6" />
      <pointLight position={[3, 5, 3]} intensity={0.08} color="#00f5ff" />
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// Scene Content — orchestrates all 3D elements inside Canvas
// ─────────────────────────────────────────────────────────────
function SceneContent({
  mode,
  focusCoords,
  countries,
  provinces,
  networkNodes: netNodes,
  onCountryClick,
  onProvinceClick,
  showNetwork,
}: Globe3DProps) {
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);

  const handleCountryClick = useCallback(
    (country: CountryData) => {
      setSelectedCountry(country.name);
      setSelectedProvince(null);
      onCountryClick(country);
    },
    [onCountryClick],
  );

  const handleProvinceClick = useCallback(
    (province: DRCProvince) => {
      setSelectedProvince(province.name);
      onProvinceClick(province);
    },
    [onProvinceClick],
  );

  return (
    <>
      <Lights />

      {/* Deep space background */}
      <DeepSpaceBackground />

      {/* Earth — wrapped in Suspense for texture loading */}
      <Suspense fallback={<FallbackSphere />}>
        <EarthSphere mode={mode} />
      </Suspense>

      <Suspense fallback={null}>
        <CloudLayer />
      </Suspense>

      <Atmosphere />
      <OuterAtmosphereGlow />
      <StarField />

      <CountryBorders
        hoveredCountry={hoveredCountry}
        selectedCountry={selectedCountry}
        mode={mode}
      />

      <CountrySurfaceGlow
        hoveredCountry={hoveredCountry}
        selectedCountry={selectedCountry}
        countries={countries}
      />

      <CountryMarkers
        countries={countries}
        onCountryClick={handleCountryClick}
        onHover={setHoveredCountry}
        selectedCountry={selectedCountry}
        mode={mode}
      />

      {mode === 'drc' && provinces.length > 0 && (
        <ProvinceMarkers
          provinces={provinces}
          onProvinceClick={handleProvinceClick}
          selectedProvince={selectedProvince}
        />
      )}

      {showNetwork && <NetworkRoutes nodes={netNodes} visible={showNetwork} />}

      <CameraController focusCoords={focusCoords} mode={mode} />

      <OrbitControls
        enablePan={false}
        enableZoom
        minDistance={2.5}
        maxDistance={10}
        rotateSpeed={0.5}
        zoomSpeed={0.8}
        autoRotate
        autoRotateSpeed={0.3}
        enableDamping
        dampingFactor={0.05}
      />
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// Globe3D — Default export, renders the Canvas
// ─────────────────────────────────────────────────────────────
export default function Globe3D(props: Globe3DProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 45 }}
      style={{ position: 'absolute', inset: 0 }}
      gl={{ antialias: true, alpha: true }}
    >
      <SceneContent {...props} />
    </Canvas>
  );
}
