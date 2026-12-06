const fs = require('node:fs');

interface PendingOrder {
  side: 'buy' | 'sell';
  t: number;
}

const assets = ['ETH', 'SOL', 'RAY'] as const;
type AssetName = typeof assets[number];

const closes: Record<AssetName, bigint[]> = {
  ETH: [],
  SOL: [],
  RAY: [],
};

const sum192Map: Record<AssetName, bigint> = {
  ETH: 0n,
  SOL: 0n,
  RAY: 0n,
};

const held: Record<AssetName, boolean> = {
  ETH: false,
  SOL: false,
  RAY: false,
};

const pending: Record<AssetName, PendingOrder | null> = {
  ETH: null,
  SOL: null,
  RAY: null,
};

let traded = false;
let tFirst: number | null = null;

function processLine(line: string) {
  if (line.trim() === '') {
    console.log(JSON.stringify({ action: 'hold' }));
    return;
  }

  let parsed: any;
  try {
    parsed = JSON.parse(line);
  } catch {
    console.log(JSON.stringify({ action: 'hold' }));
    return;
  }

  if (!parsed || typeof parsed !== 'object') {
    console.log(JSON.stringify({ action: 'hold' }));
    return;
  }

  const { asset, t, open, close } = parsed;

  if (
    typeof asset !== 'string' ||
    !assets.includes(asset as AssetName) ||
    typeof t !== 'number' ||
    !Number.isSafeInteger(t) ||
    typeof open !== 'string' ||
    !/^\d+$/.test(open) ||
    typeof close !== 'string' ||
    !/^\d+$/.test(close)
  ) {
    console.log(JSON.stringify({ action: 'hold' }));
    return;
  }

  const A = asset as AssetName;
  const c = BigInt(close);

  if (tFirst === null) {
    tFirst = t;
  }
  const stepIdx = Math.floor((t - tFirst) / 900000);

  // 1. RESOLVE PENDING first
  const p = pending[A];
  if (p !== null) {
    if (t === p.t + 900000) {
      if (p.side === 'buy') {
        held[A] = true;
      } else {
        held[A] = false;
      }
      traded = true;
    }
    pending[A] = null;
  }

  // 2. Append c to closes[A] and update incremental sum192
  closes[A].push(c);
  const arr = closes[A];
  const len = arr.length;

  if (len === 192) {
    let s = 0n;
    for (let i = 0; i < 192; i++) {
      s += arr[i];
    }
    sum192Map[A] = s;
  } else if (len > 192) {
    sum192Map[A] = sum192Map[A] + c - arr[len - 193];
  }

  // 3. DECIDE
  let actionOutput: any = { action: 'hold' };

  if (held[A]) {
    if (len >= 192) {
      const sum192 = sum192Map[A];
      if (192n * c < sum192) {
        pending[A] = { side: 'sell', t };
        actionOutput = { action: 'sell', pct: 100 };
      }
    }
  } else {
    let buyTriggered = false;
    if (len >= 192) {
      const sum192 = sum192Map[A];
      const c0 = arr[len - 1];
      const c1 = arr[len - 2];
      const c2 = arr[len - 3];
      if (
        192n * c0 > sum192 &&
        192n * c1 > sum192 &&
        192n * c2 > sum192
      ) {
        pending[A] = { side: 'buy', t };
        actionOutput = { action: 'buy', pct: 20 };
        buyTriggered = true;
      }
    }

    if (!buyTriggered) {
      const allHold = !held.ETH && !held.SOL && !held.RAY;
      const allHave33 = closes.ETH.length >= 33 && closes.SOL.length >= 33 && closes.RAY.length >= 33;
      if (allHold && stepIdx >= 240 && !traded && allHave33) {
        function getComp(ast: AssetName) {
          const a = closes[ast];
          return { now: a[a.length - 1], old: a[a.length - 33] };
        }
        function compare(x: AssetName, y: AssetName): number {
          const xc = getComp(x);
          const yc = getComp(y);
          const lhs = xc.now * yc.old;
          const rhs = yc.now * xc.old;
          if (lhs > rhs) return 1;
          if (lhs < rhs) return -1;
          return assets.indexOf(x) < assets.indexOf(y) ? 1 : -1;
        }

        let strongest: AssetName = 'ETH';
        for (const ast of assets) {
          if (ast === 'ETH') continue;
          if (compare(ast, strongest) > 0) {
            strongest = ast;
          }
        }

        if (A === strongest) {
          pending[A] = { side: 'buy', t };
          actionOutput = { action: 'buy', pct: 20 };
        }
      }
    }
  }

  console.log(JSON.stringify(actionOutput));
}

let buffer = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buffer += chunk;
  const lines = buffer.split(/\r?\n/);
  buffer = lines.pop() || '';
  for (const line of lines) {
    processLine(line);
  }
});
process.stdin.on('end', () => {
  if (buffer.length > 0) {
    processLine(buffer);
  }
});
