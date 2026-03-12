// components/game/entities/enemy/EnemyShip.js
export default class EnemyShip {
    constructor(scene, shipInstance) {
        this.scene = scene;
        this.ship = shipInstance;
        this.ship.isAI = true; // Mark it so we know it's an enemy
    }

    update(player, time) {
        if (!this.ship || this.ship.isDead || !player) return;

        // 1. AI AIMING
        const angleToPlayer = Phaser.Math.Angle.Between(this.ship.x, this.ship.y, player.x, player.y);
        
        // Rotate the ship toward the player
        const angleDiff = Phaser.Math.Angle.Wrap(angleToPlayer - this.ship.rotation);
        const rotateDir = angleDiff > 0 ? 1 : -1;

        // 2. AI MOVEMENT
        const distance = Phaser.Math.Distance.Between(this.ship.x, this.ship.y, player.x, player.y);
        const thrust = distance > 400; // Move toward player if too far

        // Apply the same physics the player uses
        this.ship.applyPhysics(thrust, rotateDir, time);

        // 3. AI WEAPONS
        this.ship.weapons.forEach(w => {
            // Make the guns point directly at the player
            w.rotation = angleToPlayer - this.ship.rotation;
            
            // Fire if in range (e.g., 600 units)
            if (distance < 600) {
                w.fire(time);
            }
        });
    }
}