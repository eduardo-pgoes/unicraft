import * as THREE from 'three';
import { blocks } from '../world/blocks.js';

const CONVERSATIONS = [
  [
    'Ola! Bem-vindo ao Unicraft.',
    'Eu sou o aldeao daqui. Ando por ai, olho os blocos, julgo as construcoes.',
    'Dica: aperte 0 para a picareta e 1-8 para escolher um bloco.',
  ],
  [
    'Voce de novo! Ja salvou o mundo? I salva, O carrega.',
    'Cuidado com as vacas. Elas guardam rancor.',
  ],
  [
    'Sabia que o mundo nao tem fim? Minhas pernas tem.',
    'Se cutucar uma galinha tres vezes... nem me pergunte o que acontece.',
  ],
  [
    'Hmm.',
    'Hmmm.',
    'Era so isso mesmo. Bom passeio!',
  ],
];

const notGround = new Set([
  blocks.empty.id,
  blocks.cloud.id,
  blocks.leaves.id,
  blocks.jungleLeaves.id,
  blocks.snowLeaves.id
]);

// Carregamento de texturas pixel-art (mesmo padrao de blocks.js) para que o
// mapeamento UV das caixas do NPC fique nitido e sem interpolacao.
const textureLoader = new THREE.TextureLoader();
function loadTexture(path) {
  const texture = textureLoader.load(path);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  return texture;
}

// NPC modelado com primitivas independentes. O grupo usa Y=0 como os pes.
export class Villager extends THREE.Group {
  constructor(world, x = 35, z = 32) {
    super();
    this.world = world;
    this.speed = 1.15;
    this.direction = Math.random() * Math.PI * 2;
    this.decisionTimer = 0;
    this.walkPhase = 0;
    this.walking = false;
    this.targetY = 0;
    this.buildModel();
    const ground = this.surfaceAt(x, z);
    this.position.set(x, ground ?? 10, z);
    this.targetY = this.position.y;
    this.waitingForTerrain = ground === null;
    this.rotation.y = this.direction;
    this.entityRef = this;
    this.talkingTo = null;
    this.conversation = 0;
  }

  buildModel() {
    const mat = (color) => new THREE.MeshLambertMaterial({ color });
    // Materiais texturizados do NPC (pele e tunica). A textura e mapeada pelas
    // coordenadas UV padrao da BoxGeometry; MeshLambertMaterial mantem a
    // interacao com o sol direcional e a luz ambiente.
    const textured = (path) => new THREE.MeshLambertMaterial({ map: loadTexture(path) });
    const skin = textured('textures/characters/char_villager_skin.png');
    const robe = textured('textures/characters/char_villager_robe.png');
    const darkRobe = mat(0x563825);
    const eye = mat(0xeeeecc), pupil = mat(0x267044), brow = mat(0x422a20);
    const shoe = mat(0x31251d);
    const part = (parent, material, w, h, d, x, y, z) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };

    // O NPC olha para +Z. Cada membro tem um pivot para animacao.
    part(this, robe, 0.72, 0.84, 0.38, 0, 1.03, 0);
    part(this, darkRobe, 0.76, 0.13, 0.40, 0, 0.66, 0);
    part(this, skin, 0.68, 0.66, 0.62, 0, 1.77, 0);
    part(this, brow, 0.7, 0.12, 0.65, 0, 2.08, 0);
    part(this, skin, 0.17, 0.27, 0.22, 0, 1.73, 0.40); // nariz
    for (const side of [-1, 1]) {
      part(this, eye, 0.16, 0.13, 0.035, side * 0.17, 1.84, 0.329);
      part(this, pupil, 0.075, 0.095, 0.04, side * 0.17, 1.84, 0.357);
      part(this, skin, 0.12, 0.23, 0.13, side * 0.38, 1.75, 0);
    }
    this.leftArm = new THREE.Group(); this.rightArm = new THREE.Group();
    this.leftArm.position.set(-0.47, 1.40, 0);
    this.rightArm.position.set(0.47, 1.40, 0);
    this.add(this.leftArm, this.rightArm);
    part(this.leftArm, robe, 0.25, 0.72, 0.32, 0, -0.35, 0);
    part(this.rightArm, robe, 0.25, 0.72, 0.32, 0, -0.35, 0);
    part(this.leftArm, skin, 0.24, 0.13, 0.31, 0, -0.72, 0);
    part(this.rightArm, skin, 0.24, 0.13, 0.31, 0, -0.72, 0);

