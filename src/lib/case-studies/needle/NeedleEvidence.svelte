<script lang="ts">
  import type { Snippet } from 'svelte';
  import SearchDemo from './SearchDemo.svelte';
  import SearchPipeline from './SearchPipeline.svelte';
  import ImageCompare from './ImageCompare.svelte';
  import CacheModel from './CacheModel.svelte';
  import WindowModel from './WindowModel.svelte';
  import ProductCapture from '$lib/components/experience/needle/ProductCapture.svelte';
  import { needleMedia, needleCachePolicies } from '$lib/content/needle-investigation';
  import './needle.css';
  const captures = [
    { label: 'Collection wall', src: needleMedia.wall, alt: 'The October 2026 Needle collection wall with Hercules and the Hydra ranked first beside the artwork inspector.', width: 1440, height: 1000 },
    { label: 'Search view', src: needleMedia.search, alt: 'The October 2026 Needle semantic map with the Monolith mark and Hercules and the Hydra.', width: 1440, height: 1000 },
    { label: 'Mobile', src: needleMedia.mobile, alt: 'The October 2026 Needle collection wall with the Monolith mark in a 390-pixel mobile viewport.', width: 390, height: 844 }
  ];
  let { embedded = true, children }: { embedded?: boolean; children?: Snippet } = $props();
  const chapterHeading = $derived(embedded ? 'h3' : 'h2');
  const detailHeading = $derived(embedded ? 'h4' : 'h3');
  let capture = $state(0);
</script>

