import Locomotion from "./shipSystems/Locomotion";
import CombatSystem from "./shipSystems/CombatSystem";

export default class Ship extends Phaser.GameObjects.Container {
  constructor(scene, x, y, stats) {
    super(scene, x, y);
    this.stats = stats;
    this.isDead = false;

    // 1. Setup Graphics
    this.setupHull(scene);

    // 2. Setup Physics
    scene.add.existing(this);
    scene.physics.world.enable(this);
    this.setupPhysics();

    // 3. Initialize Hardware Systems
    this.locomotion = new Locomotion(this);
    this.combat = new CombatSystem(this);
    this.weapons = []; 
  }

  setupHull(scene) {
    const { width, height, color } = this.stats;
    this.hull = scene.add.rectangle(0, 0, width, height, color);
    
    // Visual indicator of ship direction
    const nose = scene.add.rectangle(0, -height / 2, width * 0.4, 4, 0xffffff, 0.5);
    this.add([this.hull, nose]);
  }

  setupPhysics() {
    if (!this.body) return;
    const { width, height, mass } = this.stats;
    
    // Hitbox setup
    this.body.setSize(width * 0.8, height * 0.8);
    this.body.setOffset(-(width * 0.8) / 2, -(height * 0.8) / 2);
    
    this.body.setMass(mass || 1);

    /**
     * GLOBAL SLOWDOWN ADJUSTMENTS
     * These overrides ensure all ships feel "heavy" and manageable.
     */
    this.body.setDamping(true);
    
    // 1. Drag (Linear Damping): 0.1 is ice, 0.5 is "heavy", 0.9 is molasses.
    // We use the stat if provided, otherwise default to a slower 0.4
    const globalDrag = this.stats.drag || 0.4;
    this.body.setDrag(globalDrag);
    
    // 2. Angular Drag: Prevents spinning like a top.
    const globalAngularDrag = this.stats.angularDrag || 2500;
    this.body.setAngularDrag(globalAngularDrag);
    
    // 3. Max Velocity: The hard ceiling for speed.
    // Lowering this from 300 to 200-250 makes combat much tighter.
    const globalMaxVel = this.stats.maxVelocity || 220;
    this.body.setMaxVelocity(globalMaxVel);
    
    this.body.setCollideWorldBounds(true);
  }

  /**
   * INTERFACE: The entry point for Controllers (AI/Player)
   */
  execute(cmd, time) {
    if (this.isDead || !this.active) return;
    
    const delta = this.scene.game.loop.delta / 1000;

    // 1. Physical Engines (Locomotion)
    // Locomotion handles applying the acceleration force
    this.locomotion.update(cmd, delta);
    
    // 2. Systems Update
    if(this.combat.update) this.combat.update(delta);

    // 3. Weapon Control
    this.weapons.forEach(gun => {
      if (gun?.active) {
        gun.trackPointer(cmd.aimPoint);
        if (cmd.fire) gun.fire(time);
      }
    });

    // 4. Transform Sync
    // Important: Use wrap to prevent rotation snapping
    this.rotation = Phaser.Math.DegToRad(this.body.rotation);
  }

  takeDamage(amount) {
    this.combat.takeDamage(amount);
  }

  handleImpact(other) {
    this.combat.handleImpact(other);
  }

  explode() {
    if (this.isDead) return;
    this.isDead = true;
    
    if (this.body) {
        this.body.stop();
        this.body.setEnable(false);
    }
    
    this.setVisible(false);
    this.scene.time.delayedCall(100, () => this.destroy());
  }
}