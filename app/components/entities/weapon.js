import Phaser from 'phaser';

export default class Weapon extends Phaser.GameObjects.Rectangle {
    constructor(scene, x, y, stats, firingArc = 360) {
        super(scene, x, y, stats.w, stats.h, stats.color);
        this.stats = stats;
        this.nextFire = 0;
        this.initialX = x;
        this.initialY = y;
        
        // Arc is passed from the Ship's hardpoint
        this.firingArc = firingArc; 
        
        this.setOrigin(0, 0.5); 
    }

    trackPointer(pointer) {
        if (!this.parentContainer || !pointer) return;

        const worldMatrix = this.getWorldTransformMatrix();
        const weaponWorldX = worldMatrix.tx;
        const weaponWorldY = worldMatrix.ty;

        const angleToPointer = Phaser.Math.Angle.Between(
            weaponWorldX, 
            weaponWorldY, 
            pointer.worldX || pointer.x, 
            pointer.worldY || pointer.y
        );

        let targetLocalAngle = Phaser.Math.Angle.Wrap(angleToPointer - this.parentContainer.rotation);

        if (this.firingArc < 360) {
            const halfArc = Phaser.Math.DegToRad(this.firingArc) / 2;
            targetLocalAngle = Phaser.Math.Clamp(targetLocalAngle, -halfArc, halfArc);
        }

        const speed = this.stats.trackingSpeed || 0.1;
        this.rotation = Phaser.Math.Angle.RotateTo(
            this.rotation, 
            targetLocalAngle, 
            speed
        );
    }

    fire(time) {
        if (time < this.nextFire) return;

        const worldMatrix = this.getWorldTransformMatrix();
        const worldPos = new Phaser.Math.Vector2();
        // Transform the tip of the gun (this.width) to world space
        worldMatrix.transformPoint(this.width, 0, worldPos);
        
        const totalRotation = this.rotation + this.parentContainer.rotation;

        // --- UNIFIED BULLET CREATION ---
        // We use the scene.add logic but immediately register it to the unified group
        const bullet = this.scene.add.rectangle(
            worldPos.x, worldPos.y, 
            this.stats.bulletWidth, 
            this.stats.bulletHeight, 
            this.stats.bulletColor
        );

        this.scene.physics.add.existing(bullet);

        // 1. Get the unified bullet group from the parent ship
        const bulletGroup = this.parentContainer.bulletGroup;
        if (bulletGroup) { 
            bulletGroup.add(bullet); 
        }

        // 2. TAG THE BULLET (Critical for PhysicsManager)
        // This allows the physics engine to skip teammate collisions
        bullet.ownerTeam = this.parentContainer.team;

        bullet.damageAmount = this.stats.damage;
        bullet.knockbackForce = this.stats.knockback || 5; 
        bullet.rotation = totalRotation;

        this.scene.physics.velocityFromRotation(
            totalRotation, 
            this.stats.bulletSpeed, 
            bullet.body.velocity
        );

        // Projectile Lifespan
        const lifespan = (this.stats.range / this.stats.bulletSpeed) * 1000;
        this.scene.time.delayedCall(lifespan, () => {
            if (bullet.active) bullet.destroy();
        });

        this.handleEffects(worldPos, totalRotation);
        this.nextFire = time + this.stats.fireRate;
    }

    handleEffects(worldPos, totalRotation) {
        if (this.stats.shakeIntensity && this.parentContainer.team === 'PLAYER') {
            this.scene.cameras.main.shake(50, this.stats.shakeIntensity);
        }

        const flash = this.scene.add.ellipse(worldPos.x, worldPos.y, 10, 20, 0xffffff, 0.8);
        flash.setRotation(totalRotation);
        this.scene.tweens.add({
            targets: flash, alpha: 0, scale: 2, duration: 50,
            onComplete: () => flash.destroy()
        });

        // Recoil effect
        this.scene.tweens.add({
            targets: this,
            x: this.initialX - (this.stats.recoil || 5), 
            duration: 40, 
            yoyo: true,
            onStart: () => { this.x = this.initialX; }
        });
    }
}