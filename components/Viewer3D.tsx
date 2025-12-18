
import React, { Suspense, useRef, useMemo } from 'react';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows, Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import { KeycapDesign, MaterialType } from '../types';

const KeycapModel: React.FC<{ design: KeycapDesign }> = ({ design }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = design.legendImage ? useLoader(THREE.TextureLoader, design.legendImage) : null;
if (texture) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 1);
  }
  // Keycap shape logic - Rounded box
  const geometry = useMemo(() => {
    // A simplified keycap shape (cherry profile-ish)
    const shape = new THREE.Shape();
    const radius = 0.2;
    const width = 1.0;
    const height = 1.0;
    
    shape.moveTo(-width/2 + radius, -height/2);
    shape.lineTo(width/2 - radius, -height/2);
    shape.quadraticCurveTo(width/2, -height/2, width/2, -height/2 + radius);
    shape.lineTo(width/2, height/2 - radius);
    shape.quadraticCurveTo(width/2, height/2, width/2 - radius, height/2);
    shape.lineTo(-width/2 + radius, height/2);
    shape.quadraticCurveTo(-width/2, height/2, -width/2, height/2 - radius);
    shape.lineTo(-width/2, -height/2 + radius);
    shape.quadraticCurveTo(-width/2, -height/2, -width/2 + radius, -height/2);

    const extrudeSettings = {
      depth: 0.6,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.05,
      bevelThickness: 0.1,
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }, []);

  const materialProps = useMemo(() => {
    switch (design.material) {
      case MaterialType.PBT:
        return { 
          color: design.baseColor, 
          roughness: 0.9, 
          metalness: 0.0, 
          clearcoat: 0 
        };
      case MaterialType.ABS:
        return { 
          color: design.baseColor, 
          roughness: 0.4, 
          metalness: 0.1, 
          clearcoat: 0.5 
        };
      case MaterialType.PC:
        return { 
          color: design.baseColor, 
          roughness: 0.1, 
          metalness: 0.0, 
          transparent: true, 
          opacity: 0.6,
          transmission: 0.8,
          thickness: 0.5
        };
      default:
        return { color: design.baseColor, roughness: 0.7 };
    }
  }, [design]);

  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <mesh geometry={geometry}>
        <meshPhysicalMaterial {...materialProps} map={texture} transparent={true} opacity={texture ? 1 : materialProps.opacity} roughness={texture ? 0.1 : materialProps.roughness} metalness={texture ? 0.2 : materialProps.metalness} />
      </mesh>
      
      {/* Legend rendering */}
     

      {/* Simplified legend text if no image */}
      {!texture && (
        <Text
          position={[0, 0, 0.71]}
          fontSize={0.2}
          color={design.accentColor}
          font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff"
          anchorX="center"
          anchorY="middle"
        >
          {design.name.slice(0, 1).toUpperCase()}
        </Text>
      )}
    </group>
  );
};

const Viewer3D: React.FC<{ design: KeycapDesign }> = ({ design }) => {
  return (
    <div className="w-full h-full bg-[#E5E5E5] rounded-xl relative overflow-hidden">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 3, 5]} fov={40} />
        <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 1.75} enableDamping />
        
        <Suspense fallback={null}>
          <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
            <KeycapModel design={design} />
          </Float>
          <Environment preset="studio" />
          <ContactShadows position={[0, -1, 0]} opacity={0.4} scale={10} blur={2.5} far={4} />
        </Suspense>
        
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} shadow-mapSize={[512, 512]} castShadow />
      </Canvas>
      <div className="absolute top-4 left-4 bg-white/40 backdrop-blur-md px-3 py-1 rounded text-xs text-[#2C2C2C] border border-white/20">
        3D REAL-TIME RENDERER (BETA)
      </div>
    </div>
  );
};

export default Viewer3D;
