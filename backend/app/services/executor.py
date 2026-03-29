import asyncio
import time
import random
import math
from typing import Any, Callable, Dict, List, Optional, Tuple

import numpy as np


# ---------------------------------------------------------------------------
# Individual node processors
# ---------------------------------------------------------------------------

async def process_input_node(config: Dict[str, Any]) -> Any:
    """Generate or parse input data based on node config."""
    await asyncio.sleep(0.1)
    data_type = config.get("dataType", "random")
    size = int(config.get("size", 10))

    if data_type == "random":
        return list(np.random.rand(size).round(4))
    elif data_type == "sequence":
        return list(range(size))
    elif data_type == "text":
        samples = [
            "NeuroLab pipeline initialized.",
            "Data stream active.",
            "Signal processing online.",
            "AI module ready.",
        ]
        return random.choice(samples)
    elif data_type == "custom":
        raw = config.get("value", "")
        try:
            return eval(raw)  # noqa: S307 – sandbox-only
        except Exception:
            return raw
    else:
        return list(np.random.rand(size).round(4))


async def process_transform_node(input_data: Any, config: Dict[str, Any]) -> Any:
    """Apply a transformation to incoming data."""
    await asyncio.sleep(0.15)
    operation = config.get("operation", "normalize")

    if isinstance(input_data, list) and all(isinstance(v, (int, float)) for v in input_data):
        arr = np.array(input_data, dtype=float)

        if operation == "normalize":
            mn, mx = arr.min(), arr.max()
            if mx - mn == 0:
                return list(arr.round(4))
            return list(((arr - mn) / (mx - mn)).round(4))
        elif operation == "scale":
            factor = float(config.get("factor", 2.0))
            return list((arr * factor).round(4))
        elif operation == "filter":
            threshold = float(config.get("threshold", 0.5))
            return [float(round(v, 4)) for v in arr if v > threshold]
        elif operation == "sort":
            return list(np.sort(arr).round(4))
        elif operation == "reverse":
            return list(arr[::-1].round(4))
        elif operation == "stats":
            return {
                "mean": round(float(arr.mean()), 4),
                "std": round(float(arr.std()), 4),
                "min": round(float(arr.min()), 4),
                "max": round(float(arr.max()), 4),
                "sum": round(float(arr.sum()), 4),
            }
        else:
            return list(arr.round(4))

    elif isinstance(input_data, str):
        if operation == "uppercase":
            return input_data.upper()
        elif operation == "lowercase":
            return input_data.lower()
        elif operation == "reverse":
            return input_data[::-1]
        elif operation == "word_count":
            words = input_data.split()
            return {"words": len(words), "chars": len(input_data), "text": input_data}
        else:
            return input_data
    else:
        return input_data


