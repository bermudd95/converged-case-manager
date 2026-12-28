import './style.css'
import { mountAbout } from './about.js'
import { mountIntake } from './intake.js'
import { mountTimeline } from './timeline.js'
import { mountCorrelation } from './correlation.js'
import { mountCases } from './cases.js'
import { mountExport } from './export.js'
import { mountLinks } from './links.js'

/**
 * CaseFrame — Converged Investigations Case Manager
 * v0.8 — About landing + usage guidance
 */

const app = document.querySelector('#app')

function shell(activeView = 'about') {
  const nav = (id, label) => {
    const isActive = activeView === id
    const cls = isActive
      ? 'text-steel border-b-2 border-brick pb-0.5'
      : 'text-mist hover:text-steel transition-colors'
    return `<button type="button" data-nav="${id}" class="${cls} text-xs sm:text-sm whitespace-nowrap shrink-0">${label}</button>`
  }

  app.innerHTML = `
    <div class="min-h-screen flex flex-col bg-ink bg-grid">
      <header class="border-b border-border bg-panel/80 backdrop-blur-sm sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-3 sm:px-6 py-2 sm:py-0 sm:h-14 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <button type="button" data-nav="about" class="flex items-center gap-2 sm:gap-3 shrink-0 text-left group">
            <div class="w-7 h-7 rounded border border-border-strong flex items-center justify-center group-hover:border-brick/50 transition-colors">
              <span class="text-brick text-xs font-mono font-bold tracking-tight">CF</span>
            </div>
            <div class="flex flex-col leading-tight">
              <span class="text-steel font-semibold text-sm tracking-wide">CaseFrame</span>
              <span class="text-mist text-[10px] uppercase tracking-widest">Converged Investigations</span>
            </div>
            <span class="text-mist/40 text-[10px] font-mono ml-auto sm:hidden">v0.8</span>
          </button>
          <nav class="flex items-center gap-3 sm:gap-4 overflow-x-auto pb-1 sm:pb-0 -mx-1 px-1">
            ${nav('about', 'About')}
            ${nav('cases', 'Cases')}
            ${nav('intake', 'Intake')}
            ${nav('timeline', 'Timeline')}
            ${nav('correlation', 'Correlation')}
            ${nav('links', 'Links')}
            ${nav('export', 'Export')}
            <span class="text-mist/40 text-xs font-mono hidden md:inline shrink-0">v0.8</span>
          </nav>
        </div>
      </header>

      <main id="view" class="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-8"></main>

      <footer class="border-t border-border py-3 sm:py-4">
        <div class="max-w-7xl mx-auto px-3 sm:px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs text-mist/60 font-mono leading-snug">
          <span>CaseFrame · portfolio project</span>
          <span>Synthetic data · not for production use</span>
        </div>
      </footer>
    </div>
  `

  const view = app.querySelector('#view')

  function show(name) {
    app.querySelectorAll('[data-nav]').forEach((btn) => {
      const id = btn.getAttribute('data-nav')
      const on = id === name
      // Header logo button uses data-nav=about but different layout classes
      if (btn.className.includes('group') || btn.className.includes('flex items-center gap-2')) {
        return
      }
      btn.className = on
        ? 'text-steel border-b-2 border-brick pb-0.5 text-xs sm:text-sm whitespace-nowrap shrink-0'
        : 'text-mist hover:text-steel transition-colors text-xs sm:text-sm whitespace-nowrap shrink-0'
    })

    if (name === 'about') return mountAbout(view, { onNavigate: show })
    if (name === 'cases') return mountCases(view, { onNavigate: show })
    if (name === 'intake') return mountIntake(view)
    if (name === 'timeline') return mountTimeline(view)
    if (name === 'correlation') return mountCorrelation(view)
    if (name === 'links') return mountLinks(view)
    if (name === 'export') return mountExport(view)
  }

  app.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => show(btn.getAttribute('data-nav')))
  })

  show(activeView)
}

shell('about')
