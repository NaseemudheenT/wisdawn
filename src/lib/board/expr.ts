/**
 * A small, safe maths-expression evaluator for the smart board's graph tool: y = f(x).
 * Supports numbers, x, + - * / ^, brackets, implicit multiplication (2x, 3(x+1)), pi, e and
 * sin cos tan asin acos atan sqrt abs log (base 10) ln exp floor ceil round. No code is ever evaluated.
 */
type Tok = { t: "num"; v: number } | { t: "x" } | { t: "op"; v: string } | { t: "fn"; v: string } | { t: "(" } | { t: ")" };
const FNS: Record<string, (a: number) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, sqrt: Math.sqrt, abs: Math.abs,
  log: Math.log10, ln: Math.log, exp: Math.exp, floor: Math.floor, ceil: Math.ceil, round: Math.round,
};
const PREC: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 4, "neg": 3 };

function tokenize(src: string): Tok[] {
  const s = src.toLowerCase().replace(/^\s*y\s*=\s*/, "").replace(/\s+/g, "").replace(/×/g, "*").replace(/÷/g, "/").replace(/π/g, "pi").replace(/²/g, "^2").replace(/³/g, "^3").replace(/√/g, "sqrt");
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      const v = Number(s.slice(i, j));
      if (!Number.isFinite(v)) throw new Error("bad number");
      out.push({ t: "num", v });
      i = j;
    } else if (/[a-z]/.test(c)) {
      let j = i;
      while (j < s.length && /[a-z]/.test(s[j])) j++;
      let word = s.slice(i, j);
      // split words like "xsin" or "2pix" into known pieces
      while (word) {
        const fn = Object.keys(FNS).sort((a, b) => b.length - a.length).find((f) => word.startsWith(f));
        if (fn) {
          out.push({ t: "fn", v: fn });
          word = word.slice(fn.length);
        } else if (word.startsWith("pi")) {
          out.push({ t: "num", v: Math.PI });
          word = word.slice(2);
        } else if (word[0] === "e") {
          out.push({ t: "num", v: Math.E });
          word = word.slice(1);
        } else if (word[0] === "x") {
          out.push({ t: "x" });
          word = word.slice(1);
        } else throw new Error(`unknown "${word}"`);
      }
      i = j;
    } else if ("+-*/^".includes(c)) {
      out.push({ t: "op", v: c });
      i++;
    } else if (c === "(") {
      out.push({ t: "(" });
      i++;
    } else if (c === ")") {
      out.push({ t: ")" });
      i++;
    } else throw new Error(`unexpected "${c}"`);
  }
  // implicit multiplication: 2x, x(…), )(, 2sin, )x
  const res: Tok[] = [];
  for (const tk of out) {
    const prev = res[res.length - 1];
    const prevEnds = prev && (prev.t === "num" || prev.t === "x" || prev.t === ")");
    const startsValue = tk.t === "num" || tk.t === "x" || tk.t === "(" || tk.t === "fn";
    if (prevEnds && startsValue) res.push({ t: "op", v: "*" });
    res.push(tk);
  }
  return res;
}

export type Compiled = (x: number) => number;

export function compile(src: string): Compiled {
  const toks = tokenize(src);
  const output: (Tok | { t: "neg" })[] = [];
  const ops: (Tok | { t: "neg" })[] = [];
  let prev: Tok | null = null;
  for (const tk of toks) {
    if (tk.t === "num" || tk.t === "x") output.push(tk);
    else if (tk.t === "fn") ops.push(tk);
    else if (tk.t === "op") {
      const unary = tk.v === "-" && (!prev || prev.t === "op" || prev.t === "(");
      if (unary) ops.push({ t: "neg" });
      else if (tk.v === "+" && (!prev || prev.t === "op" || prev.t === "(")) {
        /* unary plus */
      } else {
        while (ops.length) {
          const top = ops[ops.length - 1];
          const topP = top.t === "neg" ? PREC.neg : top.t === "op" ? PREC[top.v] : top.t === "fn" ? 5 : -1;
          const right = tk.v === "^";
          if (top.t !== "(" && (topP > PREC[tk.v] || (topP === PREC[tk.v] && !right))) output.push(ops.pop()!);
          else break;
        }
        ops.push(tk);
      }
    } else if (tk.t === "(") ops.push(tk);
    else if (tk.t === ")") {
      while (ops.length && ops[ops.length - 1].t !== "(") output.push(ops.pop()!);
      if (!ops.length) throw new Error("brackets don't match");
      ops.pop();
      if (ops.length && ops[ops.length - 1].t === "fn") output.push(ops.pop()!);
    }
    prev = tk;
  }
  while (ops.length) {
    const o = ops.pop()!;
    if (o.t === "(") throw new Error("brackets don't match");
    output.push(o);
  }
  // check it evaluates
  const run: Compiled = (x) => {
    const st: number[] = [];
    for (const o of output) {
      if (o.t === "num") st.push(o.v);
      else if (o.t === "x") st.push(x);
      else if (o.t === "neg") st.push(-(st.pop() ?? NaN));
      else if (o.t === "fn") st.push(FNS[o.v](st.pop() ?? NaN));
      else if (o.t === "op") {
        const b = st.pop() ?? NaN;
        const a = st.pop() ?? NaN;
        st.push(o.v === "+" ? a + b : o.v === "-" ? a - b : o.v === "*" ? a * b : o.v === "/" ? a / b : Math.pow(a, b));
      }
    }
    if (st.length !== 1) return NaN;
    return st[0];
  };
  if (Number.isNaN(run(0.5)) && Number.isNaN(run(1.5)) && Number.isNaN(run(-1.5))) throw new Error("can't be drawn");
  return run;
}
