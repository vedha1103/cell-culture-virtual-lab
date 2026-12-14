import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useLabStore } from '@/store/useLabStore';
import {
  getCleanroomTelemetryTexture,
  getEpoxyFloorTexture,
  getWallPosterTexture,
} from './labTextures';

interface LabBenchProps {
  position: [number, number, number];
  size: [number, number, number];
  rotationY?: number;
  label?: string;
  accentColor?: string;
}

/** Modular biomedical bench with rounded phenolic countertop & brushed aluminium frame */
function LabBench({
  position,
  size,
  rotationY = 0,
  label,
  accentColor = '#0F2A4A',
}: LabBenchProps) {
  const [w, h, d] = size;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Bench top */}
      <RoundedBox
        args={[w, 0.06, d]}
        radius={0.018}
        smoothness={3}
        position={[0, h - 0.03, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#F8FAFC" roughness={0.2} metalness={0.08} />
      </RoundedBox>
      {/* Brushed aluminium edge trim */}
      <mesh position={[0, h - 0.065, 0]} castShadow receiveShadow>
        <boxGeometry args={[w - 0.02, 0.025, d - 0.02]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.78} roughness={0.25} />
      </mesh>
      {/* Under-bench cabinet drawers */}
      <RoundedBox
        args={[w * 0.42, h - 0.14, d - 0.12]}
        radius={0.015}
        smoothness={2}
        position={[-w * 0.25, (h - 0.14) / 2 + 0.05, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#FFFFFF" roughness={0.32} metalness={0.05} />
      </RoundedBox>
      <RoundedBox
        args={[w * 0.42, h - 0.14, d - 0.12]}
        radius={0.015}
        smoothness={2}
        position={[w * 0.25, (h - 0.14) / 2 + 0.05, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#FFFFFF" roughness={0.32} metalness={0.05} />
      </RoundedBox>
      {/* Recessed clinical blue drawer pulls */}
      {[-w * 0.25, w * 0.25].map((x, idx) => (
        <mesh key={idx} position={[x, h - 0.2, d / 2 - 0.055]}>
          <boxGeometry args={[w * 0.28, 0.02, 0.015]} />
          <meshStandardMaterial color={accentColor} metalness={0.35} roughness={0.28} />
        </mesh>
      ))}
      {/* Brushed legs */}
      {[
        [-w / 2 + 0.06, d / 2 - 0.06],
        [w / 2 - 0.06, d / 2 - 0.06],
        [-w / 2 + 0.06, -d / 2 + 0.06],
        [w / 2 - 0.06, -d / 2 + 0.06],
      ].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, h / 2, lz]} castShadow>
          <boxGeometry args={[0.05, h, 0.05]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.82} roughness={0.22} />
        </mesh>
      ))}
      {label && (
        <Text
          position={[0, h + 0.005, d / 2 - 0.075]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.072}
          color="#0F2A4A"
          anchorX="center"
          anchorY="middle"
        >
          {label}
        </Text>
      )}
    </group>
  );
}

