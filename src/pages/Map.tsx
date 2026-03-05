import { useEffect, useRef } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { FeatureCollection } from 'geojson'
import '../styles/map.css'
const CENTER: [number, number] = [72.8746, 19.0896]

// Use a dark purple/indigo style matching the screenshot
const MAP_STYLE = `https://api.maptiler.com/maps/019be431-0dfe-7f50-b4ee-c3f58d8d8fc4/style.json?key=${import.meta.env.VITE_MAPTILER_KEY}`

// Node definitions
interface GridNode {
  id: string
  label: string
  coords: [number, number]
  status: 'attack' | 'historical' | 'safe'
  voltage: number
  load: number
}

const NODES: GridNode[] = [
  { id: 'sub01',    label: 'NYC_SUB 01',  coords: [72.8746, 19.0896], status: 'safe',      voltage: 130, load: 160 },
  { id: 'sub02',    label: 'NYC_SUB 02',  coords: [72.883,  19.083],  status: 'historical', voltage: 130, load: 160 },
  { id: 'line01',   label: 'NYC_Line 01', coords: [72.869,  19.081],  status: 'safe',      voltage: 130, load: 160 },
  { id: 'line02',   label: 'NYC_Line 02', coords: [72.860,  19.088],  status: 'safe',      voltage: 130, load: 160 },
  { id: 'line03',   label: 'NYC_Line 03', coords: [72.880,  19.092],  status: 'historical', voltage: 130, load: 160 },
  { id: 'line04',   label: 'NYC_Line 04', coords: [72.871,  19.097],  status: 'historical', voltage: 130, load: 160 },
  { id: 'sub03',    label: 'NYC_SUB 03',  coords: [72.857,  19.093],  status: 'safe',      voltage: 130, load: 160 },
  { id: 'line05',   label: 'NYC_Line 05', coords: [72.888,  19.099],  status: 'safe',      voltage: 130, load: 160 },
  { id: 'line06',   label: 'NYC_Line 06', coords: [72.893,  19.089],  status: 'historical', voltage: 130, load: 160 },
  { id: 'sub04',    label: 'NYC_SUB 04',  coords: [72.876,  19.085],  status: 'safe',      voltage: 130, load: 160 },
]

// Route segments: each segment has a color and ordered node ids
const ROUTES: { color: string; nodes: string[] }[] = [
  {
    color: '#16a34a', // green
    nodes: ['line01', 'sub04', 'sub01', 'line05'],
  },
  {
    color: '#16a34a',
    nodes: ['line02', 'sub03', 'line01'],
  },
  {
    color: '#d97706', // orange
    nodes: ['line04', 'line03', 'line06'],
  },
  {
    color: '#d97706',
    nodes: ['sub01', 'sub02', 'line03'],
  },
]

const STATUS_COLOR: Record<GridNode['status'], string> = {
  attack:     '#ef4444',
  historical: '#d97706',
  safe:       '#16a34a',
}

