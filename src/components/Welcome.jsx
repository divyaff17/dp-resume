import * as THREE from 'three'
import { useState, useRef, useEffect, Suspense, useMemo } from 'react'
import { Canvas, extend, useFrame } from '@react-three/fiber'
import { AccumulativeShadows, RandomizedLight, Text, Effects, Center } from '@react-three/drei'
import { WaterPass } from 'three-stdlib'
import './Welcome.scss'

extend({ WaterPass })

const Welcome = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const redirectTime = 8;
  const updateInterval = 100;
  const incrementPerInterval = useMemo(() => 100 / (redirectTime * 1000 / updateInterval), [redirectTime, updateInterval]);

  const handleManualRedirect = () => {
    setProgress(100);
    if (onComplete) {
      onComplete();
    }
  };

  useEffect(() => {
    const checkDevice = () => {
      const mediaQuery = window.matchMedia("(max-width: 768px)");
      setIsMobile(mediaQuery.matches);
      setIsPortrait(window.innerHeight > window.innerWidth);
    };

    checkDevice();
    window.addEventListener("resize", checkDevice);
    window.addEventListener("orientationchange", checkDevice);

    setTimeout(() => {
      setIsLoading(false);
    }, 800);

    return () => {
      window.removeEventListener("resize", checkDevice);
      window.removeEventListener("orientationchange", checkDevice);
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return Math.min(prev + incrementPerInterval, 100);
      });
    }, updateInterval);

    return () => clearInterval(interval);
  }, [incrementPerInterval, updateInterval]);

  useEffect(() => {
    if (progress >= 100 && onComplete) {
      onComplete();
    }
  }, [progress, onComplete]);

  const cameraSettings = useMemo(() => ({
    position: [1, 0.5, 10],
    fov: isMobile ? (isPortrait ? 75 : 65) : 60
  }), [isMobile, isPortrait]);

  const groupPosition = useMemo(() =>
    [0, -1, isMobile ? (isPortrait ? 0 : -1) : -2],
    [isMobile, isPortrait]
  );

  return (
    <div className={`welcome-container overflow-fix ${isPortrait ? 'portrait' : 'landscape'}`}>
      <Canvas
        eventPrefix="client"
        shadows
        dpr={[1, isMobile ? 1.2 : 1.5]}
        camera={cameraSettings}
        className="welcome-canvas"
        performance={{ min: 0.4 }}
        frameloop={isLoading ? 'always' : 'demand'}
      >
        <color attach="background" args={['#f0f0f0']} />
        <ambientLight intensity={1} />
        <spotLight position={[10, 10, 10]} angle={0.5} penumbra={1} castShadow />
        <pointLight position={[-10, 0, -10]} intensity={2} />

        <Suspense fallback={null}>
          <group position={groupPosition}>
            <Sphere
              scale={isMobile ? 0.15 : 0.25}
              position={[-3, 0, 2]}
              segments={isMobile ? 12 : 24}
            />
            <Sphere
              scale={isMobile ? 0.15 : 0.25}
              position={[-4, 0, -2]}
              segments={isMobile ? 12 : 24}
            />
            <Sphere
              scale={isMobile ? 0.4 : 0.65}
              position={[3.5, 0, -2]}
              segments={isMobile ? 16 : 32}
            />
            <Text
              position={[0, isMobile ? (isPortrait ? 3 : 2) : 5, isMobile ? (isPortrait ? -5 : -4) : -10]}
              fontSize={isMobile ? (isPortrait ? 3 : 2.5) : 6}
            >
              Welcome
              <meshStandardMaterial color="#aaa" toneMapped={false} />
            </Text>
            {!isMobile && (
              <AccumulativeShadows temporal frames={30} alphaTest={0.8} opacity={0.75} scale={12}>
                <RandomizedLight amount={3} radius={4} ambient={0.5} intensity={1} position={[2.5, 5, -10]} />
              </AccumulativeShadows>
            )}
          </group>

          <Postpro isMobile={isMobile} />
          <Rig isMobile={isMobile} isPortrait={isPortrait} />
          <TransparentPortfolioBox
            position={[0, isMobile ? (isPortrait ? 1 : 0.5) : 2, isMobile ? (isPortrait ? -5 : -4) : -10]}
            isMobile={isMobile}
            isPortrait={isPortrait}
          />
        </Suspense>
      </Canvas>

      {isLoading && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
        </div>
      )}

      <div className="progress-container">
        <div className="progress-text">
          Redirecting to portfolio in {Math.ceil((100 - progress) / (100 / redirectTime))} seconds
        </div>
        <div className="progress-bar-container">
          <div className="progress-bar" style={{ width: `${progress}%` }}></div>
        </div>

        {isMobile && (
          <button
            onClick={handleManualRedirect}
            className="manual-redirect-button"
          >
            Enter Portfolio Now
          </button>
        )}
      </div>
    </div>
  )
}

function Postpro({ isMobile }) {
  const ref = useRef()
  useFrame((state) => {
    if (ref.current) {
      ref.current.time = state.clock.elapsedTime * (isMobile ? 1.5 : 2)
    }
  })
  return (
    <Effects>
      <waterPass ref={ref} factor={isMobile ? 0.2 : 0.4} />
    </Effects>
  )
}

function Rig({ vec = new THREE.Vector3(), isMobile, isPortrait }) {
  useFrame((state) => {
    const factor = isMobile ? 0.003 : 0.008;
    const sensitivity = isMobile ? (isPortrait ? 0.2 : 0.15) : 0.4;
    state.camera.position.lerp(vec.set(1 + state.pointer.x * sensitivity, 0.5, isMobile ? 2 : 3), factor)
    state.camera.lookAt(0, 0, 0)
  })
}

function Sphere({ segments = 32, ...props }) {
  return (
    <Center top {...props}>
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[1, segments, segments]} />
        <meshStandardMaterial />
      </mesh>
    </Center>
  )
}

function TransparentPortfolioBox({ isMobile, isPortrait, ...props }) {
  return (
    <group {...props}>
      <Text
        position={[0, 0, 2]}
        fontSize={isMobile ? (isPortrait ? 0.8 : 0.7) : 1.10}
        color="#000000"
        anchorX="center"
        anchorY="middle"
      >
        DP Portfolio...
      </Text>
    </group>
  )
}

export default Welcome;