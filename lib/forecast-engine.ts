/**
 * Client-safe South Africa Labour Market Forecast & Scenario Simulation Engine.
 *
 * Ported from Wits-merSETA-DarkroomProject/redesigned-goggles (`lib/forecast_engine.js`)
 * to run purely in-memory against `data/forecast-bundle.json` so Next.js static export
 * (`output: "export"`) executes live multi-horizon simulations in < 2 ms without a backend.
 *
 * Supports:
 *   - SARIMA (Default): Box-Jenkins Seasonal ARIMA(0,1,1)(0,0,1)[4] for official_rate
 *     and SARIMA(1,1,0)(1,0,0)[4] for employed_k (anchored to Stats SA P0211 2026Q2 = 16,739k),
 *     with shock/break-controlled seasonal factors.
 *   - SARIMAX: SARIMA baseline + live macro scenario shock transmission from Okun/Ridge/Lasso/GBDT.
 *   - Ensemble: Step 9 Production Blend (65% SA_Naive + 35% Okun/Ridge/Lasso) & Top-3 Employment.
 */

import rawBundle from "@/data/forecast-bundle.json";

export type ModelChoice = "sarima" | "sarimax" | "ensemble";
export type PathMode = "mean_reverting" | "sustained";
export type CovidRegime = "ex_2020" | "with_2020";

export type MacroInputs = {
  gdp_growth_saar: number;
  bci: number;
  pmi_sa_avg: number;
  d_repo_rate_eop: number;
  cpi_yoy_avg: number;
  usdzar_qoq_pct: number;
  ls_stage_hours: number;
};

export type PrepRow = Record<string, string>;

export type OosPredRow = {
  target: string;
  covid_regime: string;
  model_id: string;
  clean_capi_flag: string;
  actual: string;
  forecast: string;
  error: string;
};

export type SummaryRow = Record<string, string>;
export type NoiseRow = Record<string, string>;

export type ReferenceAnchors = {
  gdp2026Q2: number;
  bci2026Q2: number;
  bci2026Q3: number;
  pmiQ2: number;
  pmiQ3: number;
  pmiOct26: number;
  cpiQ2: number;
  cpiQ3: number;
  cpiOct26: number;
  repoQ2: number;
  repoQ3: number;
  fxQ2: number;
  fxQ3: number;
};

export type ForecastBundle = {
  generated_at: string;
  source_repo: string;
  prepRows: PrepRow[];
  oosPreds: OosPredRow[];
  summaryRows: SummaryRow[];
  noiseRows: NoiseRow[];
  referenceAnchors: ReferenceAnchors;
};

export type OfficialForecastPoint = {
  horizon_q: number;
  period: string;
  year: number;
  qtr: number;
  vintage: string;
  pred_dy_sa: number;
  pred_sa: number;
  pred_nsa: number;
  seasonal_factor: number;
  pi80: [number, number];
  pi95: [number, number];
  oos_clean_rmse: number;
};

export type EmployedForecastPoint = {
  horizon_q: number;
  period: string;
  year: number;
  qtr: number;
  vintage: string;
  model_id: string;
  pred_dy_sa_pct: number;
  pred_sa: number;
  pred_nsa: number;
  jobs_change_nsa_k: number;
  jobs_vs_base_nsa_k: number;
  jobs_change_sa_k: number;
  seasonal_factor_pct: number;
  pi80: [number, number];
  pi95: [number, number];
  oos_clean_rmse_pct: number;
};

export type ModelSnapshot = {
  period: string;
  pred_dy_sa: number;
  pred_sa: number;
  pred_nsa: number;
  seasonal_factor: number;
  pi80: [number, number];
  pi95: [number, number];
};

export type ComparisonModel = {
  model_id: string;
  model_label: string;
  oos_clean_rmse: number;
  q3: ModelSnapshot;
  q4: ModelSnapshot;
  end: ModelSnapshot;
};

export type AnnualSummaryRow = {
  year: number;
  quarters_covered: number;
  avg_official_rate_nsa: number;
  end_period: string;
  end_official_rate_nsa: number;
  end_pi80: [number, number];
  avg_employed_k_nsa: number;
  end_employed_k_nsa: number;
  end_jobs_vs_2026q2_k: number;
};

export type SimulationResult = {
  covid_regime: CovidRegime;
  exclude2020: boolean;
  model_choice: ModelChoice;
  model_spec: {
    official_rate: string;
    employed_k: string;
  };
  horizon_quarters: number;
  path_mode: PathMode;
  latency_ms: number;
  inputs: MacroInputs;
  steady_state: MacroInputs;
  annual_summary: AnnualSummaryRow[];
  official_rate: {
    base_period: string;
    base_nsa: number;
    base_sa: number;
    production: {
      q3: OfficialForecastPoint;
      q4: OfficialForecastPoint;
      q4_2027: OfficialForecastPoint;
      end: OfficialForecastPoint;
    };
    series: OfficialForecastPoint[];
    models: ComparisonModel[];
  };
  employed_k: {
    base_period: string;
    base_nsa: number;
    base_sa: number;
    q3: EmployedForecastPoint;
    q4_2027: EmployedForecastPoint;
    end: EmployedForecastPoint;
    series: EmployedForecastPoint[];
  };
};

export type HistoryOfficialPoint = {
  period: string;
  year: number;
  qtr: number;
  source: string;
  official_rate_nsa: number;
  official_rate_sa: number;
  covid_cati_shock: boolean;
};

export type HistoryEmployedPoint = {
  period: string;
  year: number;
  qtr: number;
  employed_k_nsa: number;
  employed_k_sa: number;
  is_anchor?: boolean;
};

export type SliderDef = {
  key: keyof MacroInputs;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  baseline: number;
  hint: string;
};

export type PresetDef = {
  id: string;
  name: string;
  values: MacroInputs;
};

export type BenchmarkRow = {
  covid_regime: string;
  model_id: string;
  rmse: number;
  mae: number;
  noise_mse_share_pct: number;
};

export type DashboardPayload = {
  history: {
    official_rate: HistoryOfficialPoint[];
    employed_k: HistoryEmployedPoint[];
  };
  survey_noise_floors: {
    official_rate_pp: number;
    employed_k_pct: number;
  };
  benchmarks: BenchmarkRow[];
  live_meta: {
    gdp2026Q2: number;
    bci2026Q3: number;
    pmiQ3: number;
    cpiQ3: number;
    repoQ3: number;
    fxQ3: number;
    fxQ3Pct: number;
    pmiOct26: number;
    cpiOct26: number;
  };
  steady_state: MacroInputs;
  horizon_options: { quarters: number; label: string }[];
  default_horizon_quarters: number;
  default_model_choice: ModelChoice;
  sliders: SliderDef[];
  presets: PresetDef[];
  baseline: {
    ex_2020: SimulationResult;
    with_2020: SimulationResult;
  };
};

const PULSE_PERIODS = ["2016Q1", "2020Q2", "2020Q3", "2021Q3", "2022Q1", "2025Q1"];
const DEFAULT_HORIZON_Q = 10; // 2026Q3 through 2028Q4
const MAX_HORIZON_Q = 16; // Up to 2030Q2
const CLEAN_CAPI_CHECK = (r: PrepRow) =>
  r.year !== "2020" && r.year !== "2021" && r.period !== "2022Q1" && r.period !== "2025Q1";

const HORIZON_RATIOS: Record<"official_rate" | "employed_k", number[]> = {
  official_rate: [1.0, 1.492, 1.596, 1.67],
  employed_k: [1.0, 1.857, 2.781, 3.358],
};

function nowMs(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function horizonScale(target: "official_rate" | "employed_k", h: number): number {
  const arr = HORIZON_RATIOS[target] || HORIZON_RATIOS.official_rate;
  if (h <= arr.length) return arr[h - 1];
  return arr[arr.length - 1] * Math.sqrt(h / arr.length);
}

function addQuarters(basePeriod: string, offsetQ: number) {
  const yr = Number(basePeriod.slice(0, 4));
  const q = Number(basePeriod.slice(5, 6));
  const totalQ = yr * 4 + (q - 1) + offsetQ;
  const outYear = Math.floor(totalQ / 4);
  const outQtr = (totalQ % 4) + 1;
  return { period: `${outYear}Q${outQtr}`, year: outYear, qtr: outQtr };
}

function mean(arr: number[]): number {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function rms(arr: number[]): number {
  return Math.sqrt(arr.reduce((s, x) => s + x * x, 0) / arr.length);
}

function quantile(arr: number[], q: number): number {
  const s = arr.slice().sort((a, b) => a - b);
  const pos = (s.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return s[lo];
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}

function invertMatrix(M: number[][]): number[][] {
  const n = M.length;
  const A = M.map((r, i) => [
    ...r,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  ]);
  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(A[r][i]) > Math.abs(A[pivot][i])) pivot = r;
    }
    if (Math.abs(A[pivot][i]) < 1e-11) throw new Error("Singular matrix");
    [A[i], A[pivot]] = [A[pivot], A[i]];
    const div = A[i][i];
    for (let j = 0; j < 2 * n; j++) A[i][j] /= div;
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = A[r][i];
      for (let j = 0; j < 2 * n; j++) A[r][j] -= f * A[i][j];
    }
  }
  return A.map((r) => r.slice(n));
}

