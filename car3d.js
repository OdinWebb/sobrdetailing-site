import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/environments/RoomEnvironment.js';

const host = document.getElementById('car3d');
const canvas = document.getElementById('car3dCanvas');

if (host && canvas) {
  host.dataset.modelLoaded = 'false';
  let renderer;
  let animationFrame = 0;
  let resizeObserver;
  let disposed = false;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = window.matchMedia('(max-width: 700px)').matches;
  const MODEL_URL = 'https://49143e3f.da-detailing.pages.dev/assets/sport-sedan.glb';

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !mobile,
      powerPreference: 'high-performance'
    });
    canvas.dataset.renderer = 'threejs-webgl';
    host.dataset.modelLoaded = 'false';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.7));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.32;
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = !mobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0b1117, 19, 42);
    // Procedural studio environment gives metallic paint real reflections without a photo backdrop.
    const pmrem = new THREE.PMREMGenerator(renderer);
    const studioEnvironment = new RoomEnvironment();
    scene.environment = pmrem.fromScene(studioEnvironment, 0.04).texture;
    scene.environmentIntensity = 1.35;
    studioEnvironment.dispose?.();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(5.7, 3.1, 7.5);
    camera.lookAt(0, 0.85, 0);

    scene.add(new THREE.HemisphereLight(0xe8f1f8, 0x18202a, 1.8));

    const key = new THREE.DirectionalLight(0xffffff, 3.1);
    key.position.set(3, 7, 5);
    key.castShadow = !mobile;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xd6e7f6, 3.4);
    rim.position.set(-5, 3, -4);
    scene.add(rim);

    const side = new THREE.DirectionalLight(0x9db6c9, 1.65);
    side.position.set(4, 2, -6);
    scene.add(side);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 34),
      new THREE.MeshStandardMaterial({ color: 0x111820, metalness: 0.38, roughness: 0.5 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.035;
    floor.receiveShadow = !mobile;
    scene.add(floor);

    const floorGlow = new THREE.PointLight(0xb9d7ec, 1.8, 12, 2);
    floorGlow.position.set(0, 0.18, 1);
    scene.add(floorGlow);

    const loader = new GLTFLoader();
    loader.load(
      MODEL_URL,
      gltf => {
        if (disposed || !host.isConnected) return;
        const car = gltf.scene;
        car.updateMatrixWorld(true);

        const bounds = new THREE.Box3().setFromObject(car);
        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        const longest = Math.max(size.x, size.z, size.y, 0.001);
        const scale = 6.35 / longest;

        car.scale.setScalar(scale);
        car.position.set(
          -center.x * scale,
          -bounds.min.y * scale,
          -center.z * scale
        );

        car.traverse(object => {
          if (!object.isMesh) return;
          object.castShadow = !mobile;
          object.receiveShadow = !mobile;
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => {
            if (!material) return;
            if ('envMapIntensity' in material) material.envMapIntensity = 1.65;
            if ('metalness' in material) material.metalness = Math.min(0.92, Math.max(material.metalness, 0.58));
            if ('roughness' in material && material.roughness > 0.48) {
              material.roughness = Math.max(0.28, material.roughness * 0.82);
            }
            material.needsUpdate = true;
          });
        });

        const rig = new THREE.Group();
        rig.add(car);
        const longAxis = size.x >= size.z ? 'x' : 'z';
        rig.rotation.y = longAxis === 'x' ? 0.13 : Math.PI / 2 + 0.13;
        rig.rotation.x = 0.012;
        scene.add(rig);
        host.dataset.modelLoaded = 'true';
        host.dataset.modelName = 'sport-sedan';

        const sparkleLights = [];
        for (let i = 0; i < 5; i++) {
          const light = new THREE.PointLight(0xdceeff, 0, 2.8, 2);
          light.position.set(-2.8 + i * 1.35, 1.55 + Math.sin(i * 1.8) * 0.5, 1.25);
          scene.add(light);
          sparkleLights.push(light);
        }

        const resize = () => {
          if (disposed || !renderer) return;
          const rect = host.getBoundingClientRect();
          const width = Math.max(1, rect.width);
          const height = Math.max(1, rect.height);
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        };

        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(host);
        window.addEventListener('resize', resize, { passive: true });
        resize();

        const started = performance.now();
        const render = now => {
          if (disposed || !host.isConnected) return;
          const elapsed = (now - started) / 1000;
          if (!reducedMotion) {
            // The vehicle remains composed and still; only subtle studio reflections breathe.
            sparkleLights.forEach((light, index) => {
              const pulse = Math.max(0, Math.sin(elapsed * 1.15 + index * 1.7));
              light.intensity = 0.08 + pulse * 0.72;
            });
            floorGlow.intensity = 1.55 + Math.sin(elapsed * 0.7) * 0.18;
          }
          renderer.render(scene, camera);
          animationFrame = requestAnimationFrame(render);
        };
        animationFrame = requestAnimationFrame(render);

        const cleanup = new MutationObserver(() => {
          if (!host.isConnected) {
            disposed = true;
            cancelAnimationFrame(animationFrame);
            resizeObserver?.disconnect();
            window.removeEventListener('resize', resize);
            renderer?.dispose();
            cleanup.disconnect();
          }
        });
        cleanup.observe(document.documentElement, { childList: true, subtree: true });
      },
      undefined,
      error => {
        console.error('SOBRDETAILING 3D vehicle failed to load:', error);
        host.dataset.modelLoaded = 'false';
        host.dataset.modelError = String(error?.message || error);
        host.classList.add('car3d-fallback');
      }
    );
  } catch (error) {
    console.error('SOBRDETAILING WebGL initialization failed:', error);
    host.classList.add('car3d-fallback');
  }
}