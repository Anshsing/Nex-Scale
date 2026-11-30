'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import * as THREE from 'three';

export default function Monochrome3DCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect if user is logged in
    let isLoggedIn = false;
    try {
      isLoggedIn = Boolean(localStorage.getItem('scalelab_user'));
    } catch {}

    // Landing page only when at root '/' AND not logged in
    const isLandingMode = pathname === '/' && !isLoggedIn;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, isLandingMode ? 0.025 : 0.04);

    const camera = new THREE.PerspectiveCamera(
      isLandingMode ? 50 : 55,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, isLandingMode ? 18 : 12);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);

    // 2. Dynamic Group Setup
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // LANDING MODE: Grand Multi-Tiered Geometric Monolith
    let outerMesh: THREE.Mesh | null = null;
    let midMesh: THREE.Mesh | null = null;
    let innerLine: THREE.LineSegments | null = null;

    // TESTING SUITE MODE: High-tech Distributed Telemetry Matrix & Cybernetic Radar Sphere
    let telemetryCluster: THREE.Group | null = null;
    let radarRings: THREE.Mesh[] = [];
    let dataStreams: THREE.LineSegments[] = [];
    let gridFloor: THREE.GridHelper | null = null;
    let gridCeil: THREE.GridHelper | null = null;

    if (isLandingMode) {
      // Outer Geodesic Icosahedron
      const outerGeo = new THREE.IcosahedronGeometry(7, 2);
      const outerMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.12,
      });
      outerMesh = new THREE.Mesh(outerGeo, outerMat);
      mainGroup.add(outerMesh);

      // Middle Dodecahedron
      const midGeo = new THREE.DodecahedronGeometry(4.8, 1);
      const midMat = new THREE.MeshStandardMaterial({
        color: 0x111111,
        roughness: 0.15,
        metalness: 0.9,
      });
      midMesh = new THREE.Mesh(midGeo, midMat);
      mainGroup.add(midMesh);

      // Inner Core Line Cube
      const innerGeo = new THREE.BoxGeometry(2.4, 2.4, 2.4);
      const innerEdges = new THREE.EdgesGeometry(innerGeo);
      innerLine = new THREE.LineSegments(
        innerEdges,
        new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })
      );
      mainGroup.add(innerLine);
    } else {
      // TESTING SUITE MODE:
      // Completely different animation system: A live distributed telemetry radar node with scanning pulses,
      // orthogonal cyber grid planes, and orbiting worker load nodes representing distributed k6 agents!
      telemetryCluster = new THREE.Group();
      mainGroup.add(telemetryCluster);

      // 1. Dual Cybernetic Perspective Grids
      gridFloor = new THREE.GridHelper(60, 48, 0x666666, 0x1a1a1a);
      gridFloor.position.y = -6;
      mainGroup.add(gridFloor);

      gridCeil = new THREE.GridHelper(60, 48, 0x333333, 0x0f0f0f);
      gridCeil.position.y = 8;
      mainGroup.add(gridCeil);

      // 2. Central Radar Sphere Scanner (wireframe sphere with dynamic pulse)
      const coreSphereGeo = new THREE.SphereGeometry(3.6, 24, 24);
      const coreSphereMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.14,
      });
      const coreSphere = new THREE.Mesh(coreSphereGeo, coreSphereMat);
      telemetryCluster.add(coreSphere);

      // 3. Multi-axis high-speed telemetry orbit rings
      [2.5, 4.2, 5.8, 7.2].forEach((radius, idx) => {
        const ringGeo = new THREE.RingGeometry(radius, radius + 0.03, 64);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.22 - idx * 0.04,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / (2 + idx * 0.5);
        ring.rotation.y = (idx * Math.PI) / 4;
        telemetryCluster?.add(ring);
        radarRings.push(ring);
      });

      // 4. Raycast Distributed Worker Nodes orbiting in 3D space
      const nodeGeo = new THREE.OctahedronGeometry(0.2, 0);
      const nodeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true });
      for (let i = 0; i < 8; i++) {
        const node = new THREE.Mesh(nodeGeo, nodeMat);
        const angle = (i / 8) * Math.PI * 2;
        node.position.set(Math.cos(angle) * 5.2, (Math.sin(i) * 1.5), Math.sin(angle) * 5.2);
        telemetryCluster.add(node);
      }

      // 5. Distributed Telemetry Data Flow Lines
      const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.15 });
      for (let j = 0; j < 4; j++) {
        const pts: THREE.Vector3[] = [];
        for (let k = -20; k <= 20; k += 4) {
          pts.push(new THREE.Vector3(k, Math.sin(k * 0.5 + j) * 1.5 - 2, Math.cos(k * 0.3) * 2));
        }
        const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const dataLine = new THREE.LineSegments(lineGeo, lineMat);
        telemetryCluster.add(dataLine);
        dataStreams.push(dataLine);
      }
    }

    // 3. Floating Latency Packets (Particles)
    const particleCount = isLandingMode ? 650 : 250;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 45;
      positions[i + 1] = (Math.random() - 0.5) * 45;
      positions[i + 2] = (Math.random() - 0.5) * 35;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const particleMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: isLandingMode ? 0.08 : 0.04,
      transparent: true,
      opacity: isLandingMode ? 0.45 : 0.25,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // 4. Monochrome Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.5);
    dirLight1.position.set(12, 20, 15);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x444444, 1.2);
    dirLight2.position.set(-12, -15, -10);
    scene.add(dirLight2);

    // 5. Mouse Tracking & Fluid Inertia
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handleMouseMove = (e: MouseEvent) => {
      mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.targetY = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // 6. Scroll Responsive Movement
    let scrollY = 0;
    const handleScroll = () => {
      scrollY = window.scrollY || window.pageYOffset;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    // 7. Window Resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // 8. Animation Loop
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth mouse interpolation (LERP)
      mouse.x += (mouse.targetX - mouse.x) * 0.06;
      mouse.y += (mouse.targetY - mouse.y) * 0.06;

      const scrollRotation = scrollY * 0.0015;

      if (isLandingMode) {
        // Landing Mode Complex Spin
        mainGroup.rotation.x = elapsedTime * 0.12 + mouse.y * 0.4 + scrollRotation * 0.5;
        mainGroup.rotation.y = elapsedTime * 0.18 + mouse.x * 0.6 + scrollRotation;
        if (outerMesh) outerMesh.rotation.z = -elapsedTime * 0.05;
        if (innerLine) {
          innerLine.rotation.y = -elapsedTime * 0.4;
          innerLine.rotation.x = elapsedTime * 0.25;
        }
      } else {
        // Testing Suite Mode: Cybernetic Distributed Telemetry Radar Animation
        if (gridFloor) {
          gridFloor.position.z = (elapsedTime * 2.0) % 2.5; // Infinite streaming forward
        }
        if (gridCeil) {
          gridCeil.position.z = -(elapsedTime * 1.5) % 2.5; // Counter streaming ceiling
        }
        if (telemetryCluster) {
          // Radar pulse rotation
          telemetryCluster.rotation.y = elapsedTime * 0.15 + mouse.x * 0.25;
          telemetryCluster.rotation.x = mouse.y * 0.2;

          radarRings.forEach((ring, idx) => {
            ring.rotation.z = elapsedTime * (0.2 + idx * 0.1) * (idx % 2 === 0 ? 1 : -1);
          });
        }
        mainGroup.position.x = mouse.x * 0.6;
        mainGroup.position.y = mouse.y * 0.4;
      }

      // Responsive Camera Damping with mouse tracking
      camera.position.x = mouse.x * 1.4;
      camera.position.y = mouse.y * 1.0 - scrollY * 0.003;
      camera.lookAt(0, -scrollY * 0.003, 0);

      // Subtle particle drift
      particleSystem.rotation.y = elapsedTime * 0.015;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      scene.clear();
    };
  }, [pathname]);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      style={{ opacity: 0.85 }}
    />
  );
}
