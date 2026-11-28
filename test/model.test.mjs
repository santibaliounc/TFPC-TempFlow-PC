import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gpuProfiles, estimateGpu } from '../app/gpu-profiles.mjs';
import { fresh, solve, workloadFor } from '../app/model.mjs';
import { games, gameFps, memoryProfile } from '../app/performance.mjs';

test('every GPU profile yields finite temperatures and two positive FPS estimates', () => {
  for (const [id, profile] of Object.entries(gpuProfiles)) {
    const state = { ...fresh(), ...workloadFor('game', id), gpuModel: id, hotspotDelta: profile.hotspotDelta };
    const result = solve(state);
    assert.ok(Number.isFinite(result.gpu), id);
    assert.equal(Boolean(result.hotspot), id.startsWith('rx'), id);
    for (const game of games) {
      const fps = gameFps(game, id);
      assert.ok(fps.fps1080 > 0 && fps.fps1440 > 0, `${id}: ${game.name}`);
    }
  }
});

test('GPU cooling responds to intake air and fan speed with RTX hotspot calibration', () => {
  const profile = gpuProfiles.rtx5060ti16;
  const baseline = estimateGpu(profile, 24, profile.power, 65, 'axial');
  assert.equal(baseline.hotspot, null);
  assert.ok(estimateGpu(profile, 30, profile.power, 65, 'axial').general > baseline.general);
  assert.ok(estimateGpu(profile, 24, profile.power, 90, 'axial').general < baseline.general);
  const calibrated = estimateGpu(profile, 24, profile.power, 65, 'axial', 21);
  assert.equal(calibrated.hotspot.expected - calibrated.general, 21);
});

test('dual-channel DDR4 changes the CPU-limited Counter-Strike 2 estimate', () => {
  assert.equal(memoryProfile().total, 32);
  const cpuBound = games.find(game => game.name === 'Counter-Strike 2');
  const single = gameFps(cpuBound, 'rtx5060ti16', { ramModules: 1 });
  const dual = gameFps(cpuBound, 'rtx5060ti16');
  assert.ok(single.fps1080 < dual.fps1080);
});

test('AIO fan direction changes heat inside the case and a faster radiator fan lowers CPU temperature', () => {
  const exhaust = fresh();
  exhaust.coolingType = 'aio';
  exhaust.fans[4].dir = exhaust.fans[5].dir = 'out';
  const slow = structuredClone(exhaust);
  slow.fans[4].speed = slow.fans[5].speed = 20;
  assert.ok(solve(exhaust).cpu < solve(slow).cpu);

  const front = fresh();
  front.coolingType = 'aio';
  front.aioProfile = 'front280';
  const intake = solve(front);
  front.fans[0].dir = front.fans[2].dir = 'out';
  const frontExhaust = solve(front);
  assert.ok(intake.air > frontExhaust.air);
  assert.deepEqual(intake.caseFans.filter(fan => fan.onRadiator).map(fan => fan.spec.size), [140, 140]);
});

test('part compatibility identifies socket, memory and radiator mounting mismatches', async () => {
  const { compatibility } = await import('../app/hardware.mjs');
  const { radiatorFor } = await import('../app/model.mjs');
  const s = {...fresh(), cpuModel:'r7600', coolingType:'aio', aioProfile:'top280'};
  const errors = () => compatibility(s,radiatorFor(s)).filter(check => check.status==='error').map(check=>check.label);
  assert.deepEqual(errors(), ['Motherboard y procesador','Memoria','Radiador']);
  Object.assign(s,{caseModel:'airflow4000',boardModel:'b650mp',ramModel:'fury5'});
  assert.deepEqual(errors(), []);
});

test('the selected case and drive change the physical and thermal model', async () => {
  const { makeFans } = await import('../app/model.mjs');
  const base = fresh();
  const larger = {...base,caseModel:'airflow4000'};
  larger.fans = makeFans('stock',larger);
  const before = solve(larger);
  assert.equal(before.layout.chassis.depth,453);
  assert.notEqual(before.inflow,solve(base).inflow);
  const withDrive = solve({...larger,driveModel:'pro'});
  assert.equal(withDrive.layout.driveShape.length,80);
  assert.ok(withDrive.air > before.air);
});
