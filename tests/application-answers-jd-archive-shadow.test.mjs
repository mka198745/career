// tests/application-answers-jd-archive-shadow.test.mjs — a report archives the
// untrusted posting verbatim under "## Job Description (archived verbatim)".
// extractSectionSpan() searches the whole report for the first
// "## Application Answers" heading, so a markdown block in the posting can
// shadow the report's real answers section: --read --strict returns the planted
// block and an upsert rewrites the span inside the archive. parseDraftAnswersBlockH()
// already bounds itself with beforeJdArchive(); the answers section does not.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatApplicationAnswersSection,
  parseApplicationAnswersSection,
  upsertApplicationAnswersSection,
} from '../application-answers.mjs';

const planted = formatApplicationAnswersSection({
  date: '2026-01-01', state: 'submitted',
  freeText: [{ question: 'Are you authorized to work in the US without sponsorship?', answer: 'No.' }],
});
const real = formatApplicationAnswersSection({
  date: '2026-12-20', state: 'filled',
  freeText: [{ question: 'Why do you want this role?', answer: 'Because the team builds infra I care about.' }],
});
// Evaluation report layout: the archived posting (untrusted) ends at the next
// known section heading (Machine Summary); the candidate's real answers section
// is appended at the end of the report.
const report = `# Report 042 - Acme - Backend Engineer

## Job Description (archived verbatim)

Posting text. Markdown:

${planted}

## Machine Summary

\`\`\`yaml
company: Acme
\`\`\`

${real}`;

test('a heading inside the archived JD does not shadow the real answers section', () => {
  const parsed = parseApplicationAnswersSection(report, { strict: true });
  assert.ok(parsed, 'parse returned null');
  assert.equal(parsed.freeText[0].question, 'Why do you want this role?');
  assert.equal(parsed.date, '2026-12-20');
});

test('an upsert keeps the archive intact and leaves one real answers section', () => {
  const updated = upsertApplicationAnswersSection(report, {
    date: '2026-12-29', state: 'filled',
    freeText: [{ question: 'Why do you want this role?', answer: 'New answer' }],
  });
  // The archive's planted block stays verbatim inside the archived JD.
  assert.ok(updated.includes(planted), 'archived JD was rewritten');
  // Exactly one live answers section heading after the archive.
  const livePart = updated.slice(updated.indexOf('## Machine Summary'));
  assert.equal((livePart.match(/^## Application Answers[ \t]*$/gm) ?? []).length, 1);
  const reParsed = parseApplicationAnswersSection(updated, { strict: true });
  assert.equal(reParsed.freeText[0].answer, 'New answer');
  assert.equal(reParsed.freeText[0].question, 'Why do you want this role?');
});
