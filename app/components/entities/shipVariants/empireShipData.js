export const EMPIRE_SHIP_STATS = {
  // Mako-class: Rapid response, but now feels like a heavy patrol boat
  FRIGATE_LIGHT: {
    type: "FRIGATE_LIGHT",
    name: "Mako Corvette",
    width: 22,
    height: 50,
    color: 0xbdc3c7,
    maxHealth: 450,
    thrust: .5, // Reduced for weightier acceleration
    maxVelocity: .5, // Hard cap for the fastest ship
    turnRadius: 100,
    spinSpeed: .2,
    mass: 1,
    maxCapacity: 2,
    macDamage: 200,
    macCooldown: 4000,
    shield: 0,
    armor: 80,
    hardpoints: [{ x: 0, y: -25, arc: 360 }],
  },
};
