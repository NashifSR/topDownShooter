import Phaser from "phaser";
import InputHandler from "../utils/InputHandler";
import PhysicsManager from "../utils/PhysicsManager";
import EntitySpawner from "../utils/EntitySpawner";
import BackgroundManager from "../../components/mainScene/components/BackgroundManager";
import CameraManager from "../../components/mainScene/components/CameraManager";
import { EMPIRE_SHIP_STATS } from "../entities/shipVariants/empireShipData";

export default class MainScene extends Phaser.Scene {
    constructor() {
        super({ key: "MainScene" });
    }

    init(data) {
        // Fallback config if data is missing
        this.playerConfig = data?.shipType ? data : {
            shipType: "FRIGATE_LIGHT",
            weapons: [],
            enemySpawnConfig: "RANDOM",
        };
        this.worldSize = 8000; 
    }

    create() {
        // --- 1. PHYSICAL BOUNDARIES ---
        // Set the physics world size first
        this.physics.world.setBounds(0, 0, this.worldSize, this.worldSize);
        
        // Background setup
        this.backgroundManager = new BackgroundManager(this, this.worldSize);

        // --- 2. UNIFIED ENTITY GROUPS ---
        // Groups must exist before spawners try to add to them
        this.ships = this.physics.add.group();
        this.bullets = this.physics.add.group({ runChildUpdate: true });
        this.aiControllers = [];

        // --- 3. SYSTEM MANAGERS ---
        this.spawner = new EntitySpawner(this);
        this.physicsManager = new PhysicsManager(this);
        this.controls = new InputHandler(this);
        
        // CRITICAL: Initialize CameraManager BEFORE spawning the player
        // to ensure it is ready to receive the follow command
        this.cameraManager = new CameraManager(this);

        // --- 4. SPAWN PLAYER ---
        this.playerShip = this.spawnAnyShip(
            this.worldSize / 2, 
            this.worldSize / 2, 
            this.playerConfig.shipType, 
            true
        );

        // --- 5. INITIALIZE PHYSICS ---
        if (this.physicsManager && this.physicsManager.setupCollisions) {
            this.physicsManager.setupCollisions(this.ships, this.bullets);
        }

        // --- 6. CAMERA SETUP ---
        // Tell the camera to track the ship and respect the world boundaries
        if (this.playerShip && this.cameraManager) {
            this.cameraManager.startFollowing(this.playerShip, this.worldSize);
        }

        // --- 7. ENEMY SPAWNING ---
        if (this.playerConfig.enemySpawnConfig === "RANDOM") {
            this.time.addEvent({
                delay: 8000,
                callback: this.spawnRandomWave,
                callbackScope: this,
                loop: true
            });
            // Initial wave
            this.spawnRandomWave();
        }
    }

    /**
     * Unified spawner logic.
     * Extracts the ship sprite from the spawner's data object.
     */
    spawnAnyShip(x, y, statsKey, isPlayer = false) {
        const data = this.spawner.createShip(x, y, statsKey, this.bullets, isPlayer);
        
        if (data && data.ship) {
            const ship = data.ship;

            // Set team for PhysicsManager collision logic
            ship.team = isPlayer ? 'PLAYER' : 'ENEMY';

            // Add the Sprite to the physics group
            this.ships.add(ship);
            
            if (ship.body) {
                ship.body.setCollideWorldBounds(true);
                ship.body.setBounce(0.5);
            }

            // Track AI Controllers for the update loop
            if (data.controller) {
                this.aiControllers.push(data.controller);
            }

            return ship;
        }
        return null;
    }

    spawnRandomWave() {
        if (!this.playerShip?.active) return;

        const shipKeys = Object.keys(EMPIRE_SHIP_STATS);
        const randomKey = shipKeys[Phaser.Math.Between(0, shipKeys.length - 1)];
        
        const angle = Math.random() * Math.PI * 2;
        const radius = 2200; // Distance from player to spawn
        
        const spawnX = Phaser.Math.Clamp(this.playerShip.x + Math.cos(angle) * radius, 500, this.worldSize - 500);
        const spawnY = Phaser.Math.Clamp(this.playerShip.y + Math.sin(angle) * radius, 500, this.worldSize - 500);

        this.spawnAnyShip(spawnX, spawnY, randomKey, false);
    }

    update(time, delta) {
        // 1. Guard against dead/missing player
        if (!this.playerShip?.active || this.playerShip.isDead) return;

        // 2. Process Human Inputs
        const input = this.controls.getInputs();
        if (this.playerShip.execute) {
            this.playerShip.execute({
                thrust: input.thrusting,
                turnDir: input.turnDir,
                aimPoint: input.aimPoint,
                fire: input.isFiring,
            }, time, delta);
        }

        // 3. Process AI Controllers
        this.aiControllers = this.aiControllers.filter(ai => ai.ship?.active && !ai.ship.isDead);
        this.aiControllers.forEach(ai => {
            ai.update(this.playerShip, time, delta);
        });

        // 4. Update Camera & Visual Systems
        if (this.cameraManager) {
            this.cameraManager.update();
        }
        
        if (this.backgroundManager && this.cameras.main) {
            this.backgroundManager.update(this.cameras.main);
        }
    }
}