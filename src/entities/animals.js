import * as THREE from 'three';
import { blocks } from '../world/blocks';

const materials = {
  white: new THREE.MeshLambertMaterial({ color: 0xf3f0e5 }),
  yellow: new THREE.MeshLambertMaterial({ color: 0xe8b532 }),
  red: new THREE.MeshLambertMaterial({ color: 0xc62d26 }),
  black: new THREE.MeshLambertMaterial({ color: 0x202020 }),
  brown: new THREE.MeshLambertMaterial({ color: 0x795039 }),
  pink: new THREE.MeshLambertMaterial({ color: 0xd88d9c }),
};

// Texturas pixel-art dos animais: UV padrao das faces de BoxGeometry.
// Os olhos permanecem modelados em 3D para evitar rostos repetidos.
const animalTextureLoader = new THREE.TextureLoader();
function animalTexture(filename) {
  const texture = animalTextureLoader.load(`textures/animals/${filename}`);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  return new THREE.MeshLambertMaterial({ map: texture });
}
const animalMaterials = {
  cowBody: animalTexture('animal_cow_body.png'),
  cowBack: animalTexture('animal_cow_back.png'),
  cowHead: animalTexture('animal_cow_head.png'),
  cowLegs: animalTexture('animal_cow_legs.png'),
  chickenFeathers: animalTexture('animal_chicken_feathers.png'),
  chickenWing: animalTexture('animal_chicken_wing.png'),
  chickenBeak: animalTexture('animal_chicken_beak.png'),
  chickenComb: animalTexture('animal_chicken_comb.png'),
};

function part(parent, material, size, position) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeAnimal(type) {
  const root = new THREE.Group();
  const legs = [];
  if (type === 'chicken') {
    part(root, animalMaterials.chickenFeathers, [0.8, 0.65, 0.9], [0, 0.7, 0]);
    part(root, animalMaterials.chickenFeathers, [0.55, 0.55, 0.55], [0, 1.23, -0.28]);
    part(root, animalMaterials.chickenBeak, [0.35, 0.18, 0.35], [0, 1.1, -0.66]);
    part(root, animalMaterials.chickenComb, [0.18, 0.23, 0.18], [0, 1.55, -0.29]);
    part(root, animalMaterials.chickenWing, [0.18, 0.4, 0.5], [-0.48, 0.73, 0.05]);
    part(root, animalMaterials.chickenWing, [0.18, 0.4, 0.5], [0.48, 0.73, 0.05]);
    for (const x of [-0.19, 0.19]) {
      part(root, materials.black, [0.12, 0.12, 0.05], [x * 1.1, 1.3, -0.56]);
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.43, 0.2);
      part(pivot, materials.yellow, [0.13, 0.38, 0.14], [0, -0.19, 0]);
      root.add(pivot);
      legs.push(pivot);
    }
  } else {
    const torso = part(root, [animalMaterials.cowBody, animalMaterials.cowBody, animalMaterials.cowBack, animalMaterials.cowBack, animalMaterials.cowBody, animalMaterials.cowBody], [1.05, 0.85, 1.65], [0, 1.13, 0]);
    torso.receiveShadow = false; // Evita a grande mancha escura da auto-sombra na lateral
    part(root, animalMaterials.cowHead, [0.72, 0.75, 0.66], [0, 1.44, -0.95]);
    part(root, materials.pink, [0.62, 0.34, 0.2], [0, 1.23, -1.35]);
    for (const x of [-0.26, 0.26]) {
      part(root, materials.black, [0.12, 0.13, 0.05], [x, 1.65, -1.31]);
      part(root, animalMaterials.cowLegs, [0.3, 0.17, 0.24], [x * 1.65, 1.77, -0.95]);
    }
    for (const x of [-0.34, 0.34]) for (const z of [-0.54, 0.54]) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.86, z);
      part(pivot, animalMaterials.cowLegs, [0.25, 0.8, 0.28], [0, -0.4, 0]);
      root.add(pivot);
      legs.push(pivot);
    }

  }
  return { root, legs };
}

