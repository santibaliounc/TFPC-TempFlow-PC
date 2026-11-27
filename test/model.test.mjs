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
