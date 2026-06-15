# CuscoMoov — AGENTS.md

## Quick start

```bash
npm install
# Copy .env.example to .env.local
npm run dev      # Vite dev server on port 3000
npm run build    # Production build
npm run lint     # tsc --noEmit (this is the only "lint" check; there is no ESLint)
```

## Environment

| Variable | Required | Notes |
|---|---|---|
| `APP_URL` | No | Auto-injected by AI Studio with Cloud Run URL |
| `DISABLE_HMR` | No | Set `"true"` to disable HMR + file watching (AI Studio agent-editing mode) |

## Architecture

- **Single-page React 19 + TypeScript app** built with Vite 6.
- **Entrypoint**: `src/main.tsx` → `src/App.tsx` (wraps `<TrafficProvider>` around `<AppContent>`)
- **Section router**: simple state-based (`currentSection`) in `App.tsx`, no react-router. Sections: `dashboard`, `signals`, `parking`, `reports`, `auth`.
- **State**: all in `src/context/TrafficContext.tsx` — provides state + 9 mutator callbacks and a toast system. Consumed via `useTraffic()` hook.
- **Views**: `LiveTelemetryView`, `TrafficSignalsView`, `ParkingView`, `ReportsView`, `AuthView`. One `Sidebar` + `Header`.
- **Auth**: mock-only (`id_operador_01` / `cuscomoov2026`), persisted in `localStorage` via `useAuth` hook.
- **Data**: hardcoded seed data in `src/data.ts`, abstracted behind `DataSource` interface in `src/services/api.ts`.
- **Routing**: `NotFound` component catches invalid sections. `ErrorBoundary` wraps each view.
- **Keyboard shortcuts**: `Ctrl+D` (dashboard), `Ctrl+S` (signals), `Ctrl+P` (parking), `Ctrl+R` (reports), `Ctrl+A` (auth), `Escape` (home).

## OpenStreetMap + Leaflet integration

- Uses [Leaflet.js](https://leafletjs.com/) with OpenStreetMap tiles (CartoDB dark theme by default).
- No API key required — tiles are free and always work.
- `src/utils/maps.ts`: shared coordinate utilities (`cuscoCenter`, `getLatLngFromCoords`, `getParkingLatLng`), tile URL constants (`darkTileUrl`, `satelliteTileUrl`, `lightTileUrl`, `tileAttribution`).
- **LiveTelemetryView**: full Leaflet map with `L.divIcon` alert/parking markers, popups on click, traffic layer toggle (light tile overlay via `TrafficLayerControl` in `MapLayers.tsx`), congestion heatmap (colored circles via `CongestionHeatmap`). Three tile modes: `flow` (CartoDB dark), `satellite` (ESRI satellite), `vector` (CartoDB dark).
- **ParkingView**: Leaflet map with color-coded parking lot `divIcon` markers and popups.
- **ReportsView**: Leaflet map with colored congestion circles.
- Leaflet CSS is imported in `src/index.css` via `@import "leaflet/dist/leaflet.css"`.
- Map components (`TrafficLayerControl`, `CongestionHeatmap`) accept a `map: L.Map | null` prop in `src/components/MapLayers.tsx`.

## Key conventions

- **Path alias**: `@/*` → project root (configured in `tsconfig.json` and `vite.config.ts`).
- **Tailwind CSS v4**: imported via `@import "tailwindcss"` in `src/index.css` — **not** PostCSS or `tailwind.config`. Use `@theme` directive in CSS for custom values.
- **`clean` script** uses `rm -rf dist server.js` — Unix-only. Use `rimraf` or manual deletion on Windows.
- **No test framework** is configured. Do not attempt to run tests.
- **Typecheck** is `tsc --noEmit` (not ESLint). Always run before commit.
- **HMR**: disabled in AI Studio via `DISABLE_HMR=true` to prevent flickering during agent edits.
- **Toast system**: auto-dismissed notifications in `TrafficContext` via `showToast()`; renders as a fixed overlay in `TrafficProvider`.
- **Operator session**: persisted to `localStorage` under key `cuscomoov_operator`; survives page refresh.
