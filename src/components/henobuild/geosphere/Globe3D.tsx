'use client';

import { useRef, useMemo, useCallback, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Sphere } from '@react-three/drei';
import * as THREE from 'three';
import { worldCountries, drcProvinces, networkNodes, CountryData, DRCProvince } from '@/lib/geoData';

type GeoMode = 'world' | 'africa' | 'drc';

interface Globe3DProps {
  mode: GeoMode;
  focusCoords: [number, number] | null;
  countries: CountryData[];
  provinces: DRCProvince[];
  networkNodes: typeof networkNodes;
  onCountryClick: (country: CountryData) => void;
  onProvinceClick: (province: DRCProvince) => void;
  showNetwork: boolean;
}

const GLOBE_RADIUS = 2;

function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
}

// Earth sphere with procedural shader
function EarthSphere({ mode }: { mode: GeoMode }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uMode: { value: 0 },
  }), []);

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uMode.value = mode === 'world' ? 0 : mode === 'africa' ? 1 : 2;
    }
  }, [mode]);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <Sphere ref={meshRef} args={[GLOBE_RADIUS, 64, 64]}>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vNormal;
          varying vec3 vPosition;
          varying vec2 vUv;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            vPosition = position;
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform float uTime;
          uniform float uMode;
          varying vec3 vNormal;
          varying vec3 vPosition;
          varying vec2 vUv;

          // Simplex noise approximation
          vec3 mod289(vec3 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
          vec4 mod289(vec4 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
          vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
          vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
          
          float snoise(vec3 v) {
            const vec2 C = vec2(1.0/6.0, 1.0/3.0);
            const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
            vec3 i = floor(v + dot(v, C.yyy));
            vec3 x0 = v - i + dot(i, C.xxx);
            vec3 g = step(x0.yzx, x0.xyz);
            vec3 l = 1.0 - g;
            vec3 i1 = min(g.xyz, l.zxy);
            vec3 i2 = max(g.xyz, l.zxy);
            vec3 x1 = x0 - i1 + C.xxx;
            vec3 x2 = x0 - i2 + C.yyy;
            vec3 x3 = x0 - D.yyy;
            i = mod289(i);
            vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
              + i.y + vec4(0.0, i1.y, i2.y, 1.0))
              + i.x + vec4(0.0, i1.x, i2.x, 1.0));
            float n_ = 0.142857142857;
            vec3 ns = n_ * D.wyz - D.xzx;
            vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
            vec4 x_ = floor(j * ns.z);
            vec4 y_ = floor(j - 7.0 * x_);
            vec4 x = x_ * ns.x + ns.yyyy;
            vec4 y = y_ * ns.x + ns.yyyy;
            vec4 h = 1.0 - abs(x) - abs(y);
            vec4 b0 = vec4(x.xy, y.xy);
            vec4 b1 = vec4(x.zw, y.zw);
            vec4 s0 = floor(b0)*2.0 + 1.0;
            vec4 s1 = floor(b1)*2.0 + 1.0;
            vec4 sh = -step(h, vec4(0.0));
            vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
            vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
            vec3 p0 = vec3(a0.xy, h.x);
            vec3 p1 = vec3(a0.zw, h.y);
            vec3 p2 = vec3(a1.xy, h.z);
            vec3 p3 = vec3(a1.zw, h.w);
            vec4 norm = taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
            p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
            vec4 m = max(0.6 - vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)), 0.0);
            m = m * m;
            return 42.0 * dot(m*m, vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
          }

          void main() {
            vec3 pos = vPosition / 2.0;
            
            // Generate continent-like patterns with noise
            float n1 = snoise(pos * 1.5 + uTime * 0.02);
            float n2 = snoise(pos * 3.0 + uTime * 0.01) * 0.5;
            float n3 = snoise(pos * 6.0) * 0.25;
            float continent = n1 + n2 + n3;
            
            // Ocean vs land
            float landMask = smoothstep(-0.1, 0.2, continent);
            
            // Colors
            vec3 oceanColor = vec3(0.02, 0.04, 0.08);
            vec3 oceanDeep = vec3(0.01, 0.02, 0.05);
            vec3 landColor = vec3(0.04, 0.08, 0.06);
            vec3 landBright = vec3(0.06, 0.12, 0.08);
            
            // Africa highlight for africa/drc modes
            float africaLat = smoothstep(0.0, 0.5, 1.0 - abs(vUv.y - 0.55) * 4.0);
            float africaLng = smoothstep(0.0, 0.5, 1.0 - abs(vUv.x - 0.53) * 5.0);
            float africaMask = africaLat * africaLng;
            
            vec3 africaGlow = vec3(0.0, 0.96, 1.0) * 0.15;
            
            // Base color
            vec3 baseColor = mix(oceanDeep, oceanColor, snoise(pos * 2.0) * 0.5 + 0.5);
            baseColor = mix(baseColor, mix(landColor, landBright, snoise(pos * 8.0) * 0.5 + 0.5), landMask);
            
            // Africa mode highlight
            if (uMode > 0.5) {
              baseColor += africaGlow * africaMask * landMask;
            }
            
            // DRC mode stronger highlight
            if (uMode > 1.5) {
              float drcLat = smoothstep(0.0, 0.3, 1.0 - abs(vUv.y - 0.56) * 10.0);
              float drcLng = smoothstep(0.0, 0.3, 1.0 - abs(vUv.x - 0.55) * 8.0);
              float drcMask = drcLat * drcLng;
              baseColor += vec3(0.0, 0.96, 1.0) * 0.3 * drcMask;
              baseColor += vec3(0.545, 0.361, 0.965) * 0.15 * drcMask;
            }
            
            // Grid lines
            float gridLat = abs(fract(vUv.y * 18.0) - 0.5) * 2.0;
            float gridLng = abs(fract(vUv.x * 36.0) - 0.5) * 2.0;
            float grid = smoothstep(0.95, 1.0, max(gridLat, gridLng));
            baseColor += vec3(0.0, 0.96, 1.0) * grid * 0.04;
            
            // Edge glow (atmosphere effect from normals)
            float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 3.0);
            vec3 glowColor = mix(vec3(0.0, 0.96, 1.0), vec3(0.545, 0.361, 0.965), fresnel);
            
            vec3 finalColor = baseColor + glowColor * fresnel * 0.3;
            
            // Pulse
            float pulse = sin(uTime * 0.5) * 0.02 + 1.0;
            finalColor *= pulse;
            
            gl_FragColor = vec4(finalColor, 1.0);
          }
        `}
      />
    </Sphere>
  );
}

// Atmosphere glow
function Atmosphere() {
  return (
    <Sphere args={[GLOBE_RADIUS * 1.15, 32, 32]}>
      <shaderMaterial
        transparent
        depthWrite={false}
        side={THREE.BackSide}
        vertexShader={`
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          varying vec3 vNormal;
          void main() {
            float intensity = pow(0.65 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 4.0);
            vec3 color = mix(vec3(0.0, 0.96, 1.0), vec3(0.545, 0.361, 0.965), intensity);
            gl_FragColor = vec4(color, intensity * 0.4);
          }
        `}
      />
    </Sphere>
  );
}

// Country markers on the globe
function CountryMarkers({ countries, onCountryClick, mode }: { 
  countries: CountryData[]; 
  onCountryClick: (c: CountryData) => void;
  mode: GeoMode;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const markers = useMemo(() => {
    return countries.map(country => {
      const pos = latLngToVector3(country.coords[0], country.coords[1], GLOBE_RADIUS * 1.01);
      const isDRC = country.name === "Democratic Republic of Congo";
      const isAfrican = africanCountryNames.has(country.name);
      const isHighlighted = mode === 'world' || (mode !== 'world' && isAfrican);
      
      return { country, pos, isDRC, isAfrican, isHighlighted };
    });
  }, [countries, mode]);

  return (
    <group ref={groupRef}>
      {markers.map(({ country, pos, isDRC, isHighlighted }) => (
        <group key={country.name} position={pos}>
          {/* Marker dot */}
          <mesh
            onClick={(e) => { e.stopPropagation(); onCountryClick(country); }}
            onPointerOver={(e) => e.stopPropagation()}
          >
            <sphereGeometry args={[isDRC ? 0.04 : 0.025, 16, 16]} />
            <meshBasicMaterial
              color={isDRC ? "#10b981" : isHighlighted ? "#00f5ff" : "#8b5cf6"}
              transparent
              opacity={isHighlighted ? 1 : 0.3}
            />
          </mesh>
          
          {/* Pulse ring for important markers */}
          {(isDRC || isHighlighted) && (
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.04, 0.06, 32]} />
              <meshBasicMaterial
                color={isDRC ? "#10b981" : "#00f5ff"}
                transparent
                opacity={0.3}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

const africanCountryNames = new Set([
  "Democratic Republic of Congo", "Republic of Congo", "Angola", "Nigeria", "South Africa",
  "Kenya", "Ethiopia", "Egypt", "Tanzania", "Ghana", "Cameroon", "Senegal", "Rwanda",
  "Uganda", "Morocco", "Mozambique", "Madagascar", "Ivory Coast", "Zambia", "Zimbabwe"
]);

// DRC Province markers
function ProvinceMarkers({ provinces, onProvinceClick }: {
  provinces: DRCProvince[];
  onProvinceClick: (p: DRCProvince) => void;
}) {
  return (
    <group>
      {provinces.map(province => {
        const pos = latLngToVector3(province.coords[0], province.coords[1], GLOBE_RADIUS * 1.01);
        return (
          <group key={province.id} position={pos}>
            <mesh onClick={(e) => { e.stopPropagation(); onProvinceClick(province); }}>
              <sphereGeometry args={[0.03, 16, 16]} />
              <meshBasicMaterial color="#10b981" />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.03, 0.05, 32]} />
              <meshBasicMaterial color="#10b981" transparent opacity={0.3} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// Network connection lines
function NetworkLines({ nodes, visible }: { nodes: typeof networkNodes; visible: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.02;
    }
  });

  const lines = useMemo(() => {
    if (!visible) return [];
    const result: { start: THREE.Vector3; end: THREE.Vector3; color: string }[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (Math.random() > 0.4) continue;
        const start = latLngToVector3(nodes[i].coords[0], nodes[i].coords[1], GLOBE_RADIUS * 1.02);
        const end = latLngToVector3(nodes[j].coords[0], nodes[j].coords[1], GLOBE_RADIUS * 1.02);
        result.push({
          start, end,
          color: nodes[i].type === 'active' && nodes[j].type === 'active' ? '#00f5ff' : '#8b5cf6',
        });
      }
    }
    return result;
  }, [nodes, visible]);

  if (!visible) return null;

  return (
    <group ref={groupRef}>
      {lines.map((line, idx) => {
        const points = [line.start, line.end];
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        return (
          <line key={idx} geometry={geometry}>
            <lineBasicMaterial color={line.color} transparent opacity={0.2} />
          </line>
        );
      })}
      
      {/* Network nodes */}
      {nodes.map(node => {
        const pos = latLngToVector3(node.coords[0], node.coords[1], GLOBE_RADIUS * 1.02);
        return (
          <group key={node.name} position={pos}>
            <mesh>
              <sphereGeometry args={[node.type === 'active' ? 0.035 : 0.025, 16, 16]} />
              <meshBasicMaterial
                color={node.type === 'active' ? '#00f5ff' : node.type === 'expanding' ? '#8b5cf6' : '#10b981'}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// Particle ring
function ParticleRing() {
  const count = 200;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  const particleData = useMemo(() => {
    const data = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = GLOBE_RADIUS * 1.3 + (Math.random() - 0.5) * 0.3;
      const y = (Math.random() - 0.5) * 0.5;
      data.push({ angle, radius, y, speed: 0.1 + Math.random() * 0.2 });
    }
    return data;
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;
    const dummy = new THREE.Object3D();
    
    particleData.forEach((p, i) => {
      const currentAngle = p.angle + time * p.speed * 0.1;
      dummy.position.set(
        Math.cos(currentAngle) * p.radius,
        p.y,
        Math.sin(currentAngle) * p.radius,
      );
      dummy.scale.setScalar(0.005 + Math.random() * 0.005);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#00f5ff" transparent opacity={0.4} />
    </instancedMesh>
  );
}

// Camera controller
function CameraController({ focusCoords }: { focusCoords: [number, number] | null }) {
  const { camera } = useThree();
  const targetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 5));
  
  useEffect(() => {
    if (focusCoords) {
      const pos = latLngToVector3(focusCoords[0], focusCoords[1], GLOBE_RADIUS * 2.5);
      targetRef.current.copy(pos);
    } else {
      targetRef.current.set(0, 0, 5);
    }
  }, [focusCoords]);

  useFrame(() => {
    camera.position.lerp(targetRef.current, 0.02);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

export default function Globe3D({
  mode,
  focusCoords,
  countries,
  provinces,
  networkNodes: netNodes,
  onCountryClick,
  onProvinceClick,
  showNetwork,
}: Globe3DProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 45 }}
      style={{ position: 'absolute', inset: 0 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 3, 5]} intensity={0.8} />
      <pointLight position={[-5, -3, -5]} intensity={0.3} color="#8b5cf6" />

      <EarthSphere mode={mode} />
      <Atmosphere />
      <CountryMarkers countries={countries} onCountryClick={onCountryClick} mode={mode} />
      {provinces.length > 0 && <ProvinceMarkers provinces={provinces} onProvinceClick={onProvinceClick} />}
      <NetworkLines nodes={netNodes} visible={showNetwork} />
      <ParticleRing />
      <CameraController focusCoords={focusCoords} />

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={2.5}
        maxDistance={8}
        rotateSpeed={0.5}
        zoomSpeed={0.8}
        autoRotate
        autoRotateSpeed={0.3}
      />
    </Canvas>
  );
}
