import { StrokeGuide } from '../types';

export interface DrawnPoint {
  x: number; // normalized 0..100
  y: number; // normalized 0..100
}

export interface StrokeCheckResult {
  accuracy: number; // 0..100
  coverage: number; // 0..100
  precision: number; // 0..100
  dotsCorrect: boolean;
  directionCorrect: boolean;
  stars: number; // 0..3
  praiseUrdu: string;
  headline: string;
  tip: string;
}

function dist(a: [number, number], b: DrawnPoint): number {
  const dx = a[0] - b.x;
  const dy = a[1] - b.y;
  return Math.hypot(dx, dy);
}

/** Densifies a guide polyline into evenly spaced checkpoints along the curve */
function sampleGuideStroke(points: [number, number][], step = 4): [number, number][] {
  if (points.length <= 1) return points;
  const sampled: [number, number][] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const segLen = Math.hypot(x2 - x1, y2 - y1);
    const count = Math.max(1, Math.ceil(segLen / step));
    for (let s = 0; s < count; s++) {
      const t = s / count;
      sampled.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
    }
  }
  sampled.push(points[points.length - 1]);
  return sampled;
}

export function evaluateTracing(
  guides: StrokeGuide[],
  userStrokes: DrawnPoint[][]
): StrokeCheckResult {
  const allUserPoints = userStrokes.flat();

  if (allUserPoints.length < 4) {
    return {
      accuracy: 0,
      coverage: 0,
      precision: 0,
      dotsCorrect: false,
      directionCorrect: false,
      stars: 0,
      praiseUrdu: 'کوشش کریں',
      headline: 'Trace the letter first',
      tip: 'Follow the numbered guide strokes on the canvas with your finger or mouse.',
    };
  }

  const mainStrokeGuides = guides.filter((g) => g.type === 'stroke');
  const dotGuides = guides.filter((g) => g.type === 'dot');

  const mainCheckpoints: [number, number][] = mainStrokeGuides.flatMap((g) =>
    sampleGuideStroke(g.points, 4.5)
  );
  const dotCheckpoints: [number, number][] = dotGuides.map((d) => d.points[0]);
  const allCheckpoints: [number, number][] = [...mainCheckpoints, ...dotCheckpoints];

  // 1. Coverage of main strokes (tolerant radius = 14 units in 0..100 canvas space for kid fingers)
  const hitRadius = 14.5;
  let mainHits = 0;
  for (const cp of mainCheckpoints) {
    let minD = Infinity;
    for (const pt of allUserPoints) {
      const d = dist(cp, pt);
      if (d < minD) minD = d;
    }
    if (minD <= hitRadius) mainHits++;
  }
  const mainCoverage = mainCheckpoints.length > 0 ? mainHits / mainCheckpoints.length : 1;

  // 2. Nuqta (dot) placement check
  let dotsHit = 0;
  const dotRadius = 13.5;
  for (const dp of dotCheckpoints) {
    let minD = Infinity;
    for (const pt of allUserPoints) {
      const d = dist(dp, pt);
      if (d < minD) minD = d;
    }
    if (minD <= dotRadius) dotsHit++;
  }
  const dotsCorrect = dotCheckpoints.length === 0 || dotsHit === dotCheckpoints.length;
  const dotRatio = dotCheckpoints.length > 0 ? dotsHit / dotCheckpoints.length : 1;

  // 3. Precision: how well user ink stays inside the letter corridor
  const corridorRadius = 16.5;
  let onTrackPoints = 0;
  for (const pt of allUserPoints) {
    let minD = Infinity;
    for (const cp of allCheckpoints) {
      const d = dist(cp, pt);
      if (d < minD) minD = d;
    }
    if (minD <= corridorRadius) onTrackPoints++;
  }
  const precision = onTrackPoints / allUserPoints.length;

  // 4. Direction check on primary stroke (start closer to guide start than guide end)
  let directionCorrect = true;
  if (mainStrokeGuides.length > 0 && userStrokes.length > 0) {
    const primaryGuide = mainStrokeGuides[0].points;
    const guideStart = primaryGuide[0];
    const guideEnd = primaryGuide[primaryGuide.length - 1];
    // Find longest user stroke as primary body stroke
    const longestStroke = userStrokes.reduce(
      (best, cur) => (cur.length > best.length ? cur : best),
      userStrokes[0]
    );
    if (longestStroke.length >= 4) {
      const userStart = longestStroke[0];
      const dStartToGuideStart = dist(guideStart, userStart);
      const dStartToGuideEnd = dist(guideEnd, userStart);
      if (dStartToGuideEnd + 8 < dStartToGuideStart) {
        directionCorrect = false;
      }
    }
  }

  // Weighted composite score
  const coverageScore = Math.round(mainCoverage * 100);
  const precisionScore = Math.round(precision * 100);

  let rawAccuracy =
    mainCoverage * 55 +
    precision * 27 +
    dotRatio * 13 +
    (directionCorrect ? 5 : 0);

  // Penalize missing dots gently so kids remember nuqtas
  if (!dotsCorrect && dotCheckpoints.length > 0) {
    rawAccuracy = Math.min(rawAccuracy, 76);
  }

  const accuracy = Math.max(12, Math.min(99, Math.round(rawAccuracy)));

  let stars = 0;
  let praiseUrdu = 'پھر کوشش کریں';
  let headline = 'Keep practicing!';
  let tip = 'Tap Watch Demo to see where the first stroke begins.';

  if (accuracy >= 88 && dotsCorrect) {
    stars = 3;
    praiseUrdu = 'شاباش!';
    headline = 'Shabash! Beautiful Nastaliq shape';
    tip = directionCorrect
      ? 'Smooth direction, steady lines, and crisp placement.'
      : 'Great shape! Next time start right on circle 1 for authentic flow.';
  } else if (accuracy >= 72) {
    stars = 2;
    praiseUrdu = 'بہت خوب!';
    headline = 'Bohat Khoob! Very close';
    if (!dotsCorrect) {
      tip = `Don't forget the dot${dotCheckpoints.length > 1 ? 's' : ''} (nuqta) — tap gently on the marked dot spots!`;
    } else if (!directionCorrect) {
      tip = 'Nice letter shape! Try starting from dot 1 and gliding right-to-left.';
    } else if (precisionScore < 72) {
      tip = 'Good coverage — slow down slightly to stay inside the guide path.';
    } else {
      tip = 'Almost three stars! Trace all the way to the end of the tail.';
    }
  } else if (accuracy >= 52) {
    stars = 1;
    praiseUrdu = 'اچھی کوشش';
    headline = 'Good start — let’s refine it';
    if (!dotsCorrect) {
      tip = 'Trace the full body curve and place every dot in its highlighted circle.';
    } else if (coverageScore < 65) {
      tip = 'Try tracing the complete guide from start to finish without stopping early.';
    } else {
      tip = 'Follow the faint shadow closely. Tap Watch Demo to see the motion!';
    }
  } else {
    stars = 0;
    praiseUrdu = 'دوبارہ کوشش';
    headline = 'Let’s try once more together';
    tip = 'Tap Watch Demo first, then trace gently along the dashed guide line.';
  }

  return {
    accuracy,
    coverage: coverageScore,
    precision: precisionScore,
    dotsCorrect,
    directionCorrect,
    stars,
    praiseUrdu,
    headline,
    tip,
  };
}