function ridgeSolve(y: number[], X: number[][], penDiag: number[]): number[] {
  const n = y.length;
  const k = X[0].length;
  const XtX = Array.from({ length: k }, (_, i) =>
    Array.from({ length: k }, (_, j) => (i === j ? penDiag[i] : 0))
  );
  const Xty = Array<number>(k).fill(0);
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < k; a++) {
      Xty[a] += X[i][a] * y[i];
      for (let b = 0; b < k; b++) XtX[a][b] += X[i][a] * X[i][b];
    }
  }
  const inv = invertMatrix(XtX);
  return inv.map((row) => row.reduce((s, v, j) => s + v * Xty[j], 0));
}

function olsFit(y: number[], X: number[][]) {
  const beta = ridgeSolve(y, X, Array<number>(X[0].length).fill(0));
  const resid = y.map(
    (yi, i) => yi - X[i].reduce((s, v, j) => s + v * beta[j], 0)
  );
  return { beta, resid };
}

function lassoFit(
  y: number[],
  X: number[][],
  penMask: boolean[],
  lambda: number
): number[] {
  const n = y.length;
  const k = X[0].length;
  const beta = Array<number>(k).fill(0);
  const colNorm2 = Array<number>(k).fill(0);
  for (let j = 0; j < k; j++) {
    for (let i = 0; i < n; i++) colNorm2[j] += X[i][j] * X[i][j];
  }
  const resid = y.slice();
  for (let iter = 0; iter < 350; iter++) {
    let maxChange = 0;
    for (let j = 0; j < k; j++) {
      if (colNorm2[j] < 1e-12) continue;
      const oldB = beta[j];
      let rho = 0;
      for (let i = 0; i < n; i++) rho += X[i][j] * (resid[i] + oldB * X[i][j]);
      let newB: number;
      if (!penMask[j]) {
        newB = rho / colNorm2[j];
      } else {
        const thr = n * lambda;
        if (rho > thr) newB = (rho - thr) / colNorm2[j];
        else if (rho < -thr) newB = (rho + thr) / colNorm2[j];
        else newB = 0;
      }
      if (newB !== oldB) {
        const delta = newB - oldB;
        for (let i = 0; i < n; i++) resid[i] -= delta * X[i][j];
        beta[j] = newB;
        if (Math.abs(delta) > maxChange) maxChange = Math.abs(delta);
      }
    }
    if (maxChange < 1e-6) break;
  }
  return beta;
}

type TreeNode =
  | { leaf: true; val: number }
  | { leaf: false; feat: number; thr: number; left: TreeNode; right: TreeNode };

function fitTree(X: number[][], y: number[], maxDepth = 2, minLeaf = 4): TreeNode {
  function build(indices: number[], depth: number): TreeNode {
    const n = indices.length;
    const meanVal = indices.reduce((s, i) => s + y[i], 0) / n;
    if (depth >= maxDepth || n < 2 * minLeaf) return { leaf: true, val: meanVal };
    let bestGain = 1e-9;
    let bestFeat = -1;
    let bestThr = 0;
    let bestLeft: number[] = [];
    let bestRight: number[] = [];
    const totalSum = indices.reduce((s, i) => s + y[i], 0);
    const parentScore = (totalSum * totalSum) / n;
    for (let f = 0; f < X[0].length; f++) {
      const sorted = indices.slice().sort((a, b) => X[a][f] - X[b][f]);
      let leftSum = 0;
      for (let pos = 0; pos < n - 1; pos++) {
        leftSum += y[sorted[pos]];
        const leftN = pos + 1;
        const rightN = n - leftN;
        if (X[sorted[pos]][f] === X[sorted[pos + 1]][f]) continue;
        if (leftN < minLeaf || rightN < minLeaf) continue;
        const rightSum = totalSum - leftSum;
        const gain =
          (leftSum * leftSum) / leftN +
          (rightSum * rightSum) / rightN -
          parentScore;
        if (gain > bestGain) {
          bestGain = gain;
          bestFeat = f;
          bestThr = 0.5 * (X[sorted[pos]][f] + X[sorted[pos + 1]][f]);
          bestLeft = sorted.slice(0, leftN);
          bestRight = sorted.slice(leftN);
        }
      }
    }
    if (bestFeat === -1) return { leaf: true, val: meanVal };
    return {
      leaf: false,
      feat: bestFeat,
      thr: bestThr,
      left: build(bestLeft, depth + 1),
      right: build(bestRight, depth + 1),
    };
  }
  return build(
    y.map((_, i) => i),
    0
  );
}

function predTree(tree: TreeNode, x: number[]): number {
  let node = tree;
  while (!node.leaf) node = x[node.feat] <= node.thr ? node.left : node.right;
  return node.val;
}

function fitGBDT(
  X: number[][],
  y: number[],
  nTrees = 45,
  lr = 0.04,
  maxDepth = 2,
  minLeaf = 4
) {
  const f0 = mean(y);
  const preds = Array<number>(y.length).fill(f0);
  const trees: TreeNode[] = [];
  for (let m = 0; m < nTrees; m++) {
    const resid = y.map((yi, i) => yi - preds[i]);
    const tr = fitTree(X, resid, maxDepth, minLeaf);
    trees.push(tr);
    for (let i = 0; i < y.length; i++) preds[i] += lr * predTree(tr, X[i]);
  }
  return {
    predict: (x: number[]) =>
      f0 + trees.reduce((s, tr) => s + lr * predTree(tr, x), 0),
  };
}

function fitStandardizer(X: number[][]) {
  const n = X.length;
  const k = X[0].length;
  const mu = Array<number>(k).fill(0);
  const sd = Array<number>(k).fill(1);
  for (let j = 0; j < k; j++) {
    mu[j] = X.reduce((s, r) => s + r[j], 0) / n;
    const v = X.reduce((s, r) => s + (r[j] - mu[j]) ** 2, 0) / n;
    sd[j] = v > 1e-12 ? Math.sqrt(v) : 1;
  }
  return {
    transform: (row: number[]) => row.map((v, j) => (v - mu[j]) / sd[j]),
    transformMat: (mat: number[][]) =>
      mat.map((r) => r.map((v, j) => (v - mu[j]) / sd[j])),
  };
}

function innerValidatePenalized(
  X: number[][],
  Y: number[],
  macroCount: number,
  fitFn: (
    sy: number[],
    sx: number[][],
    keepCols: number[],
    macroEnd: number,
    lam: number
  ) => number[],
  lambdas: number[]
) {
  const valK = Math.min(6, Math.floor(X.length / 4));
  let bestL = lambdas[Math.floor(lambdas.length / 2)];
  let bestSse = Infinity;
  function fitSlice(endIdx: number, lam: number): number[] {
    const subXraw = X.slice(0, endIdx);
    const subY = Y.slice(0, endIdx);
    const macroEnd = 1 + macroCount;
    const keepCols: number[] = [];
    for (let c = 0; c < subXraw[0].length; c++) {
      if (c < macroEnd || subXraw.some((r) => r[c] !== 0)) keepCols.push(c);
    }
    const bSub = fitFn(
      subY,
      subXraw.map((r) => keepCols.map((c) => r[c])),
      keepCols,
      macroEnd,
      lam
    );
    const fullB = Array<number>(X[0].length).fill(0);
    keepCols.forEach((c, idx) => {
      fullB[c] = bSub[idx];
    });
    return fullB;
  }
  for (const l of lambdas) {
    let sse = 0;
    for (let v = X.length - valK; v < X.length; v++) {
      const b = fitSlice(v, l);
      const yh = X[v].reduce((s, val, j) => s + val * b[j], 0);
      sse += (Y[v] - yh) ** 2;
    }
    if (sse < bestSse) {
      bestSse = sse;
      bestL = l;
    }
  }
  return { beta: fitSlice(X.length, bestL), bestLambda: bestL };
}

function fitSeasonalClean(
  validRows: PrepRow[],
  yAll: number[],
  exclude2020: boolean
): [number, number, number, number] {
  const dY: number[] = [];
  const dX: number[][] = [];
  const activePulses = PULSE_PERIODS.filter((pp) =>
    validRows
      .slice(1)
      .some((r) => r.period === pp && (!exclude2020 || !pp.startsWith("2020")))
  );
  for (let i = 1; i < validRows.length; i++) {
    const r = validRows[i];
    const rp = validRows[i - 1];
    if (exclude2020 && (r.year === "2020" || rp.year === "2020")) continue;
    const q = Number(r.qtr);
    dY.push(yAll[i] - yAll[i - 1]);
    dX.push([
      q === 1 ? 1 : 0,
      q === 2 ? 1 : 0,
      q === 3 ? 1 : 0,
      q === 4 ? 1 : 0,
      ...activePulses.map((pp) => (r.period === pp ? 1 : 0)),
    ]);
  }
  const mu = olsFit(dY, dX).beta.slice(0, 4);
  const muBar = mean(mu);
  const d = mu.map((m) => m - muBar);
  const s1 = -(3 * d[1] + 2 * d[2] + d[3]) / 4;
  return [s1, s1 + d[1], s1 + d[2], s1 + d[3]];
}

