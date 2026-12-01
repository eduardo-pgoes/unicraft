import * as THREE from 'three';

// Carregamento de texturas em estilo pixel-art (mesmo padrao de blocks.js),
// garantindo que o mapeamento UV das caixas fique nitido e sem interpolacao.
const textureLoader = new THREE.TextureLoader();
function loadTexture(path) {
  const texture = textureLoader.load(path);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  return texture;
}

// Modelo autoral estilo Steve, construido com malhas cubicas articuladas.
// A origem do grupo representa os pes; frente do modelo = -Z.
export class Steve extends THREE.Group {
  constructor(player) {
    super();
    this.player = player;
    this.walkPhase = 0;
    const material = color => new THREE.MeshLambertMaterial({ color });
    // Materiais texturizados: a textura e mapeada via coordenadas UV padrao
    // da BoxGeometry (uma imagem por face). MeshLambertMaterial preserva a
    // reacao as fontes de luz (sol direcional + luz ambiente).
    const textured = path => new THREE.MeshLambertMaterial({ map: loadTexture(path) });
    const skin = textured('textures/characters/char_steve_skin.png');
    const shirt = textured('textures/characters/char_steve_shirt.png');
    const shirtShade = material(0x16859a);
    const pants = textured('textures/characters/char_steve_pants.png');
    const shoes = material(0x303038);
    const hair = material(0x38251c);
    const white = material(0xece9df);
    const blue = material(0x3d7ab0);
    const black = material(0x171b23);
    const mouth = material(0x6d4034);

    const box = (parent, mat, w, h, d, x, y, z) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };

    box(this, shirt, 0.66, 0.70, 0.32, 0, 1.04, 0);
    box(this, shirtShade, 0.66, 0.10, 0.34, 0, 0.71, 0);
    // Cabeca e rosto (altura total proxima a 1.8 unidades).
    this.head = new THREE.Group();
    this.head.position.set(0, 1.43, 0);
    this.add(this.head);
    box(this.head, skin, 0.58, 0.58, 0.56, 0, 0.08, 0);
    box(this.head, hair, 0.60, 0.14, 0.58, 0, 0.34, 0);
    box(this.head, hair, 0.60, 0.12, 0.10, 0, 0.22, 0.25);
    box(this.head, hair, 0.60, 0.22, 0.09, 0, 0.18, -0.28);
    for (const side of [-1, 1]) {
      box(this.head, white, 0.15, 0.11, 0.018, side * 0.14, 0.10, -0.287);
      box(this.head, blue, 0.07, 0.10, 0.021, side * 0.12, 0.10, -0.301);
      box(this.head, black, 0.03, 0.08, 0.023, side * 0.12, 0.10, -0.314);
    }
    box(this.head, mouth, 0.20, 0.035, 0.018, 0, -0.10, -0.29);

    this.leftArm = new THREE.Group();
    this.rightArm = new THREE.Group();
    this.leftArm.position.set(-0.46, 1.34, 0);
    this.rightArm.position.set(0.46, 1.34, 0);
    this.add(this.leftArm, this.rightArm);
    for (const arm of [this.leftArm, this.rightArm]) {
      box(arm, shirt, 0.26, 0.34, 0.32, 0, -0.17, 0);
      box(arm, skin, 0.26, 0.38, 0.32, 0, -0.52, 0);
    }
    this.leftLeg = new THREE.Group();
    this.rightLeg = new THREE.Group();
    this.leftLeg.position.set(-0.17, 0.69, 0);
    this.rightLeg.position.set(0.17, 0.69, 0);
    this.add(this.leftLeg, this.rightLeg);
    for (const leg of [this.leftLeg, this.rightLeg]) {
      box(leg, pants, 0.30, 0.56, 0.31, 0, -0.28, 0);
      box(leg, shoes, 0.31, 0.14, 0.38, 0, -0.62, -0.025);
    }
    this.visible = false;
  }

  update(dt, showModel) {
    this.visible = showModel;
    // A camera do jogador representa a altura dos olhos, nao dos pes.
    this.position.copy(this.player.position);
    this.position.y -= this.player.height;
    // PointerLockControls gira a camera em Y; o corpo acompanha o yaw.
    const forward = new THREE.Vector3();
    this.player.camera.getWorldDirection(forward);
    this.rotation.y = Math.atan2(-forward.x, -forward.z);

    const moving = this.player.controls.isLocked &&
      (Math.abs(this.player.input.x) > 0.01 || Math.abs(this.player.input.z) > 0.01);
    const amplitude = moving ? 0.58 : 0;
    if (moving) this.walkPhase += Math.min(dt, 0.05) * 9;
    const swing = Math.sin(this.walkPhase) * amplitude;
    this.leftLeg.rotation.x = swing;
    this.rightLeg.rotation.x = -swing;
    this.leftArm.rotation.x = -swing * 0.75;
    this.rightArm.rotation.x = swing * 0.75;
    this.head.rotation.x = 0;
  }
}
