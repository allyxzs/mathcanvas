import { parse, derivative, simplify } from "mathjs";
export function formula(source: string, vars = "xyn") {
  if (!source.trim() || source.length > 140) throw Error();
  const node = parse(source);
  let count = 0;
  node.traverse((item, path, parent) => {
    if (++count > 75) throw Error();
    if (item.type === "ConstantNode" || item.type === "ParenthesisNode") return;
    const fn = ["sin", "cos", "sqrt", "exp", "log", "abs", "tan"];
    if (
      item.type === "FunctionNode" &&
      fn.includes((item as any).name) &&
      (item as any).args.length === 1
    )
      return;
    if (
      item.type === "SymbolNode" &&
      ((path === "fn" && fn.includes((item as any).name)) ||
        [...vars, "pi", "e"].includes((item as any).name))
    )
      return;
    if (
      item.type === "OperatorNode" &&
      ["+", "-", "*", "/", "^"].includes((item as any).op)
    )
      return;
    throw Error();
  });
  const code = node.compile();
  return {
    tex: node.toTex(),
    eval: (x = 0, y = 0, n = 1) => {
      const v = code.evaluate({ x, y, n });
      return Number.isFinite(v) ? v : NaN;
    },
  };
}
export function check(answer: string, target: string) {
  const a = formula(answer),
    b = formula(target);
  if (a.tex === b.tex) return "exact";
  let hits = 0;
  for (let i = 1; i <= 36; i++) {
    const args: [number, number, number] = [
      4 * Math.sin(i * 5),
      4 * Math.cos(i * 7),
      i,
    ];
    const u = a.eval(...args),
      v = b.eval(...args);
    if (!Number.isFinite(v)) continue;
    if (
      !Number.isFinite(u) ||
      Math.abs(u - v) > 1e-7 * Math.max(1, Math.abs(v))
    )
      return "no";
    hits++;
  }
  if (hits < 6) return "no";
  try {
    if (simplify("(" + answer + ")-(" + target + ")").toString() === "0")
      return "exact";
  } catch {}
  return "sample";
}
export type Step = [string, string, string, string];
export function lesson(
  mode: number,
  s: string,
  N: number,
  volume: number,
): Step[] {
  const f = formula(s);
  if (mode === 1)
    return [
      [
        "Método dos discos",
        "Qual é a área de um disco perpendicular a x?",
        "A=\\pi r^2,\\quad r=" + f.tex,
        "pi*(" + s + ")^2",
      ],
      [
        "Integral definida",
        "Qual é o volume de x = −4 a 4? Use duas ou mais casas decimais.",
        "V=\\int_{-4}^{4} A(x)\\,dx",
        String(volume),
      ],
    ];
  if (mode === 2)
    return [1, 2, N].map((k) => [
      "Somas parciais",
      "Quanto vale a soma dos primeiros " + k + " termos?",
      "\\sum_{n=1}^{" + k + "}" + f.tex,
      String(
        Array.from({ length: k }, (_, i) => f.eval(0, 0, i + 1)).reduce(
          (a, b) => a + b,
        ),
      ),
    ]);
  if (mode === 3)
    return [0, 1, -1].map((m) => [
      "Caminhos na origem",
      "Substitua y = " + m + "x. Qual expressão em x você obtém?",
      f.tex,
      s.replace(/\by\b/g, "(" + m + "*x)"),
    ]);
  return ["x", "y"].map((v) => {
    const d = derivative(s, v).toString();
    formula(d);
    const rule = s.includes("*")
      ? "Regra do produto"
      : s.includes("^")
        ? "Regra da potência"
        : "Derivação parcial";
    return [
      rule,
      "Qual é a derivada parcial em relação a " +
        v +
        ", mantendo " +
        (v === "x" ? "y" : "x") +
        " constante?",
      "\\frac{\\partial}{\\partial " + v + "}\\left(" + f.tex + "\\right)",
      d,
    ];
  });
}
