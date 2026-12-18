// Trains a small part classifier on top of CLIP: a softmax over the 67 parts, from the augmented
// embeddings (.cache/augmented.json). Parts with few examples weigh more, so 38 lists don't drown
// out one command palette. Writes the weights into public/visual-index.json as `probe`.
//
//   node scripts/embed-augmented.mjs && node scripts/train-part-probe.mjs [l2]

import { readFileSync, writeFileSync } from "node:fs"

const L2 = Number(process.argv[2] ?? 0.03)
const EPOCHS = Number(process.env.EPOCHS ?? 300)
const index = JSON.parse(readFileSync("public/visual-index.json", "utf8"))
const data = JSON.parse(readFileSync(".cache/augmented.json", "utf8"))
const parts = index.parts
const P = parts.length
const D = data[0].vec.length
const y = data.map((d) => parts.indexOf(d.part))
const X = data.map((d) => Float32Array.from(d.vec))

// Each part weighs the same in total, however many examples it has.
const counts = new Array(P).fill(0)
for (const c of y) counts[c]++
const weight = y.map((c) => data.length / (P * counts[c]))

const W = Array.from({ length: P }, () => new Float32Array(D))
const b = new Float32Array(P)
// Adam.
const mW = W.map(() => new Float32Array(D))
const vW = W.map(() => new Float32Array(D))
const mb = new Float32Array(P)
const vb = new Float32Array(P)
const lr = 0.01
const scale = 30 // CLIP vectors are unit length; scale the logits so softmax can be sharp

for (let epoch = 1; epoch <= EPOCHS; epoch++) {
  const gW = W.map(() => new Float32Array(D))
  const gb = new Float32Array(P)
  let loss = 0
  for (let n = 0; n < X.length; n++) {
    const x = X[n]
    const logits = new Float32Array(P)
    for (let c = 0; c < P; c++) {
      let s = b[c]
      const w = W[c]
      for (let i = 0; i < D; i++) s += w[i] * x[i]
      logits[c] = s * scale
    }
    const max = Math.max(...logits)
    let sum = 0
    for (let c = 0; c < P; c++) sum += logits[c] = Math.exp(logits[c] - max)
    loss -= weight[n] * Math.log(logits[y[n]] / sum + 1e-12)
    for (let c = 0; c < P; c++) {
      const g = (weight[n] * (logits[c] / sum - (c === y[n] ? 1 : 0)) * scale) / X.length
      gb[c] += g
      const gw = gW[c]
      for (let i = 0; i < D; i++) gw[i] += g * x[i]
    }
  }
  const t = epoch
  for (let c = 0; c < P; c++) {
    for (let i = 0; i < D; i++) {
      const g = gW[c][i] + L2 * W[c][i]
      mW[c][i] = 0.9 * mW[c][i] + 0.1 * g
      vW[c][i] = 0.999 * vW[c][i] + 0.001 * g * g
      W[c][i] -= (lr * (mW[c][i] / (1 - 0.9 ** t))) / (Math.sqrt(vW[c][i] / (1 - 0.999 ** t)) + 1e-8)
    }
    mb[c] = 0.9 * mb[c] + 0.1 * gb[c]
    vb[c] = 0.999 * vb[c] + 0.001 * gb[c] * gb[c]
    b[c] -= (lr * (mb[c] / (1 - 0.9 ** t))) / (Math.sqrt(vb[c] / (1 - 0.999 ** t)) + 1e-8)
  }
  if (epoch % 50 === 0) console.log(`epoch ${epoch} loss ${(loss / X.length).toFixed(3)}`)
}

const round = (v) => [...v].map((x) => Math.round(x * 1e4) / 1e4)
index.probe = { scale, W: W.map(round), b: round(b) }
writeFileSync("public/visual-index.json", JSON.stringify(index))
console.log(`probe: ${P} parts × ${D}, l2 ${L2}`)
