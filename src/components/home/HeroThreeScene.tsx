import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useLanguage } from '../../context/LanguageContext';

const GLOBE_RADIUS = 2.05;

interface CityCoord {
  lat: number;
  lng: number;
  accent?: boolean;
}

const CITIES: CityCoord[] = [
  { lat: 35.69, lng: 51.39, accent: true }, // Tehran
  { lat: 41.01, lng: 28.98, accent: true }, // Istanbul
  { lat: 38.64, lng: 34.83 }, // Cappadocia
  { lat: 25.2, lng: 55.27 }, // Dubai
  { lat: 48.86, lng: 2.35, accent: true }, // Paris
  { lat: 41.9, lng: 12.5 }, // Rome
  { lat: 37.98, lng: 23.73 }, // Athens
  { lat: 35.01, lng: 135.77, accent: true }, // Kyoto
  { lat: 30.04, lng: 31.24 }, // Cairo
  { lat: 51.51, lng: -0.13 }, // London
  { lat: 1.35, lng: 103.82 }, // Singapore
  { lat: 38.72, lng: -9.14 }, // Lisbon
  { lat: 40.71, lng: -74.01, accent: true }, // New York
  { lat: -33.87, lng: 151.21 }, // Sydney
];

const ROUTE_PAIRS: [number, number][] = [
  [0, 1], // Tehran -> Istanbul
  [1, 4], // Istanbul -> Paris
  [0, 7], // Tehran -> Kyoto
  [0, 3], // Tehran -> Dubai
  [3, 10], // Dubai -> Singapore
  [1, 6], // Istanbul -> Athens
  [4, 9], // Paris -> London
  [9, 12], // London -> New York
  [1, 8], // Istanbul -> Cairo
  [5, 11], // Rome -> Lisbon
  [10, 13], // Singapore -> Sydney
  [2, 5], // Cappadocia -> Rome
];

function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

interface FlightArc {
  curve: THREE.CatmullRomCurve3;
  beacon: THREE.Mesh;
  speed: number;
  offset: number;
}

