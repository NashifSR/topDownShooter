import BaseAI from './baseAi';

export default class SniperBehavior extends BaseAI {
    calculate(target, time) {
        const dist = Phaser.Math.Distance.Between(this.ship.x, this.ship.y, target.x, target.y);
        const prediction = this.getPredictedPoint(target);
        const avoidAngle = this.getAvoidanceAngle(this.ship.scene.physics.world.bounds);

        let driveAngle = Phaser.Math.Angle.Between(this.ship.x, this.ship.y, target.x, target.y);
        let thrust = false;

        // STYLE: If target is too close, move away. If perfect range, stop and aim.
        if (dist < 600) {
            driveAngle += Math.PI; // Run away
            thrust = true;
        } else if (dist > 900) {
            thrust = true;
        }

        // Logic Override: Map borders come first
        const finalAngle = avoidAngle !== null ? avoidAngle : driveAngle;

        return {
            thrust: avoidAngle !== null || thrust,
            turnDir: this.getTurnDir(finalAngle),
            target: prediction,
            fire: dist < 1200 && Math.abs(this.getAngleDiff(prediction)) < 0.1
        };
    }
}