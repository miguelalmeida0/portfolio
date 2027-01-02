import { f24Experience } from './f24-experience.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

export function patchCaseNavigation(html, source) {
  if (html.includes('/* case-navigation-v1 */')) return html;
  // Native focus/scroll restoration must not launch asynchronous smooth scrolling.
  // In WebKit, the first case CTA can move under the pointer between down and up.
  // Keep the existing case transition animation; only document scrolling is instant.
  const smoothRoot = 'html{scroll-behavior:smooth}';
  assert.equal(html.split(smoothRoot).length, 2, 'Expected one root scroll rule');
  html = html.replace(smoothRoot, 'html{scroll-behavior:auto}');
  const match = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)]
    .find(([,attrs,body]) => !attrs.includes('application/json') && body.includes('function openCase('));
  assert.ok(match,'Expected the current Compact index case controller');
  const original = match[2];
  let script = original;
  const replace = (before,after) => {
    assert.equal(script.split(before).length,2,'Case navigation source changed: '+before.slice(0,75));
    script = script.replace(before, () => after);
  };
  replace("c.project===null?'F24 hackathon.':c.caption", "c.caption");
  replace("const r=$('#xpLine').getBoundingClientRect();$('#xpLine').style.setProperty('--tp',String(clamp((innerHeight-r.top)/innerHeight,0,1)));", "");
  // The inline gallery owns its frame. Keep the optical portal and case media intact.
  const mountCard = "    const frame=$('.frame',card),link=$('.media-link',frame);";
  // Cards can move independently of the lens layers and case-study data.
  replace("$$('.card').forEach((card,index)=>{", "$$('.card').forEach(card=>{");
  replace(mountCard, `    if(card.querySelector('.needle-feature'))return;
    const index=projects.findIndex(project=>'p-'+project.id===card.id);
    ` + mountCard.trimStart());
  replace("$('.frame',$$('.card')[index-1])", "$('#p-'+studies[index].id+' .frame')");
  replace("'aria-label','Change focus'", "'aria-label','Preview a project'");
  replace('focusChoices:[{name:"Opening"}', 'focusChoices:[{name:"Portrait"}');

  // Only an explicit press of the sound control should open the dialog.
  replace("remembered=false,promptSeen=false,", "");
  replace("try{remembered=localStorage.getItem('ma-sound-choice-v2')==='1'}catch(_){}", "");
  replace("remembered=true;", "");
  replace("try{localStorage.setItem('ma-sound-choice-v2','1')}catch(_){}", "");
  replace("promptSeen=true;", "");
  replace("let previousOn=false;try{previousOn=localStorage.getItem('ma-sound')==='1'}catch(_){}", "");
  replace("if(!remembered||previousOn)life.later(()=>{if(!promptSeen&&!sfx.enabled)showConsent()},900);", "");
  replace("    dialog.classList.toggle('instant',instant);const revision=++caseRevision;casePhase='opening';", "    if(!caseNavigation.enter(index,trigger))return false;\n    dialog.classList.toggle('instant',instant);const revision=++caseRevision;casePhase='opening';");
  // Focus the dialog immediately; a delayed focus can interrupt an edit in WebKit.
  replace("    if(!dialog.open)dialog.showModal();dialog.classList.add('open');body.style.overflow='hidden';void dialog.offsetWidth;", "    if(!dialog.open)dialog.showModal();dialog.classList.add('open');body.style.overflow='hidden';$('#csClose').focus({preventScroll:true});void dialog.offsetWidth;");
  replace("casePhase='open';dialog.classList.add('shown');$('#csClose').focus({preventScroll:true});", "casePhase='open';dialog.classList.add('shown');");
  replace("    if(!dialog.open||casePhase==='closing')return;\n    const revision=++caseRevision;casePhase='closing';", "    if(!dialog.open||casePhase==='closing')return;\n    if(caseNavigation.leave(after,destination))return;\n    const revision=++caseRevision;casePhase='closing';");
  replace("    if(casePhase==='closing'||casePhase==='swapping')return;\n    const revision=++caseRevision;casePhase='swapping';", "    if(casePhase==='closing'||casePhase==='swapping')return;\n    if(!caseNavigation.enter(index))return;\n    const revision=++caseRevision;casePhase='swapping';");
  replace("  dialog.addEventListener('close',", "  /* case-navigation-v1 */\n" + source.replace('export function createCaseNavigation','function createCaseNavigation') + "\n  const caseNavigation=createCaseNavigation({studies,dialog,open:index=>openCase(index,null,true),close:(after,destination)=>closeCase(false,after,destination)});\n  dialog.addEventListener('close',");
  replace("function returnHome(e){e.preventDefault();caseInput(e);closeCase(false,()=>{$('#top-nav .brand').focus({preventScroll:true});},'#top');}", "function returnHome(e){e.preventDefault();caseInput(e);closeCase();}");
  replace("  const initialCase=location.hash.startsWith('#case/')?studies.findIndex(c=>c.id===location.hash.slice(6)):-1;\n  if(initialCase>=0)openCase(initialCase,null);", "  caseNavigation.start();");
  replace('id="csBack" href="#top" style="--d:0">Back to home', 'id="csBack" href="/#work" style="--d:0;text-decoration:none"><span aria-hidden="true">&lt;</span> <span style="text-decoration:underline">Back to home</span>');
  replace('href="#footer" id="csContact"','href="/#footer" id="csContact"');
  replace("    if(c.project!==null)mountMedia($('#csVis'),c.project,'case');", `    if(c.id==='needle'){
      const chapters=[['try','Search demo'],['engineering','Search index'],['images','Image delivery'],['cache','Cache'],['rendering','Rendering'],['product','Product captures'],['specs','Verification']];
      const chapterLinks=chapters.map(([id,label])=>'<a href="#'+id+'">'+label+'</a>').join('');
      $('.cs-actions',content).insertAdjacentHTML('beforeend','<a class="cs-source" href="https://github.com/miguelalmeida0/needle-portfolio-release" target="_blank" rel="noopener noreferrer">View source</a><a class="cs-source" href="/work/needle">Engineering deep dive</a>');
      $('.cs-vwrap',content).insertAdjacentHTML('beforebegin','<nav class="cs-needle-chapters" aria-label="Needle chapters">'+chapterLinks+'</nav>');
      $('.cs-sec',content).insertAdjacentHTML('afterend','<div data-needle-evidence aria-busy="true"><p role="status">Loading engineering demos…</p></div>');
      $('.cs-hero',content).id='overview';
    }
    if(c.project!==null)mountMedia($('#csVis'),c.project,'case');`);
  html = html.replace(match[0], () => '<script' + match[1] + '>' + script + '</script>');
  html = html.replace('id="csHome" href="#top"', 'id="csHome" href="/#work"');
  html = html.replace(/href="#case\/(morrow|second-voice|leu|needle|f24)"/g,'href="/case/$1/"');
  const hash = value => createHash('sha256').update(value).digest('base64');
  assert.ok(script.includes("$$('.card').forEach(card=>"), "Expected the full card collection");
  const previousHash = 'sha256-' + hash(original);
  assert.ok(html.includes(previousHash),'Original case script must be covered by CSP');
  return html.replaceAll(previousHash,'sha256-' + hash(script));
}

