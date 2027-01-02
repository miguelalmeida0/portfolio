<script>
  import { chapterTitles } from '$lib/motion/actions/chapterTitles';
  import NextProject from '../shared/NextProject.svelte';
  import CircleFill from '$lib/components/experience/CircleFill.svelte';
  import CaseOverview from '../shared/CaseOverview.svelte';
  import CaseRole from '../shared/CaseRole.svelte';
  import '../shared/case-artifact.css';
  import ProductNav from '../shared/ProductNav.svelte';
  import NeedleEvidence from './NeedleEvidence.svelte';
</script>

<div use:chapterTitles class="cs-needle" data-needle-study>
  <ProductNav name="Needle" slug="needle" links={[["overview", "Overview"], ["engineering", "Search"], ["images", "Images"], ["cache", "Cache"], ["rendering", "Rendering"], ["specs", "Specs"]]} />
  <main class="wrap" id="main">
    <section class="hero" id="overview" aria-labelledby="hero-h"><div class="case-pitch">
      <p class="kicker">Needle, a visual search engine for 10,000 artworks</p>
      <h1 id="hero-h" data-ask-id="project-needle">Search a collection of 10,000 artworks.</h1>
      <p class="sub">Search by description and browse matching artworks. This case study explains how I built the search, image loading and collection view.</p>
      <dl class="hero-stack"><dt>Built with</dt><dd>React, TypeScript, HNSW, Web Workers, Node.js, Sharp and Docker.</dd></dl>
      <CaseRole slug="needle" /><div class="ctas"><a class="btn primary" data-circle-fill href="#try"><CircleFill label="Try the case demo" /></a><a class="tlink" href="#engineering">How it’s built</a></div>
    </div><CaseOverview slug="needle"/></section>

    <NeedleEvidence embedded={false}>
      <section class="chapter" aria-labelledby="decisions-h">
        <div class="head"><h2 id="decisions-h">Loading and displaying search results</h2><p>Search returns artwork records. The interface then loads their images and ignores results from an older query.</p></div>
        <div class="bento">
          <article class="tile sage"><span class="tile-number">01 / Search</span><h3>Checking the search index</h3><p>The index is prepared ahead of time. The worker checks the corpus checksum and encoder version before using it.</p><a class="tlink" href="#engineering">Change the corpus ↓</a></article>
          <article class="tile blush"><span class="tile-number">02 / Delivery</span><h3>Requesting the right image size</h3><p>A small tile and an inspector have different jobs. Each asks for the image size it needs.</p><a class="tlink" href="#images">Compare the bytes ↓</a></article>
          <article class="tile ivory"><span class="tile-number">03 / Reuse</span><h3>Reusing cached files</h3><p>Corpus, source, format and size each participate in the decision to reuse work.</p><a class="tlink" href="#cache">Take a second visit ↓</a></article>
          <article class="tile green"><span class="tile-number">04 / Rendering</span><h3>Rendering the visible rows</h3><p>The catalog stays in the model. Only a window of artwork needs to be mounted.</p><a class="tlink" href="#rendering">Move through the window ↓</a></article>
        </div>
      </section>
    </NeedleEvidence>
    <NextProject slug="needle"/>
  </main>
</div>
