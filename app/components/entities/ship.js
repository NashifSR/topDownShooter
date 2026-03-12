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
        
        // Visual indicator of ship direction (Nose)
        const nose = scene.add.rectangle(0, -height / 2, width * 0.4, 4, 0xffffff, 0.5);
        this.add([this.hull, nose]);
    }

    setupPhysics() {
        if (!this.body) return;
        const { width, height, mass, maxVelocity } = this.stats;
        
        // Hitbox setup (slightly smaller than visual hull for better "near miss" feel)
        this.body.setSize(width * 0.8, height * 0.8);
        this.body.setOffset(-(width * 0.8) / 2, -(height * 0.8) / 2);
        
        // Apply actual mass from stats
        const shipMass = mass || 1;
        this.body.setMass(shipMass);

        /**
         * DYNAMIC WEIGHT CALIBRATION
         * We use logarithmic scaling so that as mass grows from 1 to 1500,
         * the physics properties feel consistent and "heavy."
         */
        this.body.setDamping(true);
        
        // 1. Linear Drag (Drift Control)
        // Heavier ships get higher drag to prevent them from sliding forever like air-hockey pucks.
        // Formula: Base 0.2 + bonus based on mass log.
        const dynamicDrag = Phaser.Math.Clamp(0.2 + (Math.log10(shipMass) * 0.15), 0.2, 0.85);
        this.body.setDrag(dynamicDrag);
        
        // 2. Angular Drag (Spin Control)
        // Bigger ships should stop rotating much faster once the keys are released.
        const dynamicAngularDrag = Phaser.Math.Clamp(0.4 + (Math.log10(shipMass) * 0.2), 0.4, 0.98);
        this.body.setAngularDrag(dynamicAngularDrag);
        
        // 3. Max Velocity
        this.body.setMaxVelocity(maxVelocity || 150);
        
        this.body.setCollideWorldBounds(true);
        
        // Heavy ships don't bounce much; they "crunch"
        this.body.setBounce(0.2); 
    }

    /**
     * INTERFACE: The entry point for Controllers (AI/Player)
     */
    execute(cmd, time) {
        if (this.isDead || !this.active) return;
        
        const delta = this.scene.game.loop.delta / 1000;

        // 1. Physical Engines (Uses Acceleration now)
        this.locomotion.update(cmd, delta);
        
        // 2. Systems Update
        if(this.combat && this.combat.update) this.combat.update(delta);

        // 3. Weapon Control
        this.weapons.forEach(gun => {
            if (gun?.active) {
                gun.trackPointer(cmd.aimPoint);
                if (cmd.fire) gun.fire(time);
            }
        });

        // 4. Transform Sync
        // Phaser Arcade Physics uses degrees, Containers use Radians
        this.rotation = Phaser.Math.DegToRad(this.body.rotation);
    }

    takeDamage(amount) {
        if (this.combat) this.combat.takeDamage(amount);
    }

    /**
     * Triggered by PhysicsManager on collisions.
     * @param {Ship} other - The ship we hit
     * @param {number} impactVelocity - The relative speed of the crash
     */
    handleImpact(other, impactVelocity) {
        if (this.isDead || !other) return;

        // --- RAMMING DAMAGE LOGIC ---
        // Damage = (Relative Speed * Other Ship Mass) / 10
        // If a massive ship hits you, it hurts a lot more than a tiny one.
        const rammingDamage = (impactVelocity * (other.body?.mass || 1)) * 0.05;
        
        if (rammingDamage > 5) {
            this.takeDamage(rammingDamage);
            
            // Visual feedback: brief screen shake if it's a big hit
            if (rammingDamage > 50 && this.scene.cameras.main) {
                this.scene.cameras.main.shake(100, 0.005);
            }
        }

        if (this.combat && this.combat.handleImpact) {
            this.combat.handleImpact(other);
        }
    }

    explode() {
        if (this.isDead) return;
        this.isDead = true;
        
        if (this.body) {
            this.body.stop();
            this.body.setEnable(false);
        }
        
        // Hide and cleanup
        this.setVisible(false);
        this.scene.time.delayedCall(100, () => this.destroy());
    }
}