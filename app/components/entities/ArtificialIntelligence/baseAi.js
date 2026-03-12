export default class BaseAI {
    constructor(ship) {
        this.ship = ship;
    }

    // Every pilot knows how to lead a target
    getPredictedPoint(target, bulletSpeed = 1000) {
        const dist = Phaser.Math.Distance.Between(this.ship.x, this.ship.y, target.x, target.y);
        const timeToHit = dist / bulletSpeed;
        return {
            x: target.x + (target.body.velocity.x * timeToHit),
            y: target.y + (target.body.velocity.y * timeToHit)
        };
    }

    // Every pilot knows how to stay inside the map
    getAvoidanceAngle(bounds, margin = 400) {
        if (this.ship.x < bounds.x + margin || this.ship.x > bounds.right - margin ||
            this.ship.y < bounds.y + margin || this.ship.y > bounds.bottom - margin) {
            return Phaser.Math.Angle.Between(this.ship.x, this.ship.y, bounds.centerX, bounds.centerY);
        }
        return null;
    }
}