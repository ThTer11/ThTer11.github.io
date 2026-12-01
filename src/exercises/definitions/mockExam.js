import { resolveAnswerSpec } from "../core/answerSpec";
import { pickRandom } from "../core/random";
import { createQuestion } from "../core/source";
import { areCalculusExpressionsEquivalent } from "../math/calculus";
import { Fraction } from "../math/rational";
import { diagonalisationTool } from "./diagonalisation";
import { differentialEquationsTool } from "./differentialEquations";
import { matrixInversionTool } from "./matrixInversion";
import { matrixProductTool } from "./matrixProducts";

const tr = (fr, en) => ({ fr, en });

function linearTerm(coefficient) {
  const magnitude = Math.abs(coefficient) === 1 ? "" : Math.abs(coefficient);
  return `${coefficient < 0 ? "-" : "+"}${magnitude}t`;
}

function generateSeparableEquation({ rng }) {
  const a = pickRandom([-2, -1, 1, 2], rng);
  const b = pickRandom([-2, -1, 1, 2], rng);
  const product = a * b;
  const pole = new Fraction(1n, BigInt(product)).toLatex();
  const interval = product > 0 ? String.raw`\left]-\infty,${pole}\right[` : String.raw`\left]${pole},+\infty\right[`;
  const englishInterval = product > 0 ? String.raw`\left(-\infty,${pole}\right)` : String.raw`\left(${pole},+\infty\right)`;
  const coefficient = a === 1 ? "" : a === -1 ? "-" : a;
  const expected = `${b}/(1-(${product})*t)`;
  const solution = String.raw`${b < 0 ? "-" : ""}\frac{${Math.abs(b)}}{1${linearTerm(-product)}}`;
  const reciprocal = new Fraction(1n, BigInt(b)).toLatex() + linearTerm(-a);
  const points = [0, ...[0.07, 0.19, 0.43, 0.89, 1.7, 3.2].map((distance) => 1 / product - Math.sign(product) * distance)];

  return {
    promptUi: {
      label: tr(`Résoudre l’équation différentielle sur $I=${interval}$.`, `Solve the differential equation on $I=${englishInterval}$.`),
      icon: false,
      mobileLayout: "stack",
    },
    prompt: String.raw`$$y'(t)=${coefficient}y(t)^2,\qquad y(0)=${b}.$$`,
    expected,
    answerDisplay: String.raw`$$y(t)=${solution}$$`,
    explanation: tr(
      String.raw`Comme $y(0)\ne0$, on peut dériver $1/y$ au voisinage de $0$. L’équation donne $$\left(\frac1y\right)'=-\frac{y'}{y^2}=${-a}.$$
Avec la condition initiale, on obtient $$\frac{1}{y(t)}=${reciprocal}.$$
En inversant, on trouve $$y(t)=${solution}.$$ Cette fonction est définie sur $I$ et y vérifie l’équation.`,
      String.raw`Since $y(0)\ne0$, we can differentiate $1/y$ near $0$. The equation gives $$\left(\frac1y\right)'=-\frac{y'}{y^2}=${-a}.$$
Using the initial condition, we get $$\frac{1}{y(t)}=${reciprocal}.$$
Taking the reciprocal gives $$y(t)=${solution}.$$ This function is defined on $I$ and satisfies the equation there.`,
    ),
    answer: {
      type: "expression",
      inputMode: "text",
      prefix: "y(t)",
      placeholder: tr("Ex. 2/(1+3*t)", "E.g. 2/(1+3*t)"),
      validator: (value) => areCalculusExpressionsEquivalent(value, expected, { samplePoints: points }),
    },
  };
}

const topics = [
  { id: "linear-ode", title: tr("Équation différentielle linéaire d’ordre 1", "First-order linear differential equation"),
    tool: differentialEquationsTool, exercise: "initial-value", level: 1, options: { nonConstantParticular: true } },
  { id: "nonlinear-ode", title: tr("Équation différentielle non linéaire", "Nonlinear differential equation"),
    generate: generateSeparableEquation },
  { id: "matrix-product", title: tr("Multiplication de matrices", "Matrix multiplication"),
    tool: matrixProductTool, exercise: "product", options: { requireDefined: true } },
  { id: "inverse-2x2", title: tr("Inversion d’une matrice 2 × 2 par le déterminant", "Inverting a 2 × 2 matrix using its determinant"),
    tool: matrixInversionTool, exercise: "inverse-2x2", options: { requireInvertible: true } },
  { id: "inverse-3x3", title: tr("Inversion d’une matrice 3 × 3 par résolution d’un système", "Inverting a 3 × 3 matrix by solving a system"),
    tool: matrixInversionTool, exercise: "inverse-3x3", level: 2, options: { requireInvertible: true } },
  { id: "diagonalisation", title: tr("Diagonalisation d’une matrice 2 × 2", "Diagonalising a 2 × 2 matrix"),
    tool: diagonalisationTool, exercise: "diagonalize", questionOptions: { characteristicStep: true } },
  { id: "matrix-power", title: tr("Application 1 : Puissance d’une matrice", "Application 1: Matrix powers"),
    tool: diagonalisationTool, exercise: "power" },
  { id: "linear-recurrence", title: tr("Application 2 : Système de récurrences linéaires", "Application 2: System of linear recurrences"),
    tool: diagonalisationTool, exercise: "recurrence" },
];

export const mockExamTopics = topics.map(({ id, title }) => ({ id, title }));
export const mockExamRepetitionChoices = [1, 2, 5, 10];

export const mockExamTool = {
  id: "examen-blanc",
  title: tr("Examen blanc iBC", "iBC mock exam"),
  mode: "practice",
  timer: false,
  series: { questionCount: topics.length },
  source: {
    type: "generator",
    generate: ({ questionIndex = 0, questionCount = topics.length, rng }) => {
      const repetitions = questionCount / topics.length;
      const topicIndex = Math.floor(questionIndex / repetitions);
      const { tool, exercise, level, options, questionOptions, generate } = topics[topicIndex];
      if (generate) return generate({ rng });

      const question = createQuestion(tool, exercise, rng, level, options);
      return {
        ...question,
        ...questionOptions,
        answer: resolveAnswerSpec(tool.answer, question.answer),
        feedback: tool.feedback,
      };
    },
  },
};