export const HeroThreeScene: React.FC = () => {
  const { dir } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const dirSignRef = useRef<number>(dir === 'rtl' ? -1 : 1);

  useEffect(() => {
    dirSignRef.current = dir === 'rtl' ? -1 : 1;
  }, [dir]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 620;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.4, 6.4);

    // Lighting — soft Sage Eucalyptus key + warm Champagne rim
    const ambientLight = new THREE.AmbientLight(0xe6eee9, 0.95);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xd4b895, 1.9);
    keyLight.position.set(6, 4, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8eb8a6, 1.55);
    rimLight.position.set(-6, -2, 3);
    scene.add(rimLight);

    const backLight = new THREE.PointLight(0xe8dcc8, 1.35, 18);
    backLight.position.set(2, 3, -5);
    scene.add(backLight);

    // Root globe group (positioned slightly to the right on wide viewports for balanced layout)
    const globeGroup = new THREE.Group();
    globeGroup.rotation.y = -Math.PI * 0.62;
    globeGroup.rotation.x = 0.22;
    scene.add(globeGroup);

    const getGlobeTarget = (w: number, sign: number) => {
      if (w >= 1280) return { x: 2.25 * sign, y: -0.12, z: -0.15, scale: 1.12 };
      if (w >= 1024) return { x: 1.95 * sign, y: -0.15, z: -0.25, scale: 1.04 };
      if (w >= 640) return { x: 0.75 * sign, y: -0.35, z: -0.8, scale: 0.92 };
      return { x: 0, y: -0.35, z: -1.4, scale: 0.84 };
    };

    const updateGlobeOffset = (w: number) => {
      const target = getGlobeTarget(w, dirSignRef.current);
      globeGroup.position.set(target.x, target.y, target.z);
      globeGroup.scale.setScalar(target.scale);
    };
    updateGlobeOffset(width);

    // Core deep pine-slate globe sphere
    const coreGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 48, 48);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x1b2424,
      roughness: 0.72,
      metalness: 0.28,
      transparent: true,
      opacity: 0.94,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    globeGroup.add(coreMesh);

    // Subtle latitude/longitude wireframe shell
    const wireGeo = new THREE.SphereGeometry(GLOBE_RADIUS + 0.018, 28, 18);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xe3ede8,
      wireframe: true,
      transparent: true,
      opacity: 0.09,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    globeGroup.add(wireMesh);

    // Atmospheric Fresnel-like rim halo
    const haloGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.14, 40, 40);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x8eb8a6,
      transparent: true,
      opacity: 0.11,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    globeGroup.add(haloMesh);

    // Outer orbital travel ring (sculptural tilted ring)
    const ringGeo = new THREE.TorusGeometry(GLOBE_RADIUS * 1.32, 0.012, 12, 120);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd4b895,
      transparent: true,
      opacity: 0.42,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI * 0.42;
    ringMesh.rotation.y = Math.PI * 0.14;
    globeGroup.add(ringMesh);

    const ring2Geo = new THREE.TorusGeometry(GLOBE_RADIUS * 1.46, 0.008, 10, 120);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0x8eb8a6,
      transparent: true,
      opacity: 0.3,
    });
    const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2Mesh.rotation.x = Math.PI * 0.56;
    ring2Mesh.rotation.y = -Math.PI * 0.22;
    globeGroup.add(ring2Mesh);

    // Stylized surface dot cloud (Fibonacci sphere distribution with clustered variation)
    const dotCount = 1350;
    const dotPositions = new Float32Array(dotCount * 3);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    let written = 0;

    for (let i = 0; i < dotCount * 2 && written < dotCount; i++) {
      const t = i / (dotCount * 2);
      const y = 1 - t * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * radiusAtY;
      const z = Math.sin(theta) * radiusAtY;

      // Pseudo-landmass wave mask so points cluster organically
      const mask =
        Math.sin(x * 3.1 + 0.6) * Math.cos(y * 2.7 - 0.3) +
        0.55 * Math.sin(z * 4.2 + y * 2.2) +
        0.3 * Math.cos(x * 6.5 - z * 5.0);

      if (mask > 0.05) {
        const r = GLOBE_RADIUS + 0.032;
        dotPositions[written * 3] = x * r;
        dotPositions[written * 3 + 1] = y * r;
        dotPositions[written * 3 + 2] = z * r;
        written++;
      }
    }

    const dotsGeo = new THREE.BufferGeometry();
    dotsGeo.setAttribute('position', new THREE.BufferAttribute(dotPositions.slice(0, written * 3), 3));
    const dotsMat = new THREE.PointsMaterial({
      color: 0xa5c4b5,
      size: 0.036,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const dotsPoints = new THREE.Points(dotsGeo, dotsMat);
    globeGroup.add(dotsPoints);

    // City markers
    const markerGeo = new THREE.SphereGeometry(0.048, 14, 14);
    const markerAmberMat = new THREE.MeshBasicMaterial({ color: 0xd4b895 });
    const markerGreenMat = new THREE.MeshBasicMaterial({ color: 0x8eb8a6 });
    const pulseRings: THREE.Mesh[] = [];
    const pulseGeo = new THREE.RingGeometry(0.055, 0.088, 24);

    CITIES.forEach((city) => {
      const pos = latLngToVector3(city.lat, city.lng, GLOBE_RADIUS + 0.04);
      const pin = new THREE.Mesh(markerGeo, city.accent ? markerAmberMat : markerGreenMat);
      pin.position.copy(pos);
      globeGroup.add(pin);

      if (city.accent) {
        const pMat = new THREE.MeshBasicMaterial({
          color: 0xd4b895,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const pulse = new THREE.Mesh(pulseGeo, pMat);
        pulse.position.copy(pos);
        pulse.lookAt(pos.clone().multiplyScalar(2));
        globeGroup.add(pulse);
        pulseRings.push(pulse);
      }
    });

    // Curved 3D flight arcs & animated traveling beacons
    const flightArcs: FlightArc[] = [];
    const beaconGeo = new THREE.SphereGeometry(0.042, 12, 12);
    const disposableGeos: THREE.BufferGeometry[] = [
      coreGeo,
      wireGeo,
      haloGeo,
      ringGeo,
      ring2Geo,
      dotsGeo,
      markerGeo,
      pulseGeo,
      beaconGeo,
    ];
    const disposableMats: THREE.Material[] = [
      coreMat,
      wireMat,
      haloMat,
      ringMat,
      ring2Mat,
      dotsMat,
      markerAmberMat,
      markerGreenMat,
    ];

    ROUTE_PAIRS.forEach(([fromIdx, toIdx], idx) => {
      const start = latLngToVector3(CITIES[fromIdx].lat, CITIES[fromIdx].lng, GLOBE_RADIUS + 0.04);
      const end = latLngToVector3(CITIES[toIdx].lat, CITIES[toIdx].lng, GLOBE_RADIUS + 0.04);
      const distance = start.distanceTo(end);
      const mid = start
        .clone()
        .add(end)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(GLOBE_RADIUS + Math.min(1.05, distance * 0.34));

      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      const points = curve.getPoints(48);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(points);
      const arcMat = new THREE.LineBasicMaterial({
        color: idx % 3 === 0 ? 0x8eb8a6 : 0xd4b895,
        transparent: true,
        opacity: idx % 2 === 0 ? 0.78 : 0.48,
      });
      const arcLine = new THREE.Line(arcGeo, arcMat);
      globeGroup.add(arcLine);

      const beaconMat = new THREE.MeshBasicMaterial({
        color: idx % 3 === 0 ? 0xe3ede8 : 0xf4ede1,
      });
      const beacon = new THREE.Mesh(beaconGeo, beaconMat);
      globeGroup.add(beacon);

      disposableGeos.push(arcGeo);
      disposableMats.push(arcMat, beaconMat);

      flightArcs.push({
        curve,
        beacon,
        speed: 0.14 + (idx % 4) * 0.035,
        offset: (idx * 0.17) % 1,
      });
    });

    // Ambient floating starfield / travel dust
    const starCount = 260;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 18;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    const starsGeo = new THREE.BufferGeometry();
    starsGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starsMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.035,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const stars = new THREE.Points(starsGeo, starsMat);
    scene.add(stars);
    disposableGeos.push(starsGeo);
    disposableMats.push(starsMat);

    // Subtle camera pointer parallax (inertia-based, smooth)
    const pointer = { x: 0, y: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const handlePointerLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    // ResizeObserver for crisp responsive aspect ratio
    const resizeObserver = new ResizeObserver((entries) => {
      if (!renderer) return;
      for (const entry of entries) {
        const w = Math.max(1, entry.contentRect.width);
        const h = Math.max(1, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        updateGlobeOffset(w);
      }
    });
    resizeObserver.observe(container);

    // Animation loop
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        globeGroup.rotation.y += 0.0022;
        ringMesh.rotation.z = elapsed * 0.08;
        ring2Mesh.rotation.z = -elapsed * 0.06;
        stars.rotation.y = elapsed * 0.012;

        // Smoothly glide globe left (RTL) or right (LTR) on language switch
        const target = getGlobeTarget(container.clientWidth || width, dirSignRef.current);
        globeGroup.position.x += (target.x - globeGroup.position.x) * 0.08;
        globeGroup.position.y += (target.y - globeGroup.position.y) * 0.08;
        globeGroup.position.z += (target.z - globeGroup.position.z) * 0.08;

        // Animate traveling flight beacons along each 3D arc
        for (const arc of flightArcs) {
          const t = (elapsed * arc.speed + arc.offset) % 1;
          arc.curve.getPointAt(t, arc.beacon.position);
        }

        // Pulsing city rings
        pulseRings.forEach((ring, i) => {
          const phase = (elapsed * 0.9 + i * 0.35) % 1;
          const scale = 1 + phase * 1.45;
          ring.scale.setScalar(scale);
          (ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.72;
        });

        // Smooth camera drift responding subtly to mouse position
        camera.position.x += (pointer.x * 0.55 - camera.position.x) * 0.04;
        camera.position.y += (0.4 - pointer.y * 0.35 - camera.position.y) * 0.04;
        camera.lookAt(0, 0, 0);
      } else {
        const target = getGlobeTarget(container.clientWidth || width, dirSignRef.current);
        globeGroup.position.set(target.x, target.y, target.z);
        globeGroup.scale.setScalar(target.scale);
      }

      renderer?.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);

      pulseRings.forEach((ring) => {
        (ring.material as THREE.Material).dispose();
      });
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      renderer?.dispose();
      if (renderer?.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};