<div class:cs-needle={embedded} class:cs-needle-evidence={embedded} data-needle-study={embedded ? '' : undefined}>
  <SearchDemo {embedded} />
  {@render children?.()}

  <section class="chapter" id="engineering" aria-labelledby="engineering-h">
    <div class="head"><p class="eyebrow">Search initialization</p><svelte:element this={chapterHeading} id="engineering-h">Load the index and check its version.</svelte:element><p>The corpus and graph load in parallel. Metadata encoding and retrieval run in a worker, while the interface keeps ownership of the current query.</p></div>
    <SearchPipeline />
    <div class="story"><div><svelte:element this={detailHeading}>What precomputation and workers change</svelte:element><p>Precomputation and workers solve different parts of the wait.</p></div><dl><dt>Decision</dt><dd>Load a compatible snapshot instead of building its graph on every visit. Keep parsing, encoding and retrieval outside the UI path.</dd><dt>Tradeoff</dt><dd>Transfer, hashing, encoding and worker-to-UI data movement still take time and memory.</dd><dt>Boundary</dt><dd>A delayed response can finish successfully and still be stale. Request identity decides whether it can be committed.</dd></dl></div>
  </section>

  <section class="chapter" id="images" aria-labelledby="images-h">
    <div class="head"><p class="eyebrow">Image delivery</p><svelte:element this={chapterHeading} id="images-h">Smaller images for search results.</svelte:element><p>One artwork. Three files. Change the size to see what travels over the network.</p></div>
    <ImageCompare />
    <div class="story"><div><svelte:element this={detailHeading}>How images load</svelte:element><p>A result is not ready while its image is still empty.</p></div><dl><dt>Request</dt><dd>The product requests 160, 320, 640 or 1280 pixels and tries AVIF, WebP and JPEG. Decoding is asynchronous, with responsive sizes and an explicit unavailable state.</dd><dt>Prepare</dt><dd>The container build prepares 120 opening previews through the same pipeline used at runtime. Other museum images arrive as needed.</dd><dt>Bound</dt><dd>Three simultaneous transforms, a pending-work limit, remote timeouts and a source-size budget prevent an image burst from becoming unlimited work.</dd><dt>Recover</dt><dd>Matching requests share work. Format fallback and source backoff bound retries when the museum source fails.</dd></dl></div>
  </section>

  <section class="chapter" id="cache" aria-labelledby="cache-h">
    <div class="head"><p class="eyebrow">Cache identity</p><svelte:element this={chapterHeading} id="cache-h">When cached files can be reused.</svelte:element><p>A graph belongs to a corpus. A derivative belongs to a source, a size, a format and a pipeline version.</p></div>
    <CacheModel />
    <details class="technical-detail"><summary>The release’s cache policies</summary><div class="table-scroll"><table><thead><tr><th scope="col">Resource</th><th scope="col">Identity</th><th scope="col">HTTP behavior</th></tr></thead><tbody>{#each needleCachePolicies as [resource, identity, policy]}<tr><th scope="row">{resource}</th><td>{identity}</td><td>{policy}</td></tr>{/each}</tbody></table></div></details>
    <div class="story"><div><svelte:element this={detailHeading}>Fresh, validated and persistent are different.</svelte:element></div><dl><dt>Fresh</dt><dd>A fresh immutable response can avoid a request entirely. Changing its URL is essential when the underlying pack changes.</dd><dt>Validated</dt><dd>A matching conditional request can return 304. It still made a trip to the server.</dd><dt>Persistent</dt><dd>A disk cache needs a persistent mount to survive container replacement. The Dockerfile alone does not establish that configuration.</dd></dl></div>
  </section>

  <section class="chapter" id="rendering" aria-labelledby="rendering-h">
    <div class="head"><p class="eyebrow">Rendering budget</p><svelte:element this={chapterHeading} id="rendering-h">Render the artworks currently in view.</svelte:element><p>Scroll the model. The catalog count stays fixed while mounted elements follow the visible rows.</p></div>
    <WindowModel />
    <div class="story"><div><svelte:element this={detailHeading}>Limits for smaller screens</svelte:element><p>Rendering, requests and retained memory each have a separate limit.</p></div><dl><dt>Window</dt><dd>The collection wall calculates rows from scroll position, viewport height and column count, with one row of overscan on either side.</dd><dt>Previews</dt><dd>The spatial view uses 28, 44 or 64 previews at the inspected viewport breakpoints. Detail images can retain a preview during loading.</dd><dt>Memory</dt><dd>The decoded-source map is capped at 96 entries. Reducing mounted elements alone would not bound retained image memory.</dd></dl></div>
  </section>

  <section class="chapter" id="product" aria-labelledby="product-h">
    <div class="head"><svelte:element this={chapterHeading} id="product-h">Product views from October 2026</svelte:element></div>
    <div class="chips capture-tabs" role="group" aria-label="Product views">{#each captures as item, i}<button type="button" class="chip" aria-pressed={capture === i} onclick={() => capture = i}>{item.label}</button>{/each}</div>
    <figure class="product-frame" class:mobile-capture={capture === 2}><div class="product-capture">{#key capture}<ProductCapture {...captures[capture]} />{/key}</div><figcaption>{needleMedia.caption}</figcaption></figure>
  </section>

  <section class="chapter" id="specs" aria-labelledby="specs-h">
    <div class="head"><svelte:element this={chapterHeading} id="specs-h">Stack, limits and verification.</svelte:element></div>
    <div class="specs-grid"><div class="metrics"><div><b>10,000</b><span>Catalog records</span></div><div><b>120</b><span>Opening previews</span></div><div><b>3</b><span>Simultaneous transforms</span></div><div><b>96</b><span>Retained decoded sources</span></div></div><div class="facts"><div><svelte:element this={detailHeading}>My role</svelte:element><p>Product design and performance engineering: search initialization, image delivery, cache identity and rendering budgets.</p></div><div><svelte:element this={detailHeading}>Search model</svelte:element><p>Field-weighted museum metadata and hybrid retrieval in this release. The case study does not claim the experimental neural retrieval system.</p></div></div></div>
    <div class="stories"><div class="story"><div><svelte:element this={detailHeading}>Remaining startup costs</svelte:element></div><dl><dt>Cold visit</dt><dd>Precomputation moves work earlier. A worker moves it away from the interface. The corpus and graph still have to cross the network.</dd><dt>Public host</dt><dd>Host startup is a separate clock from browser initialization. Local captures do not establish public-host latency or uptime.</dd></dl></div><div class="story"><div><svelte:element this={detailHeading}>What this release verifies</svelte:element></div><dl><dt>Verified source</dt><dd>The manifest declares 10,000 records and 120 opening images. The graph checksum matches the corpus. The mechanisms above are linked to the pinned release.</dd><dt>Image sample</dt><dd>The encoded file sizes are reproducible from one bundled artwork. They do not establish a whole-page transfer reduction.</dd><dt>Historical performance</dt><dd>The original before/after artifacts are absent from the public package. Startup, LCP, heap, scroll and slow-network gains are not quantified here.</dd></dl></div></div>
  </section>
</div>