export class Animals extends THREE.Group {
  constructor(world) {
    super();
    this.world = world;
    this.animals = [];
    // Spawn close to the initial player position, but away from the origin.
    for (let i = 0; i < 8; i++) {
      const type = i % 2 === 0 ? 'chicken' : 'cow';
      const model = makeAnimal(type);
      this.add(model.root);
      this.animals.push({ ...model, type, x: (Math.random() - 0.5) * 32, z: (Math.random() - 0.5) * 32, heading: Math.random() * Math.PI * 2, turnIn: 0, phase: Math.random() * 10, ready: false });
    }
  }

  surface(x, z) {
    const bx = Math.floor(x + 0.5), bz = Math.floor(z + 0.5);
    for (let y = this.world.chunkSize.height - 2; y >= 0; y--) {
      const block = this.world.getBlock(bx, y, bz);
      if (!block) return null; // Chunk not loaded yet.
      if (block.id === blocks.grass.id || block.id === blocks.jungleGrass.id || block.id === blocks.sand.id || block.id === blocks.snow.id || block.id === blocks.dirt.id) {
        const above = this.world.getBlock(bx, y + 1, bz);
        const above2 = this.world.getBlock(bx, y + 2, bz);
        if (above?.id === blocks.empty.id && above2?.id === blocks.empty.id) return y + 0.5;
      }
    }
    return null;
  }

  update(delta, playerPosition) {
    const dt = Math.min(delta, 0.05);
    for (const animal of this.animals) {
      // Reposition animals if their chunk is no longer available.
      if (animal.ready && animal.root.position.distanceTo(playerPosition) > 65) animal.ready = false;
      if (!animal.ready) {
        const x = playerPosition.x + (Math.random() - 0.5) * 34;
        const z = playerPosition.z + (Math.random() - 0.5) * 34;
        const height = this.surface(x, z);
        if (height === null) {
          animal.root.visible = false;
          continue;
        }
        animal.x = x; animal.z = z;
        animal.root.position.set(x, height, z);
        animal.ready = true;
      }
      animal.turnIn -= dt;
      if (animal.turnIn <= 0) {
        animal.heading += (Math.random() - 0.5) * 2.4;
        animal.turnIn = 1 + Math.random() * 3;
      }
      const speed = animal.type === 'chicken' ? 0.9 : 0.65;
      const nx = animal.x + Math.sin(animal.heading) * speed * dt;
      const nz = animal.z - Math.cos(animal.heading) * speed * dt;
      const ground = this.surface(nx, nz);
      const currentGround = this.surface(animal.x, animal.z);
      let walking = false;
      if (ground !== null && currentGround !== null && Math.abs(ground - currentGround) <= 1.05) {
        animal.x = nx; animal.z = nz;
        // Move horizontally while smoothly adjusting to one-block elevation changes.
        animal.root.position.x = nx;
        animal.root.position.z = nz;
        animal.root.position.y = THREE.MathUtils.damp(
          animal.root.position.y, ground, 12, dt
        );
        walking = true;
      } else {
        animal.heading += Math.PI * (0.5 + Math.random());
        animal.turnIn = 0.5;
      }
      // Stay aligned with the current surface if the player changes blocks.
      if (currentGround !== null && !walking) {
        animal.root.position.y = THREE.MathUtils.damp(
          animal.root.position.y, currentGround, 12, dt
        );
      }
      animal.root.rotation.y = -animal.heading;
      animal.root.visible = animal.ready;
      animal.phase += dt * 8;
      animal.legs.forEach((leg, index) => {
        leg.rotation.x = walking ? Math.sin(animal.phase + (index % 2 ? Math.PI : 0)) * 0.32 : 0;
      });
    }
  }
}
