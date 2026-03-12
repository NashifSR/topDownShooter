import Phaser from "phaser";

export default class CameraManager {
    constructor(scene) {
        this.scene = scene;
        
        // 1. Zoom Configuration
        this.targetZoom = 0.5; 
        this.minZoom = 0.15;
        this.maxZoom = 1.2;
        this.zoomLerpFactor = 0.08; 

        // 2. Initial Camera Grab
        // Defensive check: grab the camera if it exists, otherwise we wait for startFollowing
        this.cam = scene.cameras ? scene.cameras.main : null;
        
        if (this.cam) {
            this.cam.setZoom(this.targetZoom);
        }
        
        this.setupEvents();
    }

    setupEvents() {
        // We use arrow functions to keep 'this' context, but we need to be careful
        // about multiple listeners if the scene restarts. 
        
        // --- 1. React/External Zoom Bridge ---
        this.scene.game.events.on("EXTERNAL_ZOOM", this.handleExternalZoom, this);

        // --- 2. Dynamic Window Resizing ---
        this.scene.scale.on('resize', this.handleResize, this);

        // --- 3. Cleanup on Scene Shutdown ---
        // Crucial: Stops listeners from piling up when you exit/re-enter the game
        this.scene.events.once('shutdown', this.destroy, this);
    }

    handleExternalZoom(delta) {
        this.targetZoom = Phaser.Math.Clamp(this.targetZoom + delta, this.minZoom, this.maxZoom);
    }

    handleResize(gameSize) {
        // Ensure cam is assigned if it wasn't available at constructor
        if (!this.cam) this.cam = this.scene.cameras.main;
        
        if (this.cam) {
            const { width, height } = gameSize;
            this.cam.setSize(width, height);
            
            if (this.cam._follow) {
                this.cam.centerOn(this.cam._follow.x, this.cam._follow.y);
            }
        }
    }

    /**
     * @param {Phaser.GameObjects.GameObject} target - The ship to track
     * @param {number} worldSize - Boundary size
     */
    startFollowing(target, worldSize) {
        // Final verification of camera availability
        if (!this.cam) {
            this.cam = this.scene.cameras.main;
            this.cam.setZoom(this.targetZoom);
        }

        if (this.cam) {
            this.cam.setBounds(0, 0, worldSize, worldSize);
            
            // lerp (0.1, 0.1) provides that "smooth space movement" feel
            this.cam.startFollow(target, false, 0.1, 0.1);
            
            // setDeadzone prevents camera jitter on micro-movements
            this.cam.setDeadzone(50, 50);
        }
    }

    update() {
        if (!this.cam) {
            // Last ditch effort to grab cam if it was missing during a hot reload
            if (this.scene.cameras) this.cam = this.scene.cameras.main;
            return;
        }

        // 1. Smooth Zoom Interpolation
        if (Math.abs(this.cam.zoom - this.targetZoom) > 0.001) {
            this.cam.zoom = Phaser.Math.Linear(this.cam.zoom, this.targetZoom, this.zoomLerpFactor);
        } else {
            this.cam.zoom = this.targetZoom;
        }
    }

    destroy() {
        // Clean up events to prevent "Cannot read property of null" errors after game end
        this.scene.game.events.off("EXTERNAL_ZOOM", this.handleExternalZoom, this);
        this.scene.scale.off('resize', this.handleResize, this);
    }
}