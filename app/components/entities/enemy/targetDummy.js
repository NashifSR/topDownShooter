// components/game/entities/TargetDummy.js
import Phaser from 'phaser';

export default class TargetDummy extends Phaser.GameObjects.Rectangle {
    constructor(scene, x, y) {
        super(scene, x, y, 60, 60, 0x555555); 
        
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        this.maxHealth = 500;
        this.health = 500;
        this.isDead = false;

        // Give it some "mass" so it drifts slightly when hit
        this.body.setDamping(true);
        this.body.setDrag(0.95); // Slightly lower drag for better "knockback" feel
    }

    takeDamage(amount) {
        if (this.isDead) return;

        this.health -= amount;
        const healthRatio = Math.max(0, this.health / this.maxHealth);
        
        // 1. PHYSICAL REACTION: Slight knockback based on damage
        this.body.setVelocityX(this.body.velocity.x + 20); // Push it back a bit

        // 2. VISUAL UPDATE: Use setFillStyle instead of setTint
        // Flash pure white immediately
        this.setFillStyle(0xffffff); 
        
        this.scene.time.delayedCall(40, () => {
            if (!this.isDead) {
                // Transition color: Grey (0x555555) -> Red (0xff0000)
                // We calculate the color components manually
                const red = 255;
                const green = Math.floor(85 * healthRatio);
                const blue = Math.floor(85 * healthRatio);
                
                const targetColor = Phaser.Display.Color.GetColor(red, green, blue);
                this.setFillStyle(targetColor);
            }
        });

        // 3. CRITICAL DAMAGE: Start flickering when under 25%
        if (healthRatio < 0.25 && !this.flickerTween) {
            this.flickerTween = this.scene.tweens.add({
                targets: this,
                alpha: 0.2,
                duration: 80,
                yoyo: true,
                repeat: -1
            });
        }

        if (this.health <= 0) {
            this.explode();
        }
    }

    explode() {
        if (this.isDead) return;
        this.isDead = true;

        if (this.flickerTween) this.flickerTween.stop();
        
        this.setVisible(false);
        this.body.enable = false;

        // Create a "Debris" effect
        for (let i = 0; i < 20; i++) {
            const part = this.scene.add.rectangle(this.x, this.y, 6, 6, 0xff0000);
            this.scene.physics.add.existing(part);
            
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 300 + 100;
            part.body.setVelocity(
                Math.cos(angle) * speed,
                Math.sin(angle) * speed
            );

            this.scene.tweens.add({
                targets: part,
                alpha: 0,
                scale: 0.1,
                duration: 800,
                onComplete: () => part.destroy()
            });
        }

        // Final cleanup
        this.scene.time.delayedCall(1000, () => this.destroy());
    }
}