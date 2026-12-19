// Deterministic term similarity: the fallback when no category keyword matches.
// TF-IDF over each category's own text (name, description, priorities,
// acceptance criteria, keywords), cosine against the brief. No model, no
// network, fully explainable: the overlapping terms are returned as evidence.

const STOP = new Set(
  'the a an and or for of to in on with at by from into our your their this that these those is are be it its as we you they them my me i something some any more most very can will would should could make need want have has new also one two three about like just need'.split(
    ' ',
  ),
);

export function terms(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((w) => w.length > 2 && !STOP.has(w))
    .map((w) => (w.length > 5 ? w.replace(/(ing|ers|ies|es|ed|er|s)$/, '') : w.replace(/s$/, '')));
}

const docText = (c) => [c.name, c.description, ...(c.priorities ?? []), ...(c.acceptance ?? []), ...(c.signals?.keywords ?? []), ...(c.signals?.keywords ?? [])].join(' ');

const cache = new WeakMap();
function model(categories) {
  if (cache.has(categories)) return cache.get(categories);
  const docs = categories.map((c) => {
    const tf = new Map();
    for (const t of terms(docText(c))) tf.set(t, (tf.get(t) ?? 0) + 1);
    return { id: c.id, tf };
  });
  const df = new Map();
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  const idf = (t) => Math.log((1 + docs.length) / (1 + (df.get(t) ?? 0))) + 1;
  for (const d of docs) {
    d.vec = new Map([...d.tf].map(([t, n]) => [t, (1 + Math.log(n)) * idf(t)]));
    d.norm = Math.hypot(...d.vec.values());
  }
  const m = { docs, idf, df };
  cache.set(categories, m);
  return m;
}

/** Rank categories by similarity to the brief. Returns [{ id, score, shared }]. */
export function similarCategories(text, categories) {
  const { docs, idf, df } = model(categories);
  const q = new Map();
  // Terms that appear in no category carry no information here.
  for (const t of terms(text)) if (df.has(t)) q.set(t, (q.get(t) ?? 0) + 1);
  const qvec = new Map([...q].map(([t, n]) => [t, (1 + Math.log(n)) * idf(t)]));
  const qnorm = Math.hypot(...qvec.values()) || 1;
  return docs
    .map((d) => {
      let dot = 0;
      const shared = [];
      for (const [t, w] of qvec) {
        const v = d.vec.get(t);
        if (v) {
          dot += w * v;
          shared.push(t);
        }
      }
      return { id: d.id, score: d.norm ? dot / (qnorm * d.norm) : 0, shared };
    })
    .sort((a, b) => b.score - a.score);
}
