import React, { Suspense, useRef, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { 
  OrbitControls, 
  Preload, 
  Sphere, 
  MeshDistortMaterial,
  Ring,
  Float,
  Trail,
  Line,
  Stars
} from "@react-three/drei";
import * as THREE from "three";

import CanvasLoader from "../Loader";

// Background component with gradient
function Background() {
  const { viewport } = useThree();
  
  return (
    <mesh position={[0, 0, -10]} scale={[viewport.width * 2, viewport.height * 2, 1]}>
      <planeGeometry />
      <meshBasicMaterial>
        <gradientTexture
          attach="map"
          stops={[0, 0.45, 0.65, 1]}
          colors={['#000000', '#000000', '#000000', '#000000']}
        />
      </meshBasicMaterial>
    </mesh>
  );
}

// Orbiting particle component
const Particle = ({ radius, speed, color, size }) => {
  const ref = useRef();
  
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * speed;
    ref.current.position.x = Math.sin(t) * radius;
    ref.current.position.z = Math.cos(t) * radius;
  });
  
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[size, 16, 16]} />
      <meshBasicMaterial color={color} transparent opacity={0.6} />
    </mesh>
  );
};

// Create multiple particles
const ParticleRing = ({ count = 12 }) => {
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const radius = 2 + Math.random() * 0.5;
      const speed = 0.1 + Math.random() * 0.2;
      const size = 0.02 + Math.random() * 0.05;
      const color = new THREE.Color().setHSL(0.6, 0.8, 0.5 + Math.random() * 0.3);
      temp.push({ radius, speed, color: color.getHex(), size });
    }
    return temp;
  }, [count]);
  
  return (
    <>
      {particles.map((props, i) => (
        <Particle key={i} {...props} />
      ))}
    </>
  );
};

// Create a custom shader material for the Earth with animated lines
const HolographicEarth = () => {
  const earthRef = useRef();
  const materialRef = useRef();
  
  // Create shader material for animated lines
  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        color1: { value: new THREE.Color(0xff0000) }, // Red
        color2: { value: new THREE.Color(0x00ff00) }, // Green
        color3: { value: new THREE.Color(0xffff00) }  // Yellow
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vPosition;
        
        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        uniform vec3 color1;
        uniform vec3 color2;
        uniform vec3 color3;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vPosition;
        
        // Function to create grid lines
        float grid(vec2 uv, float width) {
          vec2 grid = abs(fract(uv - 0.5) - 0.5) / width;
          return clamp(1.0 - min(grid.x, grid.y), 0.0, 1.0);
        }
        
        void main() {
          // Base color (dark blue for Earth)
          vec3 baseColor = vec3(0.1, 0.2, 0.5);
          
          // Create latitude lines
          float latLines = step(0.97, abs(sin(vUv.y * 20.0 + time * 0.2)));
          
          // Create longitude lines with movement
          float longLines = step(0.97, abs(sin(vUv.x * 20.0 + time * 0.1)));
          
          // Create diagonal lines (red)
          float diag1 = step(0.98, abs(sin((vUv.x + vUv.y + time * 0.05) * 15.0)));
          
          // Create diagonal lines in other direction (green)
          float diag2 = step(0.98, abs(sin((vUv.x - vUv.y - time * 0.07) * 15.0)));
          
          // Create circular waves (yellow)
          float dist = length(vUv - vec2(0.5, 0.5)) * 10.0;
          float circles = step(0.98, abs(sin(dist - time * 0.3)));
          
          // Combine all patterns with colors
          vec3 finalColor = baseColor;
          finalColor = mix(finalColor, color1, latLines * 0.8);
          finalColor = mix(finalColor, color2, longLines * 0.8);
          finalColor = mix(finalColor, color1, diag1 * 0.8);
          finalColor = mix(finalColor, color2, diag2 * 0.8);
          finalColor = mix(finalColor, color3, circles * 0.8);
          
          // Add holographic glow effect
          float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 1.5);
          finalColor += vec3(0.3, 0.6, 1.0) * fresnel * 0.5;
          
          // Output with transparency
          gl_FragColor = vec4(finalColor, 0.9);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide
    });
  }, []);
  
  materialRef.current = shaderMaterial;
  
  // Update the time uniform for animation
  useFrame(({ clock }) => {
    if (materialRef.current) {
      materialRef.current.uniforms.time.value = clock.getElapsedTime();
    }
    
    if (earthRef.current) {
      earthRef.current.rotation.y = clock.getElapsedTime() * 0.1;
    }
  });

  return (
    <Sphere ref={earthRef} args={[1.5, 64, 64]} position={[0, 0, 0]}>
      <primitive attach="material" object={shaderMaterial} />
    </Sphere>
  );
};

function Electron({ radius = 2.75, speed = 6, color = [10, 1, 10], ...props }) {
  const ref = useRef()
  useFrame((state) => {
    const t = state.clock.getElapsedTime() * speed
    ref.current.position.set(Math.sin(t) * radius, (Math.cos(t) * radius * Math.atan(t)) / Math.PI / 1.25, 0)
  })
  return (
    <group {...props}>
      <Trail local width={5} length={10} color={new THREE.Color(...color)} attenuation={(t) => t * t}>
        <mesh ref={ref}>
          <sphereGeometry args={[0.25]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      </Trail>
    </group>
  )
}

function Atom(props) {
  const points = useMemo(() => new THREE.EllipseCurve(0, 0, 3, 1.15, 0, 2 * Math.PI, false, 0).getPoints(100), [])
  return (
    <group {...props}>
      <Electron position={[0, 0, 0.5]} speed={6} color={[2, 0, 10]} />
      <Electron position={[0, 0, 0.5]} rotation={[0, 0, Math.PI / 3]} speed={6.5} color={[10, 0, 0]} />
      <Electron position={[0, 0, 0.5]} rotation={[0, 0, -Math.PI / 3]} speed={7} color={[0, 10, 0]} />
      <Sphere args={[0.75, 64, 64]}>
        <meshBasicMaterial color={[6, 0.5, 2]} toneMapped={false} />
      </Sphere>
      <Line worldUnits points={points} color="turquoise" lineWidth={0.15} />
      <Line worldUnits points={points} color="turquoise" lineWidth={0.15} rotation={[0, 0, 1]} />
      <Line worldUnits points={points} color="turquoise" lineWidth={0.15} rotation={[0, 0, -1]} />
    </group>
  )
}

// Custom glow effect
function Glow({ color = new THREE.Color(0x0077ff), scale = 1.5, position = [0, 0, 0] }) {
  return (
    <Sphere args={[scale, 32, 32]} position={position}>
      <meshBasicMaterial color={color} transparent opacity={0.2} />
    </Sphere>
  )
}

const EarthCanvas = () => {
  return (
    <Canvas camera={{ position: [0, 0, 10] }} gl={{ alpha: true, antialias: true }}>
      {/* No background color - transparent */}
      
      <Suspense fallback={<CanvasLoader />}>
        <OrbitControls
          autoRotate
          enableZoom={false}
          maxPolarAngle={Math.PI / 2}
          minPolarAngle={Math.PI / 2}
        />
        
        {/* Lighting */}
        <ambientLight intensity={0.2} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        
        <Float speed={4} rotationIntensity={1} floatIntensity={2}>
          <Atom />
          {/* Add glow layers with more subtle colors */}
          <Glow color={new THREE.Color(0x220066)} scale={1.2} />
          <Glow color={new THREE.Color(0x330066)} scale={1.5} />
        </Float>
        
        <Preload all />
      </Suspense>
    </Canvas>
  );
};

export default EarthCanvas;
