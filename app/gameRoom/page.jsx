'use client';
import React, { useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';

// --- DATA SOURCES ---
import { EMPIRE_SHIP_STATS } from '../components/entities/shipVariants/empireShipData';
import { EMPIRE_WEAPON_STATS } from '../components/entities/weaponVariants/empireWeaponData';

const StatBar = ({ label, value, max, color, inverse = false }) => {
  const percentage = Math.min(100, (value / max) * 100);
  const displayWidth = inverse ? 100 - percentage : percentage;

  return (
    <div className="flex items-center gap-4 text-[9px]">
      <span className="w-16 text-slate-500 uppercase">{label}</span>
      <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
        <div 
          className={`h-full ${color} shadow-[0_0_8px_rgba(255,255,255,0.2)] transition-all duration-500`} 
          style={{ width: `${displayWidth}%` }}
        />
      </div>
      <span className="w-10 text-right text-slate-400 font-bold">{Math.round(value).toLocaleString()}</span>
    </div>
  );
};

const PhaserGame = dynamic(() => import('../components/PhaserContainer'), { 
  ssr: false,
  loading: () => <div className="w-full h-full bg-black flex items-center justify-center text-cyan-500 animate-pulse uppercase tracking-widest">Establishing Neural Uplink...</div>
});

const GameRoom = () => {
  const [gameStarted, setGameStarted] = useState(false);
  
  const shipKeys = Object.keys(EMPIRE_SHIP_STATS);
  const [selectedShip, setSelectedShip] = useState(shipKeys[0] || 'FRIGATE_LIGHT');
  const [loadout, setLoadout] = useState([]);
  const [spawnMode, setSpawnMode] = useState('RANDOM');

  // Logic to prevent body scroll when game is active
  useEffect(() => {
    if (gameStarted) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [gameStarted]);

  const shipInfo = useMemo(() => {
    return EMPIRE_SHIP_STATS[selectedShip] || EMPIRE_SHIP_STATS[shipKeys[0]];
  }, [selectedShip, shipKeys]);
  
  const currentCapacity = useMemo(() => {
    return loadout.reduce((sum, weaponKey) => {
      const weaponData = EMPIRE_WEAPON_STATS[weaponKey];
      return sum + (weaponData?.cost || 1); 
    }, 0);
  }, [loadout]);

  const maxCapacity = shipInfo?.maxCapacity || 0;
  const maxSlots = shipInfo?.hardpoints?.length || 0;

  const addWeapon = (weaponKey) => {
    const weaponCost = EMPIRE_WEAPON_STATS[weaponKey]?.cost || 1;
    if (currentCapacity + weaponCost <= maxCapacity && loadout.length < maxSlots) {
      setLoadout([...loadout, weaponKey]);
    }
  };

  // --- FULLSCREEN GAME UI ---
  if (gameStarted) {
    return (
      <main className="fixed inset-0 w-screen h-screen bg-black overflow-hidden z-[9999]">
        {/* The Phaser Container needs to be told to fill the space */}
        <div className="w-full h-full relative">
          <PhaserGame 
            shipType={selectedShip} 
            weapons={loadout} 
            enemySpawnConfig={spawnMode} 
          />
          
          {/* Minimalist Overlay UI */}
          <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start pointer-events-none">
            <div className="bg-black/60 border border-cyan-900/50 p-3 backdrop-blur-md rounded text-cyan-500 text-[10px] tracking-widest uppercase">
              System: Online | Sector: 0-14
            </div>
            
            <button 
              onClick={() => setGameStarted(false)}
              className="pointer-events-auto bg-red-950/40 hover:bg-red-600 text-red-500 hover:text-white px-4 py-2 rounded border border-red-900 transition-all text-[10px] font-bold uppercase tracking-widest"
            >
              Terminate Session
            </button>
          </div>
        </div>
      </main>
    );
  }

  // --- DRY DOCK UI (MENU) ---
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#020205] p-4 font-mono text-cyan-400">
      <div className="mb-8 text-center">
        <h1 className="text-4xl tracking-[0.2em] font-bold bg-clip-text text-transparent bg-gradient-to-b from-cyan-100 to-cyan-600 uppercase">
          Dry Dock: Station 14
        </h1>
        <p className="text-[10px] text-cyan-800 mt-2 tracking-widest uppercase animate-pulse">Combat Readiness Protocol Active</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-6xl">
        
        {/* 1. SHIP SELECTION */}
        <div className="bg-slate-950/80 p-6 rounded-xl border border-cyan-900/50 backdrop-blur-md shadow-2xl">
          <h2 className="text-sm mb-4 border-b border-cyan-900 pb-2 flex justify-between items-center text-slate-400">
            <span>01. HULL SELECTION</span>
            <span className="text-[10px] text-cyan-600 tracking-tighter">{shipInfo?.type}</span>
          </h2>
          <div className="grid grid-cols-2 gap-2 max-h-[250px] overflow-y-auto pr-2">
            {shipKeys.map(key => (
              <button
                key={key}
                onClick={() => { setSelectedShip(key); setLoadout([]); }}
                className={`p-3 rounded border transition-all text-left group ${
                  selectedShip === key 
                  ? 'border-cyan-400 bg-cyan-950/40' 
                  : 'border-slate-800 bg-black/40 opacity-60 hover:opacity-100 hover:border-slate-600'
                }`}
              >
                <div className="font-bold text-[11px] truncate uppercase">{EMPIRE_SHIP_STATS[key].name}</div>
                <div className="flex justify-between text-[8px] text-slate-500 uppercase mt-1">
                  <span>Armor: {EMPIRE_SHIP_STATS[key].armor}</span>
                  <span>Mass: {EMPIRE_SHIP_STATS[key].mass}t</span>
                </div>
              </button>
            ))}
          </div>

          {shipInfo && (
            <div className="mt-4 space-y-2 bg-black/40 p-4 rounded border border-cyan-900/20">
              <StatBar label="Hull HP" value={shipInfo.maxHealth} max={100000} color="bg-slate-400" />
              <StatBar label="Max Vel" value={shipInfo.maxVelocity} max={450} color="bg-cyan-500" />
              <StatBar label="Turn Arc" value={shipInfo.turnRadius} max={2000} color="bg-indigo-500" inverse={true} />
              <StatBar label="RCS Spin" value={shipInfo.spinSpeed} max={60} color="bg-amber-500" />
            </div>
          )}
        </div>

        {/* 2. WEAPONS SECTION */}
        <div className="bg-slate-950/80 p-6 rounded-xl border border-cyan-900/50 backdrop-blur-md shadow-2xl">
          <h2 className="text-sm mb-4 border-b border-cyan-900 pb-2 text-slate-400 uppercase">02. Tactical Loadout</h2>
          <div className="flex justify-between items-center mb-3 text-[9px]">
            <span className="text-slate-500 tracking-widest">HARDPOINTS: {loadout.length} / {maxSlots}</span>
            <span className={`font-bold tracking-widest ${currentCapacity >= maxCapacity ? 'text-red-500' : 'text-cyan-600'}`}>
              POWER DRAIN: {currentCapacity} / {maxCapacity} MW
            </span>
          </div>
          
          <div className="grid grid-cols-2 gap-2 mb-4 max-h-[180px] overflow-y-auto">
            {Object.keys(EMPIRE_WEAPON_STATS).map(wKey => {
              const weapon = EMPIRE_WEAPON_STATS[wKey];
              const cost = weapon.cost || 1;
              const isDisabled = (currentCapacity + cost > maxCapacity) || (loadout.length >= maxSlots);

              return (
                <button
                  key={wKey}
                  onClick={() => addWeapon(wKey)}
                  disabled={isDisabled}
                  className="bg-black/40 p-2 rounded border border-slate-800 hover:border-cyan-500 disabled:opacity-20 transition-all text-left"
                >
                  <div className="text-[9px] font-bold uppercase truncate">{weapon.name || wKey}</div>
                  <div className="flex justify-between text-[7px] text-slate-500 mt-1">
                    <span>DMG: {weapon.damage}</span>
                    <span className="text-cyan-800 font-bold">COST: {cost}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bg-black/60 p-3 rounded min-h-[80px] border border-cyan-900/30 flex flex-wrap gap-2 content-start shadow-inner">
            {loadout.map((wKey, i) => (
              <div key={i} className="group bg-cyan-950/50 border border-cyan-700 text-cyan-200 text-[8px] px-2 py-1 rounded flex items-center gap-1 hover:border-red-500">
                {wKey.replace(/_/g, ' ')}
                <button 
                  onClick={() => setLoadout(loadout.filter((_, idx) => idx !== i))} 
                  className="text-cyan-700 group-hover:text-red-500 ml-1 font-bold"
                >
                  ×
                </button>
              </div>
            ))}
            {loadout.length === 0 && <div className="text-[8px] text-slate-700 uppercase italic m-auto">No Hardpoints Equipped</div>}
          </div>
        </div>

        {/* 3. MISSION PARAMETERS */}
        <div className="md:col-span-2 bg-slate-950/80 p-6 rounded-xl border border-cyan-900/50 shadow-2xl">
          <h2 className="text-sm mb-4 border-b border-cyan-900 pb-2 text-slate-400 uppercase">03. Deployment Zone</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <button
              onClick={() => setSpawnMode('RANDOM')}
              className={`p-4 rounded border transition-all text-center ${
                spawnMode === 'RANDOM' ? 'border-cyan-400 bg-cyan-950' : 'border-slate-800 bg-black/40 opacity-60'
              }`}
            >
              <div className="text-[10px] font-black tracking-widest uppercase">WAVE RESPONSE</div>
            </button>

            {shipKeys.slice(0, 3).map(key => (
              <button
                key={key}
                onClick={() => setSpawnMode(key)}
                className={`p-4 rounded border transition-all text-center ${
                  spawnMode === key ? 'border-cyan-400 bg-cyan-950' : 'border-slate-800 bg-black/40 opacity-60'
                }`}
              >
                <div className="text-[10px] font-black tracking-widest truncate uppercase">TARGET: {key}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        onClick={() => setGameStarted(true)}
        className="mt-8 group relative px-24 py-5 overflow-hidden rounded-full transition-all active:scale-95"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-600 to-blue-600 shadow-[0_0_30px_rgba(0,150,255,0.4)]" />
        <span className="relative text-black font-black text-xl tracking-[0.5em] uppercase">Engage</span>
      </button>
    </main>
  );
};

export default GameRoom;