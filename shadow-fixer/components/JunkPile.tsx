import React, { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { Group, Vector3, Quaternion, Euler, MathUtils } from 'three';
import { ROTATION_THRESHOLD, SNAP_SPEED } from '../constants';

interface JunkPileProps {
  grid: number[][];
  onWin: () => void;
  isWon: boolean;
  setRotationRef: (ref: React.MutableRefObject<Group | null>) => void;
}

const JunkPile: React.FC<JunkPileProps> = ({ grid, onWin, isWon, setRotationRef }) => {
  const groupRef = useRef<Group>(null);
  const [targetQuaternion] = useState(new Quaternion().setFromEuler(new Euler(0, 0, 0)));
  
  // Initialize with a random rotation that is NOT close to the solution
  useEffect(() => {
    if (groupRef.current) {
        // Create a random rotation
        const randomEuler = new Euler(
            Math.random() * Math.PI * 2,
            Math.random() * Math.PI * 2,
            Math.random() * Math.PI * 2
        );
        groupRef.current.quaternion.setFromEuler(randomEuler);
        setRotationRef(groupRef);
    }
  }, [grid, setRotationRef]);

  // Generate voxel positions from the grid
  const voxels = useMemo(() => {
    const positions: Vector3[] = [];
    const colors: string[] = [];
    const palette = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD'];
    
    const width = grid.length;
    const height = grid[0]?.length || 0;
    const centerOffset = new Vector3((width - 1) / 2, (height - 1) / 2, 0);

    grid.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell === 1) {
          // The magic of Shadowmatic:
          // We place them correctly in X/Y (relative to camera view)
          // But we scramble them deeply in Z
          // We also invert Y because array indices grow downwards but 3D Y grows upwards
          const zDepth = (Math.random() - 0.5) * 12; // Scramble depth significantly
          
          positions.push(new Vector3(
            x - centerOffset.x, 
            -(y - centerOffset.y), 
            zDepth
          ));
          colors.push(palette[Math.floor(Math.random() * palette.length)]);
        }
      });
    });
    return { positions, colors };
  }, [grid]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    if (!isWon) {
      // Check distance to target rotation (Identity quaternion usually, or close to it)
      // Since our "target" is 0,0,0 (flat facing camera), we compare current quat to identity
      // Note: There might be multiple valid solutions due to symmetry, but for this specific "extruded" style, usually only one main one matches perfectly.
      // However, quaternions cover double cover, so q and -q are same rotation. 
      // AngleTo handles this.
      
      const angle = groupRef.current.quaternion.angleTo(targetQuaternion);
      
      if (angle < ROTATION_THRESHOLD) {
        onWin();
      }
    } else {
      // Smoothly snap to perfect alignment
      groupRef.current.quaternion.slerp(targetQuaternion, SNAP_SPEED);
    }
  });

  return (
    <group ref={groupRef}>
      {voxels.positions.map((pos, i) => (
        <mesh key={i} position={pos} castShadow receiveShadow>
          <boxGeometry args={[0.95, 0.95, 0.95]} /> {/* Slightly smaller to see gaps */}
          <meshStandardMaterial 
            color={isWon ? '#FCD34D' : voxels.colors[i]} 
            emissive={isWon ? '#F59E0B' : '#000000'}
            emissiveIntensity={isWon ? 0.5 : 0}
            roughness={0.1}
          />
        </mesh>
      ))}
    </group>
  );
};

export default JunkPile;
