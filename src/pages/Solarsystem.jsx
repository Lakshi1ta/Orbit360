// src/components/SolarSystem.jsx
import React, { useRef, useState, useMemo, forwardRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";

/* ------------------- Planet Component ------------------- */
const Planet = forwardRef(
  ({ name, textureUrl, size, distance, speed, onPlanetClick }, ref) => {
    const planetMesh = useRef();
    const texture = new THREE.TextureLoader().load(textureUrl);

    useFrame(({ clock }) => {
      const t = clock.getElapsedTime() * speed;
      const x = Math.cos(t) * distance;
      const z = Math.sin(t) * distance;
      planetMesh.current.position.set(x, 0, z);
      planetMesh.current.rotation.y += 0.01;
    });

    React.useImperativeHandle(ref, () => planetMesh.current);

    return (
      <mesh
        ref={planetMesh}
        onClick={(e) => {
          e.stopPropagation();
          onPlanetClick(name, planetMesh.current);
        }}
      >
        <sphereGeometry args={[size, 64, 64]} />
        <meshStandardMaterial
  map={texture}
  emissive={new THREE.Color(0xffffff)} // makes the planet glow
  emissiveIntensity={0.01}             // controls brightness
  metalness={4}                     // subtle reflective shine
  roughness={0.5}                     // keeps surface soft
/>

      </mesh>
    );
  }
);

/* ------------------- Planet Details ------------------- */
const planetDetails = {
    Mercury: {
        atmosphere: "Thin, mostly oxygen, sodium, hydrogen",
        size: "0.38 Earth radius units",
        distance: "8 AU",
        otherNames: "The Swift Planet",
        rotationSpeed: "0.02 rad/frame",
        revolutionSpeed: "0.8 AU/year",
        moons: "0",
        uniqueFacts: "Smallest planet in the Solar System",
    },
    Venus: {
        atmosphere: "Carbon Dioxide, Nitrogen",
        size: "1 Earth radius unit",
        distance: "12 AU",
        otherNames: "Morning Star, Evening Star",
        rotationSpeed: "0.015 rad/frame",
        revolutionSpeed: "0.6 AU/year",
        moons: "0",
        uniqueFacts: "Hottest planet due to greenhouse effect",
    },
    Earth: {
        atmosphere: "Nitrogen, Oxygen",
        size: "1.2 Earth radius units",
        distance: "16 AU",
        otherNames: "Blue Planet",
        rotationSpeed: "0.01 rad/frame",
        revolutionSpeed: "0.5 AU/year",
        moons: "1 (Moon)",
        uniqueFacts: "Only planet known to support life",
    },
    Mars: {
        atmosphere: "Carbon Dioxide, Argon",
        size: "0.8 Earth radius units",
        distance: "20 AU",
        otherNames: "Red Planet",
        rotationSpeed: "0.01 rad/frame",
        revolutionSpeed: "0.4 AU/year",
        moons: "2 (Phobos, Deimos)",
        uniqueFacts: "Has the tallest volcano in the solar system",
    },
    Jupiter: {
    atmosphere: "Hydrogen, Helium",
    size: "2.5 Earth radius units",
    distance: "28 AU",
    otherNames: "The Gas Giant",
    rotationSpeed: "0.03 rad/frame",
    revolutionSpeed: "0.3 AU/year",
    moons: "79",
    uniqueFacts: "Largest planet in the Solar System"
    },
    Saturn: {
    atmosphere: "Hydrogen, Helium",
    size: "2 Earth radius units",
    distance: "36 AU",
    otherNames: "Ringed Planet",
    rotationSpeed: "0.025 rad/frame",
    revolutionSpeed: "0.25 AU/year",
    moons: "83",
    uniqueFacts: "Famous for its beautiful rings"
    },
    Uranus: {
    atmosphere: "Hydrogen, Helium, Methane",
    size: "1.5 Earth radius units",
    distance: "44 AU",
    otherNames: "Ice Giant",
    rotationSpeed: "0.02 rad/frame",
    revolutionSpeed: "0.2 AU/year",
    moons: "27",
    uniqueFacts: "Rotates on its side"
    },
    Neptune: {
    atmosphere: "Hydrogen, Helium, Methane",
    size: "1.5 Earth radius units",
    distance: "52 AU",
    otherNames: "Ice Giant",
    rotationSpeed: "0.018 rad/frame",
    revolutionSpeed: "0.18 AU/year",
    moons: "14",
    uniqueFacts: "Furthest planet from the Sun"
    },

};
function Ring({ planetRef, textureUrl, sizeMultiplier = [1.2, 1.8], tilt = 0 }) {
  const ringRef = useRef();
  const texture = new THREE.TextureLoader().load(textureUrl);

  useFrame(() => {
    if (!planetRef?.current || !ringRef.current) return;
    const planetPos = new THREE.Vector3();
    planetRef.current.getWorldPosition(planetPos);
    ringRef.current.position.copy(planetPos);
    ringRef.current.rotation.x = Math.PI / 2 + tilt; // tilt optional
  });

  return (
    <mesh ref={ringRef}>
      <ringGeometry args={[sizeMultiplier[0], sizeMultiplier[1], 128]} />
      <meshBasicMaterial
        map={texture}
        side={THREE.DoubleSide}
        transparent
        opacity={0.7}
      />
    </mesh>
  );
}

/* ------------------- Orbit Path ------------------- */
function Orbit({ distance }) {
  const points = [];
  for (let i = 0; i <= 100; i++) {
    const angle = (i / 100) * 2 * Math.PI;
    points.push(
      new THREE.Vector3(Math.cos(angle) * distance, 0, Math.sin(angle) * distance)
    );
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  return (
    <line geometry={geometry}>
      <lineBasicMaterial color="gray" linewidth={0.5} />
    </line>
  );
}

/* ------------------- Moon Component ------------------- */
function Moon({ earthRef }) {
  const moonRef = useRef();
  const texture = new THREE.TextureLoader().load("/textures/moon.jpg");

  useFrame(({ clock }) => {
    if (!earthRef.current) return;
    const t = clock.getElapsedTime() * 1;
    const earthPos = new THREE.Vector3();
    earthRef.current.getWorldPosition(earthPos);

    moonRef.current.position.x = earthPos.x + Math.cos(t) * 3;
    moonRef.current.position.z = earthPos.z + Math.sin(t) * 3;
    moonRef.current.position.y = earthPos.y;
    moonRef.current.rotation.y += 0.02;
  });

  return (
    <mesh ref={moonRef}>
      <sphereGeometry args={[0.3, 32, 32]} />
      <meshStandardMaterial map={texture} />
    </mesh>
  );
}

/* ------------------- Debris ------------------- */
function Debris({ earthRef, count = 400 }) {
  const debrisRef = useRef();
  const debrisPositions = useMemo(() => {
    const positions = [];
    for (let i = 0; i < count; i++) {
      const radius = 1 + Math.random() * 2;
      const angle = Math.random() * Math.PI * 2;
      const height = (Math.random() - 0.5) * 2;
      positions.push([radius, angle, height]);
    }
    return positions;
  }, [count]);

  useFrame(({ clock }) => {
    if (!earthRef.current) return;
    const t = clock.getElapsedTime() * 0.8;
    const earthPos = new THREE.Vector3();
    earthRef.current.getWorldPosition(earthPos);

    debrisPositions.forEach((d, i) => {
      const [radius, baseAngle, height] = d;
      const angle = baseAngle + t * 0.5;
      const x = earthPos.x + Math.cos(angle) * radius;
      const z = earthPos.z + Math.sin(angle) * radius;
      const y = earthPos.y + height;
      debrisRef.current.children[i].position.set(x, y, z);
    });
  });

  return (
    <group ref={debrisRef}>
      {debrisPositions.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshBasicMaterial color="white" />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------- Camera Controller ------------------- */
function CameraController({ targetPlanet, isZoomed, zoomingOut, onZoomOutDone }) {
  const { camera } = useThree();
  const defaultPos = new THREE.Vector3(0, 40, 80);
  const transitionProgress = useRef(0);
  const speed = 0.02;

  useFrame(() => {
    if (targetPlanet && isZoomed) {
      const planetPos = new THREE.Vector3();
      targetPlanet.getWorldPosition(planetPos);
      const desiredPos = planetPos.clone().add(new THREE.Vector3(6, 4, 10));
      camera.position.lerp(desiredPos, 0.05);
      camera.lookAt(planetPos);
      transitionProgress.current = 0;
    } else if (zoomingOut && targetPlanet) {
      transitionProgress.current += speed;
      const t = Math.min(transitionProgress.current, 1);
      const planetPos = new THREE.Vector3();
      targetPlanet.getWorldPosition(planetPos);

      const fromPos = planetPos.clone().add(new THREE.Vector3(6, 4, 10));
      const blendedPos = fromPos.clone().lerp(defaultPos, t);
      camera.position.copy(blendedPos);

      const focus = planetPos.clone().lerp(new THREE.Vector3(0, 0, 0), t);
      camera.lookAt(focus);

      if (t >= 1 && onZoomOutDone) onZoomOutDone();
    } else {
      transitionProgress.current = 0;
    }
  });

  return null;
}

function RingParticles({ planetRef, radius = 2, count = 10000 }) {
  const particlesRef = useRef();
  const particlePositions = useMemo(() => {
    const positions = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 5;
      const r = radius + (Math.random() - 0.5) * 1; // slightly varied distance
      const y = (Math.random() - 1) * 1; // small vertical variation
      positions.push([Math.cos(angle) * r, y, Math.sin(angle) * r]);
    }
    return positions;
  }, [count, radius]);

  useFrame(({ clock }) => {
    if (!planetRef?.current || !particlesRef.current) return;
    const t = clock.getElapsedTime() * 0.5; // rotation speed of the ring
    const planetPos = new THREE.Vector3();
    planetRef.current.getWorldPosition(planetPos);

    particlePositions.forEach((p, i) => {
      const [rBaseX, rBaseY, rBaseZ] = p;
      const angle = Math.atan2(rBaseZ, rBaseX) + t;
      const r = Math.sqrt(rBaseX * rBaseX + rBaseZ * rBaseZ);
      const x = Math.cos(angle) * r + planetPos.x;
      const y = rBaseY + planetPos.y;
      const z = Math.sin(angle) * r + planetPos.z;
      particlesRef.current.children[i].position.set(x, y, z);
    });
  });

  return (
    <group ref={particlesRef}>
      {particlePositions.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshBasicMaterial color="grey" transparent opacity={0.9} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------- Main Solar System ------------------- */
export default function SolarSystem() {
  const [selectedPlanet, setSelectedPlanet] = useState(null);
  const [planetObj, setPlanetObj] = useState(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomingOut, setZoomingOut] = useState(false);
    const earthRef = useRef();
const jupiterRef = useRef();
const uranusRef = useRef();
const saturnRef = useRef();


  const planets = [
    { name: "Mercury", textureUrl: "/textures/mercury.jpg", size: 0.5, distance: 8, speed: 0.8 },
    { name: "Venus", textureUrl: "/textures/venus.jpg", size: 1, distance: 12, speed: 0.6 },
    { name: "Earth", textureUrl: "/textures/earth.jpg", size: 1.2, distance: 16, speed: 0.5 },
    { name: "Mars", textureUrl: "/textures/mars.jpg", size: 0.8, distance: 20, speed: 0.4 },
    { name: "Jupiter", textureUrl: "/textures/jupiter.jpg", size: 2.5, distance: 28, speed: 0.3 },
    { name: "Saturn", textureUrl: "/textures/saturn.jpg", size: 2, distance: 36, speed: 0.25 },
    { name: "Uranus", textureUrl: "/textures/uranus.jpg", size: 1.5, distance: 44, speed: 0.2 },
    { name: "Neptune", textureUrl: "/textures/neptune.jpg", size: 1.5, distance: 52, speed: 0.18 },
  ];

  const handlePlanetClick = (name, ref) => {
    if (selectedPlanet === name) {
      setZoomingOut(true);
      setIsZoomed(false);
    } else {
      setSelectedPlanet(name);
      setPlanetObj(ref);
      setIsZoomed(true);
      setZoomingOut(false);
    }
  };

  const handleZoomOutDone = () => {
    setZoomingOut(false);
    setSelectedPlanet(null);
    setPlanetObj(null);
};

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-b from-black via-[#0b0723] to-black">
    <h1 className="text-white font-bold text-2xl ml-8 mt-8 absolute ">Orbit360</h1>

      {/* Info Panel */}
      {selectedPlanet && (
  <div className="absolute right-6 top-6 bg-white/80 backdrop-blur-md border border-white/20 text-black p-6 rounded-2xl shadow-2xl w-80 transition-all duration-300 z-50">
    <h2 className="text-2xl font-bold mb-2 text-emerald-700">{selectedPlanet}</h2>

    <p className="text-sm mb-2">
      <span className="font-semibold">Atmosphere:</span>{planetDetails[selectedPlanet].atmosphere}
    </p>

    <p className="text-sm mb-2">
      <span className="font-semibold">Size:</span> {planetDetails[selectedPlanet].size}
    </p>

    <p className="text-sm mb-2">
      <span className="font-semibold">Distance from Sun:</span>{" "}
      {planetDetails[selectedPlanet].distance}
    </p>

    <p className="text-sm mb-2">
      <span className="font-semibold">Other Names:</span>{" "}
      {planetDetails[selectedPlanet].otherNames}
    </p>

    <p className="text-sm mb-2">
      <span className="font-semibold">Rotation Speed:</span>{" "}
      {planetDetails[selectedPlanet].rotationSpeed}
    </p>

    <p className="text-sm mb-2">
      <span className="font-semibold">Revolution Speed:</span>{" "}
      {planetDetails[selectedPlanet].revolutionSpeed}
    </p>

    <p className="text-sm mb-2">
      <span className="font-semibold">Moons:</span> {planetDetails[selectedPlanet].moons}
    </p>

    <p className="text-sm mb-2">
      <span className="font-semibold">Unique Facts:</span>{" "}
      {planetDetails[selectedPlanet].uniqueFacts}
    </p>

    <button
      className="mt-4 bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-semibold"
      onClick={() => {
        setZoomingOut(true);
        setIsZoomed(false);
      }}
    >
      Close
    </button>
  </div>
)}


      <Canvas camera={{ position: [0, 40, 80], fov: 60 }}>
        <ambientLight intensity={0.3} />
        <pointLight position={[0, 0, 0]} intensity={5} distance={100} decay={2} />
        <Stars radius={300} depth={60} count={15000} factor={2} fade />

        {/* Sun */}
        <mesh>
          <sphereGeometry args={[5, 64, 64]} />
          <meshBasicMaterial map={new THREE.TextureLoader().load("/textures/sun.jpg")} />
        </mesh>

       {planets.map((planet) => {
        let ref;
        if (planet.name === "Earth") ref = earthRef;
        else if (planet.name === "Jupiter") ref = jupiterRef;
        else if (planet.name === "Uranus") ref = uranusRef;
        else if (planet.name === "Saturn") ref = saturnRef;
        else ref = null;

        return (
            
            <React.Fragment key={planet.name}>
            <Planet {...planet} onPlanetClick={handlePlanetClick} ref={ref} />
            <Orbit distance={planet.distance} />

            {planet.name === "Saturn" && saturnRef && (
        <Ring
            planetRef={saturnRef}
            textureUrl="/textures/saturn_ring.png"
            sizeMultiplier={[planet.size * 1.2, planet.size * 1.8]}
        />
        )}
        {planet.name === "Jupiter" && jupiterRef && (
        <RingParticles planetRef={jupiterRef} radius={planet.size * 1.5} count={700} />

        )}
        {planet.name === "Uranus" && uranusRef && (
        <Ring
            planetRef={uranusRef}
            textureUrl="/textures/uranus_ring.png"
            sizeMultiplier={[planet.size * 1.1, planet.size * 1.4]}
            tilt={0.1}
        />
        )}

            </React.Fragment>
        );
        })}


                {/* Moon and Debris */}
                <Moon earthRef={earthRef} />
                <Debris earthRef={earthRef} count={500} />

                <CameraController
                targetPlanet={planetObj}
                isZoomed={isZoomed}
                zoomingOut={zoomingOut}
                onZoomOutDone={handleZoomOutDone}
                />
                <OrbitControls enableZoom />
      </Canvas>
    </div>
  );
}
