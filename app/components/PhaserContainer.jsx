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
        width: 1920,
        height: 1080,
        scale: { 
          mode: Phaser.Scale.FIT, 
          autoCenter: Phaser.Scale.CENTER_BOTH 
        },
        physics: { 
          default: "arcade", 
          arcade: { gravity: { y: 0 }, debug: false } 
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
        // We emit a global event that the MainScene can listen for
        // deltaY > 0 is scroll down (zoom out), < 0 is scroll up (zoom in)
        const zoomDir = e.deltaY > 0 ? -0.05 : 0.05;
        gameInstance.current.events.emit('EXTERNAL_ZOOM', zoomDir);
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: true });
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
  }, []); 

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full min-h-[600px] bg-black overflow-hidden rounded-lg shadow-2xl outline-none" 
      tabIndex="0" // Allows the div to capture keyboard focus if needed
    />
  );
}