// rubiks-cube-solver-01-run-20261129 entry: Herbert Kociemba's two-phase algorithm as cubejs 1.3.2
// implements it (twophase.mjs, cube.mjs; MIT, see NOTICE and LICENSE). The search is tuned, not rewritten:
// the scramble is 16-18 moves, so a solution of at most 22 moves always exists and is found quickly
// (the safety call below), and a FIXED node budget then shortens it within that bound. Deterministic:
// the search counts nodes, never the clock; no Date.now(), no Math.random(), no wall-clock stop.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_LENGTH = 22;
const NODES_PER_CUBE = 30_000_000;

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const safety = solve(cube, { maxLength: MAX_LENGTH, first: true });
  const best = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_CUBE, first: false });
  const solves = (moves) => Array.isArray(moves) && cube.clone().apply(moves).isSolved();
  const moves = solves(best.moves) ? best.moves : solves(safety.moves) ? safety.moves : null;
  if (moves === null) throw new Error(`${id}: no verified solution`);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
