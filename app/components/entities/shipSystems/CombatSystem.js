import Phaser from "phaser";

export default class CombatSystem {
  constructor(ship) {
    this.ship = ship;
    this.stats = ship.stats;
    
    // State initialization
    this.health = ship.stats.maxHealth || 100;
    this.shield = ship.stats.shield || 0;
    
    // Impact tracking
    this.lastImpactTime = 0;
    this.IMPACT_COOLDOWN = 200; // ms
  }

  /**
   * Translates a physical collision into damage points.
   * Based on relative velocity and mass ratios.
   */
  handleImpact(other) {
    if (this.ship.isDead || !this.ship.body || !other?.body) return;

    // Prevent multiple damage triggers from a single collision event
    const now = this.ship.scene.time.now;
    if (now < this.lastImpactTime + this.IMPACT_COOLDOWN) return;
    this.lastImpactTime = now;

    // 1. Calculate relative velocity (how hard they hit)
    const closingSpeed = new Phaser.Math.Vector2(this.ship.body.velocity)
      .subtract(other.body.velocity)
      .length();

    // 2. Scale damage by the mass of what hit us vs our own mass
    const massRatio = other.body.mass / this.ship.body.mass;
    const rawDamage = (closingSpeed * massRatio) / 10;

    // 3. Apply damage if the hit was significant
    if (rawDamage > 10) {
      this.handleDamage(Math.floor(rawDamage));
    }
  }

  /**
   * Internal logic for stripping shields and applying armor mitigation.
   */
  handleDamage(amount) {
    if (this.ship.isDead) return;
    
    let dmg = amount;

    // 1. Shield Buffer (Absorbs damage first)
    if (this.shield > 0) {
      const shieldHit = Math.min(this.shield, dmg);
      this.shield -= shieldHit;
      dmg -= shieldHit;
    }

    // 2. Armor Mitigation (Reduces remaining damage)
    if (dmg > 0) {
      const armor = this.stats.armor || 0;
      // Formula: Damage - Armor, but at least 10% always leaks through (Starsector style)
      const mitigatedDamage = Math.max(dmg * 0.1, dmg - armor);
      this.health -= mitigatedDamage;
    }

    // 3. Destruction Trigger
    if (this.health <= 0) {
      this.ship.explode();
    }
  }

  /**
   * Alias for handleDamage to satisfy Ship.js proxy calls
   */
  takeDamage(amount) {
    this.handleDamage(amount);
  }
}