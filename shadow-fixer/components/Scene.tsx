import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float } from '@react-three/drei';
import * as THREE from 'three';
import JunkPile from './JunkPile';
import { LevelData } from '../types';

interface SceneProps {
  level: LevelData;
  onWin: () => void;
  isWon: boolean;
}

// Control component to handle rotation via drag
const RotationControls: React.FC<{ targetGroup: React.MutableRefObject<THREE.Group | null> | null, isWon: boolean }> = ({ targetGroup, isWon }) => {
  const { size, viewport } = useThree();
  const isDragging = useRef(false);
  const previousMouse = useRef({ x: 0, y: 0 });
  
  // Rotate speed factor
  const speed = 3;

  useEffect(() => {
    const handleDown = (e: MouseEvent | TouchEvent) => {
      if (isWon) return;
      isDragging.current = true;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      previousMouse.current = { x: clientX, y: clientY };
    };

    const handleUp = () => {
      isDragging.current = false;
    };

    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging.current || !targetGroup?.current || isWon) return;

      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      const deltaX = (clientX - previousMouse.current.x) / size.width;
      const deltaY = (clientY - previousMouse.current.y) / size.height;

      // Rotate around world axes to feel natural (trackball style)
      // Or local axes. For this game, rotating around world X and Y axis is usually most intuitive for "inspecting"
      
      const group = targetGroup.current;

      // Rotate around World Y axis (horizontal drag)
      const qy = new THREE.Quaternion();
      qy.setFromAxisAngle(new THREE.Vector3(0, 1, 0), deltaX * speed * Math.PI);
      group.quaternion.premultiply(qy);

      // Rotate around World X axis (vertical drag)
      const qx = new THREE.Quaternion();
      qx.setFromAxisAngle(new THREE.Vector3(1, 0, 0), deltaY * speed * Math.PI);
      group.quaternion.premultiply(qx);

      previousMouse.current = { x: clientX, y: clientY };
    };

    window.addEventListener('mousedown', handleDown);
    window.addEventListener('touchstart', handleDown, { passive: false });
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchend', handleUp);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchmove', handleMove, { passive: false });

    return () => {
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('touchstart', handleDown);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchend', handleUp);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleMove);
    };
  }, [size, targetGroup, isWon]);

  return null;
};

const Scene: React.FC<SceneProps> = ({ level, onWin, isWon }) => {
  const [rotationGroupRef, setRotationGroupRef] = useState<React.MutableRefObject<THREE.Group | null> | null>(null);

  // Reset logic is handled by parent changing the 'level' prop key
  
  return (
    <Canvas shadows camera={{ position: [0, 0, 15], fov: 45 }} dpr={[1, 2]}>
      <color attach="background" args={['#eef2ff']} />
      
      {/* Lighting Setup */}
      <ambientLight intensity={0.4} />
      
      {/* The main casting light - crucial for the shadow mechanic */}
      <directionalLight
        position={[0, 0, 20]} // Directly behind camera, shining forward
        intensity={1.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
      >
        <orthographicCamera attach="shadow-camera" args={[-10, 10, 10, -10]} />
      </directionalLight>

      {/* Rim light for aesthetics */}
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={0.5} />

      <RotationControls targetGroup={rotationGroupRef} isWon={isWon} />

      <Float speed={isWon ? 0 : 1} rotationIntensity={isWon ? 0 : 0.2} floatIntensity={isWon ? 0 : 0.2}>
        <JunkPile 
          grid={level.grid} 
          onWin={onWin} 
          isWon={isWon} 
          setRotationRef={(ref) => setRotationGroupRef(ref)}
        />
      </Float>

      {/* The Wall receiving the shadow */}
      <mesh position={[0, 0, -10]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <shadowMaterial transparent opacity={0.3} color="#1e1b4b" />
      </mesh>

      <Environment preset="city" />
    </Canvas>
  );
};

export default Scene;
