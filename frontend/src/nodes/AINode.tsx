import React from 'react'
import { NodeProps } from 'reactflow'
import { Brain } from 'lucide-react'
import { NodeData } from '@/store/useStore'
import { BaseNode } from './BaseNode'

const MODEL_LABELS: Record<string, string> = {
  classifier: 'Classifier',
  regressor:  'Regressor',
  anomaly:    'Anomaly Detect',
  nlp:        'NLP Sentiment',
  cluster:    'K-Means Cluster',
}

export function AINode(props: NodeProps<NodeData>) {
  const { data } = props
  const model = (data.config.model as string) ?? 'classifier'

  return (
    <BaseNode {...props} icon={<Brain size={13} />} accentColor="green">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] text-white/50">
          <span className="font-mono uppercase tracking-widest">Model</span>
          <span className="text-neon-green font-mono">{MODEL_LABELS[model] ?? model}</span>
        </div>
        <div className="flex items-center gap-1 mt-0.5">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-1 flex-1 rounded-full bg-neon-green/20"
              style={{ animationDelay: `${i * 0.3}s` }}
            />
          ))}
        </div>
      </div>
    </BaseNode>
  )
}
