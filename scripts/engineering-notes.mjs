// Static HTML keeps the tests and their limits readable without loading a demo.
export const engineeringNotes = `<section class="engineering-notes" id="engineering-notes" aria-labelledby="engineering-notes-title">
  <h2 id="engineering-notes-title">Engineering notes</h2>
  <div>
    <details>
      <summary>When “ivory” means a material</summary>
      <p>Needle used to treat “ivory bowl” as a colour request. A white clay bowl could outrank carved ivory, even when the museum record named the material.</p>
      <p>I tested 167 combinations of material and object type against 10,000 records from The Met. The first result matched both fields in 133 searches before the changes and 167 after. The test uses catalogue fields for both the query and the answer. It measures the first text results, before the visual model runs.</p>
      <a href="https://github.com/miguelalmeida0/needle-portfolio-release/blob/main/releases/v25/tests/catalogue-materials.mjs">Read the retrieval test</a>
    </details>
    <details>
      <summary>Finding a film from a memory</summary>
      <p>In Spectrum’s demo catalogue, the text index found the intended film first for 7 of 8 descriptions written after tuning. All eight appeared in the first three results.</p>
      <p>Rewording was harder. On 12 paraphrases, the text index ranked 10 first. The earlier story model got all 12. That small test is a reason to keep comparing the two approaches.</p>
      <a href="https://spectrum-screening.vercel.app/">Try Spectrum</a>
    </details>
    <details>
      <summary>What happens when a book can’t be saved?</summary>
      <p>If a browser refuses a write, Leu keeps the changes in memory and offers a retry. If the library can’t be read, Leu leaves the existing copy alone. Otherwise, a temporary read failure could turn a full library into an empty one.</p>
      <p>I tested both failures in desktop Chromium and iPhone-sized WebKit, then checked the stored data after reloading.</p>
      <a href="https://leu.miguelalmeida.xyz/">Open Leu</a>
    </details>
  </div>
</section>`;
