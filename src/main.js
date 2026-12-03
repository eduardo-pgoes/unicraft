import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { World } from './world/world';
import { Player } from './player/player';
import { Physics } from './player/physics';
import { setupUI } from './ui/ui';
import { isTypingTarget } from './ui/input';
import { ModelLoader } from './player/modelLoader';
import { Animals } from './entities/animals';
import { Steve } from './entities/steve.js';
import { Villager } from './entities/villager.js';
import { Dialog } from './ui/dialog.js';


// Renderer setup
const renderer = new THREE.WebGLRenderer();
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x80a0e0);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// Scene setup
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x80a0e0, 50, 75);

const world = new World();
world.generate();
scene.add(world);

const animals = new Animals(world);
scene.add(animals);

const player = new Player(scene, world);
world.player = player;
const physics = new Physics(scene);

const steve = new Steve(player);
scene.add(steve);
const villager = new Villager(world);
scene.add(villager);

const dialog = new Dialog();
player.dialog = dialog;
player.targets = [animals, villager];

// Camera setup
const orbitCamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
orbitCamera.position.set(24, 24, 24);
orbitCamera.layers.enable(1);

const controls = new OrbitControls(orbitCamera, renderer.domElement);
controls.update();

const modelLoader = new ModelLoader((models) => {
  player.setTool(models.pickaxe);
})

let sun;
let ambient;
function setupLights() {
  sun = new THREE.DirectionalLight();
  sun.intensity = 1.5;
  sun.position.set(50, 50, 50);
  sun.castShadow = true;

  // Set the size of the sun's shadow box
  sun.shadow.camera.left = -40;
  sun.shadow.camera.right = 40;
  sun.shadow.camera.top = 40;
  sun.shadow.camera.bottom = -40;
  sun.shadow.camera.near = 0.1;
  sun.shadow.camera.far = 200;
  sun.shadow.bias = -0.0001;
  sun.shadow.mapSize = new THREE.Vector2(2048, 2048);
  scene.add(sun);
  scene.add(sun.target);

  ambient = new THREE.AmbientLight();
  ambient.intensity = 0.2;
  scene.add(ambient);
}

// L = sol direcional; K = luz ambiente. Cada fonte pode ser desligada separadamente.
document.addEventListener('keydown', (event) => {
  if (event.repeat || isTypingTarget(event.target)) return;
  if (event.code === 'KeyL') sun.visible = !sun.visible;
  if (event.code === 'KeyK') ambient.visible = !ambient.visible;
});

// Render loop
let previousTime = performance.now();
function animate() {
  requestAnimationFrame(animate);

  const currentTime = performance.now();
  const dt = (currentTime - previousTime) / 1000;

  // Only update physics when player controls are locked
  if (player.controls.isLocked) {
    physics.update(dt, player, world);
    player.update(world);
    world.update(player);
    animals.update(dt, player.position);

    // Position the sun relative to the player. Need to adjust both the
    // position and target of the sun to keep the same sun angle
    sun.position.copy(player.camera.position);
    sun.position.sub(new THREE.Vector3(-50, -50, -50));
    sun.target.position.copy(player.camera.position);

    // Update positon of the orbit camera to track player 
    orbitCamera.position.copy(player.position).add(new THREE.Vector3(16, 16, 16));
    controls.target.copy(player.position);
  }

  // Atualizar personagens tambem durante a visualizacao externa.
  villager.update(dt, player.position);
  dialog.update(dt, player);
  steve.update(dt, !player.controls.isLocked);
  if (!player.controls.isLocked) controls.update();
  renderer.render(scene, player.controls.isLocked ? player.camera : orbitCamera);

  previousTime = currentTime;
}

window.addEventListener('resize', () => {
  // Resize camera aspect ratio and renderer size to the new window size
  orbitCamera.aspect = window.innerWidth / window.innerHeight;
  orbitCamera.updateProjectionMatrix();
  player.camera.aspect = window.innerWidth / window.innerHeight;
  player.camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});

setupLights();
setupUI(world, player, physics, scene, { sun, ambient });
animate();