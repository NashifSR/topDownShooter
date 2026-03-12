export const EMPIRE_WEAPON_STATS = {
  // Rapid-fire anti-fighter guns
  POINT_DEFENSE_L: {
    name: 'M910 Rampart PDS',
    w: 14, h: 4, 
    color: 0x95a5a6, 
    fireRate: 150, 
    damage: 8, 
    range: 500,
    bulletSpeed: 1100, 
    bulletColor: 0xffffff, 
    bulletWidth: 8, bulletHeight: 2,
    knockback: 2, 
    trackingSpeed: 0.15,
    recoil: 1,
    cost: 1
  },
  // NEW: Twin-Linked Autocannon
  // Good for shredding armor on smaller ships
  AUTOCANNON_BATTERY_M: {
    name: 'Twin-Link Autocannon',
    w: 22, h: 8,
    color: 0x7f8c8d,
    fireRate: 250,
    damage: 25,
    range: 900,
    bulletSpeed: 1300,
    bulletColor: 0xeeeeee,
    bulletWidth: 12, bulletHeight: 3,
    knockback: 8,
    trackingSpeed: 0.1,
    recoil: 4,
    cost: 3
  },
  // Standard Mini-MAC
  MAC_CANNON_M: {
    name: 'Mark II Light MAC',
    w: 28, h: 6, 
    color: 0x7f8c8d, 
    fireRate: 800, 
    damage: 120, 
    range: 1500,
    bulletSpeed: 2000, 
    bulletColor: 0x00ffff, 
    bulletWidth: 25, bulletHeight: 3,
    knockback: 60, 
    trackingSpeed: 0.04,
    recoil: 12,
    cost: 5
  },
  // NEW: Kinetic Broadside Array
  // Low range, but fires massive slugs for close-quarters brawling
  BROADSIDE_CANNON_H: {
    name: 'M409 Broadside',
    w: 32, h: 10,
    color: 0x4d5656,
    fireRate: 1200,
    damage: 350,
    range: 800,
    bulletSpeed: 1000,
    bulletColor: 0xaaaaaa,
    bulletWidth: 20, bulletHeight: 8,
    knockback: 150,
    trackingSpeed: 0.03,
    recoil: 25,
    cost: 7
  },
  // High-Precision Long-Range Rail
  STANCHION_RAIL_H: {
    name: 'Series 8 Sniper MAC',
    w: 42, h: 4,
    color: 0x2c3e50,
    fireRate: 2000,
    damage: 400,
    range: 3500,
    bulletSpeed: 4500, // Near-instant impact
    bulletColor: 0xffffff,
    bulletWidth: 80, bulletHeight: 1,
    knockback: 120,
    trackingSpeed: 0.02,
    recoil: 30,
    cost: 10
  },
  // The Heavy Hitter
  HEAVY_MAC_H: {
    name: 'Super-Heavy MAC',
    w: 50, h: 14, 
    color: 0x1c2833, 
    fireRate: 4000, 
    damage: 1200, 
    range: 3000,
    bulletSpeed: 3000, 
    bulletColor: 0xffff00, 
    bulletWidth: 60, bulletHeight: 12,
    knockback: 400, 
    trackingSpeed: 0.01,
    recoil: 50,
    cost: 15
  },
  // NEW: Experimental Hyper-Velocity Grapeshot
  // Fires a massive blast of shrapnel (simulated with a very wide bullet)
  GRAPESHOT_X: {
    name: 'Experimental Grapeshot',
    w: 30, h: 20,
    color: 0x922b21,
    fireRate: 5000,
    damage: 2500,
    range: 1000,
    bulletSpeed: 1500,
    bulletColor: 0xff4444,
    bulletWidth: 120, bulletHeight: 2, // Wide thin blast
    knockback: 600,
    trackingSpeed: 0.005,
    recoil: 80,
    cost: 18
  }
};