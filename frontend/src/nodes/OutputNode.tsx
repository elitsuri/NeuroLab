import React from 'react'
import { NodeProps } from 'reactflow'
import { Monitor } from 'lucide-react'
import { NodeData } from '@/store/useStore'
import { BaseNode } from './BaseNode'

export function OutputNode(props: NodeProps<NodeData>) {
  const { data } = props
  const format = (data.config.format as string) ?? 'json'

  return (
    <BaseNode {...props} icon={<Monitor size={13} />} accentColor="orange" hasOutput={false}>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] text-white/50">
          <span className="font-mono uppercase tracking-widest">Format</span>
          <span className="text-neon-orange font-mono capitalize">{format}</span>
        </div>
      </div>
    </BaseNode>
  )
}
