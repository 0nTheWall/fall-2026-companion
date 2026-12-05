// One-time import (12/4): the CS 450 meta edits another chat made on 12/3 (artifact version 1796347046-c201),
// copied from the live page. Applied on top of the 12/3 base (version 1796346706-95b2).
module.exports = function patchDsMeta(m) {
  m.intro = m.intro
    .replace('quizzes (9), lab checkpoints (CP0–CP5, pass/fail, never late), lab assignments (Lab 1, Lab 2, a written exercise, a performance report), the midterm, and the final.',
      'quizzes (Quizzes 1–9 plus 5.2), lab checkpoints (CP0–CP5, pass/fail, never late), lab assignments (Lab 1, Lab 2 and the written exercise; the Lab 2 performance report was dropped on 11/26, and submitting the course evaluation screenshot adds 35 bonus points to this group), the midterm, and the final.')
    .replace('covers the whole course. Quiz history',
      'covers the whole course. A <strong>practice exam</strong> was due to be released Thu 12/3 and reviewed in the Mon 12/7 session; Tue 12/8 is student success day, with open office hours for questions. Quiz history');
  m.scopes['After the midterm'] = ['ds-ch5b', 'ds-ch6', 'ds-ch7', 'ds-ch8', 'ds-ch9'];
  m.scopes['Final (whole course)'] = ['ds-ch1', 'ds-ch2', 'ds-ch3', 'ds-ch4', 'ds-ch5a', 'ds-ch5b', 'ds-ch6', 'ds-ch7', 'ds-ch8', 'ds-ch9'];
  const wk = n => m.weeks.find(w => w.n === n);
  wk(10).note = 'Monday 11/23 lab session: Chapter 7 consistency protocols and two-phase commit (CS450-Ch08.05.2PC.pdf). Wednesday 11/25: Chapter 8 (fault tolerance). CP4 due Wed 11/25. No class Thu–Fri (Thanksgiving).';
  wk(11).sections = ['ds-ch9'];
  wk(11).note = 'Monday 11/30 lab: Quiz 7 answer key, CP3/CP4 walk-through, CP5 work. Quiz 8 due Tue 12/1. CP5 and Lab 2 due Wed 12/2. Wednesday 12/2: Chapter 9 (security) and Q&A. Practice exam due out Thu 12/3. Quiz 9 due Sun 12/6.';
  wk(12).note = 'Monday 12/7: practice exam review. Tuesday 12/8: student success day, open office hours. Wednesday 12/9: final exam, 11:30–1:20, B262 (2 sheets of notes, no devices).';
  const by = id => m.due.find(d => d.id === id);
  const head = m.due.slice(0, m.due.findIndex(d => d.id === 'ds-q8'));
  m.due = head.concat([
    by('ds-q7'),
    by('ds-cp4'),
    { id: 'ds-q8', date: '2026-12-01', title: 'Quiz 8 (Ch. 8, Fault Tolerance)', kind: 'quiz', time: '11:59pm' },
    by('ds-cp5'),
    { id: 'ds-practice', date: '2026-12-03', title: 'Practice exam released (per the 11/30 lab slides)', kind: 'exam' },
    { id: 'ds-perf', date: '2026-12-04', title: 'Performance report dropped (11/26 announcement): nothing is due 12/4', kind: 'lab' },
    { id: 'ds-q9', date: '2026-12-06', title: 'Quiz 9 (Ch. 9, Security)', kind: 'quiz', time: '11:59pm' },
    { id: 'ds-practice-review', date: '2026-12-07', title: 'Practice exam review (Monday session)', kind: 'exam' },
    { id: 'ds-office', date: '2026-12-08', title: 'Student success day: open office hours for questions', kind: 'lab' },
    by('ds-final'),
    { id: 'ds-eval', date: '2026-12-09', time: '11:59pm', title: 'Bonus: course evaluation screenshot (35 lab points)', kind: 'lab' },
  ]);
  return m;
};
