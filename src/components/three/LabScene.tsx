import { Suspense, useEffect, useRef } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Environment, Lightformer } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { useLabStore } from '@/store/useLabStore';
import { EQUIPMENT_DATA } from '@/data/equipment';
import { LabRoom } from './LabRoom';
import { InteractiveEquipment } from './EquipmentModels';
import { soundEngine } from '@/audio/soundEngine';

/**
 * Natural first-person & orbital walkthrough controller:
 * - Smooth entrance fly-through through automatic sliding doors at eye level (1.68m)
 * - Damped WASD / Arrow walking with acceleration & friction
 * - Matterport-style click-on-floor to walk smoothly to any point
 * - Unobstructed equipment focus framing
 */
function CameraController() {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const introPhase = useLabStore((s) => s.introPhase);
  const cameraFocus = useLabStore((s) => s.cameraFocus);
  const setIntroPhase = useLabStore((s) => s.setIntroPhase);
  const setDoorOpen = useLabStore((s) => s.setDoorOpen);
  const setLightsLevel = useLabStore((s) => s.setLightsLevel);

  const keysPressed = useRef<Record<string, boolean>>({});
  const velocityRef = useRef(new THREE.Vector3());
  const tweenProxyRef = useRef<{ active: boolean; tx: number; ty: number; tz: number }>({
    active: false,
    tx: 0,
    ty: 1.42,
    tz: 1.0,
  });

  // Track WASD / Arrow keyboard movement
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      keysPressed.current[e.code] = true;
    };
    const up = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  // Cancel active auto-focus tween the moment user drags mouse
  useEffect(() => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    const onStart = () => {
      if (tweenProxyRef.current.active) {
        gsap.killTweensOf(camera.position);
        gsap.killTweensOf(tweenProxyRef.current);
        tweenProxyRef.current.active = false;
      }
    };
    ctrl.addEventListener('start', onStart);
    return () => {
      ctrl.removeEventListener('start', onStart);
    };
  }, [camera]);

  // Cinematic door-entry fly-through sequence
  useEffect(() => {
    if (introPhase !== 'door_opening') return;

    camera.position.set(0, 1.68, 10.4);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 1.5, 2.5);
      controlsRef.current.update();
    }

    const tl = gsap.timeline();
    const lightProxy = { level: 0.15 };
    const lookTarget = { x: 0, y: 1.46, z: 1.2 };

    tl.call(() => {
      setDoorOpen(true);
      soundEngine.playDoorOpen();
    });

    tl.to(camera.position, {
      x: 0,
      y: 1.68,
      z: 3.8,
      duration: 3.2,
      ease: 'power2.inOut',
      onStart: () => {
        setIntroPhase('flythrough');
        soundEngine.setAmbientLevel(0.06);
      },
      onUpdate: () => {
        if (controlsRef.current) {
          controlsRef.current.target.set(lookTarget.x, lookTarget.y, lookTarget.z);
          controlsRef.current.update();
        }
      },
    });

    tl.to(
      lightProxy,
      {
        level: 1.0,
        duration: 2.5,
        ease: 'power1.inOut',
        onUpdate: () => setLightsLevel(lightProxy.level),
      },
      '-=2.5'
    );

    tl.to(lookTarget, {
      x: -1.4,
      y: 1.42,
      z: 0.8,
      duration: 1.3,
      ease: 'sine.inOut',
      onUpdate: () => {
        if (controlsRef.current) {
          controlsRef.current.target.set(lookTarget.x, lookTarget.y, lookTarget.z);
          controlsRef.current.update();
        }
      },
    });

    tl.to(lookTarget, {
      x: 0,
      y: 1.42,
      z: 1.0,
      duration: 1.2,
      ease: 'sine.out',
      onUpdate: () => {
        if (controlsRef.current) {
          controlsRef.current.target.set(lookTarget.x, lookTarget.y, lookTarget.z);
          controlsRef.current.update();
        }
      },
    });

    tl.call(() => {
      setIntroPhase('welcome');
      soundEngine.speak(
        'Welcome to the Virtual Mammalian Cell Culture Laboratory.',
        () => {
          setIntroPhase('ready');
        }
      );
      setTimeout(() => {
        if (useLabStore.getState().introPhase === 'welcome') {
          setIntroPhase('ready');
        }
      }, 4200);
    });

    return () => {
      tl.kill();
    };
  }, [introPhase, camera, setDoorOpen, setIntroPhase, setLightsLevel]);

  // Smooth GSAP focus zoom when user clicks equipment, floor, or selects a zone
  useEffect(() => {
    if (!cameraFocus || introPhase !== 'ready') return;

    const currentTarget = controlsRef.current?.target ?? new THREE.Vector3(0, 1.4, 1);
    tweenProxyRef.current.tx = currentTarget.x;
    tweenProxyRef.current.ty = currentTarget.y;
    tweenProxyRef.current.tz = currentTarget.z;
    tweenProxyRef.current.active = true;

    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(tweenProxyRef.current);

    gsap.to(camera.position, {
      x: THREE.MathUtils.clamp(cameraFocus.position[0], -8.4, 8.4),
      y: THREE.MathUtils.clamp(cameraFocus.position[1], 0.9, 3.55),
      z: THREE.MathUtils.clamp(cameraFocus.position[2], -6.4, 6.4),
      duration: 0.95,
      ease: 'power3.out',
      onComplete: () => {
        tweenProxyRef.current.active = false;
      },
    });

    gsap.to(tweenProxyRef.current, {
      tx: cameraFocus.lookAt[0],
      ty: cameraFocus.lookAt[1],
      tz: cameraFocus.lookAt[2],
      duration: 0.95,
      ease: 'power3.out',
      onUpdate: () => {
        if (controlsRef.current) {
          controlsRef.current.target.set(
            tweenProxyRef.current.tx,
            tweenProxyRef.current.ty,
            tweenProxyRef.current.tz
          );
          controlsRef.current.update();
        }
      },
    });
  }, [cameraFocus, camera, introPhase]);

  // Frame loop: damped human-paced WASD walking inside the 18m x 14m cleanroom
  useFrame((_, delta) => {
    if (introPhase !== 'ready' || !controlsRef.current) return;

    const keys = keysPressed.current;
    const forward =
      (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
      (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
    const strafe =
      (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
      (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);

    if (forward !== 0 || strafe !== 0) {
      if (tweenProxyRef.current.active) {
        gsap.killTweensOf(camera.position);
        gsap.killTweensOf(tweenProxyRef.current);
        tweenProxyRef.current.active = false;
      }

      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      dir.y = 0;
      dir.normalize();
      const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();

      const desired = new THREE.Vector3()
        .addScaledVector(dir, forward)
        .addScaledVector(right, strafe)
        .normalize()
        .multiplyScalar(3.4);

      velocityRef.current.lerp(desired, Math.min(1, delta * 9));
    } else {
      velocityRef.current.lerp(new THREE.Vector3(0, 0, 0), Math.min(1, delta * 10));
    }

    if (velocityRef.current.lengthSq() > 0.0001) {
      const stepX = velocityRef.current.x * delta;
      const stepZ = velocityRef.current.z * delta;
      const nextX = THREE.MathUtils.clamp(camera.position.x + stepX, -8.25, 8.25);
      const nextZ = THREE.MathUtils.clamp(camera.position.z + stepZ, -6.25, 6.25);
      const dx = nextX - camera.position.x;
      const dz = nextZ - camera.position.z;

      camera.position.x = nextX;
      camera.position.z = nextZ;
      controlsRef.current.target.x += dx;
      controlsRef.current.target.z += dz;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={introPhase === 'ready'}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.72}
      zoomSpeed={0.85}
      maxPolarAngle={Math.PI * 0.495}
      minPolarAngle={0.2}
      minDistance={0.55}
      maxDistance={9.5}
      enablePan={false}
    />
  );
}

/** Invisible walkable floor plane: click a floor spot (without dragging) to walk smoothly there */
function WalkableFloorOverlay() {
  const { camera } = useThree();
  const introPhase = useLabStore((s) => s.introPhase);
  const focusZone = useLabStore((s) => s.focusZone);
  const activeZoneId = useLabStore((s) => s.activeZoneId);
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (introPhase !== 'ready' || !pointerDownPos.current) return;
    const distMoved = Math.hypot(
      e.clientX - pointerDownPos.current.x,
      e.clientY - pointerDownPos.current.y
    );
    if (distMoved > 5) return; // Ignore drag-orbit releases

    e.stopPropagation();
    const targetX = THREE.MathUtils.clamp(e.point.x, -8.0, 8.0);
    const targetZ = THREE.MathUtils.clamp(e.point.z, -6.0, 6.0);

    // Look in the direction of movement from current camera position
    const dx = targetX - camera.position.x;
    const dz = targetZ - camera.position.z;
    const len = Math.hypot(dx, dz) || 1;
    const lookX = THREE.MathUtils.clamp(targetX + (dx / len) * 2.2, -8.5, 8.5);
    const lookZ = THREE.MathUtils.clamp(targetZ + (dz / len) * 2.2, -6.5, 6.5);

    focusZone(activeZoneId, [targetX, 1.68, targetZ], [lookX, 1.38, lookZ]);
  };

  return (
    <mesh
      position={[0, 0.004, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      <planeGeometry args={[17.4, 13.4]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

export function LabScene() {
  return (
    <div className="w-full h-full relative bg-[#F7F9FB]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 1.68, 10.4], fov: 50, near: 0.1, far: 80 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.02 }}
      >
        <color attach="background" args={['#EEF3F8']} />
        <fog attach="fog" args={['#F7F9FB', 17, 36]} />

        <Suspense fallback={null}>
          <Environment resolution={256} frames={1}>
            <Lightformer
              form="rect"
              intensity={2.2}
              position={[0, 5, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[16, 12, 1]}
              color="#FFFFFF"
            />
            <Lightformer
              form="rect"
              intensity={1.4}
              position={[-10, 2, 0]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[12, 3, 1]}
              color="#E6EEF8"
            />
            <Lightformer
              form="rect"
              intensity={1.0}
              position={[10, 2, 0]}
              rotation={[0, -Math.PI / 2, 0]}
              scale={[12, 3, 1]}
              color="#F8FAFC"
            />
          </Environment>
          <LabRoom />
          <WalkableFloorOverlay />
          <group name="laboratory-equipment">
            {EQUIPMENT_DATA.map((item) => (
              <InteractiveEquipment key={item.id} item={item} />
            ))}
          </group>
        </Suspense>

        <CameraController />
      </Canvas>
    </div>
  );
}
