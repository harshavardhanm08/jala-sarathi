import test from 'node:test';
import assert from 'node:assert/strict';
import {
  compareOffer,
  detectLanguage,
  marineLevel,
  routeIntent,
  schemeCheck,
} from '../lib/core.ts';

test('router handles Telugu, Tenglish, and English', () => {
  assert.equal(routeIntent('Ee roju vanjaram rate entha?'), 'market');
  assert.equal(routeIntent('Ban time lo dabbulu vastaya?'), 'governance');
  assert.equal(routeIntent('Repu samudram ki vellacha?'), 'marine');
  assert.equal(routeIntent('ఈరోజు వంజరం ధర ఎంత?'), 'market');
  assert.equal(routeIntent('పథకం డబ్బులు వస్తాయా?'), 'governance');
  assert.equal(routeIntent('రేపు సముద్రంలోకి వెళ్లవచ్చా?'), 'marine');
});

test('router handles mixed questions sensibly', () => {
  assert.equal(
    routeIntent('Ban scheme eligibility and documents for fisher family'),
    'governance'
  );
  assert.equal(
    routeIntent('Vanjaram fish price rate per kg at market today'),
    'market'
  );
  assert.equal(
    routeIntent('Cyclone wind and wave forecast near harbour'),
    'marine'
  );
});

test('language detection avoids false Tenglish positives on English', () => {
  assert.equal(detectLanguage('రేపు సముద్రంలోకి వెళ్లవచ్చా?'), 'Telugu');
  assert.equal(detectLanguage('Repu samudram ki vellacha anna?'), 'Tenglish');
  assert.equal(detectLanguage('Can I go to sea tomorrow?'), 'English');
  assert.equal(detectLanguage('What is vanjaram price today?'), 'English');
  assert.equal(detectLanguage('Check my scheme status for the harbour'), 'English');
});

test('marine thresholds and GREEN wording', () => {
  const green = marineLevel({ wind: 10, wave: 0.5 });
  assert.equal(green.level, 'GREEN');
  assert.match(green.advice, /not a safety guarantee/i);
  assert.equal(marineLevel({ wind: 35 }).level, 'YELLOW');
  assert.equal(marineLevel({ gust: 80 }).level, 'RED');
  assert.equal(marineLevel({ wave: 3.6 }).level, 'RED');
});

test('price comparison above, below, equal, and invalid', () => {
  assert.match(compareOffer(520, 450)?.text ?? '', /below/);
  assert.match(compareOffer(520, 600)?.text ?? '', /above/);
  assert.match(compareOffer(520, 520)?.text ?? '', /equals/);
  assert.equal(compareOffer(520, 0), null);
  assert.equal(compareOffer(520, -10), null);
  assert.equal(compareOffer(520, Number.NaN), null);
});

test('scheme check met, missing, and outcome wording', () => {
  const qualified = schemeCheck({
    role: 'crew',
    verifiedList: 'yes',
    rationCard: 'yes',
    bankActive: 'yes',
  });
  assert.equal(qualified.met.length, 4);
  assert.equal(qualified.missing.length, 0);
  assert.equal(qualified.outcome, 'appears to match published conditions');
  assert.equal(qualified.checklist.length, 5);

  const incomplete = schemeCheck({
    role: 'other',
    verifiedList: 'no',
    rationCard: 'yes',
    bankActive: 'no',
  });
  assert.equal(incomplete.missing.length, 3);
  assert.equal(incomplete.outcome, 'more information / confirmation required');
});

const EVALS: Array<[string, 'Telugu' | 'Tenglish' | 'English', 'marine' | 'market' | 'governance']> = [
  ['రేపు సముద్రంలోకి వెళ్లవచ్చా?', 'Telugu', 'marine'],
  ['చేప ధర ఎంత?', 'Telugu', 'market'],
  ['పథకం డబ్బులు వస్తాయా?', 'Telugu', 'governance'],
  ['Repu samudram ki vellacha anna?', 'Tenglish', 'marine'],
  ['Vanjaram rate entha anna?', 'Tenglish', 'market'],
  ['Ban time lo dabbulu vastaya?', 'Tenglish', 'governance'],
  ['Can I go to sea tomorrow?', 'English', 'marine'],
  ['What is the fish price today?', 'English', 'market'],
  ['Am I eligible for the scheme?', 'English', 'governance'],
];

test('routing evals: 9 cases across 3 languages x 3 specialists', () => {
  for (const [q, lang, intent] of EVALS) {
    assert.equal(detectLanguage(q), lang, q);
    assert.equal(routeIntent(q), intent, q);
  }
});