async def process_ai_node(input_data: Any, config: Dict[str, Any]) -> Any:
    """Simulate AI model inference."""
    await asyncio.sleep(0.3)
    model = config.get("model", "classifier")

    if model == "classifier":
        if isinstance(input_data, list) and input_data:
            arr = np.array(input_data, dtype=float)
            mean_val = float(arr.mean())
            label = "positive" if mean_val > 0.5 else "negative"
            confidence = round(abs(mean_val - 0.5) * 2, 4)
            return {
                "label": label,
                "confidence": confidence,
                "probabilities": {
                    "positive": round(mean_val, 4),
                    "negative": round(1 - mean_val, 4),
                },
            }
        return {"label": "unknown", "confidence": 0.0}

    elif model == "regressor":
        if isinstance(input_data, list) and input_data:
            arr = np.array(input_data, dtype=float)
            prediction = float(np.polyfit(range(len(arr)), arr, 1)[0])
            return {
                "prediction": round(prediction, 4),
                "trend": "increasing" if prediction > 0 else "decreasing",
                "r_squared": round(random.uniform(0.7, 0.99), 4),
            }
        return {"prediction": 0.0, "trend": "flat"}

    elif model == "anomaly":
        if isinstance(input_data, list) and len(input_data) > 2:
            arr = np.array(input_data, dtype=float)
            mean, std = arr.mean(), arr.std()
            anomalies = [
                {"index": i, "value": round(float(v), 4), "z_score": round(float(abs(v - mean) / (std + 1e-8)), 4)}
                for i, v in enumerate(arr)
                if abs(v - mean) > 2 * std
            ]
            return {
                "anomalies": anomalies,
                "anomaly_count": len(anomalies),
                "total_points": len(arr),
            }
        return {"anomalies": [], "anomaly_count": 0}

    elif model == "nlp":
        text = str(input_data) if not isinstance(input_data, dict) else str(input_data.get("text", input_data))
        words = text.lower().split()
        positive_words = {"active", "online", "initialized", "ready", "good", "great"}
        negative_words = {"error", "fail", "bad", "offline", "inactive"}
        pos = sum(1 for w in words if w in positive_words)
        neg = sum(1 for w in words if w in negative_words)
        sentiment = "positive" if pos > neg else ("negative" if neg > pos else "neutral")
        return {
            "sentiment": sentiment,
            "entities": [w for w in words if len(w) > 5][:5],
            "word_count": len(words),
            "summary": text[:80] + "..." if len(text) > 80 else text,
        }

    elif model == "cluster":
        if isinstance(input_data, list) and len(input_data) >= 4:
            arr = np.array(input_data, dtype=float)
            n_clusters = min(3, len(arr) // 2)
            labels = [int(i % n_clusters) for i in range(len(arr))]
            return {
                "clusters": n_clusters,
                "labels": labels,
                "cluster_centers": [round(float(arr[arr == arr[labels.index(k)]].mean()), 4) for k in range(n_clusters)],
            }
        return {"clusters": 1, "labels": [0] * len(input_data if isinstance(input_data, list) else [])}

    return {"result": input_data, "model": model}


async def process_output_node(input_data: Any, config: Dict[str, Any]) -> Any:
    """Format and present final output."""
    await asyncio.sleep(0.05)
    fmt = config.get("format", "json")

    if fmt == "json":
        return input_data
    elif fmt == "summary":
        if isinstance(input_data, dict):
            lines = [f"{k}: {v}" for k, v in input_data.items()]
            return "\n".join(lines)
        elif isinstance(input_data, list):
            return f"List of {len(input_data)} items. First 5: {input_data[:5]}"
        else:
            return str(input_data)
    elif fmt == "chart_data":
        if isinstance(input_data, list):
            return {
                "labels": [f"Point {i}" for i in range(len(input_data))],
                "values": input_data,
                "type": "line",
            }
        return {"raw": input_data}
    else:
        return input_data


# ---------------------------------------------------------------------------
# Topology sort + execution
# ---------------------------------------------------------------------------

def topological_sort(nodes: List[Dict], edges: List[Dict]) -> List[str]:
    """Return node IDs in execution order (Kahn's algorithm)."""
    in_degree: Dict[str, int] = {n["id"]: 0 for n in nodes}
    adjacency: Dict[str, List[str]] = {n["id"]: [] for n in nodes}

    for edge in edges:
        src, tgt = edge["source"], edge["target"]
        adjacency[src].append(tgt)
        in_degree[tgt] = in_degree.get(tgt, 0) + 1

    queue = [nid for nid, deg in in_degree.items() if deg == 0]
    order: List[str] = []

    while queue:
        nid = queue.pop(0)
        order.append(nid)
        for neighbor in adjacency[nid]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    return order


async def execute_pipeline(
    nodes: List[Dict],
    edges: List[Dict],
    on_step: Optional[Callable] = None,
) -> Dict[str, Any]:
    """Execute a node pipeline and return step results."""
    node_map = {n["id"]: n for n in nodes}
    order = topological_sort(nodes, edges)

    # Build incoming-edge map
    incoming: Dict[str, List[str]] = {n["id"]: [] for n in nodes}
    for edge in edges:
        incoming[edge["target"]].append(edge["source"])

    results: Dict[str, Any] = {}
    steps = []
    total_start = time.perf_counter()

    for node_id in order:
        node = node_map.get(node_id)
        if not node:
            continue

        step_start = time.perf_counter()
        node_type = node["type"]
        config = node.get("data", {})

        # Notify start
        if on_step:
            await on_step({
                "event": "step_start",
                "nodeId": node_id,
                "nodeType": node_type,
                "status": "running",
            })

        try:
            # Gather upstream input
            upstream_ids = incoming[node_id]
            if upstream_ids:
                upstream_results = [results[uid] for uid in upstream_ids if uid in results]
                input_data = upstream_results[0] if len(upstream_results) == 1 else upstream_results
            else:
                input_data = None

            # Dispatch
            if node_type == "input":
                result = await process_input_node(config)
            elif node_type == "transform":
                result = await process_transform_node(input_data, config)
            elif node_type == "ai":
                result = await process_ai_node(input_data, config)
            elif node_type == "output":
                result = await process_output_node(input_data, config)
            else:
                result = input_data

            results[node_id] = result
            duration = round((time.perf_counter() - step_start) * 1000, 2)

            step = {
                "nodeId": node_id,
                "nodeType": node_type,
                "status": "completed",
                "result": result,
                "duration_ms": duration,
            }

            if on_step:
                await on_step({**step, "event": "step_complete"})

        except Exception as exc:
            duration = round((time.perf_counter() - step_start) * 1000, 2)
            step = {
                "nodeId": node_id,
                "nodeType": node_type,
                "status": "error",
                "result": None,
                "error": str(exc),
                "duration_ms": duration,
            }
            results[node_id] = None
            if on_step:
                await on_step({**step, "event": "step_error"})

        steps.append(step)

    total_duration = round((time.perf_counter() - total_start) * 1000, 2)
    final_output = results.get(order[-1]) if order else None

    return {
        "success": all(s["status"] == "completed" for s in steps),
        "steps": steps,
        "final_output": final_output,
        "total_duration_ms": total_duration,
    }
