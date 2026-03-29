# NeuroLab — Interactive AI & Data Pipeline Playground

A **production-grade, full-stack** visual AI playground where you build, connect, and execute data pipelines in real time through a futuristic node-based interface.

---

## Tech Stack

| Layer     | Technology                                              |
|-----------|---------------------------------------------------------|
| Frontend  | React 18 · TypeScript · Vite · TailwindCSS · Framer Motion · React Flow · Zustand |
| Backend   | Python 3.11+ · FastAPI · WebSockets · NumPy · scikit-learn |

---

## Features

- **Node-based visual editor** — drag, connect, and configure pipeline nodes
- **4 node types**: Input · Transform · AI · Output
- **Real-time execution** — pipelines run live via WebSocket with per-step updates
- **Animated edges** — flowing dot animation along connections
- **Dark futuristic UI** — neon accents, glass panels, ambient glow, smooth gradients
- **Config panel** — click any node to configure parameters in a side drawer
- **Live console** — streams all execution events with timestamps
- **Output panel** — rich formatted display of final pipeline result
- **MiniMap** — canvas overview for large graphs
- **RTL / Hebrew support** — toggle with the language button in the toolbar
- **WebSocket auto-reconnect** — stays live even after backend restarts

---

## Project Structure

```
NeuroLab/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app + WebSocket endpoint
│   │   ├── routes/pipeline.py   # REST /api/execute endpoint
│   │   ├── services/executor.py # Pipeline execution engine
│   │   ├── models/pipeline.py   # Pydantic models
│   │   └── websocket/manager.py # WebSocket connection manager
│   └── requirements.txt
│
└── frontend/
    ├── src/
    │   ├── canvas/
    │   │   ├── FlowCanvas.tsx   # React Flow canvas + MiniMap + Controls
    │   │   └── AnimatedEdge.tsx # Animated flowing edge with dot
    │   ├── nodes/
    │   │   ├── BaseNode.tsx     # Shared node shell (handles, status, result)
    │   │   ├── InputNode.tsx    # Data source node (random/sequence/text)
    │   │   ├── TransformNode.tsx# Processing node (normalize/scale/filter…)
    │   │   ├── AINode.tsx       # ML model node (classify/regress/anomaly…)
    │   │   └── OutputNode.tsx   # Final result node
    │   ├── components/
    │   │   ├── Toolbar.tsx      # Top bar: add nodes, run, WS status
    │   │   ├── ConfigPanel.tsx  # Right side-drawer: node configuration
    │   │   ├── Console.tsx      # Bottom log console
    │   │   ├── OutputPanel.tsx  # Floating output result panel
    │   │   ├── NodePalette.tsx  # Left side node palette
    │   │   └── StatsBar.tsx     # Bottom status bar
    │   ├── hooks/useWebSocket.ts # WebSocket client + reconnect logic
    │   ├── store/useStore.ts    # Zustand global state
    │   ├── services/api.ts      # REST API client
    │   ├── styles/globals.css   # Tailwind base + neon/glass utilities
    │   ├── App.tsx              # Root layout + splash screen
    │   └── main.tsx
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.js
    └── tsconfig.json
```

---

## Quick Start

### 1 — Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API docs: http://localhost:8000/docs

### 2 — Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:3000

---

## Node Types

| Node       | Color  | Description                                                |
|------------|--------|------------------------------------------------------------|
| **Input**  | Cyan   | Generate data: random floats, integer sequences, or text   |
| **Transform** | Purple | Process arrays: normalize, scale, filter, sort, stats   |
| **AI**     | Green  | Run models: classifier, regressor, anomaly, NLP, cluster   |
| **Output** | Orange | Format result: JSON, summary, or chart-ready data          |

---

## Execution Flow

```
1. User builds pipeline (drag + connect nodes)
2. Click ▶ RUN in toolbar
3. Frontend serialises graph → sends via WebSocket
4. Backend topologically sorts nodes → executes each
5. Per-step WebSocket events → node status animates live
6. Final output displayed in floating Output Panel
```

---

## Environment Variables (optional)

Create `frontend/.env.local` to override defaults:

```
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
```
