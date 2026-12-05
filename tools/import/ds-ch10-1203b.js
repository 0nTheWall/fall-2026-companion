// One-time import (12/4): the ds-ch10 edits another chat made in the JSON on 12/3 (no source file exists for this page),
// copied from the live page (version 1796434451-ac23).
module.exports = function patchDsCh10(s) {
  s.subtitle = 'Optional extras that build on Chapters 7 and 8: PACELC, coordination services, CRDTs. No lecture covered them; Wed 12/2 was Chapter 9';
  s.dates = 'No separate lecture: the 11/30 lab slides moved Wed 12/2 to Chapter 9 (security) and Q&A';
  s.exams = ['Optional (not on any slides)'];
  s.status = 'Optional background since 12/3: the planned advanced-topics lecture did not happen. CAP and Raft/Paxos are covered in Chapter 8, checked against its slides';
  s.sheet = s.sheet.replace('<p><em>Replace with the actual Dec 2 topics.</em></p>\n', '<p><em>Optional: none of this is on the slides except CAP (Chapter 8).</em></p>\n');
  s.overview = '<p>The syllabus planned a lecture on &quot;selected advanced topics&quot; for December 2, but the 11/30 lab slides moved that day to Chapter 9 (security) and Q&amp;A, so <strong>no lecture covered this page</strong>. <strong><abbr title="consistency, availability, partition tolerance">CAP</abbr></strong> and <strong>Raft and Paxos</strong> are on the Chapter 8 slides: study them on the <a href="#ds.sec.ds-ch8.notes" data-focus="t-cap-consistency-availability-partitions">Chapter 8 page</a>. The rest of this page (<abbr title="if Partition: Availability or Consistency; Else: Latency or Consistency">PACELC</abbr>, coordination services, conflict-free replicated data types) is optional background that extends Chapters 7 and 8.</p>\n';
  const cut = s.text.indexOf(' CAP and PACELC CAP:');
  if (cut < 0) throw new Error('ds-ch10 text anchor missing');
  s.text = 'The syllabus planned a lecture on "selected advanced topics" for December 2, but the 11/30 lab slides moved that day to Chapter 9 (security) and Q&A, so no lecture covered this page . CAP and Raft and Paxos are on the Chapter 8 slides: study them on the Chapter 8 page . The rest of this page (PACELC, coordination services, conflict-free replicated data types) is optional background that extends Chapters 7 and 8.' + s.text.slice(cut);
  s.sheetText = s.sheetText.replace('Replace with the actual Dec 2 topics.', 'Optional: none of this is on the slides except CAP (Chapter 8).');
  return s;
};
