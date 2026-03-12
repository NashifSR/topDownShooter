// src/systems/CombatManager.js
export default class CombatManager {
    constructor(scene) {
        this.scene = scene;
        this.playerBullets = scene.physics.add.group({ runChildUpdate: true });
        this.enemyBullets = scene.physics.add.group({ runChildUpdate: true });
        this.enemies = scene.physics.add.group();
        this.aiControllers = [];
    }

    addAI(ship, controller) {
        this.enemies.add(ship);
        this.aiControllers.push(controller);
    }

    update(player, time) {
        // 1. Cleanup dead units
        this.aiControllers = this.aiControllers.filter(ai => {
            const isValid = ai.ship?.active && !ai.ship.isDead;
            return isValid;
        });

        // 2. Update AI logic
        this.aiControllers.forEach(ai => ai.update(player, time));
    }
}