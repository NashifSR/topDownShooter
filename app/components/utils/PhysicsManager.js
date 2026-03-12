import Phaser from "phaser";

export default class PhysicsManager {
    constructor(scene) {
        this.scene = scene;
    }

    /**
     * UNIFIED COLLISION SETUP
     * Accepts only two groups: all ships and all bullets.
     * Logic is handled via the 'team' property assigned during spawning.
     */
    setupCollisions(ships, bullets) {
        // 1. Bullets hitting Ships (Overlap)
        this.scene.physics.add.overlap(bullets, ships, (bullet, ship) => {
            // Friendly Fire Check: Only trigger hit if teams are different
            if (bullet.ownerTeam !== ship.team) {
                this.handleBulletHit(bullet, ship);
            }
        }, null, this);

        // 2. Ships bumping into each other (Collider)
        this.scene.physics.add.collider(ships, ships, (shipA, shipB) => {
            if (shipA.handleImpact) shipA.handleImpact(shipB);
            if (shipB.handleImpact) shipB.handleImpact(shipA);
        }, null, this);
    }

    handleBulletHit(bullet, ship) {
        // Basic safety checks
        if (!bullet.active || !ship.active || ship.isDead) return;

        if (ship.body) {
            const angle = bullet.rotation;
            
            // "Kickback" effect
            const kick = (bullet.knockbackForce || 50) * 12;

            // Kill current acceleration momentarily for a punchy impact feel
            ship.body.setAcceleration(0, 0);

            // Apply the physics impulse
            ship.body.velocity.x += Math.cos(angle) * kick;
            ship.body.velocity.y += Math.sin(angle) * kick;
            
            // Trigger damage logic on the ship
            if (ship.takeDamage) {
                ship.takeDamage(bullet.damageAmount || 10);
            }
        }

        // Remove the bullet
        bullet.destroy();
    }
}