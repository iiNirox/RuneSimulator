// Rune boost stats database (boosts only — no max levels stored here).
// All maxLevel / currmax values are controlled exclusively in runes/runeDatabase.js.
window.RUNE_STATS_DATA = {
  runes: {
    Advanced: {
      rarities: {
        Abyss: {
          boosts: [
            ["Oof", "x", 100],
            ["Cash", "x", 40],
            ["Prism", "x", 0.05, 0.25],
            ["RuneLuck", "x", 0.4, 2],
            ["RuneBulk", "x", 12.5, 200],
            ["Bread", "x", 5],
          ],
        },
        Aetherion: {
          boosts: [
            ["Oof", "x", 10000],
            ["Fire", "x", 1000],
            ["HackPoints", "x", 0.5],
            ["Prism", "x", 0.05, 0.15],
            ["TierBulk", "x", 25],
            ["TierLuck", "x", 15],
            ["Coin", "x", 1],
          ],
        },
        Apex: {
          boosts: [
            ["Fire", "x", 4],
            ["Cash", "x", 7.5],
            ["Oof", "x", 20],
            ["RuneBulk", "x", 1, 3],
            ["RuneLuck", "x", 0.25, 2],
            ["Bread", "x", 1, 10],
          ],
        },
        Divine: {
          boosts: [
            ["Fire", "x", 8],
            ["Cash", "x", 12.5],
            ["Oof", "x", 35],
            ["Blaze", "x", 2],
            ["Coin", "x", 0.5, 4],
            ["RuneBulk", "x", 2, 6],
            ["RuneLuck", "x", 1, 4],
          ],
        },
        Enigma: {
          boosts: [
            ["Oof", "x", 1000],
            ["Fire", "x", 50],
            ["Blaze", "x", 25],
            ["Prism", "x", 0.05, 0.35],
            ["RuneBulk", "x", 125, 2500],
            ["Bread", "x", 5],
          ],
        },
        Ethereal: {
          boosts: [
            ["Cash", "x", 10],
            ["Oof", "x", 27.5],
            ["Rebirth", "x", 30],
            ["Blaze", "x", 1],
            ["RuneLuck", "x", 0.5, 3],
            ["Bread", "x", 1.5, 15],
          ],
        },
        Greater: {
          boosts: [
            ["Fire", "x", 1.5],
            ["Rebirth", "x", 2],
            ["Blaze", "x", 0.1],
            ["Wheat", "x", 1, 5],
          ],
        },
        Infinite: {
          boosts: [
            ["Oof", "x", 50],
            ["Rebirth", "x", 40],
            ["Fire", "x", 10],
            ["Cash", "x", 15],
            ["Blaze", "x", 3],
            ["RuneBulk", "x", 2, 10],
            ["RuneLuck", "x", 2, 5],
            ["Bread", "x", 2.5, 25],
          ],
        },
        Lesser: {
          boosts: [
            ["Cash", "x", 0.5],
            ["Rebirth", "x", 0.5],
            ["Wheat", "x", 0.02, 5],
          ],
        },
        Little: {
          boosts: [
            ["Oof", "x", 2],
            ["Wheat", "x", 0.015, 2.5],
          ],
        },
        Prime: {
          boosts: [
            ["Cash", "x", 5],
            ["Rebirth", "x", 10],
            ["Blaze", "x", 0.5],
            ["RuneLuck", "x", 0.15, 1.5],
            ["Wheat", "x", 2, 15],
          ],
        },
        "Seraphim’s Tear": {
          boosts: [
            ["Oof", "x", 10000],
            ["Rebirth", "x", 500],
            ["Fire", "x", 100],
            ["TierLuck", "x", 3],
            ["TierBulk", "x", 2],
            ["Wheat", "x", 5],
            ["Bread", "x", 3],
          ],
        },
        Standard: {
          boosts: [
            ["Fire", "x", 0.5],
            ["Cash", "x", 2],
            ["Oof", "x", 5],
            ["Bread", "x", 0.05, 2.5],
          ],
        },
        Superior: {
          boosts: [
            ["Cash", "x", 3],
            ["Oof", "x", 10],
            ["Bread", "x", 0.3, 10],
          ],
        },
      },
    },
    Apollo: {
      rarities: {
        "Beyond The Galaxy": {
          boosts: [
            ["Oof", "x", 75, 75000],
            ["RuneBulk", "x", 0.1, 0.5],
            ["RuneLuck", "x", 0.05, 0.35],
            ["TierLuck", "x", 1.5, 1500],
            ["TierBulk", "x", 0.15, 3],
            ["Coin", "x", 200],
            ["Starlight", "x", 2.5, 12.5],
            ["Radiance", "x", 5, 25],
          ],
        },
        "Beyond The Multiverse": {
          boosts: [
            ["Oof", "x", 100, 100000],
            ["RuneBulk", "x", 0.25, 1],
            ["RuneLuck", "x", 0.1, 0.5],
            ["TierLuck", "x", 2, 2000],
            ["TierBulk", "x", 0.2, 4],
            ["Prism", "x", 0.025, 0.25],
            ["Starlight", "x", 2, 100],
            ["Coin", "x", 10],
          ],
        },
        "Beyond The Stars": {
          boosts: [
            ["Oof", "x", 50, 50000],
            ["RuneBulk", "x", 0.33334, 1],
            ["RuneLuck", "x", 0.1, 0.5],
            ["TierLuck", "x", 2, 2000],
            ["TierBulk", "x", 0.1, 2],
            ["PrismRuneBulk", "x", 0.2, 1],
            ["Coin", "x", 100],
            ["Prism", "x", 0.05, 0.25],
          ],
        },
        Divinity: {
          boosts: [
            ["Oof", "x", 40, 40000],
            ["Momentum", "x", 0.25, 5],
            ["Glory", "x", 0.25, 5],
            ["Radiance", "x", 0.5, 49],
            ["Starlight", "x", 0.5, 49],
            ["Coin", "x", 0.5],
            ["TierLuck", "x", 0.05, 25],
            ["Fire", "x", 0.1],
          ],
        },
        Glow: {
          boosts: [
            ["Oof", "x", 10, 10000],
            ["Radiance", "x", 0.5, 1],
            ["Yin", "x", 0.05],
            ["Yang", "x", 0.05],
          ],
        },
        Harmony: {
          boosts: [
            ["Oof", "x", 25, 25000],
            ["Radiance", "x", 0.15, 0.75],
            ["Yin", "x", 0.1],
            ["Yang", "x", 0.1],
          ],
        },
        Lyric: {
          boosts: [
            ["Oof", "x", 15, 15000],
            ["Radiance", "x", 2.25, 4.5],
            ["Momentum", "x", 0.75, 2.25],
            ["Glory", "x", 2, 4],
            ["Coin", "x", 0.05],
          ],
        },
        Oracle: {
          boosts: [
            ["Oof", "x", 35, 35000],
            ["Momentum", "x", 0.1, 5],
            ["Glory", "x", 0.1, 5],
            ["Radiance", "x", 0.1, 34],
            ["Starlight", "x", 0.1, 34],
            ["Coin", "x", 0.25],
            ["TierLuck", "x", 0.02, 10],
          ],
        },
        Pulse: {
          boosts: [
            ["Oof", "x", 20, 20000],
            ["Radiance", "x", 0.75, 2.25],
            ["ChariotStrength", "x", 2, 29],
            ["Momentum", "x", 1, 2],
            ["ChariotNoobPower", "x", 40, 399],
            ["Glory", "x", 1.5, 3],
            ["Coin", "x", 0.1],
          ],
        },
        Shine: {
          boosts: [
            ["Oof", "x", 30, 30000],
            ["Momentum", "x", 0.05, 5],
            ["Yin", "x", 0.25],
            ["Yang", "x", 0.25],
            ["HackPoints", "x", 1000000000],
          ],
        },
        "Solar Crown": {
          boosts: [
            ["Oof", "x", 45, 45000],
            ["RuneBulk", "x", 0.15, 0.45],
            ["Radiance", "x", 2, 74],
            ["Starlight", "x", 2, 74],
            ["Glory", "x", 0.5, 5],
            ["Coin", "x", 1],
            ["TierLuck", "x", 0.25, 125],
            ["Cash", "x", 0.1],
          ],
        },
        Whisper: {
          boosts: [
            ["Oof", "x", 5, 5000],
            ["Radiance", "x", 0.5, 1.5],
            ["Coin", "x", 0.01],
          ],
        },
      },
    },
    "Aquatic Prism": {
      rarities: {
        Aqua: {
          boosts: [
            ["PrismRuneLuck", "x", 0.25, 2],
            ["PrismRuneBulk", "+", 500, 7500],
            ["Coin", "x", 0.01, 25],
            ["Bubbles", "x", 3, 99],
            ["Air", "x", 2, 70],
            ["Oof", "x", 0.04],
          ],
        },
        Atlantic: {
          boosts: [
            ["PrismRuneBulk", "x", 0.2, 2],
            ["Coral", "x", 3.5, 140],
            ["Pearl", "x", 2.5, 85],
            ["Oof", "x", 0.03],
          ],
        },
        "Low Tide": {
          boosts: [
            ["PrismRuneLuck", "x", 0.3, 6],
            ["Bubbles", "x", 15, 750],
            ["Yang", "x", 500],
            ["Yin", "x", 50],
            ["Coral", "x", 10, 1000],
            ["SeaPoints", "x", 5, 100],
            ["Oof", "x", 0.02],
          ],
        },
        "Oceanic Wonder": {
          boosts: [
            ["PrismRuneLuck", "x", 0.3, 7.5],
            ["PrismRuneBulk", "+", 3000, 30000],
            ["Bubbles", "x", 15, 2250],
            ["SeaPoints", "x", 3, 60],
            ["TrashCash", "x", 12.5, 350],
            ["Coral", "x", 10, 1000],
            ["Coin", "x", 0.03],
            ["Prism", "x", 0.01, 0.1],
          ],
        },
        "Prismatic Ocean": {
          boosts: [
            ["PrismRuneBulk", "x", 0.1, 1],
            ["PrismRuneLuck", "x", 0.1, 1],
            ["Prism", "x", 0.01, 0.1],
            ["Oof", "x", 17.5, 350],
            ["SeaPoints", "x", 20, 200],
            ["Coin", "x", 1],
            ["RuneBulk", "x", 0.02, 0.2],
            ["TierLuck", "x", 1, 75],
          ],
        },
        "Prismatic Water": {
          boosts: [
            ["PrismRuneBulk", "x", 0.25, 3],
            ["PrismRuneLuck", "x", 2],
            ["Prism", "x", 0.05, 0.5],
            ["Oof", "x", 10, 300],
            ["SeaPoints", "x", 10, 200],
            ["Coin", "x", 5],
            ["RuneBulk", "x", 0.05, 0.5],
            ["TierLuck", "x", 2.5, 262.5],
          ],
        },
        Submerged: {
          boosts: [
            ["PrismRuneBulk", "x", 0.2, 4],
            ["SeaPoints", "x", 1, 3],
            ["Coral", "x", 6, 150],
            ["TierLuck", "x", 0.05],
            ["Oil", "x", 4, 100],
            ["Prism", "x", 0.02, 0.2],
            ["Pearl", "x", 5, 125],
            ["Oof", "x", 0.5],
          ],
        },
        "Take a shower": {
          boosts: [
            ["PrismRuneBulk", "+", 1500, 15000],
            ["PrismRuneLuck", "x", 0.25, 5],
            ["Coin", "x", 0.02, 50],
            ["Oil", "x", 4.25, 127.5],
            ["TrashCash", "x", 3.25, 130],
            ["Oof", "x", 0.1],
          ],
        },
        "Underwater Crystal": {
          boosts: [
            ["PrismRuneLuck", "x", 0.4, 2],
            ["Chips", "x", 0.2, 25],
            ["Air", "x", 5, 150],
            ["Oil", "x", 10, 250],
            ["Pearl", "x", 7.5, 225],
            ["Oof", "x", 0.2],
            ["PrismRuneBulk", "+", 2000, 20000],
          ],
        },
        "Water Elemental": {
          boosts: [
            ["PrismRuneBulk", "x", 0.02, 0.2],
            ["SeaPoints", "x", 0.25, 2.5],
            ["Coral", "x", 1, 4],
            ["TierLuck", "x", 0.05],
            ["Pearl", "x", 1, 50],
            ["Bubbles", "x", 1, 50],
            ["Oof", "x", 1, 1000],
          ],
        },
        "Water Molecule": {
          boosts: [
            ["Oof", "x", 0.05],
            ["HackPoints", "x", 1],
            ["Bubbles", "x", 0.5, 25],
          ],
        },
        Whirlpool: {
          boosts: [
            ["PrismRuneSpeed", "x", 0.25, 4],
            ["PrismRuneBulk", "+", 5000, 75000],
            ["Oof", "x", 5, 300],
            ["Prism", "x", 0.035, 0.35],
            ["RuneBulk", "x", 0.05, 1.5],
            ["TierLuck", "x", 1.25, 150],
            ["Coin", "x", 1],
            ["Coral", "x", 2, 20],
          ],
        },
      },
    },
    Ares: {
      rarities: {
        Bloodshed: {
          boosts: [
            ["Oof", "x", 3, 3000],
            ["Glory", "x", 0.75, 2.25],
            ["Coin", "x", 0.05],
          ],
        },
        Carnage: {
          boosts: [
            ["Oof", "x", 6, 6000],
            ["Glory", "x", 0.1, 1],
            ["Momentum", "x", 0.1, 1],
            ["Coin", "x", 0.5],
          ],
        },
        Clash: {
          boosts: [
            ["Oof", "x", 2, 2000],
            ["Momentum", "x", 2.5, 10],
            ["Coin", "x", 0.02],
          ],
        },
        Conquest: {
          boosts: [
            ["Oof", "x", 8, 8000],
            ["ColosseumDamage", "x", 0.05, 1.5],
            ["ColosseumHP", "x", 0.05, 1.5],
            ["RuneBulk", "x", 0.04, 0.2],
            ["RuneLuck", "x", 0.04, 0.2],
            ["TierLuck", "x", 0.1, 50],
            ["Glory", "x", 0.1, 5],
            ["Momentum", "x", 0.1, 5],
          ],
        },
        Dominion: {
          boosts: [
            ["Oof", "x", 7, 7000],
            ["Glory", "x", 0.05, 2],
            ["Momentum", "x", 0.05, 2],
            ["TierLuck", "x", 0.05, 25],
            ["Coin", "x", 1],
          ],
        },
        Rage: {
          boosts: [
            ["Oof", "x", 4, 4000],
            ["Glory", "x", 0.75, 1.5],
            ["ColosseumDamage", "x", 0.1, 4],
            ["ColosseumHP", "x", 0.1, 4],
            ["Momentum", "x", 0.75, 2.25],
            ["Coin", "x", 0.1],
          ],
        },
        Valor: {
          boosts: [
            ["Oof", "x", 5, 5000],
            ["Glory", "x", 1, 4],
            ["Momentum", "x", 0.5, 3],
            ["Coin", "x", 0.25],
          ],
        },
        "War Eternal": {
          boosts: [
            ["Oof", "x", 9, 9000],
            ["ColosseumDamage", "x", 0.1, 9],
            ["ColosseumHP", "x", 0.1, 9],
            ["Coin", "x", 5],
            ["Glory", "x", 0.2, 6],
            ["Momentum", "x", 0.2, 6],
            ["RuneLuck", "x", 0.05, 0.25],
            ["TierLuck", "x", 0.2, 100],
          ],
        },
        "War Immortal": {
          boosts: [
            ["Oof", "x", 10, 10000],
            ["RuneBulk", "x", 0.15, 0.45],
            ["Fire", "x", 5],
            ["Cash", "x", 5],
            ["Yin", "x", 5],
            ["Yang", "x", 5],
            ["RuneLuck", "x", 0.1, 0.5],
            ["TierLuck", "x", 1, 500],
          ],
        },
        Warrior: {
          boosts: [
            ["Oof", "x", 1, 1000],
            ["Glory", "x", 0.5, 1],
            ["Coin", "x", 0.01],
          ],
        },
        "Wrath Eternal": {
          boosts: [
            ["Oof", "x", 12.5, 12500],
            ["RuneBulk", "x", 0.05, 0.25],
            ["Coin", "x", 5],
            ["SeaPoints", "x", 10],
            ["Yin", "x", 5],
            ["Yang", "x", 5],
            ["RuneLuck", "x", 0.05, 0.25],
            ["TierLuck", "x", 1.25, 625],
          ],
        },
        "Wrath Immortal": {
          boosts: [
            ["Oof", "x", 15, 15000],
            ["RuneBulk", "x", 0.2, 1],
            ["RuneLuck", "x", 0.1, 0.5],
            ["TierLuck", "x", 2, 1000],
            ["TierBulk", "x", 0.25, 5],
            ["Prism", "x", 0.02, 0.2],
            ["Glory", "x", 0.5, 20],
            ["Coin", "x", 10],
          ],
        },
      },
    },
    Atlantis: {
      rarities: {
        "Ancient City": {
          boosts: [
            ["Oil", "x", 0.15, 37.5],
            ["Air", "x", 0.1, 25],
          ],
        },
        Coral: {
          boosts: [
            ["Bubbles", "x", 2, 500],
            ["SeaPoints", "x", 1, 250],
          ],
        },
        Fish: {
          boosts: [
            ["Oof", "x", 1.5, 375],
            ["Pearl", "x", 0.3, 75],
          ],
        },
        "Lord of Atlantis": {
          boosts: [
            ["Oof", "x", 20, 3000],
            ["TierLuck", "x", 5, 750],
            ["TierBulk", "x", 0.1, 5],
            ["Coin", "x", 10],
            ["SeaPoints", "x", 1.25],
            ["PrismRuneBulk", "x", 0.25, 2],
            ["RuneBulk", "x", 0.1, 0.5],
            ["Prism", "x", 0.035, 0.35],
          ],
        },
        Mermaid: {
          boosts: [
            ["SeaPoints", "x", 0.2, 50],
            ["Bubbles", "x", 0.3, 75],
          ],
        },
        "Natural Disaster": {
          boosts: [
            ["Oof", "x", 10, 2500],
            ["SeaPoints", "x", 5, 1250],
            ["HackPoints", "x", 5000000000],
          ],
        },
        Pearl: {
          boosts: [
            ["Bubbles", "x", 10, 2500],
            ["TrashCash", "x", 2, 500],
          ],
        },
        Poseidon: {
          boosts: [
            ["Oof", "x", 100],
            ["Bubbles", "x", 200],
            ["Oil", "x", 40],
            ["TrashCash", "x", 30, 900],
            ["SeaPoints", "x", 50, 1500],
            ["RuneLuck", "x", 1, 19],
            ["RuneBulk", "x", 0.4, 2],
            ["Prism", "x", 0.01, 0.08],
          ],
        },
        "Sea Monument": {
          boosts: [
            ["TrashCash", "x", 0.3, 75],
            ["Coral", "x", 0.2, 50],
          ],
        },
        "Sea Shell": {
          boosts: [
            ["Oof", "x", 4, 1000],
            ["Oil", "x", 1, 250],
          ],
        },
        "Secrets of Antlantis": {
          boosts: [
            ["Oof", "x", 50],
            ["Bubbles", "x", 100],
            ["Pearl", "x", 15],
            ["Oil", "x", 20],
            ["SeaPoints", "x", 20],
            ["RuneLuck", "x", 0.75, 14],
            ["RuneBulk", "x", 0.8, 4],
            ["Prism", "x", 0.006, 0.06],
          ],
        },
        Underwater: { boosts: [["Bubbles", "x", 0.2, 50]] },
      },
    },
    Awakend: {
      rarities: {
        "Cosmic Origin": {
          boosts: [
            ["Oof", "x", 25, 100],
            ["TierLuck", "x", 0.2, 100],
            ["TierBulk", "x", 0.1, 0.5],
            ["Authority", "x", 1, 10],
            ["RuneBulk", "x", 0.25, 0.5],
            ["RuneLuck", "x", 0.1, 0.5],
            ["Coin", "x", 10],
            ["Thunder", "x", 2, 24],
          ],
        },
        Incomparable: {
          boosts: [
            ["Oof", "x", 2, 690],
            ["Coin", "x", 0.03],
            ["Yin", "x", 0.05],
            ["Chips", "x", 0.2, 2],
          ],
        },
        Limitless: {
          boosts: [
            ["Oof", "x", 1, 325],
            ["Coin", "x", 0.02],
            ["Yang", "x", 0.05],
            ["AlienCash", "x", 0.2, 2],
          ],
        },
        Otherworldly: {
          boosts: [
            ["Oof", "x", 100, 1000],
            ["TierLuck", "x", 5, 10000],
            ["TierBulk", "x", 0.125, 2.5],
            ["Yin", "x", 25],
            ["RuneBulk", "x", 0.0175, 0.35],
            ["RuneLuck", "x", 0.0175, 0.35],
            ["Coin", "x", 25],
            ["PrismRuneBulk", "x", 0.025, 0.25],
          ],
        },
        Potential: {
          boosts: [
            ["Oof", "x", 1, 50],
            ["HackPoints", "x", 0.25],
            ["Water", "x", 0.25],
            ["Gem", "x", 0.25],
            ["Planks", "x", 0.25],
            ["TierLuck", "x", 0.05],
            ["Coin", "x", 0.01],
            ["SeaPoints", "x", 0.25, 0.5],
          ],
        },
        Unbelievable: {
          boosts: [
            ["Oof", "x", 5, 4500],
            ["Coin", "x", 0.06],
            ["Yang", "x", 0.15],
            ["SeaPoints", "x", 10, 400],
          ],
        },
        Unconquerable: {
          boosts: [
            ["Oof", "x", 20, 2500],
            ["RuneBulk", "x", 0.01, 0.05],
            ["SeaPoints", "x", 1],
            ["TierLuck", "x", 0.25, 2000],
            ["SwordDamage", "x", 0.01, 5],
            ["Yang", "x", 0.25],
            ["Yin", "x", 0.2],
            ["Coin", "x", 0.1],
          ],
        },
        Unfathomable: {
          boosts: [
            ["Oof", "x", 3, 1500],
            ["Coin", "x", 0.04],
            ["Yang", "x", 0.1],
            ["Pearl", "x", 1],
          ],
        },
        Unforgettable: {
          boosts: [
            ["Oof", "x", 25, 1500],
            ["Fire", "x", 10],
            ["Blaze", "x", 10],
            ["Cash", "x", 10],
            ["TierLuck", "x", 1, 10000],
            ["TierBulk", "x", 0.01, 2],
            ["RuneBulk", "x", 0.0125, 0.25],
            ["RuneLuck", "x", 0.0125, 0.25],
          ],
        },
        Unmatched: {
          boosts: [
            ["Oof", "x", 4, 2750],
            ["Coin", "x", 0.05],
            ["Yin", "x", 0.1],
            ["TrashCash", "x", 10],
          ],
        },
        Unrivaled: {
          boosts: [
            ["Oof", "x", 10, 12500],
            ["Coin", "x", 0.09],
            ["Fire", "x", 0.25],
            ["Cash", "x", 0.25],
            ["SeaPoints", "x", 0.25, 20],
            ["Yang", "x", 0.25],
            ["Yin", "x", 0.2],
          ],
        },
        Unstoppable: {
          boosts: [
            ["Oof", "x", 7.5, 15000],
            ["Coin", "x", 0.08],
            ["Yang", "x", 0.2],
            ["Yin", "x", 0.15],
            ["SeaPoints", "x", 10, 200],
            ["Blaze", "x", 15, 300],
            ["Fire", "x", 1],
            ["Cash", "x", 1],
          ],
        },
        Untouchable: {
          boosts: [
            ["Oof", "x", 7.5, 7500],
            ["Coin", "x", 0.07],
            ["Yin", "x", 0.15],
            ["Fire", "x", 3],
            ["Cash", "x", 10],
            ["SeaPoints", "x", 1, 50],
          ],
        },
      },
    },
    Basic: {
      rarities: {
        Atomic: {
          boosts: [
            ["Oof", "x", 1000],
            ["Fire", "x", 100],
            ["Cash", "x", 250],
            ["Prism", "x", 0.05, 0.25],
            ["TierLuck", "x", 10, 50],
            ["TierBulk", "x", 5, 25],
            ["Bread", "x", 5],
          ],
        },
        Celestial: {
          boosts: [
            ["Oof", "x", 750],
            ["Fire", "x", 15],
            ["Rebirth", "x", 75],
            ["Blaze", "x", 2],
            ["RuneBulk", "x", 5, 20],
            ["RuneLuck", "x", 1, 3],
          ],
        },
        "Chronos Core": {
          boosts: [
            ["Fire", "x", 1000],
            ["Cash", "x", 350],
            ["Prism", "x", 0.05, 0.15],
            ["RuneBulk", "x", 20, 40],
            ["TierBulk", "x", 20, 60],
            ["HackPoints", "x", 1, 3],
            ["Wheat", "x", 5],
          ],
        },
        Expert: {
          boosts: [
            ["Oof", "x", 5],
            ["Fire", "x", 0.75],
            ["RuneSpeed", "x", 0.025, 0.5],
            ["RuneBulk", "x", 0.1, 2],
          ],
        },
        Grandmaster: {
          boosts: [
            ["Oof", "x", 50],
            ["Blaze", "x", 0.75],
            ["RuneSpeed", "x", 0.05, 0.5],
            ["RuneBulk", "x", 1, 3],
          ],
        },
        Immortal: {
          boosts: [
            ["Oof", "x", 2500],
            ["Fire", "x", 50],
            ["Rebirth", "x", 250],
            ["Blaze", "x", 5],
            ["RuneBulk", "x", 1.5, 30],
            ["RuneLuck", "x", 0.25, 5],
          ],
        },
        Learner: {
          boosts: [
            ["Rebirth", "x", 0.15],
            ["RuneLuck", "x", 0.05, 0.5],
          ],
        },
        Master: {
          boosts: [
            ["Oof", "x", 15],
            ["Rebirth", "x", 5],
            ["Fire", "x", 1],
            ["Blaze", "x", 0.2],
            ["RuneBulk", "+", 1, 10],
          ],
        },
        Phantom: {
          boosts: [
            ["Oof", "x", 1000],
            ["Fire", "x", 50],
            ["Cash", "x", 100],
            ["Prism", "x", 0.05, 0.35],
            ["RuneLuck", "x", 0.4, 2],
            ["RuneBulk", "x", 100, 500],
            ["Bread", "x", 5],
          ],
        },
        Rookie: {
          boosts: [
            ["Oof", "x", 0.2],
            ["Rebirth", "x", 0.1],
          ],
        },
        Shadow: {
          boosts: [
            ["Oof", "x", 100],
            ["Blaze", "x", 15],
            ["Prism", "x", 0.05, 0.25],
            ["Coin", "x", 0.5, 4],
            ["RuneBulk", "x", 10, 50],
            ["Bread", "x", 5],
          ],
        },
        Skilled: {
          boosts: [
            ["Oof", "x", 2.5],
            ["Fire", "x", 0.25],
            ["RuneLuck", "x", 0.075, 0.75],
          ],
        },
        Trained: {
          boosts: [
            ["Oof", "x", 0.5],
            ["Rebirth", "x", 0.2],
            ["Fire", "x", 0.15],
            ["RuneBulk", "+", 1, 5],
          ],
        },
      },
    },
    Bushido: {
      rarities: {
        Courage: {
          boosts: [
            ["SakuraPetals", "x", 6.5],
            ["DojoScrolls", "x", 4.5],
            ["Oof", "x", 2],
          ],
        },
        Discipline: {
          boosts: [
            ["ToriiSeals", "x", 0.7],
            ["DojoScrolls", "x", 3.5],
            ["Oof", "x", 1.5],
          ],
        },
        "Eternal Style": {
          boosts: [
            ["Oof", "x", 5.5],
            ["TierLuck", "x", 0.075],
            ["SakuraPetals", "x", 1],
            ["ToriiSeals", "x", 0.5],
            ["DojoScrolls", "x", 0.25],
            ["Prism", "x", 0.005, 0.1],
          ],
        },
        "Fight Strategy": {
          boosts: [
            ["Oof", "x", 5],
            ["TierLuck", "x", 0.05],
            ["SakuraPetals", "x", 0.5],
            ["ToriiSeals", "x", 0.25],
            ["DojoScrolls", "x", 0.1],
            ["Prism", "x", 0.002, 0.05],
          ],
        },
        Honor: {
          boosts: [
            ["SakuraPetals", "x", 2.25],
            ["DojoScrolls", "x", 1.25],
            ["Oof", "x", 1],
          ],
        },
        Katana: {
          boosts: [
            ["DojoScrolls", "x", 2.5],
            ["SakuraPetals", "x", 3.5],
            ["ToriiSeals", "x", 0.2],
            ["Oof", "x", 3],
          ],
        },
        Loyalty: {
          boosts: [
            ["SakuraPetals", "x", 1.5],
            ["DojoScrolls", "x", 7],
            ["Oof", "x", 2.5],
          ],
        },
        Ronin: {
          boosts: [
            ["SakuraPetals", "x", 150],
            ["ToriiSeals", "x", 5],
            ["DojoScrolls", "x", 13.5],
            ["Oof", "x", 3.5],
          ],
        },
        Shogun: {
          boosts: [
            ["SakuraPetals", "x", 2500],
            ["Oof", "x", 4],
            ["ToriiSeals", "x", 168],
            ["DojoScrolls", "x", 689],
          ],
        },
        "Ultimate Weapons": {
          boosts: [
            ["RuneBulk", "x", 0.4, 1.2],
            ["RuneLuck", "x", 0.15, 0.75],
            ["Prism", "x", 0.01, 0.25],
            ["TierLuck", "x", 0.35],
            ["SakuraPetals", "x", 15],
            ["ToriiSeals", "x", 7],
            ["DojoScrolls", "x", 3.5],
            ["SpiritOrbs", "x", 2],
          ],
        },
        "Way of the Warrior": {
          boosts: [
            ["ToriiSeals", "x", 55.9],
            ["DojoScrolls", "x", 68],
            ["SakuraPetals", "x", 7000],
            ["Oof", "x", 4.5],
          ],
        },
      },
    },
    Colloseum: {
      rarities: {
        Battle: {
          boosts: [
            ["TierLuck", "x", 0.1],
            ["TierBulk", "x", 0.03, 0.75],
            ["RuneLuck", "x", 0.05, 0.2],
            ["ColosseumDamage", "x", 0.05],
            ["ColosseumHP", "x", 0.05],
            ["Glory", "x", 0.25],
            ["Thunder", "x", 5],
            ["HackPoints", "x", 5],
          ],
        },
        Combat: {
          boosts: [
            ["TierLuck", "x", 0.05],
            ["TierBulk", "x", 0.02, 0.5],
            ["RuneLuck", "x", 0.05, 2],
            ["ColosseumDamage", "x", 0.25],
            ["ColosseumHP", "x", 0.25],
            ["Glory", "x", 0.25],
            ["Thunder", "x", 5],
            ["HackPoints", "x", 5],
          ],
        },
        Defence: {
          boosts: [
            ["Oof", "x", 0.5, 24],
            ["ColosseumDamage", "x", 0.05, 2],
            ["ColosseumHP", "x", 0.05, 2],
            ["Glory", "x", 0.05, 2.5],
            ["Thunder", "x", 3000, 150000],
            ["HackPoints", "x", 2.5],
            ["Bread", "x", 0.5],
            ["Wheat", "x", 0.1],
          ],
        },
        Health: {
          boosts: [
            ["Oof", "x", 0.2, 9],
            ["Thunder", "x", 10000, 120000],
            ["Radiance", "x", 50],
            ["Glory", "x", 5, 10],
            ["HackPoints", "x", 15, 45],
            ["Wheat", "x", 7.5, 22.5],
            ["Bread", "x", 3.5, 10.5],
          ],
        },
        Mobility: {
          boosts: [
            ["Oof", "x", 0.25, 14],
            ["ColosseumDamage", "x", 0.1, 1],
            ["ColosseumHP", "x", 0.1, 1],
            ["Glory", "x", 0.25, 0.75],
            ["Thunder", "x", 125, 1500],
            ["HackPoints", "x", 0.75, 8.25],
            ["Bread", "x", 0.4],
            ["Wheat", "x", 0.2, 2],
          ],
        },
        "Powerful Aura": {
          boosts: [
            ["TierLuck", "x", 0.25],
            ["TierBulk", "x", 0.06, 0.9],
            ["RuneLuck", "x", 0.25, 1.5],
            ["RuneBulk", "x", 0.25, 1.25],
            ["Thunder", "x", 1],
            ["Authority", "x", 0.5],
            ["ColosseumDamage", "x", 0.5, 10],
            ["ColosseumHP", "x", 0.5, 10],
          ],
        },
        "Powerful Chakra": {
          boosts: [
            ["TierLuck", "x", 0.2],
            ["TierBulk", "x", 0.05, 0.75],
            ["RuneLuck", "x", 0.1, 1],
            ["RuneBulk", "x", 0.15, 0.75],
            ["Glory", "x", 1.5],
            ["Milk", "x", 0.2],
            ["Egg", "x", 0.2],
            ["Bacon", "x", 0.2],
          ],
        },
        "Powerful Champion": {
          boosts: [
            ["TierLuck", "x", 0.35],
            ["TierBulk", "x", 0.1, 2],
            ["RuneLuck", "x", 0.1, 0.5],
            ["RuneBulk", "x", 0.25, 1],
            ["Thunder", "x", 200],
            ["Glory", "x", 0.5],
            ["ColosseumDamage", "x", 0.25, 5],
            ["ColosseumHP", "x", 0.25, 5],
          ],
        },
        "Powerful Duelist": {
          boosts: [
            ["TierLuck", "x", 0.3],
            ["TierBulk", "x", 0.075, 1.5],
            ["RuneLuck", "x", 0.1, 0.5],
            ["RuneBulk", "x", 0.09, 0.45],
            ["Thunder", "x", 50],
            ["HackPoints", "x", 0.25],
            ["Wheat", "x", 0.1],
            ["Bread", "x", 0.5],
          ],
        },
        Showdown: {
          boosts: [
            ["TierLuck", "x", 0.125],
            ["TierBulk", "x", 0.04, 0.1],
            ["RuneLuck", "x", 0.05, 0.2],
            ["Glory", "x", 0.1],
            ["Wheat", "x", 0.05],
            ["Bread", "x", 0.5],
            ["Thunder", "x", 100],
            ["HackPoints", "x", 0.2, 2],
          ],
        },
        Strength: {
          boosts: [
            ["Oof", "x", 0.1, 4],
            ["Thunder", "x", 500, 12500],
            ["Radiance", "x", 5],
            ["Glory", "x", 1.5, 3],
            ["HackPoints", "x", 2],
            ["Wheat", "x", 1],
            ["Bread", "x", 0.5],
          ],
        },
      },
    },
    Cosma: {
      rarities: {
        Asteroid: {
          boosts: [
            ["Oof", "x", 0.01],
            ["Stars", "x", 0.5, 20],
            ["AlienCash", "x", 0.2, 1],
          ],
        },
        "Black Hole": {
          boosts: [
            ["AlienCash", "x", 0.2],
            ["RuneBulk", "x", 0.01],
            ["Stars", "x", 50],
            ["TierLuck", "x", 0.25, 3],
            ["RuneSpeed", "x", 0.075, 0.75],
            ["Planets", "x", 2, 24],
            ["Blackholes", "x", 0.5, 11.5],
            ["Oof", "x", 0.08],
          ],
        },
        Cluster: {
          boosts: [
            ["Planets", "x", 0.2, 2],
            ["AlienXP", "x", 0.1, 0.5],
            ["AlienCash", "x", 0.15, 0.9],
            ["Moon", "x", 0.35, 7],
            ["Oof", "x", 0.05],
          ],
        },
        Comet: {
          boosts: [
            ["Planets", "x", 0.4, 4],
            ["SpacePoints", "x", 0.2, 2],
            ["Knowledge", "x", 0.1, 3],
            ["RuneLuck", "x", 0.3, 1.5],
            ["Oof", "x", 0.02],
          ],
        },
        "Elemental Creation": {
          boosts: [
            ["RuneBulk", "x", 0.2, 2],
            ["RuneSpeed", "x", 0.01],
            ["Oof", "x", 25],
            ["AlienCash", "x", 5],
            ["TierLuck", "x", 0.7, 35],
            ["TierBulk", "x", 0.3, 15],
            ["Knowledge", "x", 1],
            ["Blackholes", "x", 10],
          ],
        },
        "Event Horizon": {
          boosts: [
            ["RuneBulk", "x", 0.5, 3],
            ["Blackholes", "x", 20],
            ["Prism", "x", 0.01, 0.25],
            ["Oof", "x", 20],
            ["Knowledge", "x", 0.5],
            ["AlienCash", "x", 5],
            ["TierLuck", "x", 0.3],
            ["TierBulk", "x", 0.2, 40],
          ],
        },
        Magnetar: {
          boosts: [
            ["RuneSpeed", "x", 0.25, 4],
            ["Oof", "x", 10],
            ["Stars", "x", 500],
            ["AlienCash", "x", 2],
            ["RuneLuck", "x", 0.1],
            ["Planets", "x", 10],
            ["AlienXP", "x", 1, 29],
            ["TierLuck", "x", 0.2],
          ],
        },
        Orbit: {
          boosts: [
            ["RuneLuck", "x", 0.1, 0.5],
            ["Prism", "x", 0.01, 0.05],
            ["Knowledge", "x", 0.1, 1],
            ["Stars", "x", 2, 100],
            ["Oof", "x", 0.04],
          ],
        },
        Pulsar: {
          boosts: [
            ["Blackholes", "x", 1, 34],
            ["Stars", "x", 20],
            ["RuneBulk", "x", 0.05, 0.5],
            ["RuneLuck", "x", 0.12, 0.6],
            ["AlienXP", "x", 0.2, 4],
            ["Oof", "x", 0.07],
            ["Coin", "x", 0.5],
          ],
        },
        Quasar: {
          boosts: [
            ["TierLuck", "x", 0.2, 5],
            ["Blackholes", "x", 0.3, 3],
            ["RuneBulk", "x", 0.15, 0.75],
            ["AlienCash", "x", 0.25, 1.5],
            ["Stars", "x", 2, 100],
            ["Knowledge", "x", 0.05, 1.5],
            ["Oof", "x", 0.06],
          ],
        },
        Satellite: {
          boosts: [
            ["AlienCash", "x", 0.35, 3.5],
            ["Oof", "x", 0.03],
            ["Blackholes", "x", 0.4, 2],
            ["Planets", "x", 0.15, 3.75],
            ["RuneSpeed", "x", 0.1, 0.5],
          ],
        },
      },
    },
    "Cosmic Prism": {
      rarities: {
        Chroma: {
          boosts: [
            ["Oof", "x", 115],
            ["TierBulk", "x", 1, 15],
            ["RuneBulk", "x", 0.1, 10],
          ],
        },
        Fractal: {
          boosts: [
            ["PrismRuneBulk", "+", 0.75, 100],
            ["Blaze", "x", 2, 100],
            ["Wheat", "x", 1, 15],
          ],
        },
        Godshard: {
          boosts: [
            ["PrismRuneSpeed", "x", 1, 18],
            ["PrismRuneBulk", "+", 156.25, 1250],
            ["Oof", "x", 100000],
            ["Bread", "x", 2],
            ["Coin", "x", 0.5],
          ],
        },
        Hyperlight: {
          boosts: [
            ["PrismRuneSpeed", "x", 0.089, 3],
            ["Cash", "x", 5, 500],
            ["Oof", "x", 2000],
            ["TierBulk", "x", 0.5, 10],
            ["RuneBulk", "x", 0.75, 10],
          ],
        },
        Lucent: {
          boosts: [
            ["Oof", "x", 50],
            ["Cash", "x", 50],
            ["Bread", "x", 1],
          ],
        },
        PrismGod: {
          boosts: [
            ["PrismRuneBulk", "+", 2, 400],
            ["Fire", "x", 5, 500],
            ["Oof", "x", 5000],
            ["RuneBulk", "x", 0.125, 1.5],
          ],
        },
        Refraction: {
          boosts: [
            ["PrismRuneSpeed", "x", 0.03, 2],
            ["Fire", "x", 2, 100],
            ["Oof", "x", 400],
            ["TierLuck", "x", 0.25, 10],
            ["RuneBulk", "x", 0.5, 10],
          ],
        },
        Tessellation: {
          boosts: [
            ["PrismRuneBulk", "+", 1, 220],
            ["Oof", "x", 600],
            ["Blaze", "x", 3, 100],
            ["Bread", "x", 2],
            ["RuneBulk", "x", 0.65, 10],
          ],
        },
        UltimateShard: {
          boosts: [
            ["Prism", "x", 0.05, 0.5],
            ["Cash", "x", 156.25, 1250],
            ["Oof", "x", 1000000],
            ["Bread", "x", 2],
            ["Coin", "x", 0.5],
            ["RuneBulk", "x", 1.025, 1.25],
            ["TierLuck", "x", 10, 50],
          ],
        },
        Voidglass: {
          boosts: [
            ["PrismRuneSpeed", "x", 0.0177, 4],
            ["PrismRuneBulk", "+", 5, 750],
            ["Cash", "x", 25, 2500],
            ["Oof", "x", 10000],
            ["TierBulk", "x", 0.75, 20],
          ],
        },
      },
    },
    Dark: {
      rarities: {
        "Absolute Darkness": {
          boosts: [
            ["Oof", "x", 20, 1000],
            ["Yin", "x", 5, 99],
            ["Chips", "x", 0.5, 6.5],
            ["Knowledge", "x", 10],
            ["TierLuck", "x", 1],
            ["TierBulk", "x", 0.25],
            ["RuneBulk", "x", 0.2, 1],
            ["RuneLuck", "x", 0.5, 6.5],
          ],
        },
        Black: {
          boosts: [
            ["Oof", "x", 0.03],
            ["Yin", "x", 1.5, 9],
            ["Ice", "x", 1000000000000000],
            ["Chips", "x", 0.5, 2],
          ],
        },
        "Dark Elemental": {
          boosts: [
            ["Oof", "x", 0.08],
            ["Yin", "x", 1, 3],
            ["Stars", "x", 10],
            ["Planets", "x", 0.1],
          ],
        },
        "Dark Genesis": {
          boosts: [
            ["Oof", "x", 50, 1875],
            ["Yin", "x", 3, 99],
            ["Chips", "x", 0.2, 1],
            ["Prism", "x", 0.02, 0.2],
            ["TierLuck", "x", 0.75],
            ["TierBulk", "x", 0.15],
            ["RuneBulk", "x", 0.375, 1.5],
            ["RuneLuck", "x", 0.75, 9],
          ],
        },
        "Demonic Evil": {
          boosts: [
            ["Stars", "x", 100000],
            ["Blackholes", "x", 1],
            ["Oof", "x", 0.2],
            ["Yin", "x", 3, 99],
            ["Planets", "x", 3],
            ["Coin", "x", 0.5],
            ["RuneBulk", "x", 0.01, 0.1],
            ["TierLuck", "x", 0.2],
          ],
        },
        Destruction: {
          boosts: [
            ["Planets", "x", 0.75],
            ["Yin", "x", 1.25, 49],
            ["Oof", "x", 0.1],
            ["Stars", "x", 2000],
            ["Blackholes", "x", 0.25],
          ],
        },
        Doomed: {
          boosts: [
            ["Yin", "x", 0.5, 2],
            ["Stars", "x", 100],
            ["Planets", "x", 0.25],
            ["Blackholes", "x", 0.1],
          ],
        },
        "Infinite Darkness": {
          boosts: [
            ["Yin", "x", 1.75, 7],
            ["Stars", "x", 1],
            ["Coin", "x", 0.05],
            ["Bones", "x", 1000000000000000],
          ],
        },
        Midnight: {
          boosts: [
            ["Oof", "x", 0.05],
            ["Yin", "x", 1.5, 6],
            ["Stars", "x", 4],
            ["Coin", "x", 0.1],
          ],
        },
        "Ultimate Darkness": {
          boosts: [
            ["Oof", "x", 2, 200],
            ["Yin", "x", 2.5, 200],
            ["Coin", "x", 50],
            ["Prism", "x", 0.01, 0.15],
            ["TierLuck", "x", 2.5, 200],
            ["TierBulk", "x", 0.2, 20],
            ["RuneBulk", "x", 0.08, 0.4],
            ["RuneLuck", "x", 0.25, 9],
          ],
        },
      },
    },
    Deepcore: {
      rarities: {
        "Cave Guardian": {
          boosts: [
            ["Gem", "x", 1.25, 25],
            ["OresStats", "x", 0.75, 15],
            ["Oof", "x", 250, 2500],
            ["RuneSpeed", "x", 0.05, 0.5],
            ["TierLuck", "x", 2],
          ],
        },
        Cavern: {
          boosts: [
            ["Oof", "x", 7.5],
            ["Gem", "x", 0.1, 1.5],
            ["Water", "x", 1, 37],
            ["RuneLuck", "x", 0.025, 1],
          ],
        },
        Crystalborn: {
          boosts: [
            ["PickaxeDamage", "x", 0.025, 0.15],
            ["OresStats", "x", 0.2, 1],
            ["Ice", "x", 0.25],
            ["RuneLuck", "x", 0.05, 1.25],
          ],
        },
        "Deep Spirit": {
          boosts: [
            ["Gem", "x", 2],
            ["Prism", "x", 0.02, 0.2],
            ["PickaxeDamage", "x", 0.1, 1],
            ["TierBulk", "x", 1.5],
            ["TierLuck", "x", 2.5],
          ],
        },
        Dust: {
          boosts: [
            ["Oof", "x", 2],
            ["OresStats", "x", 0.05, 2],
          ],
        },
        Earthshaker: {
          boosts: [
            ["Gem", "x", 0.75],
            ["PickaxeDamage", "x", 0.25, 1.5],
            ["RuneBulk", "x", 0.067, 5],
            ["RuneSpeed", "x", 0.0133, 1],
          ],
        },
        Echo: {
          boosts: [
            ["Oof", "x", 4],
            ["OresStats", "x", 0.15, 1.5],
            ["RuneLuck", "x", 0.025, 1],
            ["Ice", "x", 5, 50],
          ],
        },
        Golemheart: {
          boosts: [
            ["Gem", "x", 2.5],
            ["PickaxeDamage", "x", 2.5, 15],
            ["Oof", "x", 10000],
            ["RuneLuck", "x", 0.1, 5],
          ],
        },
        Hollow: {
          boosts: [
            ["Fire", "x", 50],
            ["PickaxeDamage", "x", 0.025, 0.15],
            ["Gem", "x", 0.2, 4],
            ["Ice", "x", 2, 20],
          ],
        },
        Pebble: {
          boosts: [
            ["Gem", "x", 0.2, 6],
            ["Oof", "x", 2],
            ["OresStats", "x", 0.1, 1.1],
            ["Ice", "x", 3, 10],
          ],
        },
        Stalagmite: {
          boosts: [
            ["Oof", "x", 4],
            ["PickaxeDamage", "x", 0.025, 0.15],
            ["Gem", "x", 0.15, 1.5],
            ["Fire", "x", 0.25],
            ["Ice", "x", 7.5, 80],
          ],
        },
        "Stone Titan": {
          boosts: [
            ["Gem", "x", 3],
            ["OresStats", "x", 1.5, 7.5],
            ["Oof", "x", 50],
            ["PickaxeDamage", "x", 0.125, 1.25],
            ["TierBulk", "x", 3],
          ],
        },
      },
    },
    Dunes: {
      rarities: {
        "Ancient Fragment": {
          boosts: [
            ["Souls", "x", 2],
            ["Sand", "x", 0.3, 3],
            ["RuneBulk", "x", 0.25, 1.5],
            ["Oof", "x", 15, 375],
            ["TierLuck", "x", 0.25],
            ["Bones", "x", 0.05, 25],
          ],
        },
        Anubis: {
          boosts: [
            ["Souls", "x", 5],
            ["Oof", "x", 250, 5000],
            ["TierLuck", "x", 0.5],
            ["Bones", "x", 5, 25],
            ["Sand", "x", 10, 50],
            ["RuneSpeed", "x", 0.375, 3.75],
          ],
        },
        Dune: {
          boosts: [
            ["Meat", "x", 0.6],
            ["RuneLuck", "x", 0.15, 2.5],
            ["Oof", "x", 7],
            ["Bones", "x", 0.15],
          ],
        },
        "Eternal Sand": {
          boosts: [
            ["Souls", "x", 0.15],
            ["Oof", "x", 0.15],
            ["Meat", "x", 0.15],
            ["Bones", "x", 0.15],
            ["Ash", "x", 0.15],
            ["RuneSpeed", "x", 0.15, 0.45],
          ],
        },
        Femur: {
          boosts: [
            ["Bones", "x", 0.5, 87.5],
            ["SwordDamage", "x", 0.05, 1.5],
            ["Wood", "x", 0.01],
          ],
        },
        Marrow: {
          boosts: [
            ["Meat", "x", 0.2],
            ["Gem", "x", 0.01],
            ["Oof", "x", 2.5],
          ],
        },
        Mirage: {
          boosts: [
            ["Water", "x", 0.4],
            ["Oof", "x", 15],
            ["Meat", "x", 0.14],
            ["TierLuck", "x", 0.15],
            ["SwordDamage", "x", 0.05, 2],
          ],
        },
        Oasis: {
          boosts: [
            ["Water", "x", 0.15],
            ["Oof", "x", 10],
            ["Bones", "x", 0.15],
          ],
        },
        Skull: {
          boosts: [
            ["Meat", "x", 0.6],
            ["Planks", "x", 0.15],
            ["Oof", "x", 5],
          ],
        },
        Sphinx: {
          boosts: [
            ["Souls", "x", 2],
            ["Oof", "x", 10],
            ["Meat", "x", 2.5],
            ["Bones", "x", 1000],
            ["TierLuck", "x", 0.05, 5],
            ["RuneSpeed", "x", 0.125, 1],
          ],
        },
        Sunspire: {
          boosts: [
            ["Ice", "x", 0.15],
            ["Oof", "x", 17.5],
            ["Souls", "x", 0.135, 5],
            ["RuneLuck", "x", 0.175, 1],
          ],
        },
      },
    },
    Football: {
      rarities: {
        Corner: {
          boosts: [
            ["Goals", "x", 0.25, 4],
            ["Gem", "x", 0.12, 12],
            ["Bread", "x", 0.2, 12],
            ["FootballRuneBulk", "+", 2],
          ],
        },
        Dribble: {
          boosts: [
            ["Goals", "x", 0.85, 18],
            ["Coin", "x", 0.165, 3],
            ["FootballRuneBulk", "+", 1],
          ],
        },
        Fade: {
          boosts: [
            ["Goals", "x", 0.22, 6.6],
            ["Rebirth", "x", 0.2],
          ],
        },
        Finale: {
          boosts: [
            ["Goals", "x", 1.2],
            ["Oof", "x", 1],
            ["Cash", "x", 0.3],
            ["Fire", "x", 0.8],
            ["FootballRuneBulk", "x", 3.5],
          ],
        },
        Header: {
          boosts: [
            ["Goals", "x", 0.7],
            ["TierLuck", "x", 0.55, 41.25],
            ["TierBulk", "x", 0.45, 33.75],
            ["FootballRuneLuck", "x", 0.05, 3],
            ["FootballRuneBulk", "x", 0.1, 8],
          ],
        },
        Iconic: {
          boosts: [
            ["Goals", "x", 3.5, 35],
            ["PickaxeDamage", "x", 0.1, 1],
            ["Gem", "x", 0.05],
            ["OresStats", "x", 0.2, 2],
            ["Prism", "x", 0.01],
            ["FootballRuneBulk", "x", 0.2],
          ],
        },
        Kickoff: {
          boosts: [
            ["Goals", "x", 0.55, 13.2],
            ["Cash", "x", 0.175],
          ],
        },
        Scuff: {
          boosts: [
            ["Goals", "x", 0.15, 4.5],
            ["Oof", "x", 0.1],
          ],
        },
        Stitch: {
          boosts: [
            ["Goals", "x", 0.35, 10.5],
            ["Fire", "x", 0.15],
          ],
        },
        Tackle: {
          boosts: [
            ["Goals", "x", 0.15, 30],
            ["Water", "x", 0.15, 15],
            ["Wheat", "x", 0.1, 10],
            ["FootballRuneLuck", "x", 0.02, 1],
          ],
        },
        Victory: {
          boosts: [
            ["Goals", "x", 2, 20],
            ["Wheat", "x", 1],
            ["Coin", "x", 0.3],
            ["Bread", "x", 0.8],
            ["FootballRuneBulk", "x", 0.75],
          ],
        },
        Volley: {
          boosts: [
            ["Goals", "x", 0.4],
            ["Ash", "x", 0.1, 4],
            ["FootballRuneLuck", "x", 0.03, 3],
          ],
        },
      },
    },
    Gift: {
      rarities: {
        "Christmas Miracle": {
          boosts: [
            ["Snow", "x", 0.2],
            ["Jingles", "x", 1],
            ["Gifts", "x", 5],
            ["ChristmasRuneBulk", "x", 1, 3],
            ["ChristmasRuneLuck", "x", 0.2, 1],
            ["RuneBulk", "x", 0.1, 0.5],
          ],
        },
        Hamper: {
          boosts: [
            ["Snow", "x", 0.1, 0.5],
            ["Jingles", "x", 1],
            ["Gifts", "x", 0.85],
            ["ChristmasRuneLuck", "x", 0.2, 1],
            ["ChristmasRuneBulk", "+", 300],
          ],
        },
        Present: {
          boosts: [
            ["Gifts", "x", 1.5],
            ["Snow", "x", 0.5, 1],
            ["Jingles", "x", 0.35],
            ["ChristmasRuneLuck", "x", 0.15, 0.75],
            ["ChristmasRuneBulk", "+", 150],
          ],
        },
        Ribbon: {
          boosts: [
            ["Gifts", "x", 0.7],
            ["Jingles", "x", 4.5],
            ["Snow", "x", 0.2, 0.8],
          ],
        },
        "Santa's Sack": {
          boosts: [
            ["Snow", "x", 0.5],
            ["Jingles", "x", 1],
            ["Gifts", "x", 0.5],
            ["ChristmasRuneBulk", "+", 500],
            ["ChristmasRuneLuck", "x", 0.25, 1],
          ],
        },
        Stocking: {
          boosts: [
            ["Gifts", "x", 0.5],
            ["Snow", "x", 0.3, 1.5],
            ["ChristmasRuneBulk", "+", 75],
          ],
        },
        Wrapping: {
          boosts: [
            ["Gifts", "x", 0.75],
            ["Jingles", "x", 0.75],
            ["ChristmasRuneBulk", "+", 50],
          ],
        },
      },
    },
    Hacker: {
      rarities: {
        "Anti-Cheat": {
          boosts: [
            ["HackPoints", "x", 20],
            ["Souls", "x", 0.03],
            ["Cash", "x", 2],
            ["Meat", "x", 0.02, 2.5],
            ["Coin", "x", 0.05],
            ["RuneLuck", "x", 0.01, 0.25],
            ["Prism", "x", 0.002, 0.05],
            ["RuneBulk", "x", 0.002, 0.25],
          ],
        },
        Backdoor: {
          boosts: [
            ["HackPoints", "x", 0.8, 100],
            ["Fire", "x", 5],
            ["Cash", "x", 10],
            ["RuneSpeed", "x", 0.01, 0.2],
          ],
        },
        Cipher: {
          boosts: [
            ["HackPoints", "x", 0.2, 9],
            ["Rebirth", "x", 1.5],
            ["Fire", "x", 0.5],
            ["Bread", "x", 0.05, 5],
            ["RuneSpeed", "x", 0.05, 0.1],
          ],
        },
        "Connor Hacked it": {
          boosts: [
            ["HackPoints", "x", 5e-5, 250],
            ["Oof", "x", 1e-8],
            ["Bones", "x", 0.001, 2],
            ["Sand", "x", 0.02, 15],
            ["ShovelDamage", "x", 0.05, 50],
            ["Souls", "x", 1e-6, 5],
            ["RuneLuck", "x", 1e-5, 1.25],
          ],
        },
        Expliot: {
          boosts: [
            ["HackPoints", "x", 0.4, 12],
            ["Oof", "x", 10],
            ["Rebirth", "x", 3],
            ["Wheat", "x", 1, 10],
          ],
        },
        Firewall: {
          boosts: [
            ["HackPoints", "x", 15],
            ["Wood", "x", 0.4],
            ["Bread", "x", 10],
            ["Bones", "x", 0.02, 3],
            ["RuneLuck", "x", 0.005, 0.3],
          ],
        },
        Glitched: {
          boosts: [
            ["HackPoints", "x", 100],
            ["Fire", "x", 0.5],
            ["Ash", "x", 0.3],
            ["Planks", "x", 0.2],
            ["RuneLuck", "x", 0.01, 0.25],
          ],
        },
        Kernel: {
          boosts: [
            ["HackPoints", "x", 0.5, 20],
            ["Cash", "x", 5],
            ["Bread", "x", 0.5, 15],
          ],
        },
        Masterkey: {
          boosts: [
            ["Oof", "x", 2000],
            ["Fire", "x", 200],
            ["Blaze", "x", 100],
            ["Wheat", "x", 50],
            ["Coin", "x", 50],
            ["HackPoints", "x", 0.65, 5],
            ["RuneBulk", "x", 0.08, 1.5],
            ["RuneLuck", "x", 0.08, 1.5],
          ],
        },
        Protocol: {
          boosts: [
            ["HackPoints", "x", 0.1, 6.5],
            ["Oof", "x", 5],
            ["Cash", "x", 1.5],
            ["Wheat", "x", 0.02, 6],
          ],
        },
        Root: {
          boosts: [
            ["HackPoints", "x", 0.85, 50],
            ["Oof", "x", 25],
            ["Blaze", "x", 0.5],
            ["Wheat", "x", 2, 25],
            ["RuneBulk", "x", 0.05, 0.5],
          ],
        },
        Rootkit: {
          boosts: [
            ["Oof", "x", 500],
            ["Cash", "x", 100],
            ["Rebirth", "x", 100],
            ["Bread", "x", 25],
            ["HackPoints", "x", 0.35, 4],
            ["RuneLuck", "x", 0.05, 1],
            ["RuneBulk", "x", 0.05, 1],
          ],
        },
        Script: {
          boosts: [
            ["HackPoints", "x", 0.05, 6.5],
            ["Oof", "x", 2],
            ["Wheat", "x", 0.01, 3],
          ],
        },
        Stuxnet: {
          boosts: [
            ["Oof", "x", 20000],
            ["Fire", "x", 500],
            ["Coin", "x", 2.5],
            ["HackPoints", "x", 0.15, 3],
            ["TierBulk", "x", 7],
            ["TierLuck", "x", 5],
            ["Prism", "x", 0.025, 0.25],
          ],
        },
        "Unstoppable Virus": {
          boosts: [
            ["Oof", "x", 0.5],
            ["HackPoints", "x", 2.5, 50],
            ["Souls", "x", 2],
            ["TierLuck", "x", 0.25],
            ["Prism", "x", 0.01, 0.3],
            ["RuneBulk", "x", 0.05, 1.25],
            ["PrismRuneBulk", "x", 0.05, 0.75],
            ["PrismRuneLuck", "x", 0.5],
          ],
        },
      },
    },
    Jingle: {
      rarities: {
        Carol: {
          boosts: [
            ["Jingles", "x", 1],
            ["ChristmasRuneBulk", "+", 5, 25],
            ["ChristmasRuneLuck", "x", 0.2, 2],
          ],
        },
        Chime: {
          boosts: [
            ["Jingles", "x", 0.5],
            ["Snow", "x", 0.1, 0.5],
            ["ChristmasRuneBulk", "+", 1, 10],
            ["ChristmasRuneLuck", "x", 0.5, 9],
          ],
        },
        Choir: {
          boosts: [
            ["Jingles", "x", 1.25],
            ["ChristmasRuneLuck", "x", 0.1, 0.5],
          ],
        },
        Harmony: {
          boosts: [
            ["Jingles", "x", 2.25],
            ["Snow", "x", 0.1, 0.5],
            ["ChristmasRuneBulk", "+", 30, 150],
          ],
        },
        "Mega Bell": {
          boosts: [
            ["Snow", "x", 0.1],
            ["Jingles", "x", 0.4],
            ["Gifts", "x", 1.25],
            ["ChristmasRuneBulk", "x", 0.75, 2.25],
            ["ChristmasRuneLuck", "x", 0.15, 0.75],
          ],
        },
        Sleighbell: {
          boosts: [
            ["Jingles", "x", 0.75],
            ["ChristmasRuneBulk", "+", 10, 50],
          ],
        },
      },
    },
    Light: {
      rarities: {
        "Absolute Divinity": {
          boosts: [
            ["Oof", "x", 4, 200],
            ["Yang", "x", 5, 99],
            ["AlienCash", "x", 10],
            ["Coin", "x", 20, 1000],
            ["TierLuck", "x", 0.35],
            ["Stars", "x", 1000000000],
            ["RuneBulk", "x", 0.05, 0.25],
            ["RuneLuck", "x", 0.5, 6.5],
          ],
        },
        "Angelic Goodness": {
          boosts: [
            ["Oof", "x", 0.1],
            ["Yang", "x", 1.25, 49],
            ["TierLuck", "x", 0.1],
            ["Stars", "x", 100000],
            ["Blackholes", "x", 1],
            ["Planets", "x", 25],
            ["RuneLuck", "x", 0.05, 0.5],
          ],
        },
        Creation: {
          boosts: [
            ["Stars", "x", 2000],
            ["Planets", "x", 0.75],
            ["Yang", "x", 3, 99],
            ["Blackholes", "x", 0.25],
            ["Coin", "x", 0.2],
          ],
        },
        Daylight: {
          boosts: [
            ["Oof", "x", 0.04],
            ["Yang", "x", 2, 8],
            ["Stars", "x", 4],
            ["Coin", "x", 0.1],
          ],
        },
        "Divine Light": {
          boosts: [
            ["Oof", "x", 0.03],
            ["Yang", "x", 1.75, 7],
            ["Stars", "x", 1],
            ["Coin", "x", 0.05],
          ],
        },
        "Elemental Of Light": {
          boosts: [
            ["Yang", "x", 1.5, 6],
            ["Stars", "x", 100],
            ["Planets", "x", 0.25],
            ["Blackholes", "x", 0.1],
          ],
        },
        "Light Genesis": {
          boosts: [
            ["Chips", "x", 0.1, 0.5],
            ["Oof", "x", 6, 300],
            ["Yang", "x", 4, 124],
            ["Prism", "x", 0.01, 0.2],
            ["TierLuck", "x", 0.5],
            ["Coin", "x", 25, 1500],
            ["RuneBulk", "x", 0.1, 0.5],
            ["RuneLuck", "x", 0.25, 2.75],
          ],
        },
        Protected: {
          boosts: [
            ["Oof", "x", 0.06],
            ["Yang", "x", 2.5, 7.5],
            ["Stars", "x", 10],
            ["Planets", "x", 0.1],
          ],
        },
        "Ultimate Light": {
          boosts: [
            ["Oof", "x", 0.4, 50],
            ["Yang", "x", 2.5, 250],
            ["Coin", "x", 5],
            ["Prism", "x", 0.01, 0.1],
            ["TierLuck", "x", 0.625, 62.5],
            ["TierBulk", "x", 0.1, 12.5],
            ["RuneBulk", "x", 0.05, 0.2],
            ["RuneLuck", "x", 0.2, 4],
          ],
        },
        White: {
          boosts: [
            ["Yang", "x", 1.5, 9],
            ["Sand", "x", 1000000000000000],
            ["Stars", "x", 0.2],
            ["Knowledge", "x", 0.75, 3],
            ["AlienCash", "x", 1, 4],
          ],
        },
      },
    },
    LumberJack: {
      rarities: {
        "Ashes of a God": {
          boosts: [
            ["Water", "x", 17.5],
            ["Ice", "x", 7.5],
            ["Wood", "x", 1.25],
            ["Planks", "x", 3],
            ["Ash", "x", 50],
            ["TierLuck", "x", 0.75],
            ["RuneLuck", "x", 0.05, 0.25],
            ["RuneBulk", "x", 0.2, 0.8],
          ],
        },
        Deepwood: {
          boosts: [
            ["Oof", "x", 1],
            ["Wood", "x", 0.5],
            ["Planks", "x", 1.1],
            ["Ice", "x", 2.4],
            ["Water", "x", 5.5],
            ["Ash", "x", 12.5],
            ["TierBulk", "x", 0.015],
            ["RuneBulk", "x", 0.01, 0.1],
          ],
        },
        Forest: {
          boosts: [
            ["Oof", "x", 0.7],
            ["Ash", "x", 1.25],
            ["Planks", "x", 9.5],
            ["Water", "x", 5.5],
            ["Ice", "x", 0.75],
          ],
        },
        HardWood: {
          boosts: [
            ["Oof", "x", 0.6],
            ["Ash", "x", 5],
            ["Planks", "x", 0.25],
            ["Water", "x", 2.5],
            ["Ice", "x", 0.1],
            ["Wood", "x", 1],
          ],
        },
        "Legends of the Woods": {
          boosts: [
            ["Water", "x", 15.5],
            ["Ice", "x", 6.25],
            ["Wood", "x", 1],
            ["Planks", "x", 2.5],
            ["Ash", "x", 37.5],
            ["TierLuck", "x", 0.5],
            ["RuneLuck", "x", 0.05, 0.45],
            ["RuneBulk", "x", 0.15, 0.75],
          ],
        },
        Log: {
          boosts: [
            ["Oof", "x", 0.3],
            ["Ice", "x", 0.45],
            ["Planks", "x", 2.25],
          ],
        },
        Sap: {
          boosts: [
            ["Oof", "x", 0.2],
            ["Wood", "x", 3.5],
            ["Water", "x", 3.5],
          ],
        },
        Stick: {
          boosts: [
            ["Oof", "x", 0.5],
            ["Water", "x", 0.9],
            ["Ash", "x", 7.5],
            ["Fire", "x", 0.12],
            ["Wood", "x", 0.45],
          ],
        },
        Stump: {
          boosts: [
            ["Oof", "x", 0.9],
            ["Wood", "x", 0.25],
            ["Planks", "x", 0.5],
            ["Ice", "x", 1],
            ["Water", "x", 2],
            ["Ash", "x", 4],
            ["TierBulk", "x", 0.01],
            ["RuneBulk", "x", 0.01, 0.1],
          ],
        },
        Timber: {
          boosts: [
            ["Oof", "x", 0.4],
            ["Wood", "x", 0.69],
            ["Fire", "x", 0.1],
            ["Planks", "x", 0.05],
          ],
        },
        Tree: {
          boosts: [
            ["Oof", "x", 0.1],
            ["Wood", "x", 9],
            ["Planks", "x", 1.5],
          ],
        },
        Woodland: {
          boosts: [
            ["Oof", "x", 0.8],
            ["Wood", "x", 1.85],
            ["Planks", "x", 1.85],
            ["Ash", "x", 3],
            ["Water", "x", 45],
          ],
        },
      },
    },
    "Mini Non Noobinial": {
      rarities: {
        "Awakened Pro": {
          boosts: [
            ["Coral", "x", 100, 10000],
            ["TrashCash", "x", 100, 10000],
            ["TierLuck", "x", 0.05, 100],
            ["Oof", "x", 0.04, 250],
            ["Yin", "x", 0.1],
            ["Yang", "x", 0.25],
            ["RuneLuck", "x", 0.3, 9],
            ["Coin", "x", 0.01],
          ],
        },
        "Dedicated Pro": {
          boosts: [
            ["Pearl", "x", 500, 750000],
            ["Coral", "x", 500],
            ["Oil", "x", 500, 750000],
            ["Oof", "x", 0.03, 1000],
            ["Sand", "x", 500000, 20000000],
            ["ShovelDamage", "x", 1, 49],
            ["Yin", "x", 0.05],
            ["Yang", "x", 0.1],
          ],
        },
        "Infinite Skill": {
          boosts: [
            ["Oof", "x", 10, 50],
            ["TierLuck", "x", 0.1],
            ["TierBulk", "x", 0.01, 9],
            ["RuneLuck", "x", 0.075, 0.75],
            ["RuneBulk", "x", 0.1, 0.5],
            ["Prism", "x", 0.01, 0.05],
            ["Coin", "x", 10],
            ["Cash", "x", 1],
          ],
        },
        "Insanely Pro": {
          boosts: [
            ["SeaPoints", "x", 0.5, 14],
            ["Coral", "x", 0.5, 4],
            ["Pearl", "x", 5, 1000],
            ["Oof", "x", 0.02, 1250],
            ["ShovelDamage", "x", 10, 499],
            ["Yin", "x", 0.02],
            ["Yang", "x", 0.05],
          ],
        },
        "One of the Best": {
          boosts: [
            ["Coral", "x", 5, 50000],
            ["TierLuck", "x", 0.25, 200],
            ["Oof", "x", 0.1, 125],
            ["Yin", "x", 0.25],
            ["Yang", "x", 1],
            ["RuneLuck", "x", 0.3, 1.5],
            ["RuneBulk", "x", 0.1, 1],
            ["Coin", "x", 2.5, 250],
          ],
        },
        Pro: {
          boosts: [
            ["Bubbles", "x", 0.4, 2],
            ["Coral", "x", 0.5, 2],
            ["Oof", "x", 0.5, 4],
            ["Yang", "x", 0.1],
          ],
        },
        "The Absolute Best": {
          boosts: [
            ["RuneLuck", "x", 0.025, 0.35],
            ["RuneBulk", "x", 0.025, 0.35],
            ["Prism", "x", 0.002, 0.1],
            ["Coin", "x", 0.5],
            ["PrismRuneBulk", "x", 0.01, 2],
            ["TierLuck", "x", 0.05],
            ["TierBulk", "x", 0.01, 4],
            ["Coral", "x", 50],
          ],
        },
        "The Best": {
          boosts: [
            ["Coral", "x", 10, 100000],
            ["TierLuck", "x", 0.5, 500],
            ["Oof", "x", 0.5, 75],
            ["Yin", "x", 0.5],
            ["Yang", "x", 2],
            ["RuneLuck", "x", 0.375, 1.5],
            ["RuneBulk", "x", 0.15, 0.75],
            ["Coin", "x", 5, 500],
          ],
        },
        "Very Pro": {
          boosts: [
            ["Bubbles", "x", 0.2, 2],
            ["Coral", "x", 0.25, 2],
            ["Oof", "x", 0.2, 500],
            ["Sand", "x", 10, 500],
            ["Yin", "x", 0.05],
          ],
        },
      },
    },
    "Mini Noobinial": {
      rarities: {
        "Big Noob": {
          boosts: [
            ["Oof", "x", 0.02, 200],
            ["Yang", "x", 0.25, 1.25],
            ["Yin", "x", 0.1, 0.5],
            ["Chips", "x", 0.5, 1.5],
            ["AlienCash", "x", 0.4, 2],
            ["Knowledge", "x", 0.3, 1.5],
            ["ShovelDamage", "x", 1, 500],
            ["Sand", "x", 0.5],
          ],
        },
        "Biggest Noob of all time": {
          boosts: [
            ["Oof", "x", 0.1, 75],
            ["Coin", "x", 0.1],
            ["Coral", "x", 1, 50],
            ["TrashCash", "x", 10000, 500000],
            ["Sand", "x", 1],
            ["TierLuck", "x", 0.25, 250],
            ["RuneBulk", "x", 0.075, 1.5],
            ["RuneLuck", "x", 0.5, 7.5],
          ],
        },
        "Colossal Noob": {
          boosts: [
            ["Oof", "x", 0.05, 175],
            ["Coin", "x", 0.02],
            ["ShovelDamage", "x", 25, 10000],
            ["Coral", "x", 0.5, 25],
            ["Sand", "x", 0.5],
            ["TierLuck", "x", 0.1, 200],
            ["RuneBulk", "x", 0.05, 1],
            ["RuneLuck", "x", 0.125, 6.5],
          ],
        },
        "Giant Noob": {
          boosts: [
            ["Oof", "x", 0.05, 250],
            ["Coin", "x", 0.01],
            ["ShovelDamage", "x", 10, 5000],
            ["SeaPoints", "x", 0.1],
            ["Sand", "x", 1000],
            ["TierLuck", "x", 0.01, 35],
            ["Coral", "x", 1000],
          ],
        },
        "Huge Noob": {
          boosts: [
            ["Oof", "x", 0.05, 300],
            ["Yang", "x", 0.25, 2.5],
            ["Yin", "x", 0.05, 0.5],
            ["Coin", "x", 0.01],
            ["ShovelDamage", "x", 1, 75],
            ["Bubbles", "x", 0.1, 50],
            ["Sand", "x", 200],
            ["Coral", "x", 25, 25000],
          ],
        },
        "Mini Noob": {
          boosts: [
            ["Souls", "x", 0.5, 2],
            ["Sand", "x", 3, 15],
            ["RuneBulk", "x", 0.1, 0.1],
            ["Meat", "x", 1, 5],
            ["Oof", "x", 5, 90],
            ["Coin", "x", 0.01],
          ],
        },
        Noob: {
          boosts: [
            ["TierLuck", "x", 0.25, 1],
            ["Sand", "x", 0.02],
            ["RuneBulk", "x", 0.25, 0.25],
            ["Stars", "x", 0.5, 1],
            ["SpacePoints", "x", 0.25, 0.5],
            ["Planets", "x", 0.35, 1.75],
            ["Moon", "x", 0.4, 2],
            ["Oof", "x", 0.25, 15],
          ],
        },
        "The Ultimate Noob": {
          boosts: [
            ["Oof", "x", 10, 50],
            ["Coin", "x", 0.1],
            ["Sand", "x", 1000000000000000],
            ["TierBulk", "x", 0.01, 1],
            ["TierLuck", "x", 0.01],
            ["RuneBulk", "x", 0.1, 0.5],
            ["RuneLuck", "x", 0.05, 0.25],
            ["Prism", "x", 0.01, 0.05],
          ],
        },
        "The Worst": {
          boosts: [
            ["RuneBulk", "x", 0.025, 0.25],
            ["RuneLuck", "x", 0.025, 0.35],
            ["Oof", "x", 0.5, 5],
            ["Coin", "x", 0.1],
            ["Sand", "x", 1e24, 1e24],
            ["TierBulk", "x", 0.02, 2],
            ["TierLuck", "x", 0.05],
            ["Prism", "x", 0.01, 0.05],
          ],
        },
      },
    },
    Oni: {
      rarities: {
        Club: {
          boosts: [
            ["SpiritOrbs", "x", 0.75],
            ["ToriiSeals", "x", 3],
            ["DojoScrolls", "x", 0.25],
            ["Oof", "x", 7.5],
          ],
        },
        Demon: {
          boosts: [
            ["SpiritOrbs", "x", 2],
            ["DojoScrolls", "x", 0.5],
            ["SakuraPetals", "x", 0.35],
            ["Oof", "x", 15],
          ],
        },
        Fury: {
          boosts: [
            ["SpiritOrbs", "x", 1.4],
            ["Oof", "x", 12.5],
          ],
        },
        Horn: {
          boosts: [
            ["SpiritOrbs", "x", 4.5],
            ["Oof", "x", 5],
          ],
        },
        Inferno: {
          boosts: [
            ["ToriiSeals", "x", 100],
            ["DojoScrolls", "x", 5.9],
            ["OniDamage", "x", 0.05],
            ["SpiritOrbs", "x", 0.1],
            ["Oof", "x", 17.5],
          ],
        },
        Mask: {
          boosts: [
            ["SpiritOrbs", "x", 1],
            ["ToriiSeals", "x", 0.5],
            ["Oof", "x", 10],
          ],
        },
        "Oni King": {
          boosts: [
            ["ToriiSeals", "x", 1.5],
            ["DojoScrolls", "x", 0.3],
            ["DojoXPGain", "x", 0.25],
            ["SpiritOrbs", "x", 2.25],
            ["Oof", "x", 22.5],
          ],
        },
        "Oni Lord": {
          boosts: [
            ["ToriiSeals", "x", 1],
            ["DojoScrolls", "x", 0.5],
            ["SpiritOrbs", "x", 2],
            ["Oof", "x", 20],
          ],
        },
        "Oni Supreme": {
          boosts: [
            ["RuneBulk", "x", 0.5, 1.5],
            ["RuneLuck", "x", 0.2, 1],
            ["Prism", "x", 0.02, 0.3],
            ["TierLuck", "x", 0.5],
            ["SakuraPetals", "x", 50],
            ["ToriiSeals", "x", 22.5],
            ["DojoScrolls", "x", 10],
            ["SpiritOrbs", "x", 4.5],
          ],
        },
        "Oni of Darkness": {
          boosts: [
            ["SpiritOrbs", "x", 0.15],
            ["DojoXPGain", "x", 0.2],
            ["ToriiSeals", "x", 0.3],
            ["DojoScrolls", "x", 0.25],
            ["Oof", "x", 25],
            ["Prism", "x", 0.005, 0.05],
            ["TierBulk", "x", 0.01],
            ["RuneLuck", "x", 0.15, 0.75],
          ],
        },
        "Oni of Doom": {
          boosts: [
            ["Oof", "x", 27.5],
            ["Prism", "x", 0.01, 0.1],
            ["SpiritOrbs", "x", 0.3],
            ["DojoXPGain", "x", 0.35],
            ["ToriiSeals", "x", 0.45],
            ["DojoScrolls", "x", 0.4],
            ["SakuraPetals", "x", 0.5],
            ["TierBulk", "x", 0.02],
          ],
        },
      },
    },
    "Pro Hacker": {
      rarities: {
        Affine: {
          boosts: [
            ["Bread", "x", 0.35, 7],
            ["Coin", "x", 0.035],
            ["Wheat", "x", 0.35, 7],
            ["RuneLuck", "x", 0.03, 0.15],
          ],
        },
        "Brute Force": {
          boosts: [
            ["RuneBulk", "x", 0.08, 0.4],
            ["RuneLuck", "x", 0.05, 0.25],
            ["TierBulk", "x", 0.05, 0.5],
            ["TierLuck", "x", 0.25],
            ["Coin", "x", 0.5],
            ["Yang", "x", 0.2],
            ["Yin", "x", 0.2],
            ["Prism", "x", 0.01, 0.05],
          ],
        },
        Ceasar: {
          boosts: [
            ["HackPoints", "x", 0.2, 4],
            ["Coin", "x", 0.03],
            ["Wheat", "x", 0.2, 4],
            ["RuneLuck", "x", 0.025, 0.1],
          ],
        },
        Cryptography: {
          boosts: [
            ["HackPoints", "x", 1.2, 2.4],
            ["Wheat", "x", 0.7, 1.4],
            ["Yin", "x", 0.01],
          ],
        },
        "DDOS Attack": {
          boosts: [
            ["RuneBulk", "x", 0.1, 0.5],
            ["RuneLuck", "x", 0.07, 0.35],
            ["TierBulk", "x", 0.1, 1],
            ["TierLuck", "x", 0.5],
            ["Coin", "x", 2],
            ["Yang", "x", 0.5],
            ["Yin", "x", 0.5],
            ["Prism", "x", 0.01, 0.1],
          ],
        },
        Decryption: {
          boosts: [
            ["HackPoints", "x", 0.75, 1.5],
            ["Bread", "x", 1, 2],
            ["Coin", "x", 0.025],
            ["Wheat", "x", 0.35, 0.7],
          ],
        },
        Encryption: {
          boosts: [
            ["HackPoints", "x", 0.85, 1.7],
            ["Bread", "x", 0.65, 1.3],
            ["Wheat", "x", 1.1, 2.2],
            ["Yang", "x", 0.01],
          ],
        },
        Hill: {
          boosts: [
            ["HackPoints", "x", 0.5, 10],
            ["Coin", "x", 0.04],
            ["Bread", "x", 0.5, 10],
            ["RuneLuck", "x", 0.04, 0.2],
            ["TierLuck", "x", 0.02],
          ],
        },
        Network: {
          boosts: [
            ["HackPoints", "x", 0.6, 1.8],
            ["Wheat", "x", 2, 4],
            ["Bread", "x", 0.8, 1.6],
            ["Coin", "x", 0.01],
          ],
        },
        "SQL Injection": {
          boosts: [
            ["RuneBulk", "x", 0.150001, 0.75],
            ["RuneLuck", "x", 0.1, 0.5],
            ["TierBulk", "x", 0.2, 2],
            ["TierLuck", "x", 1],
            ["Coin", "x", 10],
            ["Yang", "x", 1],
            ["Yin", "x", 1],
            ["Prism", "x", 0.01, 0.15],
          ],
        },
        Security: {
          boosts: [
            ["HackPoints", "x", 0.4, 0.8],
            ["Wheat", "x", 0.8, 1.6],
            ["Bread", "x", 0.3, 0.9],
            ["Coin", "x", 0.015],
          ],
        },
        "Unstoppable Hacker": {
          boosts: [
            ["RuneBulk", "x", 0.25, 0.75],
            ["RuneLuck", "x", 0.05, 0.25],
            ["TierBulk", "x", 0.25, 2.5],
            ["TierLuck", "x", 1.5],
            ["Coin", "x", 20],
            ["Yang", "x", 1.5],
            ["Yin", "x", 1.5],
            ["Prism", "x", 0.015, 0.15],
          ],
        },
        WLAN: {
          boosts: [
            ["HackPoints", "x", 0.5, 10],
            ["Wheat", "x", 0.25, 3],
            ["Coin", "x", 0.02],
          ],
        },
      },
    },
    Pumpkin: {
      rarities: {
        "Black Cat": {
          boosts: [
            ["SpookyOof", "x", 0.75],
            ["Pumpkin", "x", 0.25],
          ],
        },
        Cobweb: {
          boosts: [
            ["SpookyOof", "x", 1],
            ["PumpkinXP", "x", 0.5],
            ["Pumpkin", "x", 1.25],
            ["Sweets", "x", 0.6],
            ["HalloweenRuneBulk", "x", 0.075, 0.75],
            ["HalloweenRuneLuck", "x", 0.075, 0.75],
          ],
        },
        Coffin: {
          boosts: [
            ["SpookyOof", "x", 4],
            ["Ghost", "x", 2],
            ["Pumpkin", "x", 0.75],
            ["CandyCorn", "x", 0.01, 0.5],
            ["HalloweenRuneBulk", "x", 0.6, 3],
            ["HalloweenRuneLuck", "x", 0.05, 0.5],
          ],
        },
        Coven: {
          boosts: [
            ["Sweets", "x", 0.5],
            ["PumpkinXP", "x", 3],
            ["HalloweenRuneBulk", "x", 0.03, 0.3],
            ["HalloweenRuneLuck", "x", 0.03, 0.3],
          ],
        },
        "Ghost Rider": {
          boosts: [
            ["SpookyOof", "x", 12.5],
            ["Ghost", "x", 10],
            ["Pumpkin", "x", 7.5],
            ["CandyCorn", "x", 0.05, 2],
            ["PumpkinXP", "x", 5],
            ["Sweets", "x", 2.5],
            ["HalloweenRuneBulk", "x", 2.5, 10],
            ["Prism", "x", 0.04, 0.2],
          ],
        },
        Graveyard: {
          boosts: [
            ["Sweets", "x", 0.5],
            ["Pumpkin", "x", 0.8],
            ["HalloweenRuneLuck", "x", 0.05, 0.25],
          ],
        },
        "Headless Horseman": {
          boosts: [
            ["SpookyOof", "x", 50],
            ["Ghost", "x", 50],
            ["Pumpkin", "x", 25],
            ["HalloweenRuneSpeed", "x", 0.01, 6.5],
            ["Sweets", "x", 100],
            ["CandyCorn", "x", 0.1, 1000],
            ["HalloweenRuneBulk", "x", 2.5, 17.5],
            ["HalloweenRuneLuck", "x", 0.02, 9],
          ],
        },
        Nightfall: {
          boosts: [
            ["SpookyOof", "x", 0.15],
            ["Ghost", "x", 0.5],
            ["Pumpkin", "x", 0.5],
          ],
        },
        Pumpkin: {
          boosts: [
            ["Sweets", "x", 0.25],
            ["HalloweenRuneLuck", "x", 0.05, 0.25],
          ],
        },
        Raven: {
          boosts: [
            ["Ghost", "x", 0.2, 6],
            ["Pumpkin", "x", 0.2],
          ],
        },
        Scarecrow: {
          boosts: [
            ["Ghost", "x", 0.6],
            ["PumpkinXP", "x", 1],
            ["Pumpkin", "x", 0.75],
            ["Sweets", "x", 0.8],
            ["HalloweenRuneBulk", "x", 0.2, 2],
            ["HalloweenRuneLuck", "x", 0.2, 2],
          ],
        },
        Tombstone: {
          boosts: [
            ["Sweets", "x", 0.2],
            ["Pumpkin", "x", 0.1],
            ["PumpkinXP", "x", 1],
            ["HalloweenRuneBulk", "+", 200, 1000],
          ],
        },
        "Witch Fire": {
          boosts: [
            ["SpookyOof", "x", 5],
            ["Ghost", "x", 4],
            ["Pumpkin", "x", 3],
            ["CandyCorn", "x", 0.02, 1],
            ["PumpkinXP", "x", 2],
            ["Sweets", "x", 1],
            ["HalloweenRuneBulk", "x", 0.8, 4],
            ["HalloweenRuneLuck", "x", 0.05, 1],
          ],
        },
      },
    },
    Sakura: {
      rarities: {
        Bloom: {
          boosts: [
            ["SakuraPetals", "x", 2],
            ["Oof", "x", 2.5],
            ["Authority", "x", 0.1],
          ],
        },
        Blossom: {
          boosts: [
            ["SakuraPetals", "x", 3],
            ["Oof", "x", 1.5],
            ["Glory", "x", 0.1],
          ],
        },
        Bud: {
          boosts: [
            ["SakuraPetals", "x", 5.5],
            ["Oof", "x", 1],
          ],
        },
        "Cherry Blossom": {
          boosts: [
            ["SakuraPetals", "x", 7.5],
            ["Oof", "x", 5],
            ["TierBulk", "x", 0.03],
          ],
        },
        "Cherry Spirit": {
          boosts: [
            ["SakuraPetals", "x", 10],
            ["Oof", "x", 4],
            ["Bacon", "x", 0.04],
          ],
        },
        "Divine Petals": {
          boosts: [
            ["SakuraPetals", "x", 25],
            ["Oof", "x", 10],
            ["RuneBulk", "x", 0.055],
            ["RuneLuck", "x", 0.015],
          ],
        },
        "Eternal Sakura": {
          boosts: [
            ["SakuraPetals", "x", 12.5],
            ["Oof", "x", 4.5],
            ["TierLuck", "x", 0.05],
          ],
        },
        Hanami: {
          boosts: [
            ["SakuraPetals", "x", 6.75],
            ["Oof", "x", 3],
            ["Egg", "x", 0.05],
          ],
        },
        Petal: {
          boosts: [
            ["SakuraPetals", "x", 0.65],
            ["Oof", "x", 2],
            ["Thunder", "x", 0.5],
          ],
        },
        "Spring Breeze": {
          boosts: [
            ["SakuraPetals", "x", 8],
            ["Oof", "x", 3.5],
            ["Milk", "x", 0.04],
          ],
        },
        "Untouchable Sakura": {
          boosts: [
            ["RuneBulk", "x", 0.25, 0.75],
            ["RuneLuck", "x", 0.1, 0.5],
            ["Prism", "x", 0.005, 0.15],
            ["TierLuck", "x", 0.1],
            ["SakuraPetals", "x", 2],
            ["ToriiSeals", "x", 1.25],
            ["DojoScrolls", "x", 0.75],
            ["SpiritOrbs", "x", 0.5],
          ],
        },
      },
    },
    Shard: {
      rarities: {
        AirShard: {
          boosts: [
            ["Oof", "x", 0.04],
            ["Gem", "x", 0.5, 14],
            ["Stars", "x", 2],
          ],
        },
        "Dragon Shard": {
          boosts: [
            ["Gem", "x", 5],
            ["TierLuck", "x", 0.5, 10],
            ["Knowledge", "x", 0.5],
            ["Oof", "x", 12.5, 250],
            ["Chips", "x", 0.5],
            ["AlienCash", "x", 2.5],
            ["RuneSpeed", "x", 0.01],
            ["RuneBulk", "x", 0.15, 0.75],
          ],
        },
        EarthShard: {
          boosts: [
            ["Coin", "x", 0.05],
            ["Oof", "x", 0.05],
            ["OresStats", "x", 0.9, 9],
            ["Stars", "x", 0.3],
            ["Sand", "x", 1000000000],
          ],
        },
        "Elemental Shard": {
          boosts: [
            ["Gem", "x", 2.5],
            ["TierLuck", "x", 0.05],
            ["Knowledge", "x", 0.2],
            ["PickaxeDamage", "x", 0.25, 5],
            ["Stars", "x", 2000],
            ["AlienCash", "x", 2],
            ["Planets", "x", 10],
            ["RuneBulk", "x", 0.1, 1],
          ],
        },
        FireShard: {
          boosts: [
            ["Gem", "x", 1, 9],
            ["Stars", "x", 0.4],
            ["Oof", "x", 0.07],
            ["Moon", "x", 0.05],
            ["Chips", "x", 3, 6],
          ],
        },
        "Galactic Shard": {
          boosts: [
            ["Gem", "x", 1],
            ["Prism", "x", 0.01, 0.05],
            ["PickaxeDamage", "x", 0.1, 0.5],
            ["Oof", "x", 1, 50],
            ["Stars", "x", 25],
            ["AlienCash", "x", 2],
            ["Planets", "x", 5],
            ["OresStats", "x", 0.1, 1],
          ],
        },
        IceShard: {
          boosts: [
            ["Gem", "x", 0.7, 14],
            ["Oof", "x", 0.09],
            ["OresStats", "x", 0.75, 3.75],
            ["Stars", "x", 0.35],
            ["RuneLuck", "x", 0.1, 0.5],
            ["PickaxeDamage", "x", 0.25, 0.25],
          ],
        },
        LightShard: {
          boosts: [
            ["PickaxeDamage", "x", 0.3, 1.5],
            ["Oof", "x", 0.15],
            ["Stars", "x", 0.75],
            ["Coin", "x", 0.05],
            ["Blackholes", "x", 0.05],
            ["OresStats", "x", 0.2, 2],
            ["HackPoints", "x", 0.5, 9],
          ],
        },
        MetalShard: {
          boosts: [
            ["OresStats", "x", 1, 4],
            ["Coin", "x", 0.1],
            ["Oof", "x", 0.1],
            ["Stars", "x", 0.75],
            ["RuneLuck", "x", 0.125, 0.5],
          ],
        },
        PoisonShard: {
          boosts: [
            ["Gem", "x", 2, 20],
            ["OresStats", "x", 0.2, 1],
            ["Stars", "x", 0.5],
            ["Planets", "x", 0.05],
            ["Oof", "x", 0.09],
          ],
        },
        ShadowShard: {
          boosts: [
            ["OresStats", "x", 0.25, 3],
            ["Oof", "x", 0.2],
            ["Stars", "x", 1.5],
            ["Gem", "x", 0.2, 1],
            ["Coin", "x", 0.2],
            ["RuneLuck", "x", 0.1],
            ["HackPoints", "x", 1, 15],
          ],
        },
        WaterShard: {
          boosts: [
            ["Gem", "x", 0.75, 15],
            ["OresStats", "x", 0.25, 2],
            ["Ice", "x", 1000000000],
            ["Oof", "x", 0.03],
          ],
        },
      },
    },
    Snow: {
      rarities: {
        Avalanche: {
          boosts: [
            ["Snow", "x", 0.75, 1],
            ["Jingles", "x", 5],
            ["ChristmasRuneLuck", "x", 0.1, 0.5],
            ["ChristmasRuneBulk", "+", 1, 5],
          ],
        },
        Drift: { boosts: [["Snow", "x", 0.25]] },
        Flake: { boosts: [["Snow", "x", 1]] },
        Frost: {
          boosts: [
            ["Jingles", "x", 1.5],
            ["Snow", "x", 0.22, 1.1],
            ["ChristmasRuneLuck", "x", 0.5, 2.5],
          ],
        },
        "Polar Vortex": {
          boosts: [
            ["Snow", "x", 0.05],
            ["Jingles", "x", 0.2],
            ["Gifts", "x", 0.75],
            ["ChristmasRuneBulk", "x", 0.5, 1.5],
            ["ChristmasRuneLuck", "x", 0.1, 0.5],
          ],
        },
      },
    },
    Snowy: {
      rarities: {
        Arctic: {
          boosts: [
            ["Oof", "x", 3],
            ["Water", "x", 0.5, 30],
            ["Planks", "x", 1, 50],
            ["Fire", "x", 100],
            ["RuneLuck", "x", 1, 2],
          ],
        },
        Blizzard: {
          boosts: [
            ["Water", "x", 0.4, 50],
            ["Ice", "x", 0.5, 80],
            ["Ash", "x", 0.15, 20],
            ["RuneBulk", "x", 0.1, 1],
          ],
        },
        Everfrost: {
          boosts: [
            ["Oof", "x", 100],
            ["Ice", "x", 3],
            ["Prism", "x", 0.1, 0.5],
            ["Gem", "x", 1],
            ["PickaxeDamage", "x", 0.675],
            ["RuneBulk", "x", 0.325, 4],
          ],
        },
        Frost: {
          boosts: [
            ["Oof", "x", 5],
            ["Ice", "x", 0.1, 15],
          ],
        },
        Glacier: {
          boosts: [
            ["Oof", "x", 10],
            ["Ice", "x", 0.5, 40],
            ["RuneSpeed", "x", 0.025, 0.5],
            ["RuneBulk", "x", 0.1, 1],
            ["RuneLuck", "x", 0.05, 0.75],
          ],
        },
        Hail: {
          boosts: [
            ["Water", "x", 0.5, 30],
            ["Ice", "x", 0.35, 30],
            ["Coin", "x", 0.25, 3],
          ],
        },
        Ice: {
          boosts: [
            ["Oof", "x", 7.5],
            ["Water", "x", 0.3, 20],
            ["Ice", "x", 0.2, 25],
            ["RuneLuck", "x", 0.05, 1],
          ],
        },
        Icebound: {
          boosts: [
            ["Oof", "x", 75],
            ["Ice", "x", 1],
            ["TierLuck", "x", 10],
            ["Gem", "x", 0.75],
            ["PickaxeDamage", "x", 0.5],
            ["RuneSpeed", "x", 0.125, 2],
          ],
        },
        Permafrost: {
          boosts: [
            ["Oof", "x", 15],
            ["Ice", "x", 0.75, 90],
            ["Wood", "x", 3, 100],
            ["Fire", "x", 10000],
            ["Ash", "x", 1, 50],
            ["RuneLuck", "x", 0.25, 4],
          ],
        },
        Snow: {
          boosts: [
            ["Oof", "x", 2],
            ["Water", "x", 0.15, 15],
          ],
        },
        Tundra: {
          boosts: [
            ["Oof", "x", 12.5],
            ["Wood", "x", 0.75, 80],
            ["Water", "x", 4, 4],
            ["Fire", "x", 10],
            ["Ash", "x", 0.25, 30],
            ["RuneSpeed", "x", 0.05, 0.5],
          ],
        },
        Whiteout: {
          boosts: [
            ["Oof", "x", 50],
            ["Ice", "x", 0.75],
            ["Wood", "x", 6],
            ["Gem", "x", 0.65],
            ["Ash", "x", 0.85],
            ["RuneBulk", "x", 0.25, 4],
          ],
        },
      },
    },
    Spooky: {
      rarities: {
        Banshee: {
          boosts: [
            ["SpookyOof", "x", 10],
            ["Ghost", "x", 10],
            ["Pumpkin", "x", 7.5],
            ["PumpkinXP", "x", 7.5],
            ["Sweets", "x", 25],
            ["CandyCorn", "x", 0.5, 3.5],
            ["HalloweenRuneBulk", "x", 1.5, 10.5],
            ["HalloweenRuneLuck", "x", 0.01, 2],
          ],
        },
        Creepy: { boosts: [["Ghost", "x", 0.2]] },
        Cursed: {
          boosts: [
            ["SpookyOof", "x", 0.8],
            ["Ghost", "x", 0.05],
            ["HalloweenRuneBulk", "+", 5, 25],
          ],
        },
        Ghastly: {
          boosts: [
            ["CandyCorn", "x", 0.2, 1],
            ["Ghost", "x", 2],
          ],
        },
        Haunted: { boosts: [["SpookyOof", "x", 0.25]] },
        Lich: {
          boosts: [
            ["SpookyOof", "x", 4],
            ["Ghost", "x", 3],
            ["Pumpkin", "x", 2],
            ["CandyCorn", "x", 0.01, 0.75],
            ["PumpkinXP", "x", 0.75],
            ["HalloweenRuneBulk", "x", 0.7001, 3.5],
            ["HalloweenRuneLuck", "x", 0.05, 0.75],
          ],
        },
        Necromancer: {
          boosts: [
            ["SpookyOof", "x", 5],
            ["Ghost", "x", 4],
            ["Pumpkin", "x", 3],
            ["CandyCorn", "x", 0.03, 1.5],
            ["PumpkinXP", "x", 2],
            ["Sweets", "x", 1],
            ["HalloweenRuneBulk", "x", 0.9, 4.5],
            ["HalloweenRuneLuck", "x", 0.05, 1.25],
          ],
        },
        Revenant: {
          boosts: [
            ["SpookyOof", "x", 3],
            ["Ghost", "x", 1],
            ["CandyCorn", "x", 0.01, 0.25],
            ["HalloweenRuneBulk", "x", 0.5, 2.5],
            ["HalloweenRuneLuck", "x", 0.05, 0.25],
          ],
        },
        Spectral: {
          boosts: [
            ["SpookyOof", "x", 1.5],
            ["CandyCorn", "x", 0.1, 0.3],
          ],
        },
        Spooky: {
          boosts: [
            ["SpookyOof", "x", 1.25],
            ["Ghost", "x", 0.75],
            ["HalloweenRuneBulk", "+", 25, 125],
            ["HalloweenRuneLuck", "x", 0.05, 0.5],
          ],
        },
        Treats: {
          boosts: [
            ["SpookyOof", "x", 0.5],
            ["Ghost", "x", 1],
            ["HalloweenRuneBulk", "+", 20, 100],
          ],
        },
        Wicked: {
          boosts: [
            ["HalloweenRuneLuck", "x", 0.1, 1],
            ["HalloweenRuneBulk", "+", 2, 10],
            ["SpookyOof", "x", 0.4],
          ],
        },
        Zombie: {
          boosts: [
            ["SpookyOof", "x", 0.75],
            ["Ghost", "x", 0.25],
            ["HalloweenRuneBulk", "+", 10, 50],
          ],
        },
      },
    },
    Starlight: {
      rarities: {
        Alien: {
          boosts: [
            ["Stars", "x", 1, 14],
            ["Planets", "x", 0.3, 4.5],
            ["Moon", "x", 0.15, 6],
            ["Oof", "x", 0.2],
          ],
        },
        "Chaotic Destruction": {
          boosts: [
            ["Stars", "x", 500],
            ["Oof", "x", 10],
            ["RuneBulk", "x", 0.1, 1],
            ["RuneLuck", "x", 0.25, 24],
            ["Chips", "x", 0.5, 9],
            ["AlienXP", "x", 2.5, 499],
            ["Planets", "x", 15],
            ["TierLuck", "x", 0.3, 30],
          ],
        },
        Dimensional: {
          boosts: [
            ["Moon", "x", 0.1, 6],
            ["Blackholes", "x", 0.15, 3],
            ["Planets", "x", 0.2, 3],
            ["Oof", "x", 0.15],
            ["TierLuck", "x", 0.1, 4.5],
          ],
        },
        "Galactic Chaos": {
          boosts: [
            ["Prism", "x", 0.01, 0.1],
            ["Blackholes", "x", 2],
            ["Oof", "x", 5],
            ["RuneBulk", "x", 0.25, 2],
            ["RuneLuck", "x", 0.02, 1],
            ["AlienXP", "x", 0.2, 9],
            ["Knowledge", "x", 0.2],
            ["TierLuck", "x", 0.1],
          ],
        },
        Gravity: {
          boosts: [
            ["Stars", "x", 0.75, 15],
            ["Blackholes", "x", 0.5, 29],
            ["Moon", "x", 0.35, 10.5],
            ["Oof", "x", 0.25],
            ["RuneLuck", "x", 0.05, 0.35],
          ],
        },
        Invasion: {
          boosts: [
            ["Stars", "x", 0.7, 24.5],
            ["Planets", "x", 0.25, 4],
            ["RuneLuck", "x", 0.05, 0.25],
            ["Oof", "x", 0.2],
          ],
        },
        Meteor: {
          boosts: [
            ["Stars", "x", 0.3],
            ["Oof", "x", 0.15],
            ["TierBulk", "x", 0.1, 1.5],
            ["AlienCash", "x", 0.5, 7],
            ["Blackholes", "x", 0.75, 3],
            ["RuneLuck", "x", 0.25, 2],
          ],
        },
        Moonlight: {
          boosts: [
            ["Stars", "x", 0.5, 4],
            ["Moon", "x", 0.2, 5],
            ["Oof", "x", 0.45],
          ],
        },
        Nebula: {
          boosts: [
            ["Stars", "x", 0.1],
            ["TierLuck", "x", 0.3, 6],
            ["RuneBulk", "x", 0.1, 0.5],
            ["RuneLuck", "x", 0.15, 0.75],
            ["AlienCash", "x", 3, 45],
            ["Oof", "x", 0.1],
          ],
        },
        Sunlight: {
          boosts: [
            ["Moon", "x", 0.25, 6.5],
            ["Planets", "x", 0.2, 6],
            ["Oof", "x", 0.25],
          ],
        },
        Supernova: {
          boosts: [
            ["AlienXP", "x", 0.5, 11.5],
            ["RuneSpeed", "x", 0.2, 3],
            ["Oof", "x", 3],
            ["Planets", "x", 3, 60],
            ["RuneBulk", "x", 0.01, 0.5],
            ["Prism", "x", 0.01, 0.05],
            ["AlienCash", "x", 0.5, 24],
            ["TierLuck", "x", 0.05],
          ],
        },
        Universe: {
          boosts: [
            ["Stars", "x", 2, 20],
            ["Planets", "x", 0.15, 2.25],
            ["Moon", "x", 0.2, 6],
            ["Oof", "x", 0.4],
          ],
        },
      },
    },
    Sunfire: {
      rarities: {
        Ashen: {
          boosts: [
            ["Souls", "x", 0.05, 2],
            ["Oof", "x", 0.2],
          ],
        },
        Cactus: {
          boosts: [
            ["Oof", "x", 0.6],
            ["Bones", "x", 0.4, 80],
            ["RuneLuck", "x", 0.05, 0.5],
          ],
        },
        "Desert Jewel": {
          boosts: [
            ["Souls", "x", 0.3, 5],
            ["Oof", "x", 2],
            ["RuneBulk", "x", 0.1, 0.5],
            ["TierLuck", "x", 0.1, 5],
          ],
        },
        Flare: {
          boosts: [
            ["Souls", "x", 0.2, 4],
            ["Oof", "x", 1.5],
            ["Bones", "x", 0.6, 24],
            ["RuneSpeed", "x", 0.02, 0.5],
          ],
        },
        Horus: {
          boosts: [
            ["Sand", "x", 1, 14],
            ["Souls", "x", 2],
            ["Oof", "x", 250000, 4000000],
            ["RuneBulk", "x", 0.2, 3],
            ["RuneSpeed", "x", 0.05, 1],
            ["RuneLuck", "x", 0.2, 1],
            ["TierLuck", "x", 0.5],
          ],
        },
        "Immortal Sun": {
          boosts: [
            ["Souls", "x", 0.1, 30],
            ["Oof", "x", 100],
            ["Bones", "x", 0.01],
            ["RuneBulk", "x", 0.02, 0.5],
            ["RuneLuck", "x", 0.02, 2.5],
          ],
        },
        Parched: {
          boosts: [
            ["Bones", "x", 0.15, 45],
            ["Oof", "x", 1],
          ],
        },
        Pharaoh: {
          boosts: [
            ["Sand", "x", 0.1, 4],
            ["Bones", "x", 0.2],
            ["Oof", "x", 2500, 75000],
            ["RuneBulk", "x", 0.25, 3],
            ["RuneSpeed", "x", 0.02, 0.5],
            ["Prism", "x", 0.01, 0.5],
            ["ShovelDamage", "x", 0.05, 1],
          ],
        },
        Scorch: {
          boosts: [
            ["Oof", "x", 0.75],
            ["Meat", "x", 0.6, 90],
            ["TierBulk", "x", 0.5, 99],
          ],
        },
        "Secrets Of Egypt": {
          boosts: [
            ["Souls", "x", 25],
            ["Sand", "x", 0.45, 9],
            ["RuneBulk", "x", 0.1, 1],
            ["RuneSpeed", "x", 0.05, 0.6],
            ["Oof", "x", 40, 600],
            ["TierLuck", "x", 0.2],
            ["TierBulk", "x", 0.1],
          ],
        },
        "Solar Titan": {
          boosts: [
            ["Souls", "x", 0.2, 40],
            ["Oof", "x", 4],
            ["TierBulk", "x", 0.05, 5],
            ["TierLuck", "x", 0.15, 15],
            ["RuneLuck", "x", 0.02, 2],
          ],
        },
        Spark: {
          boosts: [
            ["Oof", "x", 1.25],
            ["Meat", "x", 0.3, 60],
          ],
        },
      },
    },
    "Sunstorm Prism": {
      rarities: {
        Celestia: {
          boosts: [
            ["PrismRuneBulk", "x", 0.2, 4],
            ["Coin", "x", 0.5],
            ["Sand", "x", 0.05, 0.5],
            ["TierLuck", "x", 0.05],
            ["Souls", "x", 0.2, 50],
            ["FootballRuneBulk", "x", 0.02, 0.5],
            ["Oof", "x", 0.05],
          ],
        },
        Cinderfall: {
          boosts: [
            ["Oof", "x", 0.01],
            ["Fire", "x", 0.05],
          ],
        },
        Dawnshard: {
          boosts: [
            ["PrismRuneBulk", "x", 0.1, 4],
            ["Wheat", "x", 0.25],
            ["Bread", "x", 20],
          ],
        },
        Eternis: {
          boosts: [
            ["PrismRuneSpeed", "x", 0.25, 4],
            ["PrismRuneBulk", "+", 100, 3000],
            ["Oof", "x", 1.5, 45],
            ["Prism", "x", 0.005, 0.1],
            ["RuneBulk", "x", 0.05, 1.5],
            ["Sand", "x", 0.125, 3],
            ["Souls", "x", 2],
            ["FootballRuneBulk", "x", 0.1, 2.5],
          ],
        },
        Helios: {
          boosts: [
            ["PrismRuneLuck", "x", 0.4, 20],
            ["PrismRuneBulk", "+", 10, 1500],
            ["Meat", "x", 0.1, 25],
            ["Planks", "x", 0.2],
            ["Ash", "x", 0.3],
            ["ShovelDamage", "x", 0.05, 2],
          ],
        },
        Lumina: {
          boosts: [
            ["PrismRuneSpeed", "x", 0.1, 3],
            ["PrismRuneLuck", "x", 0.05, 10],
            ["Bread", "x", 10],
            ["Water", "x", 0.15],
          ],
        },
        Omnira: {
          boosts: [
            ["PrismRuneBulk", "x", 0.2, 3],
            ["PrismRuneLuck", "x", 0.5],
            ["Prism", "x", 0.01, 0.25],
            ["Oof", "x", 10, 70],
            ["Sand", "x", 0.175, 3.5],
            ["Souls", "x", 5],
            ["RuneBulk", "x", 0.05, 0.25],
            ["TierLuck", "x", 2],
          ],
        },
        Pyrestone: {
          boosts: [
            ["PrismRuneLuck", "x", 0.25, 9],
            ["Ice", "x", 0.25],
            ["Wood", "x", 5],
            ["Oof", "x", 0.02],
          ],
        },
        Shadowflare: {
          boosts: [
            ["PrismRuneLuck", "x", 0.2, 10],
            ["PrismRuneBulk", "+", 5, 1000],
            ["Cash", "x", 50],
            ["Wood", "x", 0.1],
          ],
        },
        Starforge: {
          boosts: [
            ["PrismRuneLuck", "x", 0.3, 75],
            ["PrismRuneBulk", "+", 20, 2000],
            ["Planks", "x", 2],
            ["Bones", "x", 0.05, 5],
            ["HackPoints", "x", 0.05, 4],
            ["Bread", "x", 50],
            ["Gem", "x", 0.1],
          ],
        },
      },
    },
    Super: {
      rarities: {
        Adept: {
          boosts: [
            ["Blaze", "x", 0.65],
            ["RuneBulk", "x", 0.125, 1.5],
          ],
        },
        Ascended: {
          boosts: [
            ["Fire", "x", 2],
            ["Cash", "x", 2.5],
            ["RuneLuck", "x", 0.15, 2],
            ["RuneSpeed", "x", 0.06, 0.5],
            ["RuneBulk", "+", 1, 3],
          ],
        },
        Champion: {
          boosts: [
            ["Oof", "x", 15],
            ["Fire", "x", 1],
            ["Cash", "x", 1.65],
            ["RuneSpeed", "x", 0.04, 0.5],
          ],
        },
        Eclipse: {
          boosts: [
            ["Oof", "x", 100],
            ["Fire", "x", 25],
            ["Prism", "x", 0.05, 0.25],
            ["RuneBulk", "x", 25, 100],
            ["Bread", "x", 5],
          ],
        },
        Elite: {
          boosts: [
            ["Rebirth", "x", 5],
            ["Cash", "x", 0.75],
            ["RuneSpeed", "x", 0.025, 0.5],
          ],
        },
        Initiate: {
          boosts: [
            ["Oof", "x", 1],
            ["Fire", "x", 0.5],
          ],
        },
        "Oblivion Sigil": {
          boosts: [
            ["Oof", "x", 100000],
            ["TierLuck", "x", 20],
            ["PrismRuneSpeed", "x", 0.25, 1.5],
            ["Prism", "x", 0.01],
            ["RuneSpeed", "x", 0.2],
            ["TierBulk", "x", 15],
            ["Wheat", "x", 3],
            ["Coin", "x", 0.25],
          ],
        },
        Omnipotent: {
          boosts: [
            ["Blaze", "x", 40],
            ["Fire", "x", 45],
            ["Cash", "x", 40],
            ["RuneLuck", "x", 0.5, 6],
            ["RuneBulk", "x", 1.5, 15],
          ],
        },
        Primordial: {
          boosts: [
            ["Oof", "x", 1000],
            ["Rebirth", "x", 500],
            ["Fire", "x", 100],
            ["TierLuck", "x", 2],
            ["PrismRuneSpeed", "x", 0.1, 2.5],
            ["TierBulk", "x", 0.5],
            ["Wheat", "x", 5],
            ["Bread", "x", 3],
          ],
        },
        Transcendent: {
          boosts: [
            ["Oof", "x", 30],
            ["Blaze", "x", 1],
            ["Cash", "x", 4],
            ["RuneLuck", "x", 0.3, 2],
            ["RuneBulk", "x", 0.5, 5],
            ["Coin", "x", 0.5, 3],
          ],
        },
        Universal: {
          boosts: [
            ["Oof", "x", 12],
            ["Fire", "x", 15],
            ["Cash", "x", 12],
            ["RuneLuck", "x", 0.5, 3.5],
            ["RuneBulk", "x", 1, 7.5],
            ["TierLuck", "x", 5, 50],
            ["Coin", "x", 0.65, 4.5],
          ],
        },
        Veteran: {
          boosts: [
            ["Oof", "x", 8.5],
            ["Fire", "x", 0.5],
            ["RuneLuck", "x", 0.083, 1.5],
          ],
        },
        Void: {
          boosts: [
            ["Oof", "x", 1000],
            ["Blaze", "x", 25],
            ["Cash", "x", 100],
            ["Prism", "x", 0.05, 0.35],
            ["RuneLuck", "x", 0.4, 2],
            ["RuneBulk", "x", 62.5, 1000],
            ["Bread", "x", 5],
          ],
        },
      },
    },
    Thanksgiving: {
      rarities: {
        Cornucopia: {
          boosts: [
            ["TurkeyOof", "x", 0.5],
            ["ThanksgivingRuneBulk", "+", 5, 35],
            ["ThanksgivingRuneLuck", "x", 0.25, 0.75],
          ],
        },
        Cranberry: {
          boosts: [
            ["Feathers", "x", 1.5],
            ["ThanksgivingRuneBulk", "+", 2, 14],
          ],
        },
        Gravy: {
          boosts: [
            ["ThanksgivingRuneBulk", "+", 5, 50],
            ["TurkeyOof", "x", 10],
            ["Feathers", "x", 3.5],
            ["TurkeyDamage", "x", 0.1, 2],
          ],
        },
        Harvest: { boosts: [["TurkeyOof", "x", 0.35]] },
        "Harvest King": {
          boosts: [
            ["TurkeyOof", "x", 5],
            ["TurkeyDamage", "x", 0.5],
            ["Feathers", "x", 1.5],
            ["Pies", "x", 0.05],
            ["ThanksgivingRuneBulk", "x", 1, 5],
            ["ThanksgivingRuneLuck", "x", 0.05, 0.25],
          ],
        },
        "Harvest Lord": {
          boosts: [
            ["TurkeyOof", "x", 25],
            ["TurkeyDamage", "x", 1.5],
            ["Feathers", "x", 10],
            ["Pies", "x", 0.35],
            ["ThanksgivingRuneBulk", "x", 1.5, 7.5],
            ["ThanksgivingRuneLuck", "x", 0.15, 0.75],
            ["Glory", "x", 0.05, 0.5],
            ["Oof", "x", 0.05, 0.75],
          ],
        },
        Maple: {
          boosts: [
            ["TurkeyOof", "x", 7],
            ["Feathers", "x", 1.75],
            ["TurkeyDamage", "x", 0.25, 1],
            ["ThanksgivingRuneBulk", "+", 10, 100],
          ],
        },
        Pilgrim: {
          boosts: [
            ["TurkeyOof", "x", 12],
            ["Feathers", "x", 1.25],
            ["ThanksgivingRuneBulk", "+", 10, 100],
          ],
        },
      },
    },
    Torii: {
      rarities: {
        Destiny: {
          boosts: [
            ["SakuraPetals", "x", 5.9],
            ["Oof", "x", 2.25],
          ],
        },
        "Divine Gate": {
          boosts: [
            ["ToriiSeals", "x", 0.69],
            ["SakuraPetals", "x", 1.69],
            ["Oof", "x", 1.75],
          ],
        },
        "Divine Gates": {
          boosts: [
            ["RuneBulk", "x", 0.35, 1.05],
            ["RuneLuck", "x", 0.12, 0.6],
            ["Prism", "x", 0.0075, 0.2],
            ["TierLuck", "x", 0.2],
            ["SakuraPetals", "x", 6],
            ["ToriiSeals", "x", 3],
            ["DojoScrolls", "x", 1.5],
            ["SpiritOrbs", "x", 1],
          ],
        },
        Gate: {
          boosts: [
            ["SakuraPetals", "x", 6.5],
            ["Oof", "x", 0.25],
          ],
        },
        Kami: {
          boosts: [
            ["SakuraPetals", "x", 2.75],
            ["ToriiSeals", "x", 2.25],
            ["Oof", "x", 1.5],
          ],
        },
        Lantern: {
          boosts: [
            ["SakuraPetals", "x", 2],
            ["ToriiSeals", "x", 0.2],
            ["Oof", "x", 0.75],
          ],
        },
        Offering: {
          boosts: [
            ["SakuraPetals", "x", 3],
            ["Oof", "x", 1],
          ],
        },
        "Sacred Rope": {
          boosts: [
            ["ToriiSeals", "x", 0.1],
            ["SakuraPetals", "x", 1.25],
            ["Oof", "x", 1.25],
          ],
        },
        Shrine: {
          boosts: [
            ["ToriiSeals", "x", 3.5],
            ["Oof", "x", 0.5],
          ],
        },
        "The True Path": {
          boosts: [
            ["SakuraPetals", "x", 1.5],
            ["ToriiSeals", "x", 0.1],
            ["Oof", "x", 2.5],
            ["Prism", "x", 0.001],
          ],
        },
        "Torii Lord": {
          boosts: [
            ["SakuraPetals", "x", 2],
            ["ToriiSeals", "x", 0.2],
            ["Oof", "x", 2],
          ],
        },
      },
    },
    Turkey: {
      rarities: {
        Drumstick: {
          boosts: [
            ["Pies", "x", 0.5, 2],
            ["Feathers", "x", 2.25],
          ],
        },
        "Eternal Feast": {
          boosts: [
            ["Feathers", "x", 2],
            ["TurkeyDamage", "x", 0.5],
            ["TurkeyOof", "x", 1],
          ],
        },
        Gobbler: {
          boosts: [
            ["TurkeyOof", "x", 1.2],
            ["Pies", "x", 0.75, 1.5],
          ],
        },
        Gratitude: {
          boosts: [
            ["TurkeyOof", "x", 50],
            ["TurkeyDamage", "x", 2.5],
            ["Feathers", "x", 15],
            ["Pies", "x", 0.5],
            ["ThanksgivingRuneBulk", "x", 2, 14],
            ["ThanksgivingRuneLuck", "x", 0.2, 1],
            ["Prism", "x", 0.01, 0.05],
            ["RuneBulk", "x", 0.025, 0.2],
          ],
        },
        "Harvest Crown": {
          boosts: [
            ["Feathers", "x", 3.5],
            ["TurkeyDamage", "x", 0.5, 5],
            ["TurkeyOof", "x", 2.5],
            ["ThanksgivingRuneBulk", "+", 35, 350],
          ],
        },
        Roasted: {
          boosts: [
            ["TurkeyDamage", "x", 0.35, 3.5],
            ["ThanksgivingRuneBulk", "+", 15, 150],
            ["Pies", "x", 0.1],
          ],
        },
        Thanksgiving: {
          boosts: [
            ["TurkeyOof", "x", 10],
            ["TurkeyDamage", "x", 1],
            ["Feathers", "x", 5],
            ["Pies", "x", 0.2],
            ["ThanksgivingRuneBulk", "x", 1.25, 6.25],
            ["ThanksgivingRuneLuck", "x", 0.1, 0.5],
          ],
        },
        Turkey: {
          boosts: [
            ["Feathers", "x", 1.1],
            ["TurkeyDamage", "x", 0.2, 2],
          ],
        },
        "Turkey Lord": {
          boosts: [
            ["Feathers", "x", 0.6],
            ["ThanksgivingRuneBulk", "+", 20, 200],
            ["TurkeyOof", "x", 0.5],
          ],
        },
        Wishbone: {
          boosts: [
            ["Feathers", "x", 2],
            ["TurkeyOof", "x", 6],
          ],
        },
      },
    },
    Underwater: {
      rarities: {
        Bubbles: { boosts: [["Bubbles", "x", 0.08, 8]] },
        "Deep Sea": { boosts: [["Bubbles", "x", 1, 250]] },
        "Infinite Flood": {
          boosts: [
            ["Oof", "x", 25, 5000],
            ["Coin", "x", 2],
            ["Bubbles", "x", 2],
            ["Coral", "x", 3],
            ["TierLuck", "x", 2.5, 450],
            ["TierBulk", "x", 0.05, 2.5],
            ["RuneBulk", "x", 0.05, 0.35],
            ["Prism", "x", 0.025, 0.25],
          ],
        },
        Lake: { boosts: [["Coral", "x", 0.05, 5]] },
        Ocean: { boosts: [["Bubbles", "x", 0.5, 100]] },
        Pond: { boosts: [["Air", "x", 0.05, 5]] },
        Pool: {
          boosts: [
            ["Air", "x", 0.1, 10],
            ["Coral", "x", 0.1, 10],
          ],
        },
        River: { boosts: [["Bubbles", "x", 0.15, 15]] },
        Sea: { boosts: [["Bubbles", "x", 0.25, 25]] },
        "Tidal Wave": {
          boosts: [
            ["Oof", "x", 10],
            ["Bubbles", "x", 5],
            ["Air", "x", 2],
            ["Coral", "x", 2],
            ["Yin", "x", 5, 999],
            ["RuneLuck", "x", 0.25, 4],
            ["RuneBulk", "x", 1.8, 9],
            ["Prism", "x", 0.002, 0.02],
          ],
        },
        Tsunami: {
          boosts: [
            ["Oof", "x", 25],
            ["Bubbles", "x", 15],
            ["Air", "x", 5],
            ["Coral", "x", 5],
            ["Yin", "x", 10],
            ["Yang", "x", 10],
            ["RuneBulk", "x", 0.4, 4],
            ["Prism", "x", 0.004, 0.04],
          ],
        },
        Water: { boosts: [["Bubbles", "x", 0.05, 5]] },
      },
    },
    Winter: {
      rarities: {
        "Absolute Zero": {
          boosts: [
            ["Water", "x", 12.5],
            ["Ice", "x", 5],
            ["Wood", "x", 0.9],
            ["Planks", "x", 2.25],
            ["Ash", "x", 25],
            ["TierLuck", "x", 0.3],
            ["RuneLuck", "x", 0.05, 0.25],
            ["RuneBulk", "x", 0.15, 0.6],
          ],
        },
        Cold: {
          boosts: [
            ["Oof", "x", 0.75],
            ["Ice", "x", 5],
            ["Water", "x", 1.25],
          ],
        },
        Freezing: {
          boosts: [
            ["Oof", "x", 1],
            ["Water", "x", 15],
            ["Ice", "x", 0.2],
          ],
        },
        Frostwave: {
          boosts: [
            ["Water", "x", 9],
            ["Ice", "x", 4],
            ["Wood", "x", 0.75],
            ["Planks", "x", 1.75],
            ["Ash", "x", 20],
            ["TierLuck", "x", 0.25],
            ["RuneLuck", "x", 0.04, 0.4],
            ["RuneBulk", "x", 0.1, 0.5],
          ],
        },
        Frozen: {
          boosts: [
            ["Oof", "x", 1.25],
            ["Ice", "x", 3],
          ],
        },
        "Frozen Water": {
          boosts: [
            ["Oof", "x", 2.5],
            ["Ice", "x", 4],
            ["Water", "x", 4],
          ],
        },
        "Ice Age": {
          boosts: [
            ["Oof", "x", 2],
            ["Water", "x", 6.5],
            ["Ice", "x", 2.4],
          ],
        },
        Icey: {
          boosts: [
            ["Oof", "x", 0.25],
            ["Water", "x", 11.5],
          ],
        },
        Snowflake: {
          boosts: [
            ["Oof", "x", 0.5],
            ["Water", "x", 8],
            ["Ice", "x", 1.5],
          ],
        },
        Snowman: {
          boosts: [
            ["Oof", "x", 1.75],
            ["Ice", "x", 1.85],
            ["Water", "x", 10.5],
          ],
        },
        "The North": {
          boosts: [
            ["Oof", "x", 1.5],
            ["Water", "x", 1.75],
            ["Ice", "x", 2],
          ],
        },
        "Winter Wonder": {
          boosts: [
            ["Oof", "x", 3],
            ["Water", "x", 0.15, 15],
            ["Ice", "x", 0.15, 15],
            ["TierBulk", "x", 0.02],
            ["RuneBulk", "x", 0.01, 0.16],
            ["RuneLuck", "x", 0.01, 0.16],
          ],
        },
      },
    },
    Witch: {
      rarities: {
        Broomstick: {
          boosts: [
            ["Pumpkin", "x", 0.75],
            ["PumpkinXP", "x", 3],
            ["Sweets", "x", 0.25],
            ["DarkMagic", "x", 0.5],
          ],
        },
        Cauldron: {
          boosts: [
            ["Ghost", "x", 0.25],
            ["SpookyOof", "x", 0.3],
            ["DarkMagic", "x", 0.7],
          ],
        },
        Covenmist: {
          boosts: [
            ["Spells", "x", 1.5],
            ["SpookyOof", "x", 2],
            ["SpellLuck", "x", 0.2],
            ["SpellBulk", "x", 0.05],
            ["Sweets", "x", 10],
            ["Pumpkin", "x", 7.5],
            ["DarkMagic", "x", 1],
            ["HalloweenRuneBulk", "+", 15000, 90000],
          ],
        },
        Crow: {
          boosts: [
            ["Ghost", "x", 0.5],
            ["SpookyOof", "x", 0.2],
            ["Pumpkin", "x", 0.75],
            ["PumpkinXP", "x", 0.5],
            ["Sweets", "x", 0.25],
            ["DarkMagic", "x", 0.15],
          ],
        },
        Eldritch: {
          boosts: [
            ["CandyCorn", "x", 0.5, 500],
            ["HalloweenRuneSpeed", "x", 0.05, 4],
            ["ItemGeneratorAmount", "x", 0.05],
            ["SpellBulk", "x", 1, 1],
            ["SpellLuck", "x", 10],
            ["Spells", "x", 100],
            ["DarkMagic", "x", 200],
            ["HalloweenRuneBulk", "x", 3.5, 35],
          ],
        },
        Hagshadow: {
          boosts: [
            ["CandyCorn", "x", 0.75, 5.25],
            ["SpookyOof", "x", 15],
            ["Eyeballs", "x", 0.05],
            ["SpellBulk", "x", 0.1, 10],
            ["SpellLuck", "x", 0.5],
            ["Spells", "x", 3],
            ["DarkMagic", "x", 1.5],
            ["HalloweenRuneBulk", "x", 1, 7],
          ],
        },
        "Hex Dust": {
          boosts: [
            ["Ghost", "x", 0.5],
            ["Pumpkin", "x", 0.25],
            ["Eyeballs", "x", 1],
            ["HalloweenRuneBulk", "+", 1000, 5000],
          ],
        },
        Moonhex: {
          boosts: [
            ["Ghost", "x", 1.25],
            ["SpookyOof", "x", 1],
            ["Pumpkin", "x", 0.75],
            ["PumpkinXP", "x", 0.5],
            ["Sweets", "x", 0.25],
            ["DarkMagic", "x", 0.1],
          ],
        },
        Nightbrew: {
          boosts: [
            ["SpookyOof", "x", 0.4],
            ["PumpkinXP", "x", 0.5],
            ["Sweets", "x", 1],
            ["DarkMagic", "x", 0.7],
          ],
        },
        "Spell Book": {
          boosts: [
            ["Spells", "x", 1],
            ["SpookyOof", "x", 1],
            ["SpellLuck", "x", 0.1],
            ["SpellBulk", "x", 0.02],
            ["Sweets", "x", 5],
            ["Pumpkin", "x", 5],
            ["DarkMagic", "x", 0.5],
            ["HalloweenRuneBulk", "+", 10000, 60000],
          ],
        },
        Spellbound: {
          boosts: [
            ["Ghost", "x", 1.25],
            ["SpookyOof", "x", 1],
            ["Pumpkin", "x", 0.75],
            ["PumpkinXP", "x", 1.5],
            ["Sweets", "x", 0.45],
            ["DarkMagic", "x", 0.35],
            ["Eyeballs", "x", 0.75],
            ["HalloweenRuneBulk", "+", 5000, 30000],
          ],
        },
        Witchbane: {
          boosts: [
            ["CandyCorn", "x", 0.5, 3.5],
            ["SpookyOof", "x", 50],
            ["ItemGeneratorAmount", "x", 0.01],
            ["SpellBulk", "x", 0.5, 5],
            ["SpellLuck", "x", 5],
            ["Spells", "x", 10],
            ["DarkMagic", "x", 20],
            ["HalloweenRuneBulk", "x", 2, 14],
          ],
        },
      },
    },
    Zeus: {
      rarities: {
        Bolt: {
          boosts: [
            ["Oof", "x", 1, 1000],
            ["Coin", "x", 0.01],
            ["Glory", "x", 2, 4],
            ["Thunder", "x", 5, 10],
            ["Radiance", "x", 10, 30],
            ["Starlight", "x", 5, 10],
            ["TierLuck", "x", 0.001, 1],
          ],
        },
        Charge: {
          boosts: [
            ["Oof", "x", 5, 5000],
            ["Coin", "x", 0.05],
            ["Authority", "x", 0.01, 0.35],
            ["Thunder", "x", 3, 6],
            ["Glory", "x", 3, 6],
            ["TierLuck", "x", 0.05, 3],
          ],
        },
        Cloud: {
          boosts: [
            ["Oof", "x", 2, 2000],
            ["Coin", "x", 0.02],
            ["Burden", "x", 3, 6],
            ["Thunder", "x", 7, 14],
            ["TierLuck", "x", 0.005, 2],
            ["Bones", "x", 1000000000000, 1000000000000],
            ["Gem", "x", 1000000000000, 1000000000000],
          ],
        },
        "Eternal Thunder": {
          boosts: [
            ["Oof", "x", 20, 20000],
            ["TierLuck", "x", 2.5, 10000],
            ["TierBulk", "x", 0.25, 5],
            ["Prism", "x", 0.035, 0.35],
            ["RuneLuck", "x", 0.1, 0.5],
            ["RuneBulk", "x", 0.2, 1],
            ["Thunder", "x", 1, 20],
            ["Authority", "x", 0.25, 5],
          ],
        },
        "Godlike Lightning": {
          boosts: [
            ["Oof", "x", 10, 100],
            ["TierLuck", "x", 2, 10000],
            ["TierBulk", "x", 0.5, 9],
            ["Prism", "x", 0.02, 0.1],
            ["RuneLuck", "x", 0.2, 1],
            ["RuneBulk", "x", 0.25, 1],
            ["Thunder", "x", 2, 18],
            ["Authority", "x", 1, 9],
          ],
        },
        Olympian: {
          boosts: [
            ["Oof", "x", 9, 9000],
            ["Coin", "x", 0.1],
            ["Glory", "x", 0.2, 10],
            ["Starlight", "x", 0.2, 10],
            ["Thunder", "x", 0.2, 10],
            ["Authority", "x", 0.01, 1.5],
            ["RuneLuck", "x", 0.02, 0.2],
            ["RuneBulk", "x", 0.02, 0.2],
          ],
        },
        Skyking: {
          boosts: [
            ["Oof", "x", 8, 8000],
            ["Coin", "x", 0.08],
            ["Thunder", "x", 0.1, 7.5],
            ["Radiance", "x", 0.1, 7.5],
            ["Burden", "x", 0.1, 7.5],
            ["Authority", "x", 0.01, 2],
            ["RuneLuck", "x", 0.025, 0.25],
          ],
        },
        Storm: {
          boosts: [
            ["Oof", "x", 3, 3000],
            ["Coin", "x", 0.03],
            ["Burden", "x", 1, 2],
            ["Thunder", "x", 2, 2],
            ["Starlight", "x", 1.25, 2.5],
            ["TierLuck", "x", 0.01, 3],
          ],
        },
        Strike: {
          boosts: [
            ["Oof", "x", 6, 6000],
            ["Coin", "x", 0.06],
            ["Thunder", "x", 4, 8],
            ["Glory", "x", 0.5, 1.5],
            ["Burden", "x", 10, 20],
          ],
        },
        Tempest: {
          boosts: [
            ["Oof", "x", 7, 7000],
            ["Coin", "x", 0.07],
            ["Thunder", "x", 0.05, 5],
            ["Radiance", "x", 20, 40],
            ["Burden", "x", 3, 6],
            ["RuneLuck", "x", 0.02, 0.1],
            ["Prism", "x", 0.01, 0.05],
            ["Authority", "x", 0.01, 2.5],
          ],
        },
        Thunder: {
          boosts: [
            ["Oof", "x", 4, 4000],
            ["Coin", "x", 0.04],
            ["Thunder", "x", 2, 4],
            ["Burden", "x", 1, 2],
            ["TierLuck", "x", 0.01, 3],
            ["Authority", "x", 0.05, 0.25],
          ],
        },
        "Thunder Lord": {
          boosts: [
            ["Oof", "x", 10, 10000],
            ["TierLuck", "x", 2, 10000],
            ["TierBulk", "x", 0.1, 2],
            ["Prism", "x", 0.03, 0.3],
            ["RuneLuck", "x", 0.05, 0.5],
            ["RuneBulk", "x", 0.05, 0.5],
            ["Thunder", "x", 0.5, 10],
            ["Authority", "x", 0.1, 2],
          ],
        },
      },
    },
  },
};
