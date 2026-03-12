export default class Locomotion {
  constructor(ship) {
    this.ship = ship;
    this.body = ship.body;
    this.stats = ship.stats;
    this._forwardVec = new Phaser.Math.Vector2();
    // Adjusted FORCE_SCALE for acceleration logic
    this.FORCE_SCALE = 450;
  }

  update(cmd, delta) {
    if (!this.body) return;

    // 1. Unified Acceleration Calculation
    // We use acceleration instead of directly touching velocity
    const thrustPower = (this.stats.thrust || 1) * this.FORCE_SCALE;

    // 2. Rotation Logic (Mass-Independent & Consistent)
    if (cmd.turnDir !== 0) {
      // Keep angular drag low while actively pressing keys so the turn starts immediately
      this.body.setAngularDrag(50);

      const spinStat = this.stats.spinSpeed || 1;

      /**
       * MASS-BASED INERTIA
       * We divide the spin speed by a factor of the mass.
       * A mass of 1 turns at full speed; a mass of 2000 turns much slower.
       * We multiply by 100 to translate your 0.5/1.0 stats into Arcade Physics degrees/sec.
       */
      const massInertia = Math.max(
        0.1,
        1 / (Math.log10(this.body.mass + 1) + 1),
      );
      const finalRotationSpeed = cmd.turnDir * (spinStat * 100) * massInertia;

      this.body.setAngularVelocity(finalRotationSpeed);
    } else {
      // When keys are released, apply high drag to simulate "stabilizer thrusters"
      // bringing the massive hull to a controlled stop.
      this.body.setAngularDrag(this.stats.angularDrag || 1500);
    }

    // Calculate Forward Vector based on current rotation
    const angleRad = Phaser.Math.DegToRad(this.body.rotation - 90);
    this._forwardVec.setTo(Math.cos(angleRad), Math.sin(angleRad));

    // 3. Thrust Logic
    if (cmd.thrust) {
      // Instead of velocity +=, we set acceleration.
      // The engine handles the heavy "ramping up" feel.
      this.body.setAcceleration(
        this._forwardVec.x * thrustPower,
        this._forwardVec.y * thrustPower,
      );
    } else if (cmd.braking) {
      // Active Braking: Reverse the acceleration relative to current velocity
      const speed = this.body.velocity.length();
      if (speed > 10) {
        const vAngle = Math.atan2(this.body.velocity.y, this.body.velocity.x);
        this.body.setAcceleration(
          -Math.cos(vAngle) * thrustPower * 1.5, // Braking is usually stronger than thrust
          -Math.sin(vAngle) * thrustPower * 1.5,
        );
      } else {
        this.body.setVelocity(0, 0);
        this.body.setAcceleration(0, 0);
      }
    } else {
      // No input? Stop accelerating and let DRAG (defined in Ship.js) do the work
      this.body.setAcceleration(0, 0);
    }

    // 4. Drift Correction (Side-slip)
    // Heavy ships should "slide" a bit when turning.
    // Reducing the correction factor makes the ship feel like it has momentum.
    const vel = this.body.velocity;
    const dot = vel.x * this._forwardVec.x + vel.y * this._forwardVec.y;

    // Components of velocity perpendicular to heading
    const latX = vel.x - this._forwardVec.x * dot;
    const latY = vel.y - this._forwardVec.y * dot;

    // 0.01 = heavy slide (drifting), 0.1 = arcade grip
    const grip = this.stats.maneuverability || 0.02;

    this.body.velocity.x -= latX * grip;
    this.body.velocity.y -= latY * grip;
  }
}
