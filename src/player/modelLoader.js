import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class ModelLoader {
  loader = new GLTFLoader();

  models = {
    pickaxe: undefined
  };

  constructor(onLoad) {
    this.loader.load('./models/pickaxe.glb', (model) => {
      const mesh = model.scene;
      // Reutiliza o UV original do GLB, mas substitui a paleta de ferro pela de diamante.
      const diamondTexture = new THREE.TextureLoader().load('textures/items/pickaxe_diamond_palette.png');
      diamondTexture.colorSpace = THREE.SRGBColorSpace;
      diamondTexture.flipY = false; // texturas GLTF usam flipY=false
      diamondTexture.magFilter = THREE.NearestFilter;
      diamondTexture.minFilter = THREE.NearestFilter;
      mesh.traverse((child) => {
        if (!child.isMesh) return;
        child.material = child.material.clone();
        child.material.map = diamondTexture;
        child.material.needsUpdate = true;
      });
      this.models.pickaxe = mesh;
      onLoad(this.models);
    });
  }
}