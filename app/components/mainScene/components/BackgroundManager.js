// src/systems/BackgroundManager.js
import Phaser from "phaser";

export default class BackgroundManager {
    constructor(scene, worldSize) {
        this.scene = scene;
        this.worldSize = worldSize;

        this.generateTextures();
        this.createLayers();
    }

    generateTextures() {
        // 1. Minor Grid (Fine detail)
        const gMinor = this.scene.make.graphics({ x: 0, y: 0, add: false });
        gMinor.lineStyle(1, 0x00ff00, 0.05); 
        gMinor.strokeRect(0, 0, 100, 100);
        gMinor.generateTexture("grid-minor", 100, 100);

        // 2. Major Grid (Tactical sectors)
        const gMajor = this.scene.make.graphics({ x: 0, y: 0, add: false });
        gMajor.lineStyle(2, 0x00ff00, 0.15); 
        gMajor.strokeRect(0, 0, 500, 500);
        
        // Corner accents for that sci-fi feel
        gMajor.lineStyle(3, 0x00ff00, 0.3);
        gMajor.beginPath();
        gMajor.moveTo(0, 20); gMajor.lineTo(0, 0); gMajor.lineTo(20, 0); // TL
        gMajor.moveTo(480, 0); gMajor.lineTo(500, 0); gMajor.lineTo(500, 20); // TR
        gMajor.strokePath();
        gMajor.generateTexture("grid-major", 500, 500);

        // 3. The Star Field (Procedural chunks)
        const s = this.scene.make.graphics({ x: 0, y: 0, add: false });
        for (let i = 0; i < 30; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            const radius = Math.random() * 1.2;
            s.fillStyle(0xffffff, Math.random());
            s.fillCircle(x, y, radius);
        }
        s.generateTexture("star-field", 512, 512);
    }

    createLayers() {
        // Layer 1: Background Stars (Parallax)
        // We set the size to worldSize + some padding so the parallax doesn't show edges
        this.farStars = this.scene.add.tileSprite(0, 0, this.worldSize, this.worldSize, "star-field")
            .setOrigin(0, 0)
            .setDepth(-30)
            .setAlpha(0.5)
            .setTint(0x4444ff);

        // Layer 2: Minor Grid (Static 1:1)
        this.minorGrid = this.scene.add.tileSprite(0, 0, this.worldSize, this.worldSize, "grid-minor")
            .setOrigin(0, 0)
            .setDepth(-20)
            .setAlpha(0.8);

        // Layer 3: Major Grid (Static 1:1)
        this.majorGrid = this.scene.add.tileSprite(0, 0, this.worldSize, this.worldSize, "grid-major")
            .setOrigin(0, 0)
            .setDepth(-10)
            .setAlpha(1);
    }

    update(camera) {
        // Only the stars move relative to the camera for depth.
        // Grids are positioned at (0,0) in the world and act as the fixed floor.
        this.farStars.tilePositionX = camera.scrollX * 0.05;
        this.farStars.tilePositionY = camera.scrollY * 0.05;

        // Note: No manual update for minorGrid/majorGrid tilePosition is needed 
        // if they are placed at 0,0 and sized to the worldSize. 
        // They stay static as the camera moves over them.
    }
}