type SarimaSpec = {
  p: number;
  q: number;
  P: number;
  Q: number;
  zeroDrift: boolean;
  pen: number;
  name: string;
};

function fitSarimaModel(
  validRows: PrepRow[],
  isLog: boolean,
  col: string,
  spec: SarimaSpec,
  exclude2020: boolean
) {
  const { p, q, P, Q, zeroDrift = false, pen = 0.2 } = spec;
  const yAll = validRows.map((r) =>
    isLog ? Math.log(Number(r[col])) * 100 : Number(r[col])
  );
  const sf = fitSeasonalClean(validRows, yAll, exclude2020);
  const ySa = yAll.map((v, i) => v - sf[Number(validRows[i].qtr) - 1]);
  const dySa = ySa.slice(1).map((v, i) => v - ySa[i]);

  const periods = validRows.map((r) => r.period);
  const activePulses = PULSE_PERIODS.filter(
    (pp) => !pp.startsWith("2020") && periods.slice(1).includes(pp)
  );
  const Xinit: number[][] = [];
  const Yinit: number[] = [];
  for (let i = 0; i < dySa.length; i++) {
    const pr = periods[i + 1];
    if (exclude2020 && (pr.startsWith("2020") || periods[i].startsWith("2020")))
      continue;
    Yinit.push(dySa[i]);
    Xinit.push([1, ...activePulses.map((pp) => (pr === pp ? 1 : 0))]);
  }
  const bInit = olsFit(Yinit, Xinit).beta;
  const wClean = dySa.map((v, i) => {
    const pr = periods[i + 1];
    if (exclude2020 && (pr.startsWith("2020") || periods[i].startsWith("2020")))
      return 0;
    let adj = 0;
    for (let j = 0; j < activePulses.length; j++) {
      if (pr === activePulses[j]) adj += bInit[1 + j];
    }
    return v - adj;
  });
  const validMask = dySa.map(
    (_, i) =>
      !(exclude2020 && (periods[i + 1].startsWith("2020") || periods[i].startsWith("2020")))
  );
  const s = 4;
  const maxLag = Math.max(p + P * s, q + Q * s, 1);
  const k = (zeroDrift ? 0 : 1) + p + P + q + Q;

  function evalResids(params: number[]) {
    let pos = 0;
    const c = zeroDrift ? 0 : params[pos++];
    const phi = params.slice(pos, pos + p);
    pos += p;
    const Phi = params.slice(pos, pos + P);
    pos += P;
    const theta = params.slice(pos, pos + q);
    pos += q;
    const Theta = params.slice(pos, pos + Q);

    if (phi.reduce((a, b) => a + Math.abs(b), 0) >= 0.95)
      return { sse: 1e12, eps: [] as number[] };
    if (Phi.reduce((a, b) => a + Math.abs(b), 0) >= 0.95)
      return { sse: 1e12, eps: [] as number[] };
    if (theta.reduce((a, b) => a + Math.abs(b), 0) >= 0.95)
      return { sse: 1e12, eps: [] as number[] };
    if (Theta.reduce((a, b) => a + Math.abs(b), 0) >= 0.95)
      return { sse: 1e12, eps: [] as number[] };

    const eps = Array<number>(wClean.length).fill(0);
    let sse = 0;
    for (let idx = maxLag; idx < wClean.length; idx++) {
      let arPart = c;
      for (let i = 1; i <= p; i++) arPart += phi[i - 1] * wClean[idx - i];
      for (let j = 1; j <= P; j++) arPart += Phi[j - 1] * wClean[idx - j * s];
      for (let i = 1; i <= p; i++) {
        for (let j = 1; j <= P; j++) {
          arPart -= phi[i - 1] * Phi[j - 1] * wClean[idx - i - j * s];
        }
      }
      let maPart = 0;
      for (let i = 1; i <= q; i++) maPart += theta[i - 1] * eps[idx - i];
      for (let j = 1; j <= Q; j++) maPart += Theta[j - 1] * eps[idx - j * s];
      for (let i = 1; i <= q; i++) {
        for (let j = 1; j <= Q; j++) {
          maPart += theta[i - 1] * Theta[j - 1] * eps[idx - i - j * s];
        }
      }
      const e = wClean[idx] - (arPart + maPart);
      eps[idx] = validMask[idx] ? e : 0;
      if (validMask[idx]) sse += e * e;
    }
    const penCost =
      pen *
      (phi.reduce((a, b) => a + b * b, 0) +
        Phi.reduce((a, b) => a + b * b, 0) +
        theta.reduce((a, b) => a + b * b, 0) +
        Theta.reduce((a, b) => a + b * b, 0));
    return { sse: sse + penCost, eps };
  }

  let bestP = Array<number>(k).fill(0);
  if (!zeroDrift) bestP[0] = bInit[0];
  let bestRes = evalResids(bestP);

  for (const step of [0.25, 0.1, 0.03, 0.01]) {
    let improved = true;
    let guard = 0;
    while (improved && guard++ < 25) {
      improved = false;
      for (let j = 0; j < k; j++) {
        for (const dir of [-1, 1]) {
          const cand = bestP.slice();
          cand[j] += dir * (j === 0 && !zeroDrift ? step * 0.5 : step);
          const r = evalResids(cand);
          if (r.sse < bestRes.sse - 1e-9) {
            bestP = cand;
            bestRes = r;
            improved = true;
          }
        }
      }
    }
  }

  function forecastChanges(H: number): number[] {
    let pos = 0;
    const c = zeroDrift ? 0 : bestP[pos++];
    const phi = bestP.slice(pos, pos + p);
    pos += p;
    const Phi = bestP.slice(pos, pos + P);
    pos += P;
    const theta = bestP.slice(pos, pos + q);
    pos += q;
    const Theta = bestP.slice(pos, pos + Q);

    const wExt = wClean.slice();
    const eExt = bestRes.eps.slice();
    const dyList: number[] = [];
    for (let h = 1; h <= H; h++) {
      const idx = wExt.length;
      let arPart = c;
      for (let i = 1; i <= p; i++) arPart += phi[i - 1] * wExt[idx - i];
      for (let j = 1; j <= P; j++) arPart += Phi[j - 1] * wExt[idx - j * s];
      for (let i = 1; i <= p; i++) {
        for (let j = 1; j <= P; j++) {
          arPart -= phi[i - 1] * Phi[j - 1] * wExt[idx - i - j * s];
        }
      }
      let maPart = 0;
      for (let i = 1; i <= q; i++) maPart += theta[i - 1] * eExt[idx - i];
      for (let j = 1; j <= Q; j++) maPart += Theta[j - 1] * eExt[idx - j * s];
      for (let i = 1; i <= q; i++) {
        for (let j = 1; j <= Q; j++) {
          maPart += theta[i - 1] * Theta[j - 1] * eExt[idx - i - j * s];
        }
      }
      const wHat = arPart + maPart;
      wExt.push(wHat);
      eExt.push(0);
      dyList.push(wHat);
    }
    return dyList;
  }

  return {
    sf,
    yAll,
    ySa,
    lastLevelNsa: yAll[yAll.length - 1],
    lastLevelSa: ySa[ySa.length - 1],
    params: bestP,
    forecastChanges,
  };
}

type ConformalWidth = {
  hw80: number;
  hw95: number;
  oosRmse: number;
};

function evaluateSarimaRocv(
  validRows: PrepRow[],
  isLog: boolean,
  col: string,
  spec: SarimaSpec,
  exclude2020: boolean
): ConformalWidth {
  const errs: number[] = [];
  for (let t = 16; t < validRows.length; t++) {
    const subRows = validRows.slice(0, t);
    const m = fitSarimaModel(subRows, isLog, col, spec, exclude2020);
    const dyHat = m.forecastChanges(1)[0];
    const qTarget = Number(validRows[t].qtr);
    const yHat = m.lastLevelSa + dyHat + m.sf[qTarget - 1];
    const yTrue = isLog
      ? Math.log(Number(validRows[t][col])) * 100
      : Number(validRows[t][col]);
    if (CLEAN_CAPI_CHECK(validRows[t])) errs.push(Math.abs(yTrue - yHat));
  }
  const q80 = Math.min(1, Math.ceil((errs.length + 1) * 0.8) / errs.length);
  const q95 = Math.min(1, Math.ceil((errs.length + 1) * 0.95) / errs.length);
  return {
    hw80: quantile(errs, q80),
    hw95: quantile(errs, q95),
    oosRmse: rms(errs),
  };
}