    this.leftLeg = new THREE.Group(); this.rightLeg = new THREE.Group();
    this.leftLeg.position.set(-0.18, 0.64, 0);
    this.rightLeg.position.set(0.18, 0.64, 0);
    this.add(this.leftLeg, this.rightLeg);
    for (const leg of [this.leftLeg, this.rightLeg]) {
      part(leg, darkRobe, 0.30, 0.51, 0.31, 0, -0.26, 0);
      part(leg, shoe, 0.31, 0.17, 0.39, 0, -0.56, 0.04);
    }
  }

  // Retorna a altura do topo do bloco solido, usando o mundo atual (inclusive editado).
  surfaceAt(x, z) {
    const bx = Math.round(x), bz = Math.round(z);
    // Mundo dividido em chunks: nao existem limites globais de largura.
    // getBlock retorna null enquanto o chunk ainda nao foi carregado.
    const coords = this.world.worldToChunkCoords(bx, 0, bz);
    const chunk = this.world.getChunk(coords.chunk.x, coords.chunk.z);
    if (!chunk || !chunk.loaded) return null;
    for (let y = this.world.chunkSize.height - 1; y >= 0; y--) {
      const id = this.world.getBlock(bx, y, bz)?.id;
      if (id != null && !notGround.has(id)) {
        const above = this.world.getBlock(bx, y + 1, bz)?.id ?? blocks.empty.id;
        const head = this.world.getBlock(bx, y + 2, bz)?.id ?? blocks.empty.id;
        if (above !== blocks.empty.id || head !== blocks.empty.id) return null;
        return y + 0.5;
      }
    }
    return null;
  }

  // Amostra centro e cantos para evitar atravessar bordas e obstaculos.
  validGround(x, z) {
    const offsets = [[0, 0], [-0.23, -0.23], [0.23, -0.23], [-0.23, 0.23], [0.23, 0.23]];
    const heights = offsets.map(([dx, dz]) => this.surfaceAt(x + dx, z + dz));
    if (heights.some((h) => h === null)) return null;
    const highest = Math.max(...heights);
    const lowest = Math.min(...heights);
    if (highest - lowest > 1.01 || Math.abs(highest - this.targetY) > 1.01 ||
        this.targetY - lowest > 1.01) return null;
    return highest;
  }

  update(dt) {
    dt = Math.min(dt, 0.05);
    if (this.waitingForTerrain) {
      const ground = this.surfaceAt(this.position.x, this.position.z);
      if (ground === null) { this.visible = false; return; }
      this.position.y = this.targetY = ground;
      this.waitingForTerrain = false;
    }
    this.visible = true;
    this.decisionTimer -= dt;
    if (this.talkingTo) {
      this.walking = false;
      this.decisionTimer = 1.5;
      const target = this.talkingTo.position;
      this.direction = Math.atan2(target.x - this.position.x, target.z - this.position.z);
    } else if (this.decisionTimer <= 0) {
      this.walking = Math.random() > 0.20;
      this.direction += (Math.random() - 0.5) * 2.5;
      this.decisionTimer = 1 + Math.random() * 2.8;
    }
    if (this.walking) {
      const nx = this.position.x + Math.sin(this.direction) * this.speed * dt;
      const nz = this.position.z + Math.cos(this.direction) * this.speed * dt;
      const ground = this.validGround(nx, nz);
      if (ground !== null) {
        this.position.x = nx;
        this.position.z = nz;
        this.targetY = ground;
      } else {
        this.direction += Math.PI * (0.65 + Math.random() * 0.7);
        this.decisionTimer = 0.4;
        this.walking = false;
      }
    }
    // Mantem os pes sobre a superficie, com transicao suave entre degraus.
    const under = this.validGround(this.position.x, this.position.z);
    if (under !== null) this.targetY = under;
    this.position.y = THREE.MathUtils.damp(this.position.y, this.targetY, 12, dt);
    const delta = Math.atan2(Math.sin(this.direction - this.rotation.y), Math.cos(this.direction - this.rotation.y));
    this.rotation.y += delta * Math.min(1, dt * 7);
    const amount = this.walking ? 0.48 : 0;
    this.walkPhase += dt * (this.walking ? 9 : 3);
    const swing = Math.sin(this.walkPhase) * amount;
    this.leftLeg.rotation.x = swing;
    this.rightLeg.rotation.x = -swing;
    this.leftArm.rotation.x = -swing * 0.75;
    this.rightArm.rotation.x = swing * 0.75;
  }

  interact(player) {
    // Ponto de extensao para dialogos, trocas e missoes.
    const lines = CONVERSATIONS[this.conversation % CONVERSATIONS.length];
    this.conversation++;
    return lines;
  }

  targetable() {
    return this.visible && !this.waitingForTerrain;
  }

  startTalking(player) {
    this.talkingTo = player;
  }

  stopTalking() {
    this.talkingTo = null;
  }
}
