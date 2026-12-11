import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { patchCaseStudyCopy } from '../../scripts/patch-case-study-copy.mjs';

const original = (await Promise.all(Array.from({length:17}, (_, i) =>
  readFile('release/optical-index/' + String(i).padStart(2, '0') + '.txt', 'utf8')))).join('');
const patched = patchCaseStudyCopy(original);
const readData = html => JSON.parse(html.match(/<script type="application\/json" id="portfolio-data">([\s\S]*?)<\/script>/)[1]);

test('case copy preserves executable code, media, links, layout and CSP', () => {
  const strip = html => html.replace(/("studies"\s*:\s*)\[[\s\S]*?\](?=,\s*"f24Image"\s*:)/, '$1[]');
  assert.equal(strip(patched), strip(original));
  assert.equal(patchCaseStudyCopy(patched), patched);
  const before = readData(original);
  const after = readData(patched);
  assert.deepEqual({...after, studies:[]}, {...before, studies:[]});
  assert.deepEqual(after.studies.map(s => s.id), before.studies.map(s => s.id));
  const proseKeys = new Set(['summary','ownership','sections','caption','meta','end']);
  for (const [i, study] of after.studies.entries()) {
    for (const [key, value] of Object.entries(before.studies[i])) {
      if (!proseKeys.has(key)) assert.deepEqual(study[key], value, study.id + ': ' + key);
    }
    assert.ok(study.meta.find(([label,value]) => label === 'Tech stack' && value.length > 0), study.id);
    assert.ok(study.meta.find(([label,value]) => label === 'Stage' && value.length > 0), study.id);
  }
});

test('release status and stack metadata distinguish deployed apps from scope limits', () => {
  const studies = Object.fromEntries(readData(patched).studies.map(s => [s.id,s]));
  const meta = id => Object.fromEntries(studies[id].meta);
  assert.equal(meta('morrow').Stage, 'Live application');
  assert.equal(meta('morrow').Scope, 'Survey creation and respondent previews');
  assert.match(studies.morrow.sections.flat().join(' '), /responses are not collected/);
  assert.doesNotMatch(JSON.stringify(studies.morrow), /Prototype · respondent preview/);
  assert.equal(meta('second-voice')['AI access'], 'Restricted live inference');
  assert.equal(meta('leu').Stage, 'Live browser reader');
  assert.match(meta('leu')['Tech stack'], /SwiftUI/);
  assert.match(meta('leu')['Tech stack'], /React/);
  assert.match(meta('needle')['Tech stack'], /Web Workers/);
  assert.match(studies.needle.sections.flat().join(' '), /262 indexed artworks/);
  assert.equal(meta('f24').Stage, 'Enterprise production software');
  assert.equal(studies.f24.live, null);
});

test('unexpected source structure fails instead of silently publishing stale copy', () => {
  assert.throws(() => patchCaseStudyCopy('<html></html>'));
  const changed=original.replace('"id": "morrow", "shortName": "Morrow"', '"id": "unknown", "shortName": "Morrow"');
  assert.notEqual(changed, original);
  assert.throws(() => patchCaseStudyCopy(changed), /identities changed/);
});