function loadLiveMacroInputs(prepRows: PrepRow[], anchors: ReferenceAnchors) {
  const {
    gdp2026Q2,
    bci2026Q2,
    bci2026Q3,
    pmiQ2,
    pmiQ3,
    pmiOct26,
    cpiQ2,
    cpiQ3,
    cpiOct26,
    repoQ2,
    repoQ3,
    fxQ2,
    fxQ3,
  } = anchors;
  const fxQ3Pct = (fxQ3 / fxQ2 - 1) * 100;

  const nonCovid = prepRows.filter(
    (r) =>
      Number(r.year) >= 2016 &&
      r.year !== "2020" &&
      r.gdp_growth_saar_nowcast !== ""
  );
  const ssGdp = Number(
    mean(nonCovid.map((r) => Number(r.gdp_growth_saar_nowcast))).toFixed(2)
  );
  const ssBci = Number(
    mean(nonCovid.map((r) => Number(r.bci_nowcast))).toFixed(1)
  );
  const ssPmi = Number(
    mean(nonCovid.map((r) => Number(r.pmi_sa_avg_nowcast))).toFixed(2)
  );
  const ssFx = Number(
    mean(nonCovid.map((r) => Number(r.usdzar_qoq_pct_nowcast))).toFixed(2)
  );

  return {
    q3_nowcast: {
      gdp_growth_saar_nowcast: gdp2026Q2,
      bci_nowcast: bci2026Q3,
      pmi_sa_avg_nowcast: pmiQ3,
      d_repo_rate_eop_nowcast: repoQ3 - repoQ2,
      cpi_yoy_avg_nowcast: cpiQ3,
      usdzar_qoq_pct_nowcast: fxQ3Pct,
      ls_stage_hours_nowcast: 0,
      d_bci_nowcast: bci2026Q3 - bci2026Q2,
      d_pmi_sa_avg_nowcast: pmiQ3 - pmiQ2,
      d_ls_stage_hours_nowcast: 0,
    } as Record<string, number>,
    q4_fcst_soq: {
      gdp_growth_saar_fcst_soq: gdp2026Q2,
      bci_fcst_soq: bci2026Q3,
      pmi_sa_avg_lag1_wd1: pmiQ3,
      d_repo_rate_eop_fcst_soq: repoQ3 - repoQ2,
      cpi_yoy_avg_lag1: cpiQ3,
      usdzar_qoq_pct_fcst_soq: fxQ3Pct,
      ls_stage_hours_fcst_soq: 0,
      d_bci_fcst_soq: bci2026Q3 - bci2026Q2,
      d_pmi_sa_avg_fcst_soq: pmiQ3 - pmiQ2,
      d_ls_stage_hours_fcst_soq: 0,
    } as Record<string, number>,
    steady_state: {
      gdp_growth_saar: ssGdp,
      bci: ssBci,
      pmi_sa_avg: ssPmi,
      d_repo_rate_eop: 0.0,
      cpi_yoy_avg: 4.5,
      usdzar_qoq_pct: ssFx,
      ls_stage_hours: 0,
    } as MacroInputs,
    anchors: {
      bci2026Q2,
      pmiQ2,
      cpiQ2,
      repoQ2,
      fxQ2,
      ls2026Q2: 0,
    },
    meta: {
      gdp2026Q2,
      bci2026Q3,
      pmiQ3,
      cpiQ3,
      repoQ3,
      fxQ3,
      fxQ3Pct,
      pmiOct26,
      cpiOct26,
    },
  };
}

function vecFromRow(
  r: Record<string, string | number>,
  mode: "nowcast" | "soq"
): number[] {
  if (mode === "nowcast") {
    return [
      Number(r.gdp_growth_saar_nowcast),
      Number(r.bci_nowcast) - 35.0,
      Number(r.pmi_sa_avg_nowcast) - 50.0,
      Number(r.d_repo_rate_eop_nowcast),
      Number(r.cpi_yoy_avg_nowcast) - 4.8,
      Number(r.usdzar_qoq_pct_nowcast),
      Number(r.ls_stage_hours_nowcast) / 1000.0,
      Number(r.d_bci_nowcast),
      Number(r.d_pmi_sa_avg_nowcast),
      Number(r.d_ls_stage_hours_nowcast) / 1000.0,
    ];
  }
  return [
    Number(r.gdp_growth_saar_fcst_soq),
    Number(r.bci_fcst_soq) - 35.0,
    Number(r.pmi_sa_avg_lag1_wd1) - 50.0,
    Number(r.d_repo_rate_eop_fcst_soq),
    Number(r.cpi_yoy_avg_lag1) - 4.8,
    Number(r.usdzar_qoq_pct_fcst_soq),
    Number(r.ls_stage_hours_fcst_soq) / 1000.0,
    Number(r.d_bci_fcst_soq),
    Number(r.d_pmi_sa_avg_fcst_soq),
    Number(r.d_ls_stage_hours_fcst_soq) / 1000.0,
  ];
}

function vecFromMacroState(
  m: MacroInputs,
  prev: { bci: number; pmi_sa_avg: number; ls_stage_hours: number }
): number[] {
  return [
    m.gdp_growth_saar,
    m.bci - 35.0,
    m.pmi_sa_avg - 50.0,
    m.d_repo_rate_eop,
    m.cpi_yoy_avg - 4.8,
    m.usdzar_qoq_pct,
    m.ls_stage_hours / 1000.0,
    m.bci - prev.bci,
    m.pmi_sa_avg - prev.pmi_sa_avg,
    (m.ls_stage_hours - prev.ls_stage_hours) / 1000.0,
  ];
}

function fitModelBundle(
  validRows: PrepRow[],
  isLog: boolean,
  col: string,
  exclude2020: boolean,
  mode: "nowcast" | "soq"
) {
  const yAll = validRows.map((r) =>
    isLog ? Math.log(Number(r[col])) * 100 : Number(r[col])
  );
  const sf = fitSeasonalClean(validRows, yAll, exclude2020);
  const ySa = yAll.map((v, i) => v - sf[Number(validRows[i].qtr) - 1]);
  const dySa = ySa.slice(1).map((v, i) => v - ySa[i]);

  const trainIdx: number[] = [];
  for (let i = 2; i < validRows.length; i++) {
    const r = validRows[i];
    const rp = validRows[i - 1];
    if (exclude2020 && (r.year === "2020" || rp.year === "2020")) continue;
    trainIdx.push(i);
  }
  const activePulses = PULSE_PERIODS.filter((pp) =>
    trainIdx.some((i) => validRows[i].period === pp)
  );
  const Y = trainIdx.map((i) => dySa[i - 1]);
  const pulseMat = trainIdx.map((i) =>
    activePulses.map((pp) => (validRows[i].period === pp ? 1 : 0))
  );
  const macroTrain = trainIdx.map((i) => vecFromRow(validRows[i], mode));
  const dyLag1Train = trainIdx.map((i) => dySa[i - 2]);
  const dyLag1Default = dySa[dySa.length - 1];

  const xOkun = trainIdx.map((_, k) => [
    1,
    macroTrain[k][0],
    macroTrain[k][1],
    macroTrain[k][2],
    ...pulseMat[k],
  ]);
  const betaOkun = olsFit(Y, xOkun).beta;

  const rawFeatTrain = trainIdx.map((_, k) => [dyLag1Train[k], ...macroTrain[k]]);
  const std = fitStandardizer(rawFeatTrain);
  const Ztrain = std.transformMat(rawFeatTrain);
  const Zmat = Ztrain.map((z, k) => [1, ...z, ...pulseMat[k]]);

  const ridgeFit = innerValidatePenalized(
    Zmat,
    Y,
    Ztrain[0].length,
    (sy, sx, keepCols, macroEnd, lam) =>
      ridgeSolve(
        sy,
        sx,
        keepCols.map((c) => (c >= 1 && c < macroEnd ? lam : 0))
      ),
    [5, 20, 60, 150, 400]
  );

  const lassoModel = innerValidatePenalized(
    Zmat,
    Y,
    Ztrain[0].length,
    (sy, sx, keepCols, macroEnd, lam) =>
      lassoFit(
        sy,
        sx,
        keepCols.map((c) => c >= 1 && c < macroEnd),
        lam
      ),
    [0.05, 0.15, 0.3, 0.5, 0.8]
  );

  const bTmp = ridgeSolve(Y, Zmat, [
    0,
    ...Array<number>(Ztrain[0].length).fill(15),
    ...Array<number>(activePulses.length).fill(0),
  ]);
  const pStart = 1 + Ztrain[0].length;
  const Yclean = Y.map((yv, k) => {
    let pe = 0;
    for (let p = 0; p < activePulses.length; p++) pe += bTmp[pStart + p] * pulseMat[k][p];
    return yv - pe;
  });
  const gbm = fitGBDT(rawFeatTrain, Yclean, 45, 0.04, 2, 4);

  function predict(testMacroVec: number[], dyLag1Override: number | null = null) {
    const dyLag1Test = dyLag1Override !== null ? dyLag1Override : dyLag1Default;
    const rawFeatTest = [dyLag1Test, ...testMacroVec];
    const Ztest = std.transform(rawFeatTest);

    const predsDy: Record<string, number> = {
      SA_Naive: 0,
      Okun_Core:
        betaOkun[0] +
        betaOkun[1] * testMacroVec[0] +
        betaOkun[2] * testMacroVec[1] +
        betaOkun[3] * testMacroVec[2],
      Ridge:
        ridgeFit.beta[0] +
        Ztest.reduce((s, v, j) => s + v * ridgeFit.beta[1 + j], 0),
      Lasso:
        lassoModel.beta[0] +
        Ztest.reduce((s, v, j) => s + v * lassoModel.beta[1 + j], 0),
      GBDT: gbm.predict(rawFeatTest),
    };
    const macroMix = (predsDy.Okun_Core + predsDy.Ridge + predsDy.Lasso) / 3;
    predsDy.Production_Official_Blend =
      0.65 * predsDy.SA_Naive + 0.35 * macroMix;
    predsDy.Top3_Employed_Blend =
      (predsDy.Okun_Core + predsDy.Ridge + predsDy.GBDT) / 3;

    return {
      sf,
      lastLevelNsa: yAll[yAll.length - 1],
      lastLevelSa: ySa[ySa.length - 1],
      predsDy,
      nTrain: trainIdx.length,
    };
  }

  return {
    predict,
    sf,
    yAll,
    ySa,
    lastLevelNsa: yAll[yAll.length - 1],
    lastLevelSa: ySa[ySa.length - 1],
    nTrain: trainIdx.length,
  };
}

