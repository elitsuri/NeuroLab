import React from 'react'
import {
  EdgeProps,
  getBezierPath,
  EdgeLabelRenderer,
  BaseEdge,
} from 'reactflow'

export function AnimatedEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  selected,
}: EdgeProps) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  })

  return (
    <>
      {/* Glow base */}
      <BaseEdge
        id={`${id}-glow`}
        path={edgePath}
        style={{
          stroke: selected ? '#00f5ff' : '#0f2a40',
          strokeWidth: selected ? 6 : 3,
          opacity: 0.3,
          filter: selected ? 'blur(3px)' : 'none',
        }}
      />

      {/* Main edge */}
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          stroke: selected ? '#00f5ff' : '#1e4a6e',
          strokeWidth: 2,
          strokeDasharray: selected ? '8 4' : '0',
          ...style,
        }}
      />

      {/* Animated flow dots */}
      <path
        id={`${id}-flow`}
        d={edgePath}
        fill="none"
        stroke="none"
      />
      <circle r="3" fill="#00f5ff" opacity="0.8">
        <animateMotion
          dur="2s"
          repeatCount="indefinite"
          path={edgePath}
        />
      </circle>
    </>
  )
}
