/** Editorial overrides for the immutable optical release. Only case-study prose and metadata change. */
const caseCopy = {
  "f24": {
    "summary": "Enterprise software used by hundreds of companies.",
    "ownership": "I built the original Svelte frontend, continued development in React and led frontend work on F24’s first AI product.",
    "sections": [
      [
        "Working across the platform",
        "I worked with product, design, backend and QA on frontend architecture, reusable components, rule builders, dry-run previews, search and pagination."
      ],
      [
        "Saving without losing edits",
        "I kept form values separate from the request and view state. When a save fails, the form keeps its data so the operator can try again without starting over."
      ]
    ],
    "meta": [
      [
        "Since",
        "2022"
      ],
      [
        "Tech stack",
        "Svelte, React, TypeScript, Playwright"
      ],
      [
        "Stage",
        "Enterprise production software"
      ]
    ],
    "end": "This work has no public demo. I can walk through my contribution without exposing customer data or internal source code."
  },
  "morrow": {
    "summary": "Turn a research topic into a survey you can edit and share as a preview.",
    "ownership": "I designed and built Morrow for the work that happens before a survey goes out: drafting questions, refining them and checking what a respondent will see.",
    "sections": [
      [
        "Starting with a topic",
        "Enter a topic and Morrow suggests an initial set of questions. If AI is unavailable, you can still start with nine editable questions grouped into three sections."
      ],
      [
        "Keeping the author in control",
        "Rewrite questions, change answer choices, reorder sections or compare versions. I added revision checks so a late AI response cannot overwrite edits you have already made."
      ],
      [
        "What the survey covers",
        "Insights shows how questions are distributed across sections and connects requested AI recommendations to individual questions. The shared respondent link is a preview; responses are not collected."
      ],
      [
        "Recovering a draft",
        "The browser restores saved drafts after a reload. I added server-side validation and usage limits for AI requests. Structural survey checks still work when AI is unavailable."
      ]
    ],
    "caption": "Refining questions and reviewing the survey before sharing a preview.",
    "meta": [
      [
        "Tech stack",
        "React, JavaScript, Node.js, Groq, Vercel Blob"
      ],
      [
        "Stage",
        "Live application"
      ],
      [
        "Scope",
        "Survey creation and respondent previews"
      ]
    ]
  },
  "second-voice": {
    "summary": "Try a different writing voice while keeping your original draft in view.",
    "ownership": "I built the comparison editor, rewrite service and sharing controls.",
    "sections": [
      [
        "Read both versions",
        "Choose a literary voice and mood, then read the rewrite beside the original. You can review each change without losing what you wrote."
      ],
      [
        "Checking requests on the server",
        "I validate rewrite requests and model responses, enforce usage limits and record quality metadata without storing the writing itself in telemetry."
      ],
      [
        "When a request fails",
        "The original draft and last successful rewrite stay in place. Each result retains the settings used to produce it."
      ],
      [
        "Sharing on your terms",
        "Sharing is a separate, explicit action. Generating a rewrite never publishes your text automatically."
      ]
    ],
    "caption": "A draft and its rewrite, side by side.",
    "meta": [
      [
        "Tech stack",
        "Next.js, React, TypeScript, Groq, Supabase"
      ],
      [
        "Stage",
        "Deployed writing studio"
      ],
      [
        "AI access",
        "Restricted live inference"
      ]
    ]
  },
  "leu": {
    "summary": "Study a PDF without losing your place.",
    "ownership": "I built a native iOS reader and a React browser companion, including passage references and narration.",
    "sections": [
      [
        "Stay with the source",
        "Select a passage and use it as the starting point for an explanation or a question. You can return to the same part of the document without searching for it again."
      ],
      [
        "Keeping reading and study connected",
        "I assigned stable identities to passages so questions remain tied to the text they refer to. Progress, assessment and saved reading state are handled separately."
      ],
      [
        "Checking the reasoning",
        "Tests of the learning system surfaced answers that sounded right but used the wrong reasoning. I used those cases to revise the judging system."
      ]
    ],
    "caption": "Leu’s animated reading room.",
    "meta": [
      [
        "Tech stack",
        "Swift, SwiftUI, PDFKit (iOS); React, TypeScript, Vite, PDF.js, Kokoro (web)"
      ],
      [
        "Stage",
        "Live browser reader"
      ],
      [
        "Scope",
        "Web companion and native iOS project"
      ]
    ]
  },
  "needle": {
    "summary": "Find artworks across 10,000 records from The Met using everyday descriptions.",
    "ownership": "I designed the interface and built the frontend, search index, browser worker and image delivery pipeline.",
    "sections": [
      [
        "Searching the collection",
        "Needle searches museum metadata using lexical retrieval and a prepared HNSW graph. Describe an artwork, browse results and open or save a work. A separate colour and texture comparison covers 262 indexed artworks."
      ],
      [
        "Keeping results current",
        "A slow search can return after a newer one. Each request has an identity, and the interface discards stale results so they cannot replace the current search."
      ],
      [
        "Loading images as needed",
        "I generate image sizes for the view that needs them, cache the derivatives and render a limited portion of the collection at a time. Browsing does not require mounting all 10,000 records."
      ]
    ],
    "caption": "Searching The Met collection by description.",
    "meta": [
      [
        "Tech stack",
        "React, TypeScript, Web Workers, HNSW, Node.js, Sharp, Docker"
      ],
      [
        "Stage",
        "Live application"
      ],
      [
        "Collection",
        "The Metropolitan Museum of Art"
      ]
    ]
  }
};

export function patchCaseStudyCopy(html) {
  const opening='<script type="application/json" id="portfolio-data">';
  const start=html.indexOf(opening);
  if(start<0||html.indexOf(opening,start+opening.length)!==-1) throw new Error('Expected exactly one optical portfolio data script');
  const bodyStart=start+opening.length;
  const bodyEnd=html.indexOf('</script>',bodyStart);
  if(bodyEnd<0) throw new Error('Missing optical portfolio data script closing tag');
  const body=html.slice(bodyStart,bodyEnd);
  const matches=[...body.matchAll(/("studies"\s*:\s*)(\[[\s\S]*?\])(?=,\s*"f24Image"\s*:)/g)];
  if(matches.length!==1) throw new Error('Expected one case-study array in the approved optical source');
  const match=matches[0];
  const studies=JSON.parse(match[2]);
  if(!Array.isArray(studies)||studies.length!==Object.keys(caseCopy).length||new Set(studies.map(study=>study.id)).size!==studies.length||studies.some(study=>!Object.prototype.hasOwnProperty.call(caseCopy,study.id))) throw new Error('Case-study identities changed; review the copy before publishing');
  const updated=studies.map(study=>({...study,...caseCopy[study.id]}));
  const serialized=JSON.stringify(updated).replace(/</g,'\\u003c');
  const arrayStart=bodyStart+match.index+match[1].length;
  return html.slice(0,arrayStart)+serialized+html.slice(arrayStart+match[2].length);
}
