import Phaser from "phaser";

export default class AIController {
    constructor(scene, shipInstance) {
        this.scene = scene;
        this.ship = shipInstance;
        
        // Internal state to track "held buttons"
        this.inputs = {
            thrust: false,
            braking: false,
            turnDir: 0,      // -1 for Left, 1 for Right, 0 for None
            fire: false,
            special: false,  // AI can now use abilities like Dash/Shield
            aimPoint: { x: 0, y: 0 }
        };
    }

    update(target, time) {
        if (!this.ship?.active || this.ship.isDead || !target || target.isDead) {
            this.resetInputs();
            return;
        }

        // --- 1. SENSORY DATA ---
        const dist = Phaser.Math.Distance.Between(this.ship.x, this.ship.y, target.x, target.y);
        
        // Calculate the angle to the target
        const targetAngle = Phaser.Math.Angle.Between(this.ship.x, this.ship.y, target.x, target.y);
        
        // Normalize ship's current rotation to match Phaser's Angle.Between (-PI to PI)
        // Adjust for sprite orientation (the -Math.PI/2 if your ship faces UP by default)
        const currentFacing = Phaser.Math.DegToRad(this.ship.angle);
        const angleDiff = Phaser.Math.Angle.Wrap(targetAngle - currentFacing);

        // --- 2. DECISION LOGIC (Mechanical Commands) ---

        // Aiming: Lead the target (Predictive)
        // Aim where they WILL be based on velocity
        this.inputs.aimPoint = {
            x: target.x + (target.body.velocity.x * 0.5),
            y: target.y + (target.body.velocity.y * 0.5)
        };

        // Movement: Thrust if far, Brake if too close
        this.inputs.thrust = dist > 350;
        this.inputs.braking = dist < 200;

        // Steering: Mirroring player "Left/Right" keys
        // We use a small threshold (0.1) to prevent the ship from "shaking"
        if (Math.abs(angleDiff) < 0.1) {
            this.inputs.turnDir = 0;
        } else {
            this.inputs.turnDir = angleDiff > 0 ? 1 : -1;
        }

        // Combat: Fire if target is within range and within a 30-degree cone
        this.inputs.fire = dist < 600 && Math.abs(angleDiff) < 0.5;

        // Special Ability: AI uses "Special" if getting overwhelmed (Example)
        this.inputs.special = (this.ship.health < this.ship.maxHealth * 0.3);

        // --- 3. EXECUTE ---
        // We pass the exact same object structure a Player InputHandler would pass
        this.ship.execute(this.inputs, time);
    }

    resetInputs() {
        this.inputs.thrust = false;
        this.inputs.braking = false;
        this.inputs.turnDir = 0;
        this.inputs.fire = false;
        this.inputs.special = false;
    }
}