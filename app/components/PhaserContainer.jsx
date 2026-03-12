"use client";
import { useEffect, useRef } from "react";

export default function PhaserContainer({ shipType, weapons, enemySpawnConfig }) {
  const gameInstance = useRef(null);
  const containerRef = useRef(null); 

  useEffect(() => {
    async function initPhaser() {
      const Phaser = (await import("phaser")).default;
      const MainScene = (await import("./mainScene/mainScene")).default;

      const config = {
        type: Phaser.AUTO,
        backgroundColor: "#050510",
        parent: containerRef.current, 
        // Use window dimensions instead of hardcoded 1080p
        width: window.innerWidth,
        height: window.innerHeight,
        scale: { 
          // RESIZE is the key—it makes the canvas match the container exactly
          mode: Phaser.Scale.RESIZE, 
          autoCenter: Phaser.Scale.CENTER_BOTH 
        },
        physics: { 
          default: "arcade", 
          arcade: { 
            gravity: { y: 0 }, 
            debug: false,
            // Optimization for massive worlds
            checkCollision: { up: true, down: true, left: true, right: true }
          } 
        },
        scene: [MainScene] 
      };

      if (!gameInstance.current) {
        const game = new Phaser.Game(config);
        gameInstance.current = game;

        game.events.once('ready', () => {
          game.scene.start('MainScene', { 
            shipType, 
            weapons, 
            enemySpawnConfig 
          });
        });
      }
    }

    initPhaser();

    // --- ZOOM BRIDGE ---
    const handleWheel = (e) => {
      if (gameInstance.current) {
        // Reduced sensitivity for smoother tactical zooming
        const zoomDir = e.deltaY > 0 ? -0.02 : 0.02;
        gameInstance.current.events.emit('EXTERNAL_ZOOM', zoomDir);
      }
    };

    const container = containerRef.current;
    if (container) {
      // preventDefault here stops the browser from scrolling the page
      container.addEventListener('wheel', handleWheel, { passive: false });
    }

    return () => {
      if (container) {
        container.removeEventListener('wheel', handleWheel);
      }
      if (gameInstance.current) {
        gameInstance.current.destroy(true);
        gameInstance.current = null;
      }
    };
  }, []); // Only run once on mount

  return (
    <div 
      ref={containerRef} 
      // Changed to w-screen h-screen to ensure it fills the fixed overlay
      className="w-screen h-screen bg-black overflow-hidden outline-none" 
      tabIndex="0"
    />
  );
}