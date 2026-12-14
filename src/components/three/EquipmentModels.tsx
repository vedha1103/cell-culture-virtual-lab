import { useMemo, useRef } from 'react';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { EquipmentItem, EquipmentModelType } from '@/types/lab';
import { useLabStore } from '@/store/useLabStore';
import { getDisplayTexture, getMicroscopyLiveTexture } from './labTextures';
import { PRACTICAL_PROCEDURE } from '@/data/procedures';
import { LAB_TASK_CHALLENGES } from '@/data/taskChallenges';
import { EQUIPMENT_BY_ID } from '@/data/equipment';

interface EquipmentMeshProps {
  modelType: EquipmentModelType;
  highlighted?: boolean;
}

/**
 * Modular, clinical PBR Three.js equipment assemblies.
 * Designed to look like Thermo Fisher / Roche / Apple biomedical hardware.
 */
export function EquipmentMesh({ modelType, highlighted = false }: EquipmentMeshProps) {
  const bscActive = useLabStore((s) => s.bscActive);
  const centrifugeSpinning = useLabStore((s) => s.centrifugeSpinning);
  const vortexActive = useLabStore((s) => s.vortexActive);
  const microscopeIlluminated = useLabStore((s) => s.microscopeIlluminated);
  const incubatorDoorOpen = useLabStore((s) => s.incubatorDoorOpen);

  const rotorRef = useRef<THREE.Group>(null);
  const vortexCupRef = useRef<THREE.Mesh>(null);
  const incDoorRef = useRef<THREE.Group>(null);
  const laminarAirRef = useRef<THREE.Group>(null);
  const cryoMistRef = useRef<THREE.Group>(null);

  const bscDisp = useMemo(() => getDisplayTexture('CLASS II BSC', '0.45 m/s', 'HEPA OK • 99.97%', '#1E4E79'), []);
  const incDisp = useMemo(() => getDisplayTexture('CO₂ INCUBATOR', '37.0°C', '5.0% CO₂ • 95% RH', '#38C172'), []);
  const centDisp = useMemo(() => getDisplayTexture('CENTRIFUGE', '200 × g', '05:00 • 22°C', '#1E4E79'), []);
  const fridDisp = useMemo(() => getDisplayTexture('MED REFRIG', '4.0°C', 'DOOR SEALED', '#1E4E79'), []);
  const freezDisp = useMemo(() => getDisplayTexture('ULT FREEZER', '-80.0°C', 'CASCADE NORMAL', '#60A5FA'), []);
  const autoDisp = useMemo(() => getDisplayTexture('AUTOCLAVE', '121.0°C', '15.0 PSI • READY', '#F87171'), []);
  const countDisp = useMemo(() => getDisplayTexture('CELL COUNTER', '96.4% LIVE', '1.84 × 10⁶ /mL', '#38C172'), []);
  const monDisp = useMemo(() => getMicroscopyLiveTexture(), []);

  useFrame((state, delta) => {
    if (rotorRef.current && centrifugeSpinning) {
      rotorRef.current.rotation.y += delta * 18;
    }
    if (vortexCupRef.current && vortexActive) {
      const t = state.clock.elapsedTime * 42;
      vortexCupRef.current.position.x = Math.sin(t) * 0.008;
      vortexCupRef.current.position.z = Math.cos(t) * 0.008;
    } else if (vortexCupRef.current) {
      vortexCupRef.current.position.set(0, 0.16, 0);
    }
    if (incDoorRef.current) {
      const targetRot = incubatorDoorOpen ? -1.15 : 0;
      incDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        incDoorRef.current.rotation.y,
        targetRot,
        Math.min(1, delta * 5)
      );
    }
    if (laminarAirRef.current && bscActive) {
      laminarAirRef.current.children.forEach((child, idx) => {
        child.position.y -= delta * 0.45;
        if (child.position.y < 0.98) child.position.y = 1.52;
        child.position.x = -0.45 + idx * 0.22 + Math.sin(state.clock.elapsedTime * 2 + idx) * 0.01;
      });
    }
    if (cryoMistRef.current) {
      cryoMistRef.current.children.forEach((child, idx) => {
        const t = state.clock.elapsedTime * 0.6 + idx * 1.4;
        child.position.y = 1.18 + ((t % 1.2) * 0.22);
        child.position.x = Math.sin(t * 1.5) * 0.14;
        child.position.z = Math.cos(t * 1.3) * 0.14;
      });
    }
  });

  const emissiveTint = highlighted ? '#0F2A4A' : '#000000';
  const emissiveAmt = highlighted ? 0.16 : 0;

  switch (modelType) {
    case 'biosafety_cabinet':
      return (
        <group>
          {/* Steel stand legs */}
          {[-0.68, 0.68].map((x) =>
            [-0.3, 0.3].map((z) => (
              <mesh key={`${x}-${z}`} position={[x, 0.4, z]} castShadow>
                <boxGeometry args={[0.06, 0.8, 0.06]} />
                <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.25} />
              </mesh>
            ))
          )}
          {/* Main white clinical body */}
          <RoundedBox args={[1.55, 1.35, 0.82]} radius={0.025} position={[0, 1.48, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.28} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </RoundedBox>
          {/* Recessed stainless chamber interior */}
          <mesh position={[0, 1.24, 0.08]}>
            <boxGeometry args={[1.38, 0.66, 0.66]} />
            <meshStandardMaterial color="#DCE5EE" metalness={0.7} roughness={0.25} />
          </mesh>
          {/* Internal laminar glow */}
          <pointLight
            position={[0, 1.48, 0.15]}
            intensity={bscActive ? 2.1 : 0.15}
            distance={2.5}
            color="#E8F7FF"
          />
          {/* Animated HEPA downflow air curtain streaks */}
          {bscActive && (
            <group ref={laminarAirRef}>
              {[0, 1, 2, 3, 4].map((idx) => (
                <mesh key={idx} position={[-0.45 + idx * 0.22, 1.25 + idx * 0.05, 0.12]}>
                  <cylinderGeometry args={[0.004, 0.004, 0.14, 6]} />
                  <meshBasicMaterial color="#1E4E79" transparent opacity={0.38} />
                </mesh>
              ))}
            </group>
          )}
          {/* Interior aseptic props: 70% ethanol spray bottle & filter tip box */}
          <mesh position={[-0.48, 0.98, 0.08]} castShadow>
            <cylinderGeometry args={[0.035, 0.038, 0.15, 14]} />
            <meshStandardMaterial color="#1E4E79" transparent opacity={0.75} />
          </mesh>
          <mesh position={[0.45, 0.94, 0.08]} castShadow>
            <boxGeometry args={[0.14, 0.07, 0.1]} />
            <meshStandardMaterial color="#0F2A4A" roughness={0.3} />
          </mesh>
          {/* Top blue control header + OLED screen */}
          <mesh position={[0, 1.96, 0.42]}>
            <boxGeometry args={[1.48, 0.24, 0.03]} />
            <meshStandardMaterial color="#1E293B" roughness={0.3} />
          </mesh>
          <mesh position={[0.35, 1.96, 0.44]}>
            <planeGeometry args={[0.36, 0.16]} />
            <meshBasicMaterial map={bscDisp} />
          </mesh>
          {/* Status bar */}
          <mesh position={[-0.35, 1.96, 0.44]}>
            <boxGeometry args={[0.45, 0.035, 0.01]} />
            <meshStandardMaterial
              color={bscActive ? '#1E4E79' : '#94A3B8'}
              emissive={bscActive ? '#1E4E79' : '#000000'}
              emissiveIntensity={bscActive ? 1.5 : 0}
            />
          </mesh>
          {/* Angled tempered glass sash */}
          <mesh position={[0, 1.36, 0.41]} rotation={[-0.12, 0, 0]}>
            <boxGeometry args={[1.42, 0.56, 0.02]} />
            <meshPhysicalMaterial color="#CBE7FF" transparent opacity={0.34} roughness={0.05} metalness={0.1} />
          </mesh>
          {/* Armrest bar */}
          <mesh position={[0, 0.88, 0.43]}>
            <boxGeometry args={[1.46, 0.04, 0.08]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      );

    case 'co2_incubator':
      return (
        <group>
          <RoundedBox args={[0.84, 1.45, 0.82]} radius={0.025} position={[0, 0.75, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.28} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </RoundedBox>
          {/* Copper interior visible behind glass inner door */}
          <mesh position={[0, 0.72, 0.06]}>
            <boxGeometry args={[0.68, 1.02, 0.68]} />
            <meshStandardMaterial color="#C8845B" metalness={0.65} roughness={0.32} />
          </mesh>
          {/* Copper shelves & tiny pink flasks */}
          {[0.45, 0.72, 0.99].map((sy, idx) => (
            <group key={idx} position={[0, sy, 0.1]}>
              <mesh>
                <boxGeometry args={[0.64, 0.018, 0.54]} />
                <meshStandardMaterial color="#D99B72" metalness={0.7} roughness={0.25} />
              </mesh>
              <mesh position={[-0.14, 0.035, 0.08]}>
                <boxGeometry args={[0.12, 0.045, 0.18]} />
                <meshStandardMaterial color="#FB7185" transparent opacity={0.75} />
              </mesh>
              <mesh position={[0.14, 0.035, 0.08]}>
                <boxGeometry args={[0.12, 0.045, 0.18]} />
                <meshStandardMaterial color="#FB7185" transparent opacity={0.75} />
              </mesh>
            </group>
          ))}
          {/* Inner glass door */}
          <mesh position={[0, 0.72, 0.39]}>
            <boxGeometry args={[0.7, 1.06, 0.02]} />
            <meshPhysicalMaterial color="#CBE7FF" transparent opacity={0.35} roughness={0.05} />
          </mesh>
          {/* Hinged Outer Door */}
          <group ref={incDoorRef} position={[-0.4, 0.75, 0.415]}>
            <RoundedBox args={[0.8, 1.38, 0.05]} radius={0.02} position={[0.4, 0, 0]} castShadow>
              <meshStandardMaterial color="#F8FAFC" roughness={0.25} />
            </RoundedBox>
            {/* Digital Telemetry Screen */}
            <mesh position={[0.4, 0.46, 0.03]}>
              <planeGeometry args={[0.38, 0.18]} />
              <meshBasicMaterial map={incDisp} />
            </mesh>
            {/* Brushed handle */}
            <mesh position={[0.74, 0, 0.04]}>
              <boxGeometry args={[0.03, 0.46, 0.04]} />
              <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.2} />
            </mesh>
          </group>
        </group>
      );

    case 'microscope':
      return (
        <group>
          {/* Sculpted heavy clinical base */}
          <RoundedBox args={[0.36, 0.065, 0.44]} radius={0.018} position={[0, 0.032, 0]} castShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.22} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </RoundedBox>
          <mesh position={[0, 0.068, 0.12]}>
            <boxGeometry args={[0.24, 0.015, 0.12]} />
            <meshStandardMaterial color="#0F2A4A" roughness={0.35} />
          </mesh>
          {/* Rear structural C-arm column */}
          <RoundedBox args={[0.12, 0.48, 0.14]} radius={0.018} position={[0, 0.28, -0.14]} castShadow>
            <meshStandardMaterial color="#F1F5F9" roughness={0.25} />
          </RoundedBox>
          {/* Coaxial X-Y focus knobs */}
          {[-0.08, 0.08].map((kx, idx) => (
            <mesh key={idx} position={[kx, 0.15, -0.1]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.026, 0.026, 0.04, 16]} />
              <meshStandardMaterial color="#1E293B" metalness={0.5} roughness={0.35} />
            </mesh>
          ))}
          {/* Upper condenser arm */}
          <RoundedBox args={[0.1, 0.075, 0.34]} radius={0.015} position={[0, 0.5, -0.01]} castShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.22} />
          </RoundedBox>
          {/* Condenser housing & LED illumination */}
          <mesh position={[0, 0.42, 0.08]}>
            <cylinderGeometry args={[0.038, 0.048, 0.08, 18]} />
            <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.22} />
          </mesh>
          {microscopeIlluminated && (
            <mesh position={[0, 0.375, 0.08]}>
              <cylinderGeometry args={[0.02, 0.02, 0.015, 16]} />
              <meshStandardMaterial color="#E0F2FE" emissive="#38BDF8" emissiveIntensity={2.2} />
            </mesh>
          )}
          {/* Mechanical stage with clip */}
          <mesh position={[0, 0.24, 0.06]} castShadow>
            <boxGeometry args={[0.29, 0.02, 0.24]} />
            <meshStandardMaterial color="#0F172A" metalness={0.65} roughness={0.28} />
          </mesh>
          {/* 4-Objective revolving nosepiece beneath stage */}
          <mesh position={[0, 0.18, 0.06]}>
            <cylinderGeometry args={[0.052, 0.045, 0.025, 18]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.2} />
          </mesh>
          {[
            { x: -0.028, z: 0.085, col: '#E74C3C' },
            { x: 0.028, z: 0.085, col: '#FACC15' },
            { x: 0, z: 0.032, col: '#38C172' },
          ].map((obj, idx) => (
            <group key={idx} position={[obj.x, 0.205, obj.z]}>
              <mesh>
                <cylinderGeometry args={[0.011, 0.012, 0.035, 12]} />
                <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.18} />
              </mesh>
              <mesh position={[0, 0.008, 0]}>
                <cylinderGeometry args={[0.0125, 0.0125, 0.006, 12]} />
                <meshStandardMaterial color={obj.col} />
              </mesh>
            </group>
          ))}
          {/* Culture flask/dish on stage */}
          <mesh position={[0, 0.258, 0.06]}>
            <cylinderGeometry args={[0.048, 0.048, 0.016, 22]} />
            <meshStandardMaterial color="#F43F5E" transparent opacity={0.78} />
          </mesh>
          {/* Ergonomic binocular head & rubber eyecups */}
          <group position={[0, 0.26, 0.2]} rotation={[0.58, 0, 0]}>
            {[-0.036, 0.036].map((ex, idx) => (
              <group key={idx} position={[ex, 0.08, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.017, 0.02, 0.16, 14]} />
                  <meshStandardMaterial color="#1E293B" metalness={0.55} roughness={0.28} />
                </mesh>
                <mesh position={[0, 0.085, 0]}>
                  <cylinderGeometry args={[0.021, 0.018, 0.022, 14]} />
                  <meshStandardMaterial color="#0F2A4A" roughness={0.6} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      );

    case 'centrifuge':
      return (
        <group>
          <RoundedBox args={[0.54, 0.28, 0.58]} radius={0.032} position={[0, 0.14, 0]} castShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.22} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </RoundedBox>
          {/* Dark ink blue accent band */}
          <mesh position={[0, 0.245, 0.288]}>
            <boxGeometry args={[0.48, 0.018, 0.01]} />
            <meshStandardMaterial color="#0F2A4A" />
          </mesh>
          {/* Top translucent lid with stainless ring */}
          <mesh position={[0, 0.295, -0.02]}>
            <cylinderGeometry args={[0.21, 0.23, 0.035, 28]} />
            <meshPhysicalMaterial color="#CBD5E1" transparent opacity={0.46} roughness={0.08} />
          </mesh>
          {/* Spinning 6-bucket rotor with conical tubes */}
          <group ref={rotorRef} position={[0, 0.26, -0.02]}>
            <mesh>
              <cylinderGeometry args={[0.15, 0.15, 0.022, 20]} />
              <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.2} />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const ang = (i * Math.PI) / 3;
              return (
                <group key={i} position={[Math.cos(ang) * 0.11, 0.012, Math.sin(ang) * 0.11]}>
                  <mesh>
                    <cylinderGeometry args={[0.022, 0.022, 0.032, 12]} />
                    <meshStandardMaterial color="#0F2A4A" metalness={0.5} />
                  </mesh>
                  <mesh position={[0, 0.018, 0]}>
                    <cylinderGeometry args={[0.014, 0.014, 0.012, 12]} />
                    <meshStandardMaterial color="#1E4E79" />
                  </mesh>
                </group>
              );
            })}
          </group>
          {/* Slanted front control panel */}
          <mesh position={[0, 0.125, 0.292]} rotation={[-0.22, 0, 0]}>
            <planeGeometry args={[0.34, 0.14]} />
            <meshBasicMaterial map={centDisp} />
          </mesh>
        </group>
      );

    case 'pipette':
      return (
        <group>
          {/* Carousel stand */}
          <mesh position={[0, 0.015, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.13, 0.03, 24]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.55} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.18, 0]} castShadow>
            <cylinderGeometry args={[0.014, 0.018, 0.34, 14]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.32, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.02, 20]} />
            <meshStandardMaterial color="#0F2A4A" roughness={0.3} />
          </mesh>
          {/* 3 Contoured Micropipettes */}
          {[-0.06, 0, 0.06].map((x, idx) => (
            <group key={idx} position={[x, 0.25, 0.04]} rotation={[0.12, 0, 0]}>
              <mesh position={[0, 0.06, 0]}>
                <cylinderGeometry args={[0.014, 0.011, 0.16, 14]} />
                <meshStandardMaterial
                  color={idx === 0 ? '#0F2A4A' : idx === 1 ? '#1E4E79' : '#FFFFFF'}
                  emissive={emissiveTint}
                  emissiveIntensity={emissiveAmt}
                />
              </mesh>
              {/* Plunger cap */}
              <mesh position={[0, 0.155, 0]}>
                <cylinderGeometry args={[0.01, 0.01, 0.02, 12]} />
                <meshStandardMaterial color="#0F2A4A" />
              </mesh>
              <mesh position={[0, -0.07, 0]}>
                <coneGeometry args={[0.009, 0.1, 10]} />
                <meshStandardMaterial color="#F1F5F9" transparent opacity={0.8} />
              </mesh>
            </group>
          ))}
          {/* Sterile barrier tip rack next to stand */}
          <RoundedBox args={[0.13, 0.06, 0.09]} radius={0.008} position={[0.19, 0.03, 0.02]} castShadow>
            <meshStandardMaterial color="#0F2A4A" roughness={0.3} />
          </RoundedBox>
          <mesh position={[0.19, 0.065, 0.02]}>
            <boxGeometry args={[0.125, 0.015, 0.085]} />
            <meshPhysicalMaterial color="#E0F2FE" transparent opacity={0.55} />
          </mesh>
        </group>
      );

    case 'petri_dish':
      return (
        <group>
          {[0, 0.025, 0.05].map((y, idx) => (
            <group key={idx} position={[0, y, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.08, 0.08, 0.022, 24]} />
                <meshPhysicalMaterial color="#E0F2FE" transparent opacity={0.55} roughness={0.08} />
              </mesh>
              <mesh position={[0, -0.002, 0]}>
                <cylinderGeometry args={[0.072, 0.072, 0.01, 20]} />
                <meshStandardMaterial color="#FB7185" transparent opacity={0.75} />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'culture_flask':
      return (
        <group>
          {/* T-75 Canted Neck Flask */}
          <RoundedBox args={[0.13, 0.055, 0.2]} radius={0.012} position={[0, 0.028, 0]} castShadow>
            <meshPhysicalMaterial
              color="#E0F2FE"
              transparent
              opacity={0.55}
              roughness={0.06}
              emissive={emissiveTint}
              emissiveIntensity={emissiveAmt}
            />
          </RoundedBox>
          {/* DMEM Pink Media inside */}
          <mesh position={[0, 0.016, -0.01]}>
            <boxGeometry args={[0.115, 0.02, 0.16]} />
            <meshStandardMaterial color="#F43F5E" transparent opacity={0.75} />
          </mesh>
          {/* Vented Blue Cap */}
          <mesh position={[0, 0.04, 0.12]} rotation={[Math.PI / 2 - 0.2, 0, 0]}>
            <cylinderGeometry args={[0.024, 0.024, 0.036, 16]} />
            <meshStandardMaterial color="#0F2A4A" roughness={0.3} />
          </mesh>
        </group>
      );

    case 'culture_plate':
      return (
        <group>
          <RoundedBox args={[0.2, 0.028, 0.13]} radius={0.005} position={[0, 0.014, 0]} castShadow>
            <meshPhysicalMaterial color="#E0F2FE" transparent opacity={0.65} roughness={0.08} />
          </RoundedBox>
          {[-0.06, -0.02, 0.02, 0.06].map((wx) =>
            [-0.03, 0, 0.03].map((wz) => (
              <mesh key={`${wx}-${wz}`} position={[wx, 0.018, wz]}>
                <cylinderGeometry args={[0.012, 0.012, 0.014, 10]} />
                <meshStandardMaterial color="#FB7185" />
              </mesh>
            ))
          )}
        </group>
      );

    case 'cryo_tank':
      return (
        <group>
          {/* Stainless Cryo Cylinder */}
          <mesh position={[0, 0.56, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.38, 1.05, 28]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.78} roughness={0.22} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </mesh>
          {/* Blue warning stripe & lid */}
          <mesh position={[0, 1.02, 0]}>
            <cylinderGeometry args={[0.39, 0.39, 0.08, 28]} />
            <meshStandardMaterial color="#0F2A4A" roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.13, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.24, 0.12, 24]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.75} roughness={0.25} />
          </mesh>
          {/* Roller base */}
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.4, 0.4, 0.05, 24]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
          {/* Subtle cold LN₂ vapor shimmer */}
          <group ref={cryoMistRef}>
            {[0, 1, 2, 3].map((i) => (
              <mesh key={i} position={[0, 1.2 + i * 0.06, 0]}>
                <sphereGeometry args={[0.08, 10, 10]} />
                <meshBasicMaterial color="#E0F2FE" transparent opacity={0.22} />
              </mesh>
            ))}
          </group>
        </group>
      );

    case 'ln2_dewar':
      return (
        <group>
          <mesh position={[0, 0.32, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.18, 0.58, 22]} />
            <meshStandardMaterial color="#0F2A4A" metalness={0.45} roughness={0.3} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </mesh>
          <mesh position={[0, 0.66, 0]}>
            <cylinderGeometry args={[0.08, 0.12, 0.12, 18]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.74, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.05, 18]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
        </group>
      );

    case 'autoclave':
      return (
        <group>
          <RoundedBox args={[0.82, 1.35, 0.85]} radius={0.03} position={[0, 0.68, 0]} castShadow>
            <meshStandardMaterial color="#F1F5F9" roughness={0.3} metalness={0.2} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </RoundedBox>
          {/* Circular stainless chamber door */}
          <mesh position={[0, 0.72, 0.43]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.05, 26]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.2} />
          </mesh>
          {/* Locking multi-spoke stainless handwheel */}
          <group position={[0, 0.72, 0.47]}>
            <mesh>
              <torusGeometry args={[0.13, 0.016, 12, 24]} />
              <meshStandardMaterial color="#0F2A4A" roughness={0.3} metalness={0.4} />
            </mesh>
            {[0, Math.PI / 3, (2 * Math.PI) / 3].map((ang, i) => (
              <mesh key={i} rotation={[0, 0, ang]}>
                <boxGeometry args={[0.25, 0.016, 0.014]} />
                <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.2} />
              </mesh>
            ))}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.032, 0.032, 0.03, 16]} />
              <meshStandardMaterial color="#0F2A4A" />
            </mesh>
          </group>
          {/* Telemetry screen */}
          <mesh position={[0, 1.18, 0.435]}>
            <planeGeometry args={[0.42, 0.18]} />
            <meshBasicMaterial map={autoDisp} />
          </mesh>
        </group>
      );

    case 'refrigerator':
      return (
        <group>
          <RoundedBox args={[0.86, 1.95, 0.78]} radius={0.025} position={[0, 0.98, 0]} castShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.25} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </RoundedBox>
          {/* Illuminated interior */}
          <mesh position={[0, 0.92, 0.1]}>
            <boxGeometry args={[0.72, 1.48, 0.56]} />
            <meshStandardMaterial color="#EFF6FF" emissive="#BAE6FD" emissiveIntensity={0.35} />
          </mesh>
          {/* Shelves with media bottles */}
          {[0.45, 0.85, 1.25].map((sy, idx) => (
            <group key={idx} position={[0, sy, 0.18]}>
              <mesh>
                <boxGeometry args={[0.68, 0.02, 0.44]} />
                <meshStandardMaterial color="#CBD5E1" metalness={0.6} />
              </mesh>
              {[-0.2, 0, 0.2].map((bx, j) => (
                <mesh key={j} position={[bx, 0.09, 0.05]}>
                  <cylinderGeometry args={[0.045, 0.045, 0.16, 12]} />
                  <meshStandardMaterial color={j === 1 ? '#38BDF8' : '#FB7185'} />
                </mesh>
              ))}
            </group>
          ))}
          {/* Glass front door */}
          <mesh position={[0, 0.92, 0.395]}>
            <boxGeometry args={[0.76, 1.54, 0.025]} />
            <meshPhysicalMaterial color="#CBE7FF" transparent opacity={0.32} roughness={0.05} />
          </mesh>
          <mesh position={[0, 1.8, 0.398]}>
            <planeGeometry args={[0.38, 0.16]} />
            <meshBasicMaterial map={fridDisp} />
          </mesh>
        </group>
      );

    case 'ultra_low_freezer':
      return (
        <group>
          <RoundedBox args={[0.92, 1.98, 0.86]} radius={0.03} position={[0, 0.99, 0]} castShadow>
            <meshStandardMaterial color="#F8FAFC" roughness={0.28} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </RoundedBox>
          {/* Heavy insulated ink-blue handle latch */}
          <mesh position={[-0.36, 1.0, 0.45]}>
            <boxGeometry args={[0.07, 0.45, 0.06]} />
            <meshStandardMaterial color="#0F2A4A" metalness={0.3} roughness={0.3} />
          </mesh>
          {/* -80°C Telemetry Screen */}
          <mesh position={[0.1, 1.68, 0.436]}>
            <planeGeometry args={[0.42, 0.2]} />
            <meshBasicMaterial map={freezDisp} />
          </mesh>
        </group>
      );

    case 'cell_counter':
      return (
        <group>
          <RoundedBox args={[0.24, 0.26, 0.22]} radius={0.02} position={[0, 0.13, 0]} castShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.25} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </RoundedBox>
          <mesh position={[0, 0.16, 0.112]} rotation={[-0.22, 0, 0]}>
            <planeGeometry args={[0.18, 0.12]} />
            <meshBasicMaterial map={countDisp} />
          </mesh>
        </group>
      );

    case 'vortex_mixer':
      return (
        <group>
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.11, 0.12, 20]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.28} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </mesh>
          <mesh ref={vortexCupRef} position={[0, 0.15, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.032, 0.05, 18]} />
            <meshStandardMaterial color="#0F2A4A" roughness={0.55} />
          </mesh>
        </group>
      );

    case 'water_bath':
      return (
        <group>
          <RoundedBox args={[0.48, 0.24, 0.38]} radius={0.02} position={[0, 0.12, 0]} castShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.22} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </RoundedBox>
          {/* Front digital 37°C control strip */}
          <mesh position={[0, 0.12, 0.194]}>
            <boxGeometry args={[0.24, 0.09, 0.01]} />
            <meshStandardMaterial color="#0F2A4A" roughness={0.3} />
          </mesh>
          {/* Stainless inner bath & heated water */}
          <mesh position={[0, 0.23, 0]}>
            <boxGeometry args={[0.4, 0.02, 0.3]} />
            <meshStandardMaterial color="#BAE6FD" roughness={0.08} metalness={0.35} />
          </mesh>
          {/* Hinged translucent gabled lid */}
          <mesh position={[0, 0.33, -0.14]} rotation={[-0.65, 0, 0]}>
            <boxGeometry args={[0.44, 0.02, 0.28]} />
            <meshPhysicalMaterial color="#DBEAFE" transparent opacity={0.42} roughness={0.08} />
          </mesh>
          {/* Bottle warming inside */}
          <mesh position={[-0.08, 0.3, 0.02]}>
            <cylinderGeometry args={[0.045, 0.045, 0.15, 16]} />
            <meshStandardMaterial color="#F43F5E" transparent opacity={0.82} />
          </mesh>
          <mesh position={[-0.08, 0.385, 0.02]}>
            <cylinderGeometry args={[0.022, 0.022, 0.025, 14]} />
            <meshStandardMaterial color="#0F2A4A" />
          </mesh>
        </group>
      );

    case 'beaker_set':
      return (
        <group>
          {[
            { x: -0.09, r: 0.055, h: 0.16, col: '#BAE6FD' },
            { x: 0.02, r: 0.045, h: 0.13, col: '#E0F2FE' },
            { x: 0.11, r: 0.036, h: 0.1, col: '#BAE6FD' },
          ].map((b, i) => (
            <group key={i} position={[b.x, b.h / 2, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[b.r, b.r * 0.96, b.h, 18]} />
                <meshPhysicalMaterial color={b.col} transparent opacity={0.55} roughness={0.06} />
              </mesh>
              <mesh position={[0, -b.h * 0.2, 0]}>
                <cylinderGeometry args={[b.r * 0.9, b.r * 0.9, b.h * 0.5, 16]} />
                <meshStandardMaterial color="#38BDF8" transparent opacity={0.45} />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'media_bottles':
      return (
        <group>
          {[
            { x: -0.09, liq: '#F43F5E', cap: '#0F2A4A' },
            { x: 0.03, liq: '#FB7185', cap: '#38C172' },
            { x: 0.15, liq: '#93C5FD', cap: '#0F2A4A' },
          ].map((b, idx) => (
            <group key={idx} position={[b.x, 0.11, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.085, 0.18, 0.085]} />
                <meshPhysicalMaterial color="#F8FAFC" transparent opacity={0.55} roughness={0.08} />
              </mesh>
              <mesh position={[0, -0.02, 0]}>
                <boxGeometry args={[0.075, 0.12, 0.075]} />
                <meshStandardMaterial color={b.liq} transparent opacity={0.85} />
              </mesh>
              <mesh position={[0, 0.115, 0]}>
                <cylinderGeometry args={[0.024, 0.024, 0.035, 14]} />
                <meshStandardMaterial color={b.cap} roughness={0.3} />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'ppe_set':
      return (
        <group>
          {/* Lab coat folded/displayed + Nitrile glove dispenser box + Safety goggles */}
          <RoundedBox args={[0.45, 0.08, 0.36]} radius={0.015} position={[-0.25, 0.04, 0]} castShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.4} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </RoundedBox>
          {/* Nitrile glove box */}
          <RoundedBox args={[0.25, 0.11, 0.14]} radius={0.01} position={[0.22, 0.055, 0]} castShadow>
            <meshStandardMaterial color="#0F2A4A" roughness={0.35} />
          </RoundedBox>
          {/* Safety goggles */}
          <mesh position={[0.22, 0.14, 0]}>
            <boxGeometry args={[0.16, 0.05, 0.08]} />
            <meshPhysicalMaterial color="#BAE6FD" transparent opacity={0.65} roughness={0.1} />
          </mesh>
          {/* Coat rack pole */}
          <mesh position={[-0.25, 0.45, -0.15]}>
            <cylinderGeometry args={[0.02, 0.02, 0.85, 12]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.8} />
          </mesh>
          <mesh position={[-0.25, 0.55, -0.1]}>
            <boxGeometry args={[0.42, 0.55, 0.06]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
          </mesh>
        </group>
      );

    case 'lab_chair':
      return (
        <group>
          {/* 5-star chrome base */}
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.26, 0.28, 0.04, 10]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.2} />
          </mesh>
          {/* Pneumatic cylinder + foot ring */}
          <mesh position={[0, 0.26, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.42, 12]} />
            <meshStandardMaterial color="#64748B" metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.19, 0.012, 8, 20]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.85} />
          </mesh>
          {/* Polyurethane cleanroom seat & backrest */}
          <RoundedBox args={[0.42, 0.06, 0.4]} radius={0.02} position={[0, 0.49, 0]} castShadow>
            <meshStandardMaterial color="#334155" roughness={0.35} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </RoundedBox>
          <RoundedBox args={[0.38, 0.34, 0.05]} radius={0.02} position={[0, 0.72, -0.18]} castShadow>
            <meshStandardMaterial color="#334155" roughness={0.35} />
          </RoundedBox>
        </group>
      );

    case 'desktop_computer':
      return (
        <group>
          {/* Tower */}
          <RoundedBox args={[0.19, 0.42, 0.42]} radius={0.015} position={[0.42, 0.64, 0]} castShadow>
            <meshStandardMaterial color="#F1F5F9" metalness={0.3} roughness={0.3} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </RoundedBox>
          {/* Monitor */}
          <RoundedBox args={[0.58, 0.34, 0.025]} radius={0.01} position={[0, 0.72, -0.05]} castShadow>
            <meshStandardMaterial color="#1E293B" roughness={0.3} />
          </RoundedBox>
          <mesh position={[0, 0.72, -0.036]}>
            <planeGeometry args={[0.54, 0.3]} />
            <meshBasicMaterial map={monDisp} />
          </mesh>
          <mesh position={[0, 0.52, -0.05]}>
            <boxGeometry args={[0.06, 0.14, 0.04]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.8} />
          </mesh>
          {/* Keyboard + Mouse */}
          <RoundedBox args={[0.36, 0.015, 0.12]} radius={0.005} position={[0, 0.44, 0.16]}>
            <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
          </RoundedBox>
          <RoundedBox args={[0.06, 0.02, 0.1]} radius={0.01} position={[0.25, 0.44, 0.16]}>
            <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
          </RoundedBox>
        </group>
      );

    case 'monitor':
      return (
        <group>
          <RoundedBox args={[0.56, 0.34, 0.025]} radius={0.01} position={[0, 0.28, 0]} castShadow>
            <meshStandardMaterial color="#1E293B" roughness={0.3} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </RoundedBox>
          <mesh position={[0, 0.28, 0.014]}>
            <planeGeometry args={[0.52, 0.3]} />
            <meshBasicMaterial map={monDisp} />
          </mesh>
          <mesh position={[0, 0.09, -0.01]}>
            <boxGeometry args={[0.05, 0.16, 0.04]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.01, 0]}>
            <boxGeometry args={[0.22, 0.02, 0.16]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.8} />
          </mesh>
        </group>
      );

    case 'keyboard':
      return (
        <RoundedBox args={[0.38, 0.022, 0.13]} radius={0.006} position={[0, 0.011, 0]} castShadow>
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
        </RoundedBox>
      );

    case 'mouse':
      return (
        <RoundedBox args={[0.065, 0.028, 0.105]} radius={0.012} position={[0, 0.014, 0]} castShadow>
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
        </RoundedBox>
      );

    case 'waste_bin':
      return (
        <group>
          <RoundedBox args={[0.34, 0.56, 0.34]} radius={0.02} position={[0, 0.28, 0]} castShadow>
            <meshStandardMaterial color="#F1F5F9" roughness={0.35} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </RoundedBox>
          <RoundedBox args={[0.36, 0.04, 0.36]} radius={0.015} position={[0, 0.57, 0]}>
            <meshStandardMaterial color="#0F2A4A" roughness={0.3} />
          </RoundedBox>
        </group>
      );

    case 'biohazard_bin':
      return (
        <group>
          <RoundedBox args={[0.38, 0.62, 0.38]} radius={0.02} position={[0, 0.31, 0]} castShadow>
            <meshStandardMaterial color="#E74C3C" roughness={0.35} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </RoundedBox>
          <RoundedBox args={[0.4, 0.045, 0.4]} radius={0.015} position={[0, 0.63, 0]}>
            <meshStandardMaterial color="#B91C1C" roughness={0.3} />
          </RoundedBox>
          {/* Biohazard badge plate */}
          <mesh position={[0, 0.36, 0.195]}>
            <planeGeometry args={[0.18, 0.18]} />
            <meshBasicMaterial color="#FEF08A" />
          </mesh>
        </group>
      );

    case 'fire_extinguisher':
      return (
        <group>
          <mesh position={[0, 0.26, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.48, 20]} />
            <meshStandardMaterial color="#E74C3C" roughness={0.25} metalness={0.25} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </mesh>
          <mesh position={[0, 0.54, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.08, 12]} />
            <meshStandardMaterial color="#1E293B" metalness={0.8} />
          </mesh>
          <mesh position={[0.08, 0.45, 0]} rotation={[0, 0, -0.4]}>
            <coneGeometry args={[0.035, 0.14, 12]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
        </group>
      );

    case 'first_aid_box':
      return (
        <group>
          <RoundedBox args={[0.36, 0.28, 0.12]} radius={0.015} position={[0, 0, 0]} castShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.25} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </RoundedBox>
          {/* Clinical green cross */}
          <mesh position={[0, 0, 0.062]}>
            <boxGeometry args={[0.12, 0.036, 0.01]} />
            <meshStandardMaterial color="#38C172" />
          </mesh>
          <mesh position={[0, 0, 0.062]}>
            <boxGeometry args={[0.036, 0.12, 0.01]} />
            <meshStandardMaterial color="#38C172" />
          </mesh>
        </group>
      );

    case 'hand_sanitizer':
      return (
        <group>
          <RoundedBox args={[0.14, 0.28, 0.12]} radius={0.02} position={[0, 0.14, 0]} castShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.2} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </RoundedBox>
          <mesh position={[0, 0.16, 0.062]}>
            <boxGeometry args={[0.07, 0.12, 0.01]} />
            <meshStandardMaterial color="#1E4E79" transparent opacity={0.7} />
          </mesh>
        </group>
      );

    case 'emergency_shower':
      return (
        <group>
          {/* Vertical stainless standpipe */}
          <mesh position={[0, 1.35, 0]} castShadow>
            <cylinderGeometry args={[0.03, 0.03, 2.7, 14]} />
            <meshStandardMaterial color="#38C172" metalness={0.4} roughness={0.3} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </mesh>
          {/* Overhead arm */}
          <mesh position={[0.25, 2.55, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.025, 0.025, 0.55, 14]} />
            <meshStandardMaterial color="#38C172" metalness={0.4} roughness={0.3} />
          </mesh>
          {/* Shower drench head */}
          <mesh position={[0.48, 2.42, 0]}>
            <coneGeometry args={[0.15, 0.14, 20]} />
            <meshStandardMaterial color="#38C172" roughness={0.25} />
          </mesh>
          {/* Pull rod */}
          <mesh position={[0.28, 1.85, 0.14]}>
            <cylinderGeometry args={[0.008, 0.008, 0.7, 10]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.85} />
          </mesh>
          <mesh position={[0.28, 1.48, 0.14]}>
            <torusGeometry args={[0.055, 0.01, 8, 3]} />
            <meshStandardMaterial color="#FACC15" />
          </mesh>
        </group>
      );

    case 'eye_wash_station':
      return (
        <group>
          {/* Pedestal */}
          <mesh position={[0, 0.52, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.05, 1.04, 16]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.2} emissive={emissiveTint} emissiveIntensity={emissiveAmt} />
          </mesh>
          {/* Stainless bowl */}
          <mesh position={[0, 1.05, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.1, 0.1, 22]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.85} roughness={0.18} />
          </mesh>
          {/* Dual green eye-wash nozzles */}
          {[-0.07, 0.07].map((x, idx) => (
            <mesh key={idx} position={[x, 1.12, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.06, 12]} />
              <meshStandardMaterial color="#38C172" />
            </mesh>
          ))}
        </group>
      );

    default:
      return null;
  }
}

interface InteractiveEquipmentProps {
  item: EquipmentItem;
}

export function InteractiveEquipment({ item }: InteractiveEquipmentProps) {
  const { camera } = useThree();
  const mode = useLabStore((s) => s.mode);
  const selectedId = useLabStore((s) => s.selectedEquipmentId);
  const hoveredId = useLabStore((s) => s.hoveredEquipmentId);
  const nearbyId = useLabStore((s) => s.nearbyEquipmentId);
  const currentProcedureIndex = useLabStore((s) => s.currentProcedureIndex);
  const taskIndex = useLabStore((s) => s.taskIndex);
  const gameQueue = useLabStore((s) => s.gameQueue);
  const gameIndex = useLabStore((s) => s.gameIndex);

  const selectEquipment = useLabStore((s) => s.selectEquipment);
  const setHoveredEquipment = useLabStore((s) => s.setHoveredEquipment);
  const setNearbyEquipment = useLabStore((s) => s.setNearbyEquipment);
  const attemptProcedureEquipment = useLabStore((s) => s.attemptProcedureEquipment);
  const attemptTaskEquipment = useLabStore((s) => s.attemptTaskEquipment);
  const answerEquipmentGame = useLabStore((s) => s.answerEquipmentGame);

  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const isSelected = selectedId === item.id;
  const isHovered = hoveredId === item.id;
  const isNearby = nearbyId === item.id;

  const activeProcedureStep =
    mode === 'procedure' ? PRACTICAL_PROCEDURE[currentProcedureIndex] : undefined;
  const isProcedureTarget = activeProcedureStep?.targetEquipmentId === item.id;
  const isGameTarget =
    mode === 'equipment_game' && gameQueue[gameIndex] === item.id;

  useFrame((state) => {
    if (!groupRef.current) return;
    // Proximity detection for gentle invitation glow
    const dist = camera.position.distanceTo(groupRef.current.position);
    if (dist < 2.6 && nearbyId !== item.id) {
      setNearbyEquipment(item.id);
    }

    if (ringRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 3.2) * 0.08;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();

    if (mode === 'procedure') {
      const step = PRACTICAL_PROCEDURE[currentProcedureIndex];
      if (!step) return;
      const wrongMsg =
        step.commonMistakeFeedback[item.id] ||
        `You clicked ${item.name}. ${step.defaultWrongFeedback}`;
      attemptProcedureEquipment(
        item.id,
        step.targetEquipmentId,
        step.id,
        step.xpReward,
        `Step ${step.stepNumber} complete: ${step.scientificWhy}`,
        wrongMsg
      );
      return;
    }

    if (mode === 'task_matcher') {
      const task = LAB_TASK_CHALLENGES[taskIndex];
      if (!task) return;
      const wrongMsg =
        task.specificWrongFeedback[item.id] ||
        `You selected ${item.name}. Think about what ${item.name} is designed for: ${item.tagline}. Try choosing the right instrument for this task!`;
      attemptTaskEquipment(
        item.id,
        task.targetEquipmentId,
        task.id,
        task.xpReward,
        task.successExplanation,
        wrongMsg
      );
      return;
    }

    if (mode === 'equipment_game') {
      const targetId = gameQueue[gameIndex];
      const targetItem = targetId ? EQUIPMENT_BY_ID[targetId] : undefined;
      if (targetItem) {
        answerEquipmentGame(item.id, item.name, targetItem.name);
      }
      return;
    }

    // Explore / Learning mode: smoothly zoom camera to inspect equipment at ideal center height
    const [px, py, pz] = item.position;
    const [ox, oy, oz] = item.cameraOffset;
    const tallFloorUnits = new Set([
      'biosafety_cabinet',
      'co2_incubator',
      'refrigerator',
      'ultra_low_freezer',
      'autoclave',
      'cryo_tank',
      'emergency_shower',
    ]);
    const medFloorUnits = new Set([
      'ln2_dewar',
      'lab_chair',
      'waste_bin',
      'biohazard_bin',
      'eye_wash_station',
      'hand_sanitizer',
    ]);
    const lookYOffset = tallFloorUnits.has(item.modelType)
      ? 1.08
      : medFloorUnits.has(item.modelType)
      ? 0.52
      : 0.18;

    selectEquipment(item.id, {
      position: [px + ox, Math.max(0.95, py + oy), pz + oz],
      lookAt: [px, py + lookYOffset, pz],
      timestamp: Date.now(),
    });
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    setHoveredEquipment(item.id);
  };

  const handlePointerOut = () => {
    document.body.style.cursor = 'auto';
    if (hoveredId === item.id) {
      setHoveredEquipment(null);
    }
  };

  const showRing = isHovered || isSelected || isNearby || isProcedureTarget;

  return (
    <group
      ref={groupRef}
      position={item.position}
      rotation={item.rotation ?? [0, 0, 0]}
      scale={item.scale ?? 1}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      <EquipmentMesh
        modelType={item.modelType}
        highlighted={isHovered || isSelected || isProcedureTarget}
      />

      {/* Interactive clinical halo ring */}
      {showRing && (
        <mesh
          ref={ringRef}
          position={[0, 0.015, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.38, 0.44, 32]} />
          <meshBasicMaterial
            color={
              isProcedureTarget
                ? '#38C172'
                : isSelected
                ? '#0F2A4A'
                : isHovered
                ? '#1E4E79'
                : '#0F2A4A'
            }
            transparent
            opacity={isHovered || isSelected || isProcedureTarget ? 0.85 : 0.35}
          />
        </mesh>
      )}

      {/* Subtle hovering label */}
      {(isHovered || isProcedureTarget) && mode !== 'equipment_game' && (
        <Html position={[0, 1.35, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
          <div className="glass-panel-strong rounded-lg px-3 py-1 text-[11px] font-semibold text-[#1F2937] whitespace-nowrap shadow-clinical flex items-center gap-1.5 border border-[#0F2A4A]/25">
            <span
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor: isProcedureTarget ? '#38C172' : '#0F2A4A',
              }}
            />
            {item.name}
          </div>
        </Html>
      )}

      {/* In Equipment Game, show hover hint only as 'Inspect / Select' without spoiling name */}
      {isHovered && mode === 'equipment_game' && (
        <Html position={[0, 1.25, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
          <div className="glass-panel-strong rounded-lg px-3 py-1 text-[11px] font-semibold text-[#0F2A4A] whitespace-nowrap">
            Click to Identify
          </div>
        </Html>
      )}

      {/* Keep subtle indicator unused variable check satisfied */}
      {isGameTarget && null}
    </group>
  );
}
