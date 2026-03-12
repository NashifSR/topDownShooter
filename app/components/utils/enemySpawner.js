import { EMPIRE_SHIP_STATS } from '../entities/shipVariants/empireShipData';

export default class EnemySpawner {
  constructor(scene, config) {
    this.scene = scene;
    this.config = config; // This is the 'RANDOM' or 'CARRIER' string from React
    this.spawnTimer = null;
  }

  start() {
    if (this.config === 'RANDOM') {
      // Spawn an enemy every 5 seconds
      this.spawnTimer = this.scene.time.addEvent({
        delay: 5000,
        callback: this.spawnRandomEnemy,
        callbackScope: this,
        loop: true
      });
      // Spawn first one immediately
      this.spawnRandomEnemy();
    } else {
      // Spawn the specific ship selected in the menu
      this.spawnSpecificEnemy(this.config);
    }
  }

  spawnRandomEnemy() {
    const keys = Object.keys(EMPIRE_SHIP_STATS);
    const randomKey = keys[Math.floor(Math.random() * keys.length)];
    this.spawnSpecificEnemy(randomKey);
  }

  spawnSpecificEnemy(key) {
    const stats = EMPIRE_SHIP_STATS[key];
    if (!stats) return;

    // Pick a random edge of the screen to spawn at
    const x = Math.random() > 0.5 ? -100 : this.scene.scale.width + 100;
    const y = Phaser.Math.Between(0, this.scene.scale.height);

    // You would call your Enemy Ship class here
    // Example: const enemy = new EnemyShip(this.scene, x, y, stats);
    console.log(`SPAWNING ENEMY: ${key} at ${x}, ${y}`);
  }

  stop() {
    if (this.spawnTimer) this.spawnTimer.destroy();
  }
}