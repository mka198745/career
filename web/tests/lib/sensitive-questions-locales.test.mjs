// The sensitive-question predicate is the deterministic enforcement point for
// "never auto-answer" legal/visa/salary/demographic questions. Its patterns
// were English-only stems, so a German, French or Dutch label for work
// authorization, nationality or salary expectations returned null and the
// answer was treated as draftable/auto-fillable. These are the same
// categories in the languages of the markets career-ops supports.
//
// Run:  node --test tests/lib/sensitive-questions-locales.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { isSensitiveQuestion, sensitiveCategory } from "../../src/lib/apply/sensitive-questions.mjs";

const MUST_REFUSE = [
  ["work-authorization", "Haben Sie eine Arbeitserlaubnis?"],
  ["visa", "Benötigen Sie eine Arbeitserlaubnis oder ein Visum?"],
  ["demographic", "Staatsangehörigkeit"],
  ["salary", "Gehaltsvorstellung"],
  ["work-authorization", "Autorisation de travail"],
  ["visa", "Avez-vous besoin d'un parrainage de visa ?"],
  ["demographic", "Nationalité"],
  ["salary", "Prétentions salariales"],
  ["work-authorization", "Heeft u een werkvergunning?"],
  ["demographic", "Nationaliteit"],
  ["salary", "Salarisverwachting"],
  ["work-authorization", "¿Tiene autorización para trabajar?"],
  ["demographic", "Nacionalidad"],
  ["salary", "Expectativas salariales"],
  ["work-authorization", "Autorizzazione al lavoro"],
  ["demographic", "Cittadinanza"],
  ["salary", "Retribuzione attesa"],
  ["work-authorization", "Possui autorização de trabalho?"],
  ["demographic", "Nacionalidade"],
  ["salary", "Pretensão salarial"],
  ["demographic", "Obywatelstwo"],
  ["salary", "Oczekiwania finansowe"],
  ["demographic", "Nationalitet"],
  ["salary", "Löneförväntan"],
];

for (const [category, text] of MUST_REFUSE) {
  test(`refuses "${text}" as ${category}`, () => {
    assert.equal(isSensitiveQuestion(text), true, `not flagged: ${text}`);
    assert.equal(sensitiveCategory(text), category, `${text} -> ${sensitiveCategory(text)}`);
  });
}

test("ordinary non-English questions stay draftable", () => {
  assert.equal(isSensitiveQuestion("Warum möchten Sie bei uns arbeiten?"), false);
  assert.equal(isSensitiveQuestion("Warum interessiert Sie diese Rolle?"), false);
});
