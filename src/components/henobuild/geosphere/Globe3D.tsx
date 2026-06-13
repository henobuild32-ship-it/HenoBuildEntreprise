'use client';

import { useRef, useMemo, useCallback, useEffect, useState, Suspense } from 'react';
import { Canvas, useFrame, useThree, useLoader } from '@react-three/fiber';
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
const BORDER_RADIUS = GLOBE_RADIUS * 1.001; // slightly above surface to prevent z-fighting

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
  // DRC internal backbone
  [0, 1], [0, 11], [0, 12], [0, 13], [0, 14],
  [1, 12], [1, 11], [11, 14],
  // DRC → expanding African hubs
  [0, 2], [0, 3], [1, 4], [11, 5],
  // Cross-Africa
  [2, 5], [3, 5],
  // Africa → international targets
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

    // Spherical linear interpolation (slerp)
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

    // Elevate above surface: peak at t=0.5, zero at ends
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
// Shader strings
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

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 sunDir = normalize(sunDirection);

    // --- Bump map: subtle terrain elevation shading ---
    float bump = texture2D(bumpMap, vUv).r;

    // --- Specular map: water = bright, land = dark ---
    float specMask = texture2D(specularMap, vUv).r;

    // --- Day / night blending with smooth terminator ---
    float sunDot = dot(normal, sunDir);
    float dayFactor = smoothstep(-0.15, 0.3, sunDot);

    // Sample textures
    vec3 dayColor = texture2D(dayMap, vUv).rgb;
    vec3 nightColor = texture2D(nightMap, vUv).rgb;

    // Apply bump to day side for terrain variation
    dayColor *= 0.85 + 0.15 * bump;

    // Night side: boost city lights
    nightColor *= 1.8;

    // Blend
    vec3 color = mix(nightColor, dayColor, dayFactor);

    // --- Specular highlight on water (day side) ---
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    vec3 halfDir = normalize(sunDir + viewDir);
    float spec = pow(max(dot(normal, halfDir), 0.0), 64.0) * specMask * dayFactor;
    color += vec3(1.0, 0.96, 0.88) * spec * 0.55;

    // --- Atmosphere rim glow (Fresnel) ---
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 4.0);
    vec3 atmosColor = mix(vec3(0.25, 0.55, 1.0), vec3(0.1, 0.75, 1.0), fresnel);
    color += atmosColor * fresnel * 0.25 * dayFactor;
    // Slight rim glow on night side too
    color += vec3(0.05, 0.15, 0.4) * fresnel * 0.15 * (1.0 - dayFactor);

    // --- Mode-specific regional highlights ---
    if (uMode > 0.5) {
      // Africa highlight
      float aLat = smoothstep(0.0, 0.5, 1.0 - abs(vUv.y - 0.55) * 4.0);
      float aLng = smoothstep(0.0, 0.5, 1.0 - abs(vUv.x - 0.53) * 5.0);
      color += vec3(0.0, 0.96, 1.0) * 0.08 * aLat * aLng;
    }
    if (uMode > 1.5) {
      // DRC highlight
      float dLat = smoothstep(0.0, 0.3, 1.0 - abs(vUv.y - 0.56) * 10.0);
      float dLng = smoothstep(0.0, 0.3, 1.0 - abs(vUv.x - 0.55) * 8.0);
      color += vec3(0.06, 0.72, 0.51) * 0.18 * dLat * dLng;
    }

    gl_FragColor = vec4(color, 1.0);
  }
`;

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
  varying vec3 vNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    float intensity = pow(0.7 - dot(vNormal, viewDir), 4.0);
    // Realistic blue-cyan Rayleigh scattering gradient
    vec3 innerColor = vec3(0.3, 0.6, 1.0);
    vec3 outerColor = vec3(0.1, 0.85, 1.0);
    vec3 color = mix(innerColor, outerColor, intensity);
    gl_FragColor = vec4(color, intensity * 0.45);
  }
`;

const starVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  varying float vAlpha;

  void main() {
    // Subtle twinkling
    float twinkle = sin(uTime * 1.5 + aPhase * 6.2831) * 0.3 + 0.7;
    vAlpha = twinkle;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (200.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const starFragmentShader = /* glsl */ `
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float alpha = (1.0 - smoothstep(0.0, 0.5, dist)) * vAlpha * 0.85;
    gl_FragColor = vec4(0.92, 0.94, 1.0, alpha);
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
// Earth Sphere — Day / Night shader with real NASA textures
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
          () => resolve() // Silently fail on error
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

  // Create uniforms object once - stable reference
  const uniforms = useMemo(() => ({
    dayMap: { value: null as THREE.Texture | null },
    nightMap: { value: null as THREE.Texture | null },
    bumpMap: { value: null as THREE.Texture | null },
    specularMap: { value: null as THREE.Texture | null },
    sunDirection: { value: new THREE.Vector3(1, 0.3, 0.5).normalize() },
    uTime: { value: 0 },
    uMode: { value: 0 },
  }), []);

  // Set textures when loaded
  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    uniforms.dayMap.value = textures.dayMap;
     
    uniforms.nightMap.value = textures.nightMap;
     
    uniforms.bumpMap.value = textures.bumpMap;
     
    uniforms.specularMap.value = textures.specularMap;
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
// Cloud Layer — transparent, slowly rotating independently
// ─────────────────────────────────────────────────────────────
function CloudLayer() {
  const meshRef = useRef<THREE.Mesh>(null);
  const [cloudTexture, setCloudTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let mounted = true;
    loader.load(
      TEXTURES.cloudMap,
      (texture) => {
        if (mounted) {
          texture.colorSpace = THREE.SRGBColorSpace;
          setCloudTexture(texture);
        }
      },
      undefined,
      () => {} // Silently fail
    );
    return () => { mounted = false; };
  }, []);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.008;
    }
  });

  if (!cloudTexture) return null;

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[GLOBE_RADIUS * 1.006, 64, 64]} />
      <meshStandardMaterial
        map={cloudTexture}
        transparent
        opacity={0.35}
        depthWrite={false}
        side={THREE.FrontSide}
      />
    </mesh>
  );
}

// ─────────────────────────────────────────────────────────────
// Atmosphere — Fresnel-based glow (BackSide rendering)
// ─────────────────────────────────────────────────────────────
function Atmosphere() {
  return (
    <mesh>
      <sphereGeometry args={[GLOBE_RADIUS * 1.14, 48, 48]} />
      <shaderMaterial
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
// Star Field — thousands of twinkling points
// ─────────────────────────────────────────────────────────────
function StarField() {
  const STAR_COUNT = 6000;
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(STAR_COUNT * 3);
    const sizes = new Float32Array(STAR_COUNT);
    const phases = new Float32Array(STAR_COUNT);

    for (let i = 0; i < STAR_COUNT; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 30 + Math.random() * 70;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
      sizes[i] = 0.4 + Math.random() * 1.6;
      phases[i] = Math.random();
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1));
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
// Country Borders — loaded from TopoJSON / GeoJSON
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
    return () => {
      cancelled = true;
    };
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

  // Determine border opacity based on mode
  const borderOpacity = mode === 'drc' ? 0.06 : mode === 'africa' ? 0.12 : 0.15;

  if (!baseGeometry) return null;

  return (
    <group>
      {/* All country borders */}
      <lineSegments geometry={baseGeometry} renderOrder={1}>
        <lineBasicMaterial color="#00f5ff" transparent opacity={borderOpacity} depthWrite={false} />
      </lineSegments>

      {/* Highlighted / selected country border */}
      {highlightGeometry && (
        <lineSegments geometry={highlightGeometry} renderOrder={2}>
          <lineBasicMaterial
            color={selectedCountry ? '#10b981' : '#00f5ff'}
            transparent
            opacity={selectedCountry ? 0.7 : 0.5}
            depthWrite={false}
          />
        </lineSegments>
      )}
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

  // Size depends on importance
  const markerSize = isDRC ? 0.045 : isAfrican ? 0.03 : 0.02;
  const color = isDRC ? '#10b981' : isAfrican ? '#00f5ff' : '#8b5cf6';

  // Pulse animation for DRC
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
              background: 'rgba(5,5,16,0.85)',
              border: `1px solid ${color}`,
              borderRadius: 6,
              padding: '3px 8px',
              color: '#fff',
              fontSize: 11,
              fontFamily: 'monospace',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              boxShadow: `0 0 8px ${color}66`,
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
  // Compute connections between nearby provinces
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

  // Connection lines geometry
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
              background: 'rgba(5,5,16,0.85)',
              border: '1px solid #10b981',
              borderRadius: 6,
              padding: '3px 8px',
              color: '#fff',
              fontSize: 10,
              fontFamily: 'monospace',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              boxShadow: '0 0 8px #10b98166',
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

  // Compute arcs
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

      let color = '#8b5cf6'; // violet for target-target
      if (bothActive) color = '#00f5ff'; // cyan for active-active
      else if (anyExpanding) color = '#10b981'; // emerald for expanding

      result.push({ points, curve, color, isActive: bothActive });
    });
    return result;
  }, [nodes, visible]);

  // Create line objects for arcs
  useEffect(() => {
    if (!groupRef.current) return;

    // Clear existing lines
    while (groupRef.current.children.length > 0) {
      const child = groupRef.current.children[0] as THREE.Line;
      groupRef.current.remove(child);
      child.geometry?.dispose();
      (child.material as THREE.Material)?.dispose();
    }

    // Add arc lines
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

  // Create energy pulse spheres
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

  // Animate pulses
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

  // Network node markers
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
      {/* Arc lines */}
      <group ref={groupRef} />

      {/* Energy pulses traveling along arcs */}
      <group ref={pulseGroupRef}>
        {pulseData.map((pd, i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.012, 8, 8]} />
            <meshBasicMaterial color={pd.color} transparent opacity={0.85} />
          </mesh>
        ))}
      </group>

      {/* Node markers with pulse rings for active hubs */}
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
              background: 'rgba(5,5,16,0.85)',
              border: `1px solid ${color}`,
              borderRadius: 6,
              padding: '3px 8px',
              color: '#fff',
              fontSize: 10,
              fontFamily: 'monospace',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              boxShadow: `0 0 8px ${color}66`,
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
      // Default position based on mode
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
// Lights — ambient + directional sun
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
      <ambientLight intensity={0.08} />
      <directionalLight ref={dirLightRef} intensity={1.5} color="#ffeedd" />
      <pointLight position={[-5, -3, -5]} intensity={0.15} color="#8b5cf6" />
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

  // Track selected country/province from click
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

      {/* Earth — wrapped in Suspense for texture loading */}
      <Suspense fallback={<FallbackSphere />}>
        <EarthSphere mode={mode} />
      </Suspense>

      <Suspense fallback={null}>
        <CloudLayer />
      </Suspense>

      <Atmosphere />
      <StarField />

      <CountryBorders
        hoveredCountry={hoveredCountry}
        selectedCountry={selectedCountry}
        mode={mode}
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
