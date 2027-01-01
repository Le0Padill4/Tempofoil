import assert from "node:assert/strict";
import { predict, signal, LOSS_FEATURES } from "../../src/domain/rating-quality.ts";
const average = (a) => a.reduce((s, n) => s + n, 0) / a.length;
const percentile = (a, p) => a.slice().sort((a, b) => a - b)[Math.floor(p * (a.length - 1))];
const median = (a) => percentile(a, 0.5);
const round = (x) => Math.round(x * 100) / 100;
const fixed = (x) => Number(x.toFixed(8));

// Ridge on standardized features, with projected updates: additional losses
// may never reward a player. Calibration and test labels stay out of the fit.
function fitQuality(rows, losses = LOSS_FEATURES) {
  const y = average(rows.map((r) => r.rating));
  const center = rows[0].features.map((_, i) => average(rows.map((r) => r.features[i])));
  const scale = center.map((c, i) => Math.sqrt(average(rows.map((r) => (r.features[i] - c) ** 2))) || 1);
  const input = rows.map((r) => r.features.map((x, i) => (x - center[i]) / scale[i]));
  const gram = center.map((_, i) => center.map((_, j) => average(input.map((x) => x[i] * x[j]))));
  const xy = center.map((_, i) => average(input.map((x, k) => x[i] * (rows[k].rating - y))));
  const b = center.map(() => 0);
  for (let step = 0; step < 400; step++) {
    for (let i = 0; i < b.length; i++) {
      const others = gram[i].reduce((s, x, j) => (i === j ? s : s + x * b[j]), 0);
      const coefficient = (xy[i] - others) / (gram[i][i] + 0.05);
      // More loss must never be rewarded. Clock usage is contextual:
      // using less time is not inherently better or worse.
      b[i] = i < losses ? Math.min(0, coefficient) : coefficient;
    }
  }
  const weights = b.map((v, i) => fixed(v / scale[i]));
  const model = { weights, intercept: fixed(y - weights.reduce((s, v, i) => s + v * center[i], 0)) };
  const sorted = rows.map((r) => ({ x: signal(model, r.features), y: r.rating })).sort((a, b) => a.x - b.x);
  const bins = Math.min(20, Math.floor(rows.length / 150));
  const groups = [];
  for (let i = 0; i < bins; i++) {
    let group = sorted.slice(
      Math.floor((i * rows.length) / bins),
      Math.floor(((i + 1) * rows.length) / bins),
    );
    const pack = (values) => ({
      x: average(values.map((v) => v.x)),
      y: median(values.map((v) => v.y)),
      values,
    });
    let current = pack(group);
    while (groups.length && (groups.at(-1).y >= current.y || groups.at(-1).x >= current.x)) {
      group = [...groups.pop().values, ...group];
      current = pack(group);
    }
    groups.push(current);
  }
  return { ...model, anchors: groups.map((g) => [fixed(g.x), g.y]) };
}

function bands(model, cal) {
  const predictions = cal.map((r) => predict(model, r.features));
  const bins = Math.min(10, Math.floor(cal.length / 90));
  const cuts = [
    ...new Set([
      ...Array.from({ length: bins - 1 }, (_, i) => percentile(predictions, (i + 1) / bins)),
      4000,
    ]),
  ];
  const ranges = [];
  let last = -1;
  for (const cut of cuts) {
    const cohort = cal.filter((_, i) => predictions[i] > last && predictions[i] <= cut).map((r) => r.rating);
    if (cohort.length < 50 && cut < 4000) continue;
    if (cohort.length < 50) {
      ranges.pop();
      const prior = ranges.at(-1)?.[0] ?? -1;
      cohort.push(
        ...cal.filter((_, i) => predictions[i] > prior && predictions[i] <= last).map((r) => r.rating),
      );
    }
    ranges.push([cut, percentile(cohort, 0.1), percentile(cohort, 0.9), cohort.length]);
    last = cut;
  }
  return ranges;
}

