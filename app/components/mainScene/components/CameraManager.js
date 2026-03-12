// src/systems/CameraManager.js
import Phaser from "phaser";

export default class CameraManager {
    constructor(scene) {
        this.scene = scene;
        this.cam = scene.cameras.main;
        
        // 1. Initial State
        this.targetZoom = 0.5; 
        this.cam.setZoom(this.targetZoom); 
        
        this.setupEvents();
    }

    setupEvents() {
        // Listen for React/External zoom events
        this.scene.game.events.on("EXTERNAL_ZOOM", (delta) => {
            // Clamping ensures we don't zoom in so much it pixelates 
            // or out so much the world disappears
            this.targetZoom = Phaser.Math.Clamp(this.targetZoom + delta, 0.15, 1.2);
        });
    }

    /**
     * @param {Phaser.GameObjects.GameObject} target - Usually the playerShip
     * @param {number} worldSize - The size of the world from MainScene
     */
    startFollowing(target, worldSize) {
        // Ensure the camera doesn't show the "black void" outside the game world
        this.cam.setBounds(0, 0, worldSize, worldSize);
        
        // startFollow(target, [roundPixels], [lerpX], [lerpY], [offsetX], [offsetY])
        // lerp values (0.1) create a "lazy" follow that feels smoother in space
        this.cam.startFollow(target, false, 0.1, 0.1);
    }

    update() {
        // Smoothly move the current zoom toward the targetZoom
        if (Math.abs(this.cam.zoom - this.targetZoom) > 0.001) {
            this.cam.zoom = Phaser.Math.Linear(this.cam.zoom, this.targetZoom, 0.08);
        }
    }
}