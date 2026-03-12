import Phaser from "phaser";

export default class PhysicsManager {
    constructor(scene) {
        this.scene = scene;
    }

    /**
     * UNIFIED COLLISION SETUP
     * Handles all physical interactions in the scene.
     */
    setupCollisions(ships, bullets) {
        // 1. Projectile Impacts (Overlap)
        this.scene.physics.add.overlap(bullets, ships, (bullet, ship) => {
            // Friendly Fire Check
            if (bullet.ownerTeam !== ship.team) {
                this.handleBulletHit(bullet, ship);
            }
        }, null, this);

        // 2. Ship-to-Ship Collisions (Collider)
        this.scene.physics.add.collider(ships, ships, (shipA, shipB) => {
            // Calculate how hard the hit was based on relative velocity
            const impactVelocity = new Phaser.Math.Vector2(
                shipA.body.velocity.x - shipB.body.velocity.x,
                shipA.body.velocity.y - shipB.body.velocity.y
            ).length();

            // Ships handle their own reaction (visual shake, damage, etc.)
            if (shipA.handleImpact) shipA.handleImpact(shipB, impactVelocity);
            if (shipB.handleImpact) shipB.handleImpact(shipA, impactVelocity);
        }, null, this);
    }

    /**
     * Handles damage and momentum transfer from projectiles.
     */
    handleBulletHit(bullet, ship) {
        if (!bullet.active || !ship.active || ship.isDead) return;

        if (ship.body) {
            const angle = bullet.rotation;
            const shipMass = ship.body.mass || 1;

            // --- WEIGHT-BASED KICKBACK ---
            // Formula: (Force / Mass) = Acceleration
            // Massive ships effectively ignore the momentum of small projectiles.
            const baseKick = (bullet.knockbackForce || 50) * 15;
            const dynamicKick = baseKick / shipMass;

            // Briefly stall ship engines for a "stunned" impact feel
            // Only if the impact is significant relative to weight
            if (dynamicKick > 2) {
                ship.body.setAcceleration(0, 0);
            }

            // Apply the velocity impulse
            ship.body.velocity.x += Math.cos(angle) * dynamicKick;
            ship.body.velocity.y += Math.sin(angle) * dynamicKick;

            // Trigger damage
            if (ship.takeDamage) {
                ship.takeDamage(bullet.damageAmount || 10);
            }
        }

        // Projectile cleanup
        bullet.destroy();
    }
}