export function metrics(rows) {
  if (!rows.length) return { n: 0 };
  const absolute = rows.map((r) => Math.abs(r.error));
  const gains = rows.map((r) => Math.abs(r.baseline - r.rating) - Math.abs(r.error));
  const gain = average(gains);
  const margin =
    rows.length < 30
      ? undefined
      : 1.96 * Math.sqrt(gains.reduce((s, v) => s + (v - gain) ** 2, 0) / ((rows.length - 1) * rows.length));
  return {
    n: rows.length,
    mae: round(average(absolute)),
    medianError: median(absolute),
    p90: percentile(absolute, 0.9),
    within200: round(100 * average(absolute.map((e) => Number(e <= 200)))),
    over500: round(100 * average(absolute.map((e) => Number(e > 500)))),
    bias: round(average(rows.map((r) => r.error))),
    baseline: round(average(rows.map((r) => Math.abs(r.baseline - r.rating)))),
    gain: round(gain),
    gain95: margin === undefined ? undefined : [round(gain - margin), round(gain + margin)],
    coverage: round(100 * average(rows.map((r) => Number(r.inBand)))),
  };
}

function describe(held) {
  return {
    ...metrics(held),
    white: metrics(held.filter((r) => !r.side)),
    black: metrics(held.filter((r) => r.side)),
    bands: [400, 1000, 1400, 1800, 2200, 2600].map((floor, i, starts) => ({
      floor,
      ...metrics(held.filter((r) => r.rating >= floor && r.rating < (starts[i + 1] ?? Infinity))),
    })),
  };
}
function score(model, r, features, baseline) {
  const elo = predict(model, features),
    [, low, high] = model.peers.find(([upper]) => elo <= upper);
  return {
    side: r.side,
    rating: r.rating,
    baseline,
    elo,
    error: elo - r.rating,
    inBand: r.rating >= low && r.rating <= high,
  };
}

function calibrated(train, cal) {
  const model = fitQuality(train);
  assert.ok(model.anchors.length >= 3);
  model.peers = bands(model, cal);
  assert.ok(model.peers.every(([, lo, hi, n]) => n >= 50 && lo <= hi));
  return model;
}

function paired(clock, plain, rows) {
  return metrics(rows.map((r) => score(clock, r, r.timed, predict(plain, r.features))));
}

// Reconstruct version 1 from the original ten loss and eight timing
// features on the identical training rows. Never refit on a test label.
function previousModel(train, speed) {
  const original = (features, timed) =>
    timed
      ? [...features.slice(0, 10), ...timed.slice(features.length, features.length + 8)]
      : features.slice(0, 10);
  const plain = fitQuality(
    train.map((r) => ({ rating: r.rating, features: original(r.features) })),
    10,
  );
  const clock =
    speed !== "classical" &&
    fitQuality(
      train
        .filter((r) => r.timed)
        .map((r) => ({ rating: r.rating, features: original(r.features, r.timed) })),
      10,
    );
  return (row, useTime = true) =>
    clock && useTime && row.timed
      ? predict(clock, original(row.features, row.timed))
      : predict(plain, original(row.features));
}