export function caseStudyDocument(html, study) {
  assert.match(study.id,/^(morrow|second-voice|leu|needle|f24)$/);
  const title = study.shortName + ' · Miguel Almeida';
  const url = 'https://miguelalmeida.is-a.dev/case/' + study.id + '/';
  return html.replace(/<title>[^<]*<\/title>/,'<title>'+title+'</title>')
    .replace(/(<link rel="canonical" href=")[^"]+/, '$1'+url)
    .replace(/(<meta property="og:url" content=")[^"]+/, '$1'+url)
    .replace(/(<meta property="og:title" content=")[^"]+/, '$1'+title);
}

export function prioritizeExperience(html) {
  const sections = /(<section id="work"[^]*?<\/section>)\s*(<section id="experience"[^]*?<\/section>)/;
  const cards = /(<article class="card" id="p-morrow"[^]*?)(<article class="card" id="p-needle"[^]*?<\/article>)/;
  assert.match(html, sections);
  assert.match(html, cards);
  return f24Experience(html.replace(sections, '$2\n  $1'))
    .replace(cards, '$2\n      $1')
    .replace('<title>Miguel Almeida · Compact index</title>', '<title>Miguel Almeida, Product Engineer</title>')
    .replace('Frontend &amp; Product Engineer · Berlin', 'Product Engineer · Berlin')
    .replace('<span class="dlabel">Change focus</span>', '')
    .replace('class="act">Opening</button>', 'class="act">Portrait</button>');
}
