// One-time import (12/4): the lab appendix edits another chat made on 12/3 after the 11/26 announcement
// dropped the Lab 2 performance report, copied from the live page (version 1796434451-ac23).
module.exports = function patchDsLab(a) {
  const from = 'Why does the three-node deployment (performance report, 12/4) cost more per write?';
  const to = 'Why does the three-node deployment cost more per write? (The Lab 2 performance report was dropped on 11/26, but the question is fair game on the final.)';
  for (const k of ['body', 'text']) {
    if (!a[k].includes(from)) throw new Error('ds-lab ' + k + ' anchor missing');
    a[k] = a[k].replace(from, to);
  }
  return a;
};