export function evaluate(samples) {
  const actors = new Set(),
    sets = [[], [], [], [], [], []],
    sources = [];
  for (const part of samples) {
    const index =
      part.log.month < "2026-06"
        ? 0
        : part.log.month === "2026-06"
          ? 1
          : part.audit
            ? 5
            : part.heldOut
              ? 4
              : part.confirmation
                ? 3
                : 2;
    let kept = 0;
    for (const row of part.rows) {
      if (row.actors.some((a) => actors.has(a))) continue;
      for (const name of row.actors) actors.add(name);
      sets[index].push(row);
      kept++;
    }
    sources.push({
      ...part.log,
      kept,
      split: ["fit", "calibration", "selection", "replication", "test", "audit"][index],
    });
  }
  const all = [],
    untimed = [],
    pairedPrevious = [],
    fresh = [],
    models = {},
    details = {};
  for (const speed of ["bullet", "blitz", "rapid", "classical"]) {
    const [train, cal, select, replicate, test, audit] = sets.map((set) =>
      set.filter((r) => r.speed === speed),
    );
    assert.ok(
      train.length >= 1000 &&
        cal.length >= 400 &&
        select.length >= 400 &&
        replicate.length >= 400 &&
        test.length >= 400,
      "Small sample: " + speed,
    );
    const model = calibrated(train, cal);
    const baseline = median(train.map((r) => r.rating));
    const withTimes = (rows) => rows.filter((r) => r.timed).map((r) => ({ ...r, features: r.timed }));
    const training = withTimes(train),
      intervals = withTimes(cal);
    const validation = select.filter((r) => r.timed);
    assert.ok(training.length >= 1000 && intervals.length >= 400 && validation.length >= 400);
    const timed = calibrated(training, intervals);
    // Freeze the choice per speed BEFORE using the additional test slices.
    const selection = paired(timed, model, validation);
    const replication = paired(
      timed,
      model,
      replicate.filter((r) => r.timed),
    );
    assert.ok(replication.n >= 400);
    // A speed qualifies only when both independent paired comparisons
    // show positive gains. An inconclusive replication uses moves alone.
    const useClock = selection.gain95[0] > 0 && replication.gain95[0] > 0;

    const previous = previousModel(train, speed);
    const versusPrevious = (rows) =>
      rows.map((r) =>
        useClock && r.timed
          ? score(timed, r, r.timed, previous(r))
          : score(model, r, r.features, previous(r)),
      );
    const previousSelection = metrics(versusPrevious(select));
    const previousReplication = metrics(versusPrevious(replicate));
    const comparison = versusPrevious(test);
    pairedPrevious.push(...comparison);
    const auditComparison = versusPrevious(audit);
    fresh.push(...auditComparison);

    const plain = test.map((r) => score(model, r, r.features, baseline));
    const timedTest = test.filter((r) => r.timed);
    const clock = timedTest.map((r) => score(timed, r, r.timed, baseline));
    const held = test.map((r, i) => (useClock && r.timed ? score(timed, r, r.timed, baseline) : plain[i]));
    const stats = describe(held),
      noClock = describe(plain),
      withClock = describe(clock);
    const confirmation = paired(timed, model, timedTest);
    assert.ok(noClock.gain95[0] > 0 && stats.gain95[0] > 0, "No out-of-sample evidence for " + speed);
    if (useClock)
      assert.ok(
        confirmation.gain95[0] > 0 && withClock.gain95[0] > 0 && clock.length >= 400,
        "Clock effect did not replicate for " + speed,
      );
    details[speed] = {
      train: train.length,
      calibration: cal.length,
      select: select.length,
      replicate: replicate.length,
      test: test.length,
      median: baseline,
      ...stats,
      noClock,
      withClock,
      selection,
      replication,
      confirmation,
      useClock,
      previousSelection,
      previousReplication,
      previous: metrics(comparison),
      audit: metrics(auditComparison),
      previousNoClock: metrics(test.map((r) => score(model, r, r.features, previous(r, false)))),
      timedTrain: training.length,
      timedCalibration: intervals.length,
    };
    models[speed] = {
      ...model,
      mae: Math.round(noClock.mae),
      sample: plain.length,
      within200: Math.round(noClock.within200),
      ...(useClock
        ? {
            timed: {
              ...timed,
              mae: Math.round(withClock.mae),
              sample: clock.length,
              within200: Math.round(withClock.within200),
            },
          }
        : {}),
    };
    all.push(...held);
    untimed.push(...plain);
  }
  assert.equal(actors.size, 2 * sets.flat().length);
  return {
    models,
    checks: {
      sources,
      players: actors.size,
      summary: metrics(all),
      previous: metrics(pairedPrevious),
      audit: metrics(fresh),
      noClock: metrics(untimed),
      details,
    },
  };
}
