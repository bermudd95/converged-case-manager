/**
 * About / getting started — shown first so visitors understand the demo.
 */

export function mountAbout(el, { onNavigate } = {}) {
  el.innerHTML = `
    <div class="space-y-5 sm:space-y-6 max-w-3xl">
      <div class="rounded-lg border border-border bg-panel p-4 sm:p-6 space-y-3">
        <p class="text-[10px] font-mono uppercase tracking-widest text-mist">About this demo</p>
        <h1 class="text-xl sm:text-2xl font-semibold text-steel tracking-tight">CaseFrame</h1>
        <p class="text-sm text-steel/90 leading-relaxed">
          A portfolio investigation workbench for practicing multi-source case work.
          You can open or create a case, add badge / POS / camera / note events, review a timeline,
          inspect correlation and link candidates, set an outcome, and export JSON or Markdown.
        </p>
        <p class="text-xs text-mist leading-relaxed">
          Synthetic demo data only. Correlation and links are <span class="text-steel">candidate leads</span>, not confirmed causation.
          This is not a production case-management system.
        </p>
        <p class="text-xs text-mist leading-relaxed">
          Related idea: Blackridge SIEM Lab includes an LP-style module that applies the same badge / POS / camera
          concept inside a SIEM training UI. CaseFrame is the standalone investigator workflow.
        </p>
      </div>

      <div class="rounded-lg border border-border bg-panel p-4 sm:p-6 space-y-4">
        <h2 class="text-sm font-semibold text-steel">What to do</h2>
        <ol class="space-y-3 text-sm text-mist list-decimal list-inside leading-relaxed">
          <li>
            <span class="text-steel font-medium">Cases</span> — Select the sample case or create one.
            Search and filter as needed. Clearing a case records an outcome and notes.
          </li>
          <li>
            <span class="text-steel font-medium">Intake</span> — Add events (badge access, POS/transaction,
            camera flag, or investigator note) to the active case.
          </li>
          <li>
            <span class="text-steel font-medium">Timeline</span> — Review events in time order and gaps between them.
          </li>
          <li>
            <span class="text-steel font-medium">Correlation</span> — Review candidate links from time proximity,
            shared IDs, and location/zone overlap.
          </li>
          <li>
            <span class="text-steel font-medium">Links</span> — Simple entity co-occurrence (badge, associate,
            terminal, camera, place).
          </li>
          <li>
            <span class="text-steel font-medium">Export</span> — Download the active case as JSON or Markdown.
          </li>
        </ol>
        <div class="flex flex-col sm:flex-row gap-2 pt-1">
          <button
            type="button"
            data-go="cases"
            class="px-3 py-2 rounded border border-brick/60 bg-brick/10 text-steel text-xs font-mono hover:bg-brick/20 transition-colors"
          >
            Open Cases
          </button>
          <button
            type="button"
            data-go="intake"
            class="px-3 py-2 rounded border border-border text-mist text-xs font-mono hover:text-steel hover:border-border-strong transition-colors"
          >
            Go to Intake
          </button>
        </div>
      </div>

      <div class="rounded-lg border border-border/80 bg-panel/60 p-4 sm:p-5 space-y-2">
        <h2 class="text-xs font-mono uppercase tracking-widest text-mist">Limits</h2>
        <ul class="text-xs text-mist space-y-1.5 leading-relaxed list-disc list-inside">
          <li>Data is stored in this browser (localStorage) for the demo.</li>
          <li>No authentication, multi-user, or backend services.</li>
          <li>Not designed for real incidents or evidence chain of custody.</li>
        </ul>
      </div>
    </div>
  `

  el.querySelectorAll('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.getAttribute('data-go')
      if (typeof onNavigate === 'function') onNavigate(name)
    })
  })
}