export type SimulateOptions = {
  exclude2020?: boolean;
  horizonQuarters?: number;
  pathMode?: PathMode;
  modelChoice?: ModelChoice;
};

export function createForecastEngine(
  bundle: ForecastBundle = rawBundle as ForecastBundle
) {
  const { prepRows, oosPreds, summaryRows, noiseRows, referenceAnchors } = bundle;
  const live = loadLiveMacroInputs(prepRows, referenceAnchors);

  function getConformalHW(
    target: string,
    regime: CovidRegime,
    modelId: string,
    mult = 1.0
  ): ConformalWidth {
    const errs = oosPreds
      .filter(
        (r) =>
          r.target === target &&
          r.covid_regime === regime &&
          r.model_id === modelId &&
          r.clean_capi_flag === "1"
      )
      .map((r) => Math.abs(Number(r.error)));
    const q80 = Math.min(1, Math.ceil((errs.length + 1) * 0.8) / errs.length);
    const q95 = Math.min(1, Math.ceil((errs.length + 1) * 0.95) / errs.length);
    return {
      hw80: quantile(errs, q80) * mult,
      hw95: quantile(errs, q95) * mult,
      oosRmse: rms(errs),
    };
  }

  function getBlendHW(regime: CovidRegime, mult = 1.0): ConformalWidth {
    const sa = oosPreds.filter(
      (r) =>
        r.target === "official_rate" &&
        r.covid_regime === regime &&
        r.model_id === "SA_Naive" &&
        r.clean_capi_flag === "1"
    );
    const ok = oosPreds.filter(
      (r) =>
        r.target === "official_rate" &&
        r.covid_regime === regime &&
        r.model_id === "Okun_Core" &&
        r.clean_capi_flag === "1"
    );
    const rd = oosPreds.filter(
      (r) =>
        r.target === "official_rate" &&
        r.covid_regime === regime &&
        r.model_id === "Ridge" &&
        r.clean_capi_flag === "1"
    );
    const ls = oosPreds.filter(
      (r) =>
        r.target === "official_rate" &&
        r.covid_regime === regime &&
        r.model_id === "Lasso" &&
        r.clean_capi_flag === "1"
    );
    const absErrs = sa.map((r, i) => {
      const f =
        0.65 * Number(r.forecast) +
        0.35 *
          ((Number(ok[i].forecast) +
            Number(rd[i].forecast) +
            Number(ls[i].forecast)) /
            3);
      return Math.abs(Number(r.actual) - f);
    });
    const q80 = Math.min(1, Math.ceil((absErrs.length + 1) * 0.8) / absErrs.length);
    const q95 = Math.min(1, Math.ceil((absErrs.length + 1) * 0.95) / absErrs.length);
    return {
      hw80: quantile(absErrs, q80) * mult,
      hw95: quantile(absErrs, q95) * mult,
      oosRmse: rms(absErrs),
    };
  }

  function getEmpTop3HW(regime: CovidRegime): ConformalWidth {
    const ok = oosPreds.filter(
      (r) =>
        r.target === "employed_k" &&
        r.covid_regime === regime &&
        r.model_id === "Okun_Core" &&
        r.clean_capi_flag === "1"
    );
    const rd = oosPreds.filter(
      (r) =>
        r.target === "employed_k" &&
        r.covid_regime === regime &&
        r.model_id === "Ridge" &&
        r.clean_capi_flag === "1"
    );
    const gb = oosPreds.filter(
      (r) =>
        r.target === "employed_k" &&
        r.covid_regime === regime &&
        r.model_id === "GBDT" &&
        r.clean_capi_flag === "1"
    );
    const absErrs = ok.map((r, i) =>
      Math.abs(
        Number(r.actual) -
          (Number(r.forecast) +
            Number(rd[i].forecast) +
            Number(gb[i].forecast)) /
            3
      )
    );
    const q80 = Math.min(1, Math.ceil((absErrs.length + 1) * 0.8) / absErrs.length);
    const q95 = Math.min(1, Math.ceil((absErrs.length + 1) * 0.95) / absErrs.length);
    return {
      hw80: quantile(absErrs, q80),
      hw95: quantile(absErrs, q95),
      oosRmse: rms(absErrs),
    };
  }

  const offValid = prepRows.filter((r) => r.official_rate !== "");
  const empValid = prepRows.filter((r) => r.employed_k !== "");

  const OFF_SARIMA_SPEC: SarimaSpec = {
    p: 0,
    q: 1,
    P: 0,
    Q: 1,
    zeroDrift: true,
    pen: 0.2,
    name: "SARIMA(0,1,1)(0,0,1)[4]",
  };
  const EMP_SARIMA_SPEC: SarimaSpec = {
    p: 1,
    q: 0,
    P: 1,
    Q: 0,
    zeroDrift: false,
    pen: 0.2,
    name: "SARIMA(1,1,0)(1,0,0)[4]",
  };

  const bundles = {
    offNowEx20: fitModelBundle(offValid, false, "official_rate", true, "nowcast"),
    offNowW20: fitModelBundle(offValid, false, "official_rate", false, "nowcast"),
    offSoqEx20: fitModelBundle(offValid, false, "official_rate", true, "soq"),
    offSoqW20: fitModelBundle(offValid, false, "official_rate", false, "soq"),
    empNowW20: fitModelBundle(empValid, true, "employed_k", false, "nowcast"),
    empNowEx20: fitModelBundle(empValid, true, "employed_k", true, "nowcast"),
    empSoqW20: fitModelBundle(empValid, true, "employed_k", false, "soq"),
    empSoqEx20: fitModelBundle(empValid, true, "employed_k", true, "soq"),
    sarimaOffEx20: fitSarimaModel(offValid, false, "official_rate", OFF_SARIMA_SPEC, true),
    sarimaOffW20: fitSarimaModel(offValid, false, "official_rate", OFF_SARIMA_SPEC, false),
    sarimaEmpEx20: fitSarimaModel(empValid, true, "employed_k", EMP_SARIMA_SPEC, true),
    sarimaEmpW20: fitSarimaModel(empValid, true, "employed_k", EMP_SARIMA_SPEC, false),
  };

  const conformalH1: {
    official_rate: Record<CovidRegime, Record<string, ConformalWidth>>;
    employed_k: Record<
      "with_2020" | "ex_2020" | "with_2020_SARIMA" | "ex_2020_SARIMA",
      ConformalWidth
    >;
  } = {
    official_rate: {
      ex_2020: {
        SARIMA: evaluateSarimaRocv(offValid, false, "official_rate", OFF_SARIMA_SPEC, true),
        Production_Official_Blend: getBlendHW("ex_2020", 1.0),
        SA_Naive: getConformalHW("official_rate", "ex_2020", "SA_Naive"),
        Okun_Core: getConformalHW("official_rate", "ex_2020", "Okun_Core"),
        Ridge: getConformalHW("official_rate", "ex_2020", "Ridge"),
        Lasso: getConformalHW("official_rate", "ex_2020", "Lasso"),
        GBDT: getConformalHW("official_rate", "ex_2020", "GBDT"),
      },
      with_2020: {
        SARIMA: evaluateSarimaRocv(offValid, false, "official_rate", OFF_SARIMA_SPEC, false),
        Production_Official_Blend: getBlendHW("with_2020", 1.0),
        SA_Naive: getConformalHW("official_rate", "with_2020", "SA_Naive"),
        Okun_Core: getConformalHW("official_rate", "with_2020", "Okun_Core"),
        Ridge: getConformalHW("official_rate", "with_2020", "Ridge"),
        Lasso: getConformalHW("official_rate", "with_2020", "Lasso"),
        GBDT: getConformalHW("official_rate", "with_2020", "GBDT"),
      },
    },
    employed_k: {
      with_2020: getEmpTop3HW("with_2020"),
      ex_2020: getEmpTop3HW("ex_2020"),
      with_2020_SARIMA: evaluateSarimaRocv(empValid, true, "employed_k", EMP_SARIMA_SPEC, false),
      ex_2020_SARIMA: evaluateSarimaRocv(empValid, true, "employed_k", EMP_SARIMA_SPEC, true),
    },
  };

  function defaultMacroInputs(): MacroInputs {
    return {
      gdp_growth_saar: Number(live.q3_nowcast.gdp_growth_saar_nowcast.toFixed(2)),
      bci: Number(live.q3_nowcast.bci_nowcast.toFixed(1)),
      pmi_sa_avg: Number(live.q3_nowcast.pmi_sa_avg_nowcast.toFixed(2)),
      d_repo_rate_eop: Number(live.q3_nowcast.d_repo_rate_eop_nowcast.toFixed(2)),
      cpi_yoy_avg: Number(live.q3_nowcast.cpi_yoy_avg_nowcast.toFixed(2)),
      usdzar_qoq_pct: Number(live.q3_nowcast.usdzar_qoq_pct_nowcast.toFixed(2)),
      ls_stage_hours: 0,
    };
  }

  function sanitizeInputs(overrides?: Partial<MacroInputs> | null): MacroInputs {
    const base = defaultMacroInputs();
    if (!overrides) return base;
    const num = (v: unknown, fallback: number, lo: number, hi: number) => {
      const parsed = Number(v);
      if (!Number.isFinite(parsed)) return fallback;
      return Math.min(hi, Math.max(lo, parsed));
    };
    return {
      gdp_growth_saar: num(overrides.gdp_growth_saar, base.gdp_growth_saar, -12, 12),
      bci: num(overrides.bci, base.bci, 5, 90),
      pmi_sa_avg: num(overrides.pmi_sa_avg, base.pmi_sa_avg, 25, 75),
      d_repo_rate_eop: num(overrides.d_repo_rate_eop, base.d_repo_rate_eop, -3, 3),
      cpi_yoy_avg: num(overrides.cpi_yoy_avg, base.cpi_yoy_avg, 0, 15),
      usdzar_qoq_pct: num(overrides.usdzar_qoq_pct, base.usdzar_qoq_pct, -25, 30),
      ls_stage_hours: num(overrides.ls_stage_hours, base.ls_stage_hours, 0, 5000),
    };
  }

  function buildHorizonMacroPath(
    eff: MacroInputs,
    horizonQuarters: number,
    pathMode: PathMode
  ) {
    const ss = live.steady_state;
    const q2Anchor = {
      bci: live.anchors.bci2026Q2,
      pmi_sa_avg: live.anchors.pmiQ2,
      ls_stage_hours: live.anchors.ls2026Q2,
    };

    const steps: { h: number; macro: MacroInputs; vec: number[] }[] = [];
    let prevState = q2Anchor;
    let curState: MacroInputs = { ...eff };

    for (let h = 1; h <= horizonQuarters; h++) {
      if (h <= 2) {
        curState = { ...eff };
        const vec = vecFromMacroState(curState, q2Anchor);
        steps.push({ h, macro: { ...curState }, vec });
        prevState = { ...curState };
      } else if (pathMode === "sustained") {
        const nextState: MacroInputs = { ...eff, d_repo_rate_eop: 0 };
        const vec = vecFromMacroState(nextState, prevState);
        steps.push({ h, macro: nextState, vec });
        prevState = nextState;
        curState = nextState;
      } else {
        const decay = 0.65;
        const nextState: MacroInputs = {
          gdp_growth_saar:
            ss.gdp_growth_saar + decay * (curState.gdp_growth_saar - ss.gdp_growth_saar),
          bci: ss.bci + decay * (curState.bci - ss.bci),
          pmi_sa_avg: ss.pmi_sa_avg + decay * (curState.pmi_sa_avg - ss.pmi_sa_avg),
          d_repo_rate_eop: 0.5 * curState.d_repo_rate_eop,
          cpi_yoy_avg: ss.cpi_yoy_avg + decay * (curState.cpi_yoy_avg - ss.cpi_yoy_avg),
          usdzar_qoq_pct:
            ss.usdzar_qoq_pct + decay * (curState.usdzar_qoq_pct - ss.usdzar_qoq_pct),
          ls_stage_hours: Math.max(
            0,
            ss.ls_stage_hours + decay * (curState.ls_stage_hours - ss.ls_stage_hours)
          ),
        };
        const vec = vecFromMacroState(nextState, prevState);
        steps.push({ h, macro: nextState, vec });
        prevState = nextState;
        curState = nextState;
      }
    }
    return steps;
  }

  function buildAnnualSummary(
    offSeries: OfficialForecastPoint[],
    empSeries: EmployedForecastPoint[]
  ): AnnualSummaryRow[] {
    const byYear = new Map<
      number,
      {
        year: number;
        quarters: number;
        offNsa: number[];
        offSa: number[];
        empNsa: number[];
        empSa: number[];
        lastOff: OfficialForecastPoint;
        lastEmp: EmployedForecastPoint;
      }
    >();
    offSeries.forEach((pt, idx) => {
      if (!byYear.has(pt.year)) {
        byYear.set(pt.year, {
          year: pt.year,
          quarters: 0,
          offNsa: [],
          offSa: [],
          empNsa: [],
          empSa: [],
          lastOff: pt,
          lastEmp: empSeries[idx],
        });
      }
      const g = byYear.get(pt.year)!;
      g.quarters += 1;
      g.offNsa.push(pt.pred_nsa);
      g.offSa.push(pt.pred_sa);
      g.empNsa.push(empSeries[idx].pred_nsa);
      g.empSa.push(empSeries[idx].pred_sa);
      g.lastOff = pt;
      g.lastEmp = empSeries[idx];
    });
    return Array.from(byYear.values()).map((g) => ({
      year: g.year,
      quarters_covered: g.quarters,
      avg_official_rate_nsa: Number(mean(g.offNsa).toFixed(2)),
      end_period: g.lastOff.period,
      end_official_rate_nsa: g.lastOff.pred_nsa,
      end_pi80: g.lastOff.pi80,
      avg_employed_k_nsa: Number(mean(g.empNsa).toFixed(1)),
      end_employed_k_nsa: g.lastEmp.pred_nsa,
      end_jobs_vs_2026q2_k: g.lastEmp.jobs_vs_base_nsa_k,
    }));
  }

  function simulateScenario(
    overrides: Partial<MacroInputs> | null = null,
    options: SimulateOptions = {}
  ): SimulationResult {
    const t0 = nowMs();
    const exclude2020 =
      options.exclude2020 !== undefined ? Boolean(options.exclude2020) : true;
    const regime: CovidRegime = exclude2020 ? "ex_2020" : "with_2020";
    const rawH = Number(options.horizonQuarters);
    const horizonQuarters = Number.isFinite(rawH)
      ? Math.min(MAX_HORIZON_Q, Math.max(2, Math.round(rawH)))
      : DEFAULT_HORIZON_Q;
    const pathMode: PathMode =
      options.pathMode === "sustained" ? "sustained" : "mean_reverting";
    const modelChoice: ModelChoice =
      options.modelChoice &&
      (["sarima", "sarimax", "ensemble"] as const).includes(options.modelChoice)
        ? options.modelChoice
        : "sarima";

    const effectiveInputs = sanitizeInputs(overrides);
    const liveBaseInputs = defaultMacroInputs();

    const scenarioPath = overrides
      ? buildHorizonMacroPath(effectiveInputs, horizonQuarters, pathMode)
      : (() => {
          const steps = buildHorizonMacroPath(
            liveBaseInputs,
            horizonQuarters,
            pathMode
          );
          steps[0].vec = vecFromRow(live.q3_nowcast, "nowcast");
          if (steps[1]) steps[1].vec = vecFromRow(live.q4_fcst_soq, "soq");
          return steps;
        })();

    const liveBaselinePath = (() => {
      const steps = buildHorizonMacroPath(
        liveBaseInputs,
        horizonQuarters,
        pathMode
      );
      steps[0].vec = vecFromRow(live.q3_nowcast, "nowcast");
      if (steps[1]) steps[1].vec = vecFromRow(live.q4_fcst_soq, "soq");
      return steps;
    })();

    const offNowBundle = exclude2020 ? bundles.offNowEx20 : bundles.offNowW20;
    const offSoqBundle = exclude2020 ? bundles.offSoqEx20 : bundles.offSoqW20;
    const empNowBundle = exclude2020 ? bundles.empNowEx20 : bundles.empNowW20;
    const empSoqBundle = exclude2020 ? bundles.empSoqEx20 : bundles.empSoqW20;
    const sarimaOffBundle = exclude2020
      ? bundles.sarimaOffEx20
      : bundles.sarimaOffW20;
    const sarimaEmpBundle = exclude2020
      ? bundles.sarimaEmpEx20
      : bundles.sarimaEmpW20;

    const confOff = conformalH1.official_rate[regime];
    const sarimaOffDys = sarimaOffBundle.forecastChanges(horizonQuarters);
    const sarimaEmpDys = sarimaEmpBundle.forecastChanges(horizonQuarters);

    const empUseSarima = modelChoice === "sarima" || modelChoice === "sarimax";
    const empHwBase = empUseSarima
      ? conformalH1.employed_k[`${regime}_SARIMA`]
      : conformalH1.employed_k[regime];

    const modelKeys: { id: string; label: string; isSarima?: boolean }[] = [
      { id: "SARIMA", label: "SARIMA(0,1,1)(0,0,1)[4] (Primary)", isSarima: true },
      {
        id: "Production_Official_Blend",
        label: "Macro Ensemble (65% SA_Naive + 35% Okun/Ridge/Lasso)",
      },
      { id: "SA_Naive", label: "Seasonal Baseline (SA_Naive)" },
      { id: "Okun_Core", label: "Okun Law OLS" },
      { id: "Ridge", label: "Ridge Macro Regression" },
      { id: "Lasso", label: "Lasso Macro Regression" },
      { id: "GBDT", label: "Gradient Boosted Trees" },
    ];

    const modelState: Record<
      string,
      {
        sa: number;
        prevDy: number | null;
        q3: ModelSnapshot | null;
        q4: ModelSnapshot | null;
        end: ModelSnapshot | null;
      }
    > = {};
    for (const m of modelKeys) {
      modelState[m.id] = {
        sa: offNowBundle.lastLevelSa,
        prevDy: null,
        q3: null,
        q4: null,
        end: null,
      };
    }

    let mainOffSa = offNowBundle.lastLevelSa;
    let prevBlendDy: number | null = null;
    let prevBaseBlendDy: number | null = null;

    const q2EmpAnchorK = 16739.0;
    const empSf = empUseSarima ? sarimaEmpBundle.sf : empNowBundle.sf;
    const q2EmpSaAnchorK = q2EmpAnchorK / Math.exp(empSf[1] / 100);
    let mainEmpSa = q2EmpSaAnchorK;
    let prevEmpG: number | null = -0.514;
    let prevBaseEmpG: number | null = -0.514;

    const offSeries: OfficialForecastPoint[] = [];
    const empSeries: EmployedForecastPoint[] = [];

    for (let idx = 0; idx < scenarioPath.length; idx++) {
      const step = scenarioPath[idx];
      const baseStep = liveBaselinePath[idx];
      const h = step.h;
      const cal = addQuarters("2026Q2", h);
      const sfIdx = cal.qtr - 1;

      const offBundle = h === 1 ? offNowBundle : offSoqBundle;
      const empBundle = h === 1 ? empNowBundle : empSoqBundle;

      const offPredScen = offBundle.predict(step.vec, prevBlendDy);
      const offPredBase = offBundle.predict(baseStep.vec, prevBaseBlendDy);
      const blendDyScen = offPredScen.predsDy.Production_Official_Blend;
      const blendDyBase = offPredBase.predsDy.Production_Official_Blend;

      const sarimaDyOff = sarimaOffDys[idx];
      let chosenOffDy: number;
      let chosenOffConf: ConformalWidth;
      if (modelChoice === "sarima") {
        chosenOffDy = sarimaDyOff;
        chosenOffConf = confOff.SARIMA;
      } else if (modelChoice === "sarimax") {
        const macroShift = blendDyScen - blendDyBase;
        chosenOffDy = sarimaDyOff + macroShift;
        chosenOffConf = confOff.SARIMA;
      } else {
        chosenOffDy = blendDyScen;
        chosenOffConf = confOff.Production_Official_Blend;
      }
      prevBlendDy = blendDyScen;
      prevBaseBlendDy = blendDyBase;

      const offSf = modelChoice === "ensemble" ? offPredScen.sf : sarimaOffBundle.sf;
      mainOffSa = Math.min(70, Math.max(5, mainOffSa + chosenOffDy));
      const mainOffNsa = Math.min(70, Math.max(5, mainOffSa + offSf[sfIdx]));
      const scaleOff = horizonScale("official_rate", h);
      const hwOff80 = chosenOffConf.hw80 * scaleOff;
      const hwOff95 = chosenOffConf.hw95 * scaleOff;

      const vintageLabel =
        modelChoice === "sarima"
          ? `${OFF_SARIMA_SPEC.name} Projection`
          : modelChoice === "sarimax"
          ? `${OFF_SARIMA_SPEC.name} + Macro Scenario`
          : h <= 2
          ? "Step 9 Production Blend"
          : "Multi-Year Ensemble Projection";

      offSeries.push({
        horizon_q: h,
        period: cal.period,
        year: cal.year,
        qtr: cal.qtr,
        vintage: vintageLabel,
        pred_dy_sa: Number(chosenOffDy.toFixed(3)),
        pred_sa: Number(mainOffSa.toFixed(2)),
        pred_nsa: Number(mainOffNsa.toFixed(2)),
        seasonal_factor: Number(offSf[sfIdx].toFixed(3)),
        pi80: [
          Number((mainOffNsa - hwOff80).toFixed(2)),
          Number((mainOffNsa + hwOff80).toFixed(2)),
        ],
        pi95: [
          Number((mainOffNsa - hwOff95).toFixed(2)),
          Number((mainOffNsa + hwOff95).toFixed(2)),
        ],
        oos_clean_rmse: Number((chosenOffConf.oosRmse * scaleOff).toFixed(4)),
      });

      for (const m of modelKeys) {
        const st = modelState[m.id];
        let dyM: number;
        let sfM: number;
        if (m.isSarima) {
          dyM = sarimaDyOff;
          sfM = sarimaOffBundle.sf[sfIdx];
        } else {
          const mPred = offBundle.predict(step.vec, st.prevDy);
          dyM = mPred.predsDy[m.id];
          sfM = mPred.sf[sfIdx];
        }
        st.sa = Math.min(70, Math.max(5, st.sa + dyM));
        const nsaM = Math.min(70, Math.max(5, st.sa + sfM));
        const hwM80 = confOff[m.id].hw80 * scaleOff;
        const hwM95 = confOff[m.id].hw95 * scaleOff;
        const snap: ModelSnapshot = {
          period: cal.period,
          pred_dy_sa: Number(dyM.toFixed(3)),
          pred_sa: Number(st.sa.toFixed(2)),
          pred_nsa: Number(nsaM.toFixed(2)),
          seasonal_factor: Number(sfM.toFixed(3)),
          pi80: [
            Number((nsaM - hwM80).toFixed(2)),
            Number((nsaM + hwM80).toFixed(2)),
          ],
          pi95: [
            Number((nsaM - hwM95).toFixed(2)),
            Number((nsaM + hwM95).toFixed(2)),
          ],
        };
        st.prevDy = dyM;
        if (h === 1) st.q3 = snap;
        if (h === 2) st.q4 = snap;
        st.end = snap;
      }

      const empPredScen = empBundle.predict(step.vec, prevEmpG);
      const empPredBase = empBundle.predict(baseStep.vec, prevBaseEmpG);
      const empBlendGScen = empPredScen.predsDy.Top3_Employed_Blend;
      const empBlendGBase = empPredBase.predsDy.Top3_Employed_Blend;
      const sarimaEmpG = sarimaEmpDys[idx];

      let chosenEmpG: number;
      if (modelChoice === "sarima") {
        chosenEmpG = sarimaEmpG;
      } else if (modelChoice === "sarimax") {
        chosenEmpG = sarimaEmpG + (empBlendGScen - empBlendGBase);
      } else {
        chosenEmpG = empBlendGScen;
      }
      prevEmpG = empBlendGScen;
      prevBaseEmpG = empBlendGBase;

      mainEmpSa = mainEmpSa * Math.exp(chosenEmpG / 100);
      const sfEmp = empSf[sfIdx];
      const mainEmpNsa = mainEmpSa * Math.exp(sfEmp / 100);
      const scaleEmp = horizonScale("employed_k", h);
      const hwEmp80 = empHwBase.hw80 * scaleEmp;
      const hwEmp95 = empHwBase.hw95 * scaleEmp;

      empSeries.push({
        horizon_q: h,
        period: cal.period,
        year: cal.year,
        qtr: cal.qtr,
        vintage: empUseSarima ? EMP_SARIMA_SPEC.name : "Top3_Employed_Blend",
        model_id: empUseSarima ? "SARIMA" : "Top3_Employed_Blend",
        pred_dy_sa_pct: Number(chosenEmpG.toFixed(3)),
        pred_sa: Number(mainEmpSa.toFixed(1)),
        pred_nsa: Number(mainEmpNsa.toFixed(1)),
        jobs_change_nsa_k:
          h === 1
            ? Number((mainEmpNsa - q2EmpAnchorK).toFixed(1))
            : Number((mainEmpNsa - empSeries[h - 2].pred_nsa).toFixed(1)),
        jobs_vs_base_nsa_k: Number((mainEmpNsa - q2EmpAnchorK).toFixed(1)),
        jobs_change_sa_k: Number((mainEmpSa - q2EmpSaAnchorK).toFixed(1)),
        seasonal_factor_pct: Number(sfEmp.toFixed(3)),
        pi80: [
          Number((mainEmpNsa * Math.exp(-hwEmp80 / 100)).toFixed(1)),
          Number((mainEmpNsa * Math.exp(hwEmp80 / 100)).toFixed(1)),
        ],
        pi95: [
          Number((mainEmpNsa * Math.exp(-hwEmp95 / 100)).toFixed(1)),
          Number((mainEmpNsa * Math.exp(hwEmp95 / 100)).toFixed(1)),
        ],
        oos_clean_rmse_pct: Number((empHwBase.oosRmse * scaleEmp).toFixed(4)),
      });
    }

    const models: ComparisonModel[] = modelKeys.map((m) => ({
      model_id: m.id,
      model_label: m.label,
      oos_clean_rmse: Number(confOff[m.id].oosRmse.toFixed(4)),
      q3: modelState[m.id].q3!,
      q4: modelState[m.id].q4!,
      end: modelState[m.id].end!,
    }));

    const q3Off = offSeries[0];
    const q4Off = offSeries[1] || offSeries[0];
    const endOff = offSeries[offSeries.length - 1];
    const q4_2027Off = offSeries.find((p) => p.period === "2027Q4") || endOff;

    const q3Emp = empSeries[0];
    const endEmp = empSeries[empSeries.length - 1];
    const q4_2027Emp = empSeries.find((p) => p.period === "2027Q4") || endEmp;

    const latencyMs = Number((nowMs() - t0).toFixed(2));

    return {
      covid_regime: regime,
      exclude2020,
      model_choice: modelChoice,
      model_spec: {
        official_rate:
          modelChoice === "ensemble"
            ? "Production_Official_Blend"
            : OFF_SARIMA_SPEC.name,
        employed_k:
          modelChoice === "ensemble"
            ? "Top3_Employed_Blend"
            : EMP_SARIMA_SPEC.name,
      },
      horizon_quarters: horizonQuarters,
      path_mode: pathMode,
      latency_ms: latencyMs,
      inputs: effectiveInputs,
      steady_state: live.steady_state,
      annual_summary: buildAnnualSummary(offSeries, empSeries),
      official_rate: {
        base_period: "2026Q2",
        base_nsa: Number(offNowBundle.lastLevelNsa.toFixed(2)),
        base_sa: Number(offNowBundle.lastLevelSa.toFixed(2)),
        production: {
          q3: q3Off,
          q4: q4Off,
          q4_2027: q4_2027Off,
          end: endOff,
        },
        series: offSeries,
        models,
      },
      employed_k: {
        base_period: "2026Q2",
        base_nsa: q2EmpAnchorK,
        base_sa: Number(q2EmpSaAnchorK.toFixed(1)),
        q3: q3Emp,
        q4_2027: q4_2027Emp,
        end: endEmp,
        series: empSeries,
      },
    };
  }

  function getDashboardPayload(): DashboardPayload {
    const historyOfficial: HistoryOfficialPoint[] = offValid.map((r, i) => ({
      period: r.period,
      year: Number(r.year),
      qtr: Number(r.qtr),
      source: r.source || "microdata",
      official_rate_nsa: Number(Number(r.official_rate).toFixed(2)),
      official_rate_sa: Number(bundles.offNowEx20.ySa[i].toFixed(2)),
      covid_cati_shock:
        r.year === "2020" || (r.year === "2021" && Number(r.qtr) <= 4),
    }));

    const historyEmployed: HistoryEmployedPoint[] = empValid.map((r, i) => ({
      period: r.period,
      year: Number(r.year),
      qtr: Number(r.qtr),
      employed_k_nsa: Number(Number(r.employed_k).toFixed(1)),
      employed_k_sa: Number(Math.exp(bundles.empNowEx20.ySa[i] / 100).toFixed(1)),
    }));
    historyEmployed.push({
      period: "2026Q2",
      year: 2026,
      qtr: 2,
      employed_k_nsa: 16739.0,
      employed_k_sa: Number(
        (16739.0 / Math.exp(bundles.empNowEx20.sf[1] / 100)).toFixed(1)
      ),
      is_anchor: true,
    });

    const noiseOfficialClean = noiseRows.find(
      (r) => r.target === "official_rate" && r.regime.startsWith("OOS Clean")
    );
    const noiseEmployedClean = noiseRows.find(
      (r) => r.target === "employed_k" && r.regime.startsWith("OOS Clean")
    );

    const benchmarks: BenchmarkRow[] = summaryRows
      .filter((r) => r.target === "official_rate" && r.eval_subset === "clean_capi")
      .map((r) => ({
        covid_regime: r.covid_regime,
        model_id: r.model_id,
        rmse: Number(r.rmse),
        mae: Number(r.mae),
        noise_mse_share_pct: Number(r.noise_mse_share_pct),
      }));

    const base = defaultMacroInputs();
    const sliders: SliderDef[] = [
      {
        key: "gdp_growth_saar",
        label: "Economic Growth (GDP)",
        unit: "%",
        min: -6.0,
        max: 6.0,
        step: 0.01,
        baseline: base.gdp_growth_saar,
        hint: "Annualized quarterly GDP growth rate",
      },
      {
        key: "bci",
        label: "Business Confidence (BCI)",
        unit: "pts",
        min: 10,
        max: 80,
        step: 0.5,
        baseline: base.bci,
        hint: "0–100 scale (above 50 = net optimistic)",
      },
      {
        key: "pmi_sa_avg",
        label: "Manufacturing Activity (PMI)",
        unit: "pts",
        min: 35,
        max: 65,
        step: 0.01,
        baseline: base.pmi_sa_avg,
        hint: "Above 50 = expanding factory activity",
      },
      {
        key: "d_repo_rate_eop",
        label: "Interest Rate Change (Repo)",
        unit: "pp",
        min: -1.5,
        max: 1.5,
        step: 0.25,
        baseline: base.d_repo_rate_eop,
        hint: "Quarterly change in SARB policy rate",
      },
      {
        key: "cpi_yoy_avg",
        label: "Inflation (CPI)",
        unit: "% YoY",
        min: 2.0,
        max: 9.0,
        step: 0.01,
        baseline: base.cpi_yoy_avg,
        hint: "SARB target range is 3%–6%",
      },
      {
        key: "usdzar_qoq_pct",
        label: "Rand Exchange Move (USD/ZAR)",
        unit: "% QoQ",
        min: -12.0,
        max: 15.0,
        step: 0.01,
        baseline: base.usdzar_qoq_pct,
        hint: "+ means weaker Rand; - means stronger Rand",
      },
      {
        key: "ls_stage_hours",
        label: "Power Cuts (Load-Shedding)",
        unit: "stage-hrs",
        min: 0,
        max: 3000,
        step: 50,
        baseline: base.ls_stage_hours,
        hint: "Quarterly outage intensity (0 = no cuts)",
      },
    ];

    const presets: PresetDef[] = [
      { id: "live", name: "Current Data (SARIMA)", values: base },
      {
        id: "upside",
        name: "Stronger Economy",
        values: {
          gdp_growth_saar: 3.2,
          bci: 54,
          pmi_sa_avg: 54.5,
          d_repo_rate_eop: -0.5,
          cpi_yoy_avg: 3.8,
          usdzar_qoq_pct: -3.5,
          ls_stage_hours: 0,
        },
      },
      {
        id: "easing",
        name: "Interest Rate Cuts",
        values: {
          gdp_growth_saar: 1.8,
          bci: 46,
          pmi_sa_avg: 51.5,
          d_repo_rate_eop: -0.75,
          cpi_yoy_avg: 3.5,
          usdzar_qoq_pct: -1.5,
          ls_stage_hours: 0,
        },
      },
      {
        id: "shock",
        name: "Slowdown + Power Cuts",
        values: {
          gdp_growth_saar: -2.4,
          bci: 26,
          pmi_sa_avg: 43.0,
          d_repo_rate_eop: 0.75,
          cpi_yoy_avg: 6.4,
          usdzar_qoq_pct: 7.5,
          ls_stage_hours: 1400,
        },
      },
    ];

    return {
      history: {
        official_rate: historyOfficial,
        employed_k: historyEmployed,
      },
      survey_noise_floors: {
        official_rate_pp: noiseOfficialClean
          ? Number(noiseOfficialClean.rms_se_floor)
          : 0.4894,
        employed_k_pct: noiseEmployedClean
          ? Number(noiseEmployedClean.rms_se_floor)
          : 0.811,
      },
      benchmarks,
      live_meta: live.meta,
      steady_state: live.steady_state,
      horizon_options: [
        { quarters: 2, label: "Through Q4 2026" },
        { quarters: 6, label: "Through Q4 2027" },
        { quarters: 10, label: "Through Q4 2028" },
        { quarters: 14, label: "Through Q4 2029" },
      ],
      default_horizon_quarters: DEFAULT_HORIZON_Q,
      default_model_choice: "sarima",
      sliders,
      presets,
      baseline: {
        ex_2020: simulateScenario(null, {
          exclude2020: true,
          horizonQuarters: MAX_HORIZON_Q,
          pathMode: "mean_reverting",
          modelChoice: "sarima",
        }),
        with_2020: simulateScenario(null, {
          exclude2020: false,
          horizonQuarters: MAX_HORIZON_Q,
          pathMode: "mean_reverting",
          modelChoice: "sarima",
        }),
      },
    };
  }

  return {
    simulateScenario,
    getDashboardPayload,
    defaultMacroInputs,
    summaryRows,
    noiseRows,
  };
}

let cachedEngine: ReturnType<typeof createForecastEngine> | null = null;

export function getForecastEngine() {
  if (!cachedEngine) {
    cachedEngine = createForecastEngine();
  }
  return cachedEngine;
}

