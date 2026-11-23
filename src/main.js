
import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';

// New scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

// New camera
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 3, 7);
camera.lookAt(0, 1, 0);

// New renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);

// Enable WebXR
renderer.xr.enabled = true;

document.body.appendChild(renderer.domElement);
document.body.appendChild(VRButton.createButton(renderer));

// Light
const light = new THREE.HemisphereLight(0xffffff, 0x444444, 3);
scene.add(light);

// Floor  
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 20),
  new THREE.MeshStandardMaterial({ color: 0x55aa55 })
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// Table surface 

const table = new THREE.Mesh(
  new THREE.BoxGeometry(3, 0.2, 2),
  new THREE.MeshStandardMaterial({ color: 0x8b4513 })
);
table.position.set(0, 1, 0);
scene.add(table);
// Table legs
for (const x of [-1.3, 1.3]) {
  for (const z of [-0.8, 0.8]) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 1, 0.15),
      new THREE.MeshStandardMaterial({ color: 0x654321 })
    );
    leg.position.set(x, 0.5, z);
    scene.add(leg);
  }
}

//
const cube = new THREE.Mesh(
  new THREE.BoxGeometry(0.6, 0.6, 0.6),
  new THREE.MeshStandardMaterial({ color: 0xff0000 })
);
cube.position.set(-0.7, 1.4, 0);
scene.add(cube);

// Sphere
const sphere = new THREE.Mesh(
  new THREE.SphereGeometry(0.35, 32, 32),
  new THREE.MeshStandardMaterial({ color: 0x0066ff })
);
sphere.position.set(0.7, 1.45, 0);
scene.add(sphere);

// Grab and release objects with the pointer
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const draggableObjects = [cube, sphere];
const dragPlane = new THREE.Plane();
const intersection = new THREE.Vector3();
const offset = new THREE.Vector3();
const cameraDirection = new THREE.Vector3();
let selectedObject = null;

renderer.domElement.style.touchAction = 'none';

function updatePointerPosition(event) {
  const bounds = renderer.domElement.getBoundingClientRect();
  mouse.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
  mouse.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
}

renderer.domElement.addEventListener('pointerdown', (event) => {
  updatePointerPosition(event);
  raycaster.setFromCamera(mouse, camera);

  const intersects = raycaster.intersectObjects(draggableObjects);
  if (intersects.length === 0) return;

  const object = intersects[0].object;
  camera.getWorldDirection(cameraDirection);
  dragPlane.setFromNormalAndCoplanarPoint(cameraDirection, object.position);

  if (!raycaster.ray.intersectPlane(dragPlane, intersection)) return;

  selectedObject = object;
  offset.copy(selectedObject.position).sub(intersection);
  renderer.domElement.setPointerCapture(event.pointerId);
  document.body.style.cursor = 'grabbing';
});

renderer.domElement.addEventListener('pointermove', (event) => {
  if (!selectedObject) return;

  updatePointerPosition(event);
  raycaster.setFromCamera(mouse, camera);

  if (raycaster.ray.intersectPlane(dragPlane, intersection)) {
    selectedObject.position.copy(intersection).add(offset);
  }
});

function releaseObject() {
  selectedObject = null;
  document.body.style.cursor = 'default';
}

renderer.domElement.addEventListener('pointerup', releaseObject);
renderer.domElement.addEventListener('pointercancel', releaseObject);

// Animation loop 
function animate() {
  renderer.render(scene, camera);
}

// Start the animation loop
renderer.setAnimationLoop(animate);

// Handle window resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ===== 3D Tree =====

const tree = new THREE.Group();

// Tree trunk
const trunk = new THREE.Mesh(
  new THREE.CylinderGeometry(0.2, 0.3, 2, 12),
  new THREE.MeshStandardMaterial({ color: 0x8b4513 })
);
trunk.position.y = 1;
tree.add(trunk);

// Tree leaves
const leaves = new THREE.Mesh(
  new THREE.ConeGeometry(1.2, 2.5, 12),
  new THREE.MeshStandardMaterial({ color: 0x006400 })
);
leaves.position.y = 3;
tree.add(leaves);

// Position the tree and add it to the scene
tree.position.set(-4, 0, -2);
scene.add(tree);

// ===== 3D Chair =====

const chair = new THREE.Group();

const woodMaterial = new THREE.MeshStandardMaterial({
  color: 0x996633
});

//placement of the chair seat
const seat = new THREE.Mesh(
  new THREE.BoxGeometry(1, 0.15, 1),
  woodMaterial
);
seat.position.y = 0.7;
chair.add(seat);

//placement of the chair back
const back = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 0.15),
  woodMaterial
);
back.position.set(0, 1.25, -0.45);
chair.add(back);

// Table legs
for (const x of [-0.4, 0.4]) {
  for (const z of [-0.4, 0.4]) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.7, 0.12),
      woodMaterial
    );
    leg.position.set(x, 0.35, z);
    chair.add(leg);
  }
}

// Position the chair and add it to the scene
chair.position.set(2.7, 0, 0.5);
chair.rotation.y = -Math.PI / 4;
scene.add(chair);
