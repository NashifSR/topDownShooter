// systems/Locomotion.js
export default class Locomotion {
  constructor(ship) {
    this.ship = ship;
    this.body = ship.body;
    this.stats = ship.stats;
    this._forwardVec = new Phaser.Math.Vector2();
    this.FORCE_SCALE = 6500;
  }

  update(cmd, delta) {
    if (!this.body) return;

    const thrustForce = (this.stats.thrust || 0) * this.FORCE_SCALE;
    const accel = thrustForce / this.body.mass;

    // 1. Rotation Logic
    if (cmd.turnDir !== 0) {
      this.body.setAngularDrag(0);
      const speed = this.body.velocity.length();
      const radiusTurn = Phaser.Math.RadToDeg(speed / (this.stats.turnRadius || 500));
      const spinFloor = this.stats.spinSpeed || 15;
      this.body.setAngularVelocity(cmd.turnDir * (spinFloor + radiusTurn));
    } else {
      this.body.setAngularDrag(this.stats.angularDrag || 1000);
      this.body.setAngularVelocity(this.body.angularVelocity * 0.9);
    }

    // 2. Thrust & Drift
    const angleRad = Phaser.Math.DegToRad(this.body.rotation - 90);
    this._forwardVec.setTo(Math.cos(angleRad), Math.sin(angleRad));

    if (cmd.thrust) {
      this.body.velocity.x += this._forwardVec.x * accel * delta;
      this.body.velocity.y += this._forwardVec.y * accel * delta;
    }

    // Lateral Drift Correction
    const vel = this.body.velocity;
    const dot = vel.x * this._forwardVec.x + vel.y * this._forwardVec.y;
    const latX = vel.x - (this._forwardVec.x * dot);
    const latY = vel.y - (this._forwardVec.y * dot);
    const correction = this.stats.maneuverability || 0.04;
    
    this.body.velocity.x -= latX * correction;
    this.body.velocity.y -= latY * correction;

    // 3. Braking
    if (cmd.braking) {
      const speed = this.body.velocity.length();
      if (speed > 5) {
        const vAngle = Math.atan2(this.body.velocity.y, this.body.velocity.x);
        this.body.velocity.x -= Math.cos(vAngle) * accel * delta;
        this.body.velocity.y -= Math.sin(vAngle) * accel * delta;
      } else {
        this.body.setVelocity(0, 0);
      }
    }
  }
}