import "@fontsource-variable/manrope";
import "katex/dist/katex.min.css";
import "./style.css";
import katex from "katex";
import {
  createIcons,
  Box,
  LayoutGrid,
  Download,
  SquareFunction,
  Sparkles,
  RotateCcw,
  ArrowRight,
  Lightbulb,
  House,
  Plus,
  Minus,
  Rotate3d,
  Maximize,
  Layers,
} from "lucide";
import { formula, lesson, check, type Step } from "./math.ts";
import { plot } from "./graph";
createIcons({
  icons: {
    Box,
    LayoutGrid,
    Download,
    SquareFunction,
    Sparkles,
    RotateCcw,
    ArrowRight,
    Lightbulb,
    House,
    Plus,
    Minus,
    Rotate3d,
    Maximize,
    Layers,
  },
});
const $ = (s: string) => document.getElementById(s) as HTMLInputElement;
const mode = document.querySelector("select")!,
  dialog = document.querySelector("dialog")!,
  form = document.querySelector("form")!;
const presets = [
  "1.6*sin(x)*cos(y)",
  "1.2+0.6*cos(2*x)",
  "1/n^2",
  "2*x*y/(x^2+y^2)",
  "(x^2-y^2)/5",
  "2*cos(sqrt(x^2+y^2))",
  "sqrt(16-x^2)",
  "(1/2)^n",
];
const names = [
  "Ondas cruzadas",
  "Vaso de revolução",
  "Série de Basel",
  "Limite por caminhos",
  "Ponto de sela",
  "Ondas radiais",
  "Esfera",
  "Série geométrica",
];
let m = 0,
  N = 20,
  cut = false,
  steps: Step[] = [],
  history: string[] = [];
