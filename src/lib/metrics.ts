export function dcg(labels: number[], k = labels.length) {
  return labels.slice(0, k).reduce((sum, label, index) => {
    const gain = Math.pow(2, label) - 1;
    const discount = Math.log2(index + 2);
    return sum + gain / discount;
  }, 0);
}

export function ndcg(labels: number[], k = labels.length) {
  const actual = dcg(labels, k);
  const ideal = dcg([...labels].sort((a, b) => b - a), k);
  return ideal === 0 ? 0 : actual / ideal;
}

export function roundMetric(value: number) {
  return Math.round(value * 1000) / 1000;
}
