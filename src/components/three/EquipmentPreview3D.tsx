import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Center, ContactShadows } from '@react-three/drei';
import { EquipmentModelType } from '@/types/lab';
import { EquipmentMesh } from './EquipmentModels';

interface EquipmentPreview3DProps {
  modelType: EquipmentModelType;
}

/** Interactive 360-degree rotatable 3D model stage inside the Equipment Info Panel */
export function EquipmentPreview3D({ modelType }: EquipmentPreview3DProps) {
  return (
    <div className="w-full h-52 rounded-2xl overflow-hidden bg-gradient-to-b from-[#EEF3F8] to-[#F7F9FB] border border-[#DDE7F2] relative">
      <Canvas camera={{ position: [1.6, 1.15, 1.8], fov: 40 }}>
        <color attach="background" args={['#F1F5FA']} />
        <ambientLight intensity={0.85} />
        <directionalLight position={[3, 5, 4]} intensity={1.1} />
        <directionalLight position={[-3, 2, -2]} intensity={0.45} color="#1E4E79" />
        <Suspense fallback={null}>
          <Center>
            <EquipmentMesh modelType={modelType} highlighted={false} />
          </Center>
          <ContactShadows position={[0, -0.7, 0]} opacity={0.25} scale={3} blur={2.4} />
        </Suspense>
        <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={1.6} />
      </Canvas>
      <div className="absolute bottom-2 right-2.5 text-[10px] font-medium text-[#64748B] bg-white/80 backdrop-blur px-2 py-0.5 rounded-full border border-slate-200">
        Drag to rotate 3D
      </div>
    </div>
  );
}