/** Modular Glass-Front Storage Cabinet with sterile interior shelving */
function GlassStorageCabinet({
  position,
  rotationY = 0,
  width = 2.0,
  height = 2.1,
  depth = 0.65,
  label,
}: {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  height?: number;
  depth?: number;
  label: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox
        args={[width, height, depth]}
        radius={0.02}
        smoothness={2}
        position={[0, height / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#FFFFFF" roughness={0.32} metalness={0.08} />
      </RoundedBox>
      <mesh position={[0, height / 2 + 0.05, 0.04]}>
        <boxGeometry args={[width - 0.14, height - 0.25, depth - 0.04]} />
        <meshStandardMaterial color="#EEF3F8" roughness={0.4} />
      </mesh>
      {[0.55, 1.0, 1.45, 1.85].map((sy, idx) => (
        <mesh key={idx} position={[0, sy, 0.03]} castShadow>
          <boxGeometry args={[width - 0.16, 0.025, depth - 0.1]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.6} roughness={0.3} />
        </mesh>
      ))}
      {[0.65, 1.1, 1.55].map((sy, rIdx) =>
        [-0.55, -0.18, 0.18, 0.55].map((sx, cIdx) => (
          <mesh key={`${rIdx}-${cIdx}`} position={[sx, sy, 0.06]} castShadow>
            <boxGeometry args={[0.24, 0.16, 0.22]} />
            <meshStandardMaterial
              color={(rIdx + cIdx) % 2 === 0 ? '#FFFFFF' : '#DBEAFE'}
              roughness={0.28}
            />
          </mesh>
        ))
      )}
      <mesh position={[-width / 4, height / 2 + 0.05, depth / 2 + 0.01]}>
        <planeGeometry args={[width / 2 - 0.06, height - 0.24]} />
        <meshPhysicalMaterial
          color="#BAE6FD"
          transparent
          opacity={0.32}
          roughness={0.06}
          metalness={0.1}
        />
      </mesh>
      <mesh position={[width / 4, height / 2 + 0.05, depth / 2 + 0.015]}>
        <planeGeometry args={[width / 2 - 0.06, height - 0.24]} />
        <meshPhysicalMaterial
          color="#BAE6FD"
          transparent
          opacity={0.32}
          roughness={0.06}
          metalness={0.1}
        />
      </mesh>
      <Text
        position={[0, height + 0.14, 0]}
        fontSize={0.115}
        color="#1F2937"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  );
}

/** Framed Wall Poster for authentic scientific lab ambiance */
function WallPoster({
  position,
  rotationY = 0,
  texture,
  width = 1.65,
  height = 1.24,
}: {
  position: [number, number, number];
  rotationY?: number;
  texture: THREE.CanvasTexture;
  width?: number;
  height?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh castShadow>
        <boxGeometry args={[width + 0.08, height + 0.08, 0.03]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} />
      </mesh>
    </group>
  );
}

/** Soft drifting sterile air motes to make the cleanroom volume feel alive */
function AmbientAirParticles() {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 90;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 16;
      arr[i * 3 + 1] = 0.5 + Math.random() * 3.1;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const pos = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i) - delta * 0.06;
      if (y < 0.3) y = 3.6;
      const x = pos.getX(i) + Math.sin(t * 0.4 + i) * 0.0008;
      pos.setXY(i, x, y);
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.024}
        color="#1E4E79"
        transparent
        opacity={0.22}
        sizeAttenuation
      />
    </points>
  );
}

/**
 * 18m x 14m x 4m Mammalian Cell Culture Laboratory Architecture
 * Built exclusively from modular Three.js primitives.
 */
