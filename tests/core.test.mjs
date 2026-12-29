import test from 'node:test'; import assert from 'node:assert';
import {routeIntent,marineLevel,compareOffer,schemeCheck} from '../lib/core.mjs';
test('router',()=>{assert.equal(routeIntent('Ee roju vanjaram rate entha?'),'market');assert.equal(routeIntent('Ban time lo dabbulu vastaya?'),'governance');assert.equal(routeIntent('Repu samudram ki vellacha?'),'marine');});
test('marine thresholds',()=>{assert.equal(marineLevel({wind:10,wave:.5}).level,'GREEN');assert.equal(marineLevel({wind:35}).level,'YELLOW');assert.equal(marineLevel({gust:80}).level,'RED');});
test('price compare',()=>{assert.match(compareOffer(520,450).text,/below/);});
test('scheme qualified',()=>{const r=schemeCheck({role:'crew',verifiedList:'yes',rationCard:'yes',bankActive:'yes'});assert.match(r.outcome,/appears to match/);assert.equal(r.checklist.length,5);});
import {detectLanguage} from '../lib/core.mjs';
const EVALS=[
 ['రేపు సముద్రంలోకి వెళ్లవచ్చా?','Telugu','marine'],
 ['చేప ధర ఎంత?','Telugu','market'],
 ['పథకం డబ్బులు వస్తాయా?','Telugu','governance'],
 ['Repu samudram ki vellacha anna?','Tenglish','marine'],
 ['Vanjaram rate entha anna?','Tenglish','market'],
 ['Ban time lo dabbulu vastaya?','Tenglish','governance'],
 ['Can I go to sea tomorrow?','English','marine'],
 ['What is the fish price today?','English','market'],
 ['Am I eligible for the scheme?','English','governance'],
];
test('routing evals: language and intent match in Telugu, Tenglish, English',()=>{
 for(const [q,lang,intent] of EVALS){assert.equal(detectLanguage(q),lang,q);assert.equal(routeIntent(q),intent,q);}
});
test('mixed intent and language false positives',()=>{
 assert.equal(routeIntent('Vanjaram rate entha, scheme eligible na?'),'market');
 assert.equal(routeIntent('Fish scheme dabbulu vastaya?'),'governance');
 assert.equal(detectLanguage('Can I go to sea today?'),'English');
});
