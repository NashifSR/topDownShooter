import Ship from "../entities/ship";
import Weapon from "../entities/weapon";
import AIController from "../entities/ArtificialIntelligence/AIController";
import { EMPIRE_SHIP_STATS } from "../entities/shipVariants/empireShipData";
import { EMPIRE_WEAPON_STATS } from "../entities/weaponVariants/empireWeaponData";

export default class EntitySpawner {
    constructor(scene) {
        this.scene = scene;
    }

    /**
     * Unified entry point. Always returns { ship, controller }
     */
    createShip(x, y, statsKey, bulletGroup, isPlayer = false) {
        const stats = EMPIRE_SHIP_STATS[statsKey] || EMPIRE_SHIP_STATS.FRIGATE;

        if (isPlayer) {
            const playerConfig = { shipType: statsKey, weapons: [] };
            // spawnPlayer returns a raw Ship Sprite
            const ship = this.spawnPlayer(playerConfig, 0, bulletGroup); 
            ship.setPosition(x, y); 
            return { ship: ship, controller: null };
        } else {
            // spawnEnemy returns { ship, controller }
            return this.spawnEnemy(x, y, stats, "AGGRESSIVE", bulletGroup);
        }
    }

    spawnPlayer(config, worldSize, bulletGroup) {
        const shipType = config?.shipType || "FRIGATE";
        const stats = EMPIRE_SHIP_STATS[shipType] || EMPIRE_SHIP_STATS.FRIGATE;

        const startX = worldSize > 0 ? worldSize / 2 : 0;
        const startY = worldSize > 0 ? worldSize / 2 : 0;

        const player = new Ship(this.scene, startX, startY, stats);
        player.bulletGroup = bulletGroup;

        let weaponChoices = config?.weapons;
        if (!weaponChoices || weaponChoices.length === 0) {
            weaponChoices = stats.maxHealth >= 5000 ? ["HEAVY_MAC_H"] : ["POINT_DEFENSE_L"];
        }

        if (stats.hardpoints) {
            stats.hardpoints.forEach((slot, index) => {
                const wKey = weaponChoices[index] || weaponChoices[0];
                const weaponData = EMPIRE_WEAPON_STATS[wKey] || EMPIRE_WEAPON_STATS.POINT_DEFENSE_L;
                if (slot && weaponData) {
                    const gun = new Weapon(this.scene, slot.x, slot.y, weaponData, slot.arc);
                    player.add(gun);
                    player.weapons.push(gun);
                }
            });
        }
        return player;
    }

    spawnEnemy(x, y, stats, mode, bulletGroup) {
        if (!stats) stats = EMPIRE_SHIP_STATS.FRIGATE;
        
        const rival = new Ship(this.scene, x, y, stats);
        rival.bulletGroup = bulletGroup;

        if (rival.hull) rival.hull.setStrokeStyle(4, 0xff0000);

        if (stats.hardpoints) {
            stats.hardpoints.forEach((slot) => {
                let weaponKey = stats.maxHealth >= 1500 ? "MAC_CANNON_M" : "POINT_DEFENSE_L";
                if (stats.maxHealth >= 10000) weaponKey = "HEAVY_MAC_H";

                const weaponData = EMPIRE_WEAPON_STATS[weaponKey] || EMPIRE_WEAPON_STATS.POINT_DEFENSE_L;
                const gun = new Weapon(this.scene, slot.x, slot.y, weaponData, slot.arc);
                rival.add(gun);
                rival.weapons.push(gun);
            });
        }

        return { 
            ship: rival, 
            controller: new AIController(this.scene, rival, mode) 
        };
    }
}