export function LabRoom() {
  const doorOpen = useLabStore((s) => s.doorOpen);
  const lightsLevel = useLabStore((s) => s.lightsLevel);
  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);

  const floorTexture = useMemo(() => getEpoxyFloorTexture(), []);
  const telemetryTex = useMemo(() => getCleanroomTelemetryTexture(), []);
  const growthPosterTex = useMemo(() => getWallPosterTexture('growth_curve'), []);
  const bscPosterTex = useMemo(() => getWallPosterTexture('bsc_airflow'), []);
  const protocolPosterTex = useMemo(() => getWallPosterTexture('bsl2_protocol'), []);

  useFrame((_, delta) => {
    const targetOffset = doorOpen ? 1.48 : 0.02;
    const speed = Math.min(1, delta * 3.2);
    if (leftDoorRef.current) {
      leftDoorRef.current.position.x = THREE.MathUtils.lerp(
        leftDoorRef.current.position.x,
        -0.74 - targetOffset,
        speed
      );
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.position.x = THREE.MathUtils.lerp(
        rightDoorRef.current.position.x,
        0.74 + targetOffset,
        speed
      );
    }
  });

  const ledIntensity = 0.25 + lightsLevel * 1.45;

  return (
    <group name="lab-architecture">
      <AmbientAirParticles />

      {/* ==================== LIGHTING ==================== */}
      <ambientLight intensity={0.44 + lightsLevel * 0.42} color="#F5FAFF" />
      <hemisphereLight
        args={['#FFFFFF', '#D5E3F3', 0.48 + lightsLevel * 0.4]}
        position={[0, 4, 0]}
      />
      <directionalLight
        position={[4.5, 7.8, 5.2]}
        intensity={0.6 + lightsLevel * 0.8}
        color="#FFFFFF"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0004}
      />
      {/* Key zone cool LED illumination */}
      <pointLight position={[-5.5, 3.6, -4.2]} intensity={lightsLevel * 5.0} distance={10} color="#F2F9FF" />
      <pointLight position={[2.2, 3.6, -4.8]} intensity={lightsLevel * 4.8} distance={10} color="#F8FCFF" />
      <pointLight position={[0, 3.6, 1.5]} intensity={lightsLevel * 4.6} distance={11} color="#FFFFFF" />
      <pointLight position={[-5.8, 3.6, 3.8]} intensity={lightsLevel * 4.2} distance={9} color="#F0F8FF" />
      <pointLight position={[5.6, 3.6, 1.5]} intensity={lightsLevel * 4.2} distance={9} color="#F0F8FF" />

      {/* ==================== FLOOR (18m x 14m) ==================== */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[18, 0.1, 14]} />
        <meshStandardMaterial
          map={floorTexture}
          color="#E4ECF4"
          roughness={0.18}
          metalness={0.12}
        />
      </mesh>

      {/* Cleanroom walkway guide rails & zone perimeter markings */}
      <mesh position={[-1.4, 0.003, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.045, 11.4]} />
        <meshBasicMaterial color="#0F2A4A" transparent opacity={0.38} />
      </mesh>
      <mesh position={[1.4, 0.003, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.045, 11.4]} />
        <meshBasicMaterial color="#0F2A4A" transparent opacity={0.38} />
      </mesh>
      {/* Sterile BSC Zone Floor Pad */}
      <mesh position={[-5.8, 0.002, -4.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.8, 2.2]} />
        <meshBasicMaterial color="#0F2A4A" transparent opacity={0.08} />
      </mesh>
      {/* Cryo / Freezer Floor Zone Pad */}
      <mesh position={[7.4, 0.002, -2.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.2, 5.2]} />
        <meshBasicMaterial color="#1E4E79" transparent opacity={0.08} />
      </mesh>
      {/* Emergency Zone Green Floor Framing */}
      <mesh position={[7.8, 0.003, 2.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.6, 3.6]} />
        <meshBasicMaterial color="#38C172" transparent opacity={0.16} />
      </mesh>
      {/* Biohazard / Autoclave Floor Framing */}
      <mesh position={[4.8, 0.002, 1.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.1, 2.1]} />
        <meshBasicMaterial color="#E74C3C" transparent opacity={0.09} />
      </mesh>

      {/* ==================== WALLS (18m x 14m, Height 4m) ==================== */}
      {/* Back wall (z = -7) */}
      <mesh position={[0, 2, -7]} receiveShadow>
        <boxGeometry args={[18, 4, 0.18]} />
        <meshStandardMaterial color="#F7FAFD" roughness={0.42} metalness={0.04} />
      </mesh>
      {/* Back wall architectural cobalt accent band + brushed dado */}
      <mesh position={[0, 0.08, -6.9]}>
        <boxGeometry args={[18, 0.16, 0.03]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0, 2.85, -6.9]}>
        <boxGeometry args={[17.8, 0.04, 0.02]} />
        <meshStandardMaterial color="#0F2A4A" metalness={0.3} roughness={0.3} />
      </mesh>
      <mesh position={[0, 3.82, -6.88]}>
        <boxGeometry args={[17.2, 0.04, 0.04]} />
        <meshStandardMaterial
          color="#1E4E79"
          emissive="#1E4E79"
          emissiveIntensity={lightsLevel * 0.9}
        />
      </mesh>

      {/* Back Wall Scientific Posters & Live Telemetry Panel */}
      <WallPoster position={[-5.8, 2.35, -6.88]} texture={bscPosterTex} />
      <WallPoster position={[0.4, 2.35, -6.88]} texture={growthPosterTex} />
      <group position={[-2.7, 2.35, -6.88]}>
        <mesh>
          <boxGeometry args={[2.1, 1.05, 0.05]} />
          <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[1.98, 0.94]} />
          <meshBasicMaterial map={telemetryTex} />
        </mesh>
      </group>

      {/* Right wall (x = +9) */}
      <mesh position={[9, 2, 0]} receiveShadow>
        <boxGeometry args={[0.18, 4, 14]} />
        <meshStandardMaterial color="#F7FAFD" roughness={0.42} metalness={0.04} />
      </mesh>
      <mesh position={[8.9, 0.08, 0]}>
        <boxGeometry args={[0.03, 0.16, 14]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[8.88, 3.82, 0]}>
        <boxGeometry args={[0.04, 0.04, 13.2]} />
        <meshStandardMaterial
          color="#1E4E79"
          emissive="#1E4E79"
          emissiveIntensity={lightsLevel * 0.9}
        />
      </mesh>
      <WallPoster position={[8.88, 2.35, 2.6]} rotationY={-Math.PI / 2} texture={protocolPosterTex} />

      {/* Left wall (x = -9) with observation glass windows */}
      <mesh position={[-9, 0.5, 0]} receiveShadow>
        <boxGeometry args={[0.18, 1.0, 14]} />
        <meshStandardMaterial color="#F7FAFD" roughness={0.42} />
      </mesh>
      <mesh position={[-9, 3.55, 0]} receiveShadow>
        <boxGeometry args={[0.18, 0.9, 14]} />
        <meshStandardMaterial color="#F7FAFD" roughness={0.42} />
      </mesh>
      <mesh position={[-8.95, 2.05, 0]}>
        <boxGeometry args={[0.03, 2.1, 12.6]} />
        <meshPhysicalMaterial
          color="#CBE7FF"
          transparent
          opacity={0.32}
          roughness={0.05}
          metalness={0.08}
        />
      </mesh>
      <mesh position={[-11.2, 2, 0]}>
        <planeGeometry args={[14, 4.2]} />
        <meshBasicMaterial color="#E6F0FA" />
      </mesh>
      {[-6.2, -3.1, 0, 3.1, 6.2].map((mz, idx) => (
        <mesh key={idx} position={[-8.92, 2.05, mz]} castShadow>
          <boxGeometry args={[0.08, 2.15, 0.08]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.78} roughness={0.22} />
        </mesh>
      ))}

      {/* Front wall (z = +7) with central Automatic Sliding Entrance Door */}
      <mesh position={[-5.25, 2, 7]} receiveShadow>
        <boxGeometry args={[7.5, 4, 0.18]} />
        <meshStandardMaterial color="#F7FAFD" roughness={0.42} />
      </mesh>
      <mesh position={[5.25, 2, 7]} receiveShadow>
        <boxGeometry args={[7.5, 4, 0.18]} />
        <meshStandardMaterial color="#F7FAFD" roughness={0.42} />
      </mesh>
      <mesh position={[0, 3.3, 7]} receiveShadow>
        <boxGeometry args={[3.2, 1.4, 0.18]} />
        <meshStandardMaterial color="#F7FAFD" roughness={0.42} />
      </mesh>

      {/* Automatic Sliding Glass Entrance Portal */}
      <group position={[0, 0, 7]}>
        <mesh position={[-1.52, 1.3, 0]}>
          <boxGeometry args={[0.08, 2.6, 0.22]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.82} roughness={0.2} />
        </mesh>
        <mesh position={[1.52, 1.3, 0]}>
          <boxGeometry args={[0.08, 2.6, 0.22]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.82} roughness={0.2} />
        </mesh>
        <mesh position={[0, 2.64, 0]}>
          <boxGeometry args={[3.3, 0.16, 0.26]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[0, 2.66, -0.15]}>
          <boxGeometry args={[0.38, 0.07, 0.06]} />
          <meshStandardMaterial color="#1F2937" roughness={0.3} />
        </mesh>
        <mesh position={[0, 2.66, -0.185]}>
          <sphereGeometry args={[0.022, 12, 12]} />
          <meshStandardMaterial
            color={doorOpen ? '#38C172' : '#0F2A4A'}
            emissive={doorOpen ? '#38C172' : '#0F2A4A'}
            emissiveIntensity={2.2}
          />
        </mesh>
        <group ref={leftDoorRef} position={[-0.75, 1.3, 0]}>
          <mesh>
            <boxGeometry args={[1.48, 2.55, 0.04]} />
            <meshPhysicalMaterial color="#CBE7FF" transparent opacity={0.44} roughness={0.05} metalness={0.1} />
          </mesh>
          <mesh position={[0, 0, 0.025]}>
            <boxGeometry args={[1.48, 0.035, 0.01]} />
            <meshStandardMaterial color="#0F2A4A" emissive="#0F2A4A" emissiveIntensity={0.4} />
          </mesh>
        </group>
        <group ref={rightDoorRef} position={[0.75, 1.3, 0]}>
          <mesh>
            <boxGeometry args={[1.48, 2.55, 0.04]} />
            <meshPhysicalMaterial color="#CBE7FF" transparent opacity={0.44} roughness={0.05} metalness={0.1} />
          </mesh>
          <mesh position={[0, 0, 0.025]}>
            <boxGeometry args={[1.48, 0.035, 0.01]} />
            <meshStandardMaterial color="#0F2A4A" emissive="#0F2A4A" emissiveIntensity={0.4} />
          </mesh>
        </group>
        <mesh position={[0, -0.05, 3.0]} receiveShadow>
          <boxGeometry args={[6, 0.1, 6]} />
          <meshStandardMaterial color="#E6EEF7" roughness={0.28} />
        </mesh>
        <Text
          position={[0, 2.92, -0.11]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.14}
          color="#1F2937"
          anchorX="center"
        >
          BSL-2 MAMMALIAN CELL CULTURE SUITE
        </Text>
      </group>

      {/* ==================== CEILING, HEPA DIFFUSERS & LED STRIPS (y = 4) ==================== */}
      <mesh position={[0, 4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.55} />
      </mesh>
      {[-4.5, -1.5, 1.5, 4.5].map((lx, rIdx) =>
        [-4.2, 0, 4.2].map((lz, cIdx) => (
          <group key={`${rIdx}-${cIdx}`} position={[lx, 3.96, lz]}>
            <mesh>
              <boxGeometry args={[2.2, 0.04, 0.36]} />
              <meshStandardMaterial color="#E2E8F0" metalness={0.5} roughness={0.3} />
            </mesh>
            <mesh position={[0, -0.022, 0]}>
              <boxGeometry args={[2.1, 0.015, 0.28]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive="#F4FAFF"
                emissiveIntensity={ledIntensity}
              />
            </mesh>
            <mesh position={[0, -0.018, 0.16]}>
              <boxGeometry args={[2.1, 0.01, 0.02]} />
              <meshStandardMaterial
                color="#1E4E79"
                emissive="#1E4E79"
                emissiveIntensity={lightsLevel * 0.8}
              />
            </mesh>
          </group>
        ))
      )}
      {/* Overhead cleanroom HEPA supply grills */}
      {[-3.0, 0, 3.0].map((hx, idx) => (
        <mesh key={idx} position={[hx, 3.97, -2.1]}>
          <boxGeometry args={[0.9, 0.03, 0.9]} />
          <meshStandardMaterial color="#DCE6F2" metalness={0.6} roughness={0.3} />
        </mesh>
      ))}

      {/* ==================== ZONE OVERHEAD PLAQUES ==================== */}
      <Text position={[-5.8, 3.25, -4.5]} fontSize={0.16} color="#0F2A4A" anchorX="center">
        ASEPTIC BIOSAFETY ZONE
      </Text>
      <Text position={[2.2, 3.25, -5.2]} fontSize={0.16} color="#0F2A4A" anchorX="center">
        MEDIA PREPARATION &amp; REAGENTS
      </Text>
      <Text position={[7.4, 3.25, -1.6]} rotation={[0, -Math.PI / 2, 0]} fontSize={0.16} color="#0F2A4A" anchorX="center">
        CRYO &amp; COLD BANK
      </Text>
      <Text position={[-5.6, 3.25, 4.2]} rotation={[0, Math.PI / 2, 0]} fontSize={0.16} color="#0F2A4A" anchorX="center">
        INVERTED MICROSCOPY
      </Text>

      {/* ==================== LABORATORY FURNITURE & ZONES ==================== */}
      <LabBench position={[-1.4, 0, -5.2]} size={[2.8, 0.88, 0.95]} label="CELL CULTURE WORKBENCH" />
      <LabBench position={[2.2, 0, -5.2]} size={[2.4, 0.88, 0.95]} label="MEDIA PREPARATION BENCH" accentColor="#38C172" />
      <GlassStorageCabinet position={[5.4, 0, -5.6]} label="STERILE FLASK & PLATE STORAGE" />
      <LabBench position={[-7.6, 0, 1.6]} size={[1.1, 0.88, 1.8]} rotationY={Math.PI / 2} />
      <LabBench position={[-5.6, 0, 4.2]} size={[1.8, 0.88, 1.0]} label="MICROSCOPY STATION" accentColor="#1E4E79" />
      <GlassStorageCabinet
        position={[4.6, 0, -1.8]}
        width={1.6}
        height={2.0}
        depth={0.6}
        label="CHEMICAL & DISINFECTANT STORAGE"
      />
      <LabBench position={[1.4, 0, 1.6]} size={[1.6, 0.88, 0.85]} label="INSTRUCTOR TERMINAL" />
      <LabBench position={[-2.4, 0, 1.6]} size={[1.9, 0.88, 0.85]} label="STUDENT WORKSTATION" />

      {/* Hand Washing Sink Counter */}
      <group position={[6.1, 0, 5.75]}>
        <RoundedBox args={[1.6, 0.88, 0.75]} radius={0.02} position={[0, 0.44, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#FFFFFF" roughness={0.28} />
        </RoundedBox>
        <mesh position={[-0.2, 0.89, 0]}>
          <boxGeometry args={[0.7, 0.04, 0.5]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.18} />
        </mesh>
        <mesh position={[-0.2, 1.05, 0.2]}>
          <cylinderGeometry args={[0.02, 0.02, 0.32, 12]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh position={[-0.2, 1.2, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.24, 12]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.15} />
        </mesh>
      </group>

      {/* PPE Gowning Bench */}
      <LabBench position={[3.2, 0, 5.65]} size={[1.8, 0.9, 0.75]} label="PPE GOWNING STATION" />

      {/* Glass Cleanroom Partition separating sterile BSC area */}
      <group position={[-4.5, 0, -2.0]}>
        <mesh position={[0, 1.4, 0]}>
          <boxGeometry args={[3.2, 2.5, 0.04]} />
          <meshPhysicalMaterial
            color="#BAE6FD"
            transparent
            opacity={0.24}
            roughness={0.05}
            metalness={0.1}
          />
        </mesh>
        <mesh position={[-1.6, 1.4, 0]}>
          <boxGeometry args={[0.06, 2.6, 0.08]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.82} roughness={0.22} />
        </mesh>
        <mesh position={[1.6, 1.4, 0]}>
          <boxGeometry args={[0.06, 2.6, 0.08]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.82} roughness={0.22} />
        </mesh>
        <Text position={[0, 2.42, 0.04]} fontSize={0.11} color="#0F2A4A" anchorX="center">
          POSITIVE PRESSURE STERILE ZONE
        </Text>
      </group>
    </group>
  );
}