export default function Map() {
  const mapRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!mapRef.current) return

    const map = new maplibregl.Map({
      container: mapRef.current,
      style: MAP_STYLE,
      center: CENTER,
      zoom: 14,
    })

    map.addControl(new maplibregl.NavigationControl(), 'top-right')

    map.on('load', async () => {
      // ── DARK PURPLE OVERLAY on background layers ──────────────────────
      // Tint every fill layer to dark indigo to match the screenshot
      const style = map.getStyle()
      style.layers.forEach((layer) => {
        if (layer.type === 'background') {
          map.setPaintProperty(layer.id, 'background-color', '#0e0e2c')
        }
        if (layer.type === 'fill') {
          // buildings / land
          try { map.setPaintProperty(layer.id, 'fill-color', '#1a1a3e') } catch (_) {}
          try { map.setPaintProperty(layer.id, 'fill-opacity', 0.9) } catch (_) {}
        }
        if (layer.type === 'line') {
          try { map.setPaintProperty(layer.id, 'line-color', '#2a2a5a') } catch (_) {}
        }
        if (layer.type === 'symbol') {
          try { map.setPaintProperty(layer.id, 'text-color', '#6b6b9e') } catch (_) {}
        }
      })

      // ── LOAD ICONS ──────────────────────────────────────────────────────
      const iconNames = ['green', 'orange'] as const
      const iconPaths: Record<string, string> = {
        green:  `${import.meta.env.BASE_URL}icons/green-icon.png`,
        orange: `${import.meta.env.BASE_URL}icons/orange-icon.png`,
      }

      for (const name of iconNames) {
        if (!map.hasImage(`marker-${name}`)) {
          const img = await map.loadImage(iconPaths[name])
          map.addImage(`marker-${name}`, img.data, { sdf: false })
        }
      }

      // ── ROUTE LINES ─────────────────────────────────────────────────────
      const routeFeatures = ROUTES.map((route, i) => {
        const coords = route.nodes
          .map((nid) => NODES.find((n) => n.id === nid))
          .filter(Boolean)
          .map((n) => n!.coords)
        return {
          type: 'Feature' as const,
          properties: { color: route.color },
          geometry: { type: 'LineString' as const, coordinates: coords },
        }
      })

      const routeGeoJson: FeatureCollection = {
        type: 'FeatureCollection',
        features: routeFeatures,
      }

      map.addSource('routes', { type: 'geojson', data: routeGeoJson })

      // Glow pass (wider, translucent)
      map.addLayer({
        id: 'routes-glow',
        type: 'line',
        source: 'routes',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 14,
          'line-opacity': 0.25,
          'line-blur': 4,
        },
      })

      // Main line
      map.addLayer({
        id: 'routes-line',
        type: 'line',
        source: 'routes',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 5,
        },
      })

      // ── NODE POINTS ──────────────────────────────────────────────────────
      const nodeFeatures: FeatureCollection = {
        type: 'FeatureCollection',
        features: NODES.map((n) => ({
          type: 'Feature',
          properties: {
            id:      n.id,
            label:   n.label,
            status:  n.status,
            voltage: n.voltage,
            load:    n.load,
            icon:    n.status === 'historical' ? 'marker-orange' : 'marker-green',
          },
          geometry: { type: 'Point', coordinates: n.coords },
        })),
      }

      map.addSource('nodes', { type: 'geojson', data: nodeFeatures })

      // PNG marker icons
      map.addLayer({
        id: 'nodes-icon',
        type: 'symbol',
        source: 'nodes',
        layout: {
          'icon-image': ['get', 'icon'],
          'icon-size': 0.55,
          'icon-allow-overlap': true,
          'icon-anchor': 'bottom',
        },
      })

      // ── LABEL POPUPS (HTML overlays) ─────────────────────────────────────
      NODES.forEach((node) => {
        const color = STATUS_COLOR[node.status]

        const el = document.createElement('div')
        el.className = 'node-label'
        el.innerHTML = `
          <div class="node-label-inner" style="border-left: 3px solid ${color}">
            <span class="node-name">${node.label}</span>
            <span class="node-stats">Voltage: ${node.voltage}V&nbsp;&nbsp;Load: ${node.load} %</span>
          </div>
          <div class="node-dot" style="background:${color}"></div>
          <div class="node-line" style="background:${color}"></div>
        `

        new maplibregl.Marker({ element: el, anchor: 'bottom-left' })
          .setLngLat(node.coords)
          .addTo(map)
      })
    })

    return () => map.remove()
  }, [])

  return (
    <>
      <style>{`
        /* ── MAP WRAPPER ── */
        .map-root {
          position: relative;
          width: 100%;
          height: 100vh;
          font-family: 'Inter', sans-serif;
        }

        /* ── LEGEND ── */
        .legend {
          position: absolute;
          top: 16px;
          left: 16px;
          z-index: 10;
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 12px 16px;
          background: rgba(10, 10, 30, 0.85);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 10px;
          backdrop-filter: blur(8px);
        }
        .legend h2 {
          margin: 0 0 8px 0;
          font-size: 16px;
          font-weight: 700;
          color: #ffffff;
          letter-spacing: 0.02em;
        }
        .legend-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: #c8c8e8;
        }
        .legend-dot {
          width: 11px;
          height: 11px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        /* ── NODE LABEL ── */
        .node-label {
          position: relative;
          pointer-events: none;
          display: flex;
          align-items: flex-end;
          gap: 4px;
          transform: translate(10px, -10px);
        }
        .node-label-inner {
          background: rgba(8, 8, 28, 0.88);
          border-radius: 6px;
          padding: 5px 9px;
          display: flex;
          flex-direction: column;
          gap: 2px;
          backdrop-filter: blur(6px);
          white-space: nowrap;
          border: 1px solid rgba(255,255,255,0.07);
        }
        .node-name {
          font-size: 12px;
          font-weight: 700;
          color: #ffffff;
          letter-spacing: 0.03em;
        }
        .node-stats {
          font-size: 10px;
          color: #9090b8;
        }
        .node-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          flex-shrink: 0;
          margin-bottom: 4px;
        }
        .node-line {
          width: 22px;
          height: 2px;
          flex-shrink: 0;
          margin-bottom: 5px;
          opacity: 0.7;
        }
      `}</style>

      <div className="map-root">
        {/* Legend */}
        <div className="legend">
          <h2>Grid Insider Threat Detection</h2>
          <div className="legend-row">
            <div className="legend-dot" style={{ background: '#ef4444' }} />
            Currently Under Attack
          </div>
          <div className="legend-row">
            <div className="legend-dot" style={{ background: '#d97706' }} />
            Historical Attacks
          </div>
          <div className="legend-row">
            <div className="legend-dot" style={{ background: '#16a34a' }} />
            No Attack History
          </div>
        </div>

        {/* Map */}
        <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
      </div>
    </>
  )
}