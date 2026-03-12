import Phaser from "phaser";

export default class InputHandler {
  constructor(scene) {
    this.scene = scene;
    
    // 1. Setup Standard Movement Keys
    this.cursors = scene.input.keyboard.createCursorKeys();
    
    // 2. Setup WASD + Specialized Keys
    this.keys = scene.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      brake: Phaser.Input.Keyboard.KeyCodes.SPACE, // Space for Emergency Brake
      zoomOut: Phaser.Input.Keyboard.KeyCodes.O,   // Tactical View
      zoomIn: Phaser.Input.Keyboard.KeyCodes.P     // Pilot View
    });

    this.pointer = scene.input.activePointer;
  }

  getInputs() {
    // Movement Logic
    const up = this.cursors.up.isDown || this.keys.up.isDown;
    const down = this.cursors.down.isDown || this.keys.down.isDown;
    const left = this.cursors.left.isDown || this.keys.left.isDown;
    const right = this.cursors.right.isDown || this.keys.right.isDown;
    const isBraking = this.keys.brake.isDown;

    // Zoom Logic (Triggers events handled by MainScene)
    if (Phaser.Input.Keyboard.JustDown(this.keys.zoomOut)) {
        this.scene.game.events.emit('EXTERNAL_ZOOM', -0.5); 
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.zoomIn)) {
        this.scene.game.events.emit('EXTERNAL_ZOOM', 0.5);
    }

    return {
      thrusting: up,
      reverse: down,      // New: Reverse/Brake force
      braking: isBraking, // New: Active stabilization
      turnDir: left ? -1 : (right ? 1 : 0),
      
      // Use world coordinates so aiming stays accurate regardless of zoom level
      aimPoint: { x: this.pointer.worldX, y: this.pointer.worldY },
      isFiring: this.pointer.isDown
    };
  }
}