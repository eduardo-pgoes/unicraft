import { playBlip } from '../audio/sfx';

const CHARS_PER_SECOND = 45;
const MAX_DISTANCE = 5;

export class Dialog {
  constructor() {
    this.box = document.getElementById('dialog');
    this.text = document.getElementById('dialog-text');
    this.next = document.getElementById('dialog-next');
    this.hint = document.getElementById('interact-hint');
    this.villager = null;
    this.player = null;
    this.lines = [];
    this.index = 0;
    this.shown = 0;
  }

  get isOpen() {
    return this.villager !== null;
  }

  open(villager, player) {
    this.villager = villager;
    this.player = player;
    this.lines = villager.interact(player);
    this.index = 0;
    villager.startTalking(player);
    this.box.hidden = false;
    this.showLine();
  }

  showLine() {
    this.shown = 0;
    this.text.textContent = '';
    this.next.textContent = this.index < this.lines.length - 1 ? '>' : 'x';
    playBlip();
  }

  advance() {
    const line = this.lines[this.index];
    if (this.shown < line.length) {
      this.shown = line.length;
      this.text.textContent = line;
      return;
    }
    this.index++;
    if (this.index >= this.lines.length) {
      this.close();
      return;
    }
    this.showLine();
  }

  close() {
    this.villager?.stopTalking();
    this.villager = null;
    this.box.hidden = true;
  }

  update(dt, player) {
    this.hint.hidden = this.isOpen || !player.controls.isLocked || !player.targetEntity?.interact;
    if (!this.isOpen) return;
    if (!player.controls.isLocked) {
      this.close();
      return;
    }
    const dx = player.position.x - this.villager.position.x;
    const dz = player.position.z - this.villager.position.z;
    if (Math.hypot(dx, dz) > MAX_DISTANCE) {
      this.close();
      return;
    }
    const line = this.lines[this.index];
    if (this.shown < line.length) {
      this.shown = Math.min(line.length, this.shown + dt * CHARS_PER_SECOND);
      this.text.textContent = line.slice(0, Math.floor(this.shown));
    }
  }
}
