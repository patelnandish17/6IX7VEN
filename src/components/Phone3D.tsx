import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, RoundedBox, MeshDistortMaterial, GradientTexture } from '@react-three/drei';
import * as THREE from 'three';

export default function Phone3D() {
  const phoneRef = useRef<THREE.Group>(null!);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (phoneRef.current) {
      phoneRef.current.rotation.y = Math.sin(t / 2) * 0.2;
      phoneRef.current.rotation.x = Math.cos(t / 2) * 0.1;
    }
  });

  return (
    <group ref={phoneRef}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        {/* Phone Body */}
        <RoundedBox args={[3, 6, 0.4]} radius={0.3} smoothness={4}>
          <meshPhongMaterial color="#1a1a1a" />
        </RoundedBox>

        {/* Screen */}
        <RoundedBox args={[2.8, 5.8, 0.05]} radius={0.2} smoothness={4} position={[0, 0, 0.2]}>
          <meshStandardMaterial emissive="#C8FF00" emissiveIntensity={0.2}>
            <GradientTexture
              stops={[0, 1]}
              colors={['#050505', '#1a1a1a']}
              size={1024}
            />
          </meshStandardMaterial>
        </RoundedBox>

        {/* Dynamic Glow Element */}
        <mesh position={[0, 0, 0.21]}>
          <planeGeometry args={[2.4, 0.1]} />
          <meshBasicMaterial color="#C8FF00" transparent opacity={0.5} />
        </mesh>

        {/* Camera Lens */}
        <mesh position={[0, 2.5, 0.21]}>
          <circleGeometry args={[0.1, 32]} />
          <meshBasicMaterial color="#333" />
        </mesh>
      </Float>

      {/* Ambient Glow */}
      <pointLight position={[0, 0, 2]} intensity={1} color="#C8FF00" />
    </group>
  );
}