function load(i: number) {
  m = [0, 1, 2, 3, 0, 0, 1, 2][i];
  mode.selectedIndex = m;
  $("expr").value = presets[i];
  cut = false;
  $("range").value = "0";
  update();
  dialog.close();
}
$("examples").onclick = () => dialog.showModal();
$("close").onclick = () => dialog.close();
$("lab").onclick = () => $("expr").focus();
names.forEach((n, i) => {
  const btn = document.createElement("button");
  btn.textContent = n;
  btn.onclick = () => load(i);
  $("list").append(btn);
});
mode.onchange = () => load(mode.selectedIndex);
for (const [name, s] of [
  ["x²", "^2"],
  ["√", "sqrt()"],
  ["π", "pi"],
  ["sin", "sin()"],
  ["cos", "cos()"],
  ["( )", "()"],
]) {
  const b = document.createElement("button");
  b.textContent = name;
  b.onclick = () => {
    const e = $("expr");
    e.setRangeText(s, e.selectionStart!, e.selectionEnd!, "end");
    e.focus();
    if (s.endsWith(")"))
      e.setSelectionRange(e.selectionStart! - 1, e.selectionStart! - 1);
    update();
  };
  $("keys").append(b);
}
function draw() {
  $("cut").setAttribute("aria-pressed", String(cut));
  $("value").textContent = "x = " + Number($("range").value).toFixed(2);
  const f = formula($("expr").value, ["xy", "x", "n", "xy"][m]);
  const sum = plot(m, f.eval, N, cut ? Number($("range").value) : 4);
  $("params").textContent = [
    "Domínio     x, y ∈ [−4, 4]",
    "Eixo x    ·    x ∈ [−4, 4]",
    "Sₙ ≈ " + sum.toFixed(5) + "   ·   Termos  ",
    "Origem    ·    (x, y) → (0, 0)",
  ][m];
  if (m === 2) {
    const el = document.createElement("input");
    el.type = "number";
    el.min = "3";
    el.max = "200";
    el.value = String(N);
    el.onchange = () => {
      N = Math.min(200, Math.max(3, Math.round(+el.value)));
      update();
    };
    $("params").append(el);
  }
  return f;
}
function update() {
  $("error").textContent = "";
  $("prefix").textContent = ["z =", "r =", "aₙ =", "z ="][m];
  $("label").textContent = [
    "Superfície 3D",
    "Sólido de revolução",
    "Somas parciais",
    "Limite multivariável",
  ][m];
  $("slice").style.display = m === 2 ? "none" : "flex";
  steps = [];
  history = [];
  try {
    const f = draw();
    let vol = 0;
    if (m === 1) {
      for (let i = 0; i < 2048; i++)
        vol += (Math.PI * f.eval(-4 + (i + 0.5) / 256) ** 2) / 256;
      if (!isFinite(vol)) throw Error();
    }
    try {
      steps = lesson(m, $("expr").value, N, vol);
    } catch {}
  } catch {
    $("error").textContent = "Revise a expressão e o domínio real.";
    $("params").textContent = "";
  }
  $("view").style.visibility = $("error").textContent ? "hidden" : "visible";
  question();
}
function question() {
  const i = history.length,
    q = $("question");
  $("steps").innerHTML = steps
    .map((_, j) => '<b class="' + (j <= i ? "on" : "") + '"></b>')
    .join("");
  $("feedback").textContent = "";
  $("answer").value = "";
  q.replaceChildren();
  history.forEach((s, j) => {
    const d = document.createElement("details"),
      summary = document.createElement("summary");
    summary.textContent = "✓ " + steps[j][0] + " · " + s;
    d.append(summary, steps[j][1]);
    q.append(d);
  });
  form.style.display = i < steps.length ? "flex" : "none";
  $("hint").style.display = i < steps.length ? "flex" : "none";
  if (!steps.length) {
    q.textContent =
      "Tutor indisponível para esta expressão. Tente um dos exemplos.";
    return;
  }
  if (i === steps.length) {
    if (m === 3) {
      const paths = steps.map((step) => formula(step[3]).eval(0.00001));
      q.append(
        "Para x = 0,00001, os três caminhos dão " +
          paths
            .map((v) => (isFinite(v) ? v.toFixed(4) : "indefinido"))
            .join(" / ") +
          ". ",
      );
    }
    q.append(
      [
        "Parciais verificadas! Compare as inclinações no gráfico.",
        "Volume estimado pelo método dos discos.",
        "Compare as somas aumentando N. Uma soma finita não prova convergência.",
        "Limites diferentes nos caminhos descartam o limite. Caminhos concordantes não provam existência.",
      ][m],
    );
    return;
  }
  const [rule, question, tex] = steps[i];
  const title = document.createElement("strong");
  title.textContent = "Passo " + (i + 1) + " de " + steps.length + " · " + rule;
  const box = document.createElement("div");
  box.className = "math";
  katex.render(tex, box, { throwOnError: false });
  q.append(title, question, box);
}
$("hint").onclick = () => {
  $("feedback").textContent = [
    "Trate a outra variável como um número. Lembre que (sin u)′ = cos(u)·u′ e (cos u)′ = −sin(u)·u′.",
    history.length
      ? "Some áreas vezes espessura. Para conferir, use o valor aproximado " +
        Number(steps[1][3]).toFixed(4)
      : "Eleve todo o raio ao quadrado e multiplique por pi.",
    "Comece em n = 1 e some cada termo até o índice pedido.",
    "Troque cada y pelo caminho indicado. Compare os resultados quando x tende a zero.",
  ][m];
};
form.onsubmit = (e) => {
  e.preventDefault();
  const a = $("answer").value,
    target = steps[history.length][3];
  try {
    formula(
      a,
      m === 0 ? "xy" : m === 3 || (m === 1 && !history.length) ? "x" : "",
    );
    const numeric = m === 2 || (m === 1 && history.length === 1);
    const status = numeric
      ? Math.abs(formula(a, "").eval() - Number(target)) <= 0.00501
        ? "rounded"
        : "no"
      : check(a, target);
    if (status === "no") {
      $("feedback").textContent =
        "Ainda não bate. Confira os sinais e os parênteses.";
      return;
    }
    history.push(a + (status === "sample" ? " (amostra)" : ""));
    question();
    $("feedback").textContent =
      status === "sample"
        ? "Coincide nos pontos testados. Verificação numérica."
        : status === "rounded"
          ? "Dentro da tolerância de 0,005."
          : "Equivalência simbólica verificada.";
  } catch {
    $("feedback").textContent =
      "Digite apenas a expressão, sem sinal de igualdade. Use * e ^.";
  }
};
$("restart").onclick = () => {
  history = [];
  question();
};
$("expr").oninput = update;
$("range").min = "-3.95";
$("range").oninput = () => {
  cut = true;
  updateSlice();
};
$("cut").onclick = () => {
  cut = !cut;
  updateSlice();
};
function updateSlice() {
  try {
    draw();
    $("view").style.visibility = "visible";
    $("error").textContent = "";
  } catch {
    $("error").textContent = "Sem pontos reais neste corte.";
  }
}
load(0);
