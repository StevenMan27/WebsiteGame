export interface PirateEncounter {
  name: string;
  hp: number;
  maxHp: number;
  atk: number;
  reward: number;
  log: string;
}

export function spawnPirate(danger: number): PirateEncounter {
  const names = ['Perompak Debu', 'Korsair Merah', 'Pemburu Void', 'Kapten Nebula', 'Armada Hitam'];
  const name = names[Math.min(names.length - 1, Math.max(0, danger - 1))] ?? 'Perompak Debu';
  const maxHp = 28 + danger * 24;
  return {
    name,
    hp: maxHp,
    maxHp,
    atk: 6 + danger * 5,
    reward: 90 + danger * 75,
    log: `${name} mencegat jalur warp!`,
  };
}

export function resolvePirateRound(
  pirate: PirateEncounter,
  playerHull: number,
  playerMaxHull: number,
  playerAtk: number,
  action: 'fire' | 'repair' | 'flee',
): {
  nextPirate: PirateEncounter;
  nextHull: number;
  outcome: 'continue' | 'win' | 'fled' | 'towed';
} {
  if (action === 'flee') {
    const fleeOk = Math.random() < 0.62;
    if (fleeOk) {
      return {
        nextPirate: { ...pirate, log: 'Berhasil kabur ke sistem tujuan!' },
        nextHull: playerHull,
        outcome: 'fled',
      };
    }
    const dmg = Math.max(4, Math.round(pirate.atk * 0.8));
    const hull = Math.max(1, playerHull - dmg);
    return {
      nextPirate: { ...pirate, log: `Gagal kabur! Lambung terkena -${dmg}.` },
      nextHull: hull,
      outcome: hull <= 1 ? 'towed' : 'continue',
    };
  }

  let nextHp = pirate.hp;
  let nextHull = playerHull;
  let msg = '';

  if (action === 'fire') {
    const pDmg = Math.max(6, Math.round(playerAtk * (0.9 + Math.random() * 0.25)));
    nextHp = Math.max(0, nextHp - pDmg);
    msg = `Tembakan mengenai ${pirate.name} (-${pDmg}).`;
    if (nextHp <= 0) {
      return {
        nextPirate: { ...pirate, hp: 0, log: `${pirate.name} dilumpuhkan! +${pirate.reward} Kredit.` },
        nextHull,
        outcome: 'win',
      };
    }
  } else {
    const fix = Math.round(playerMaxHull * 0.22);
    nextHull = Math.min(playerMaxHull, nextHull + fix);
    msg = `Perisai & perbaikan darurat (+${fix} Hull).`;
  }

  const eDmg = Math.max(3, Math.round(pirate.atk * (0.85 + Math.random() * 0.3) * (action === 'repair' ? 0.65 : 1)));
  nextHull = Math.max(0, nextHull - eDmg);
  if (nextHull <= 0) {
    return {
      nextPirate: { ...pirate, hp: nextHp, log: 'Lambung kritis! Derek darurat menarikmu ke stasiun terdekat.' },
      nextHull: Math.max(15, Math.round(playerMaxHull * 0.45)),
      outcome: 'towed',
    };
  }

  return {
    nextPirate: { ...pirate, hp: nextHp, log: `${msg} Balasan -${eDmg} Hull.` },
    nextHull,
    outcome: 'continue',
  };
}
