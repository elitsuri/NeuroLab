import React from 'react'
import { NodeProps } from 'reactflow'
import { Zap } from 'lucide-react'
import { NodeData } from '@/store/useStore'
import { BaseNode } from './BaseNode'

export function TransformNode(props: NodeProps<NodeData>) {
  const { data } = props
  const operation = (data.config.operation as string) ?? 'normalize'

  return (
    <BaseNode {...props} icon={<Zap size={13} />} accentColor="purple">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] text-white/50">
          <span className="font-mono uppercase tracking-widest">Op</span>
          <span className="text-neon-purple font-mono capitalize">{operation}</span>
        </div>
        {operation === 'scale' && (
          <div className="flex items-center justify-between text-[10px] text-white/50">
            <span className="font-mono uppercase tracking-widest">Factor</span>
            <span className="text-neon-purple font-mono">{String(data.config.factor ?? 2)}</span>
          </div>
        )}
        {operation === 'filter' && (
          <div className="flex items-center justify-between text-[10px] text-white/50">
            <span className="font-mono uppercase tracking-widest">Threshold</span>
            <span className="text-neon-purple font-mono">{String(data.config.threshold ?? 0.5)}</span>
          </div>
        )}
      </div>
    </BaseNode>
  )
}
