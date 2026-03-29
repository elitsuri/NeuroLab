import React from 'react'
import { NodeProps } from 'reactflow'
import { Database } from 'lucide-react'
import { NodeData } from '@/store/useStore'
import { BaseNode } from './BaseNode'

const DATA_TYPES = ['random', 'sequence', 'text', 'custom']

export function InputNode(props: NodeProps<NodeData>) {
  const { data } = props
  const dataType = (data.config.dataType as string) ?? 'random'
  const size = (data.config.size as number) ?? 10

  return (
    <BaseNode {...props} icon={<Database size={13} />} accentColor="cyan" hasInput={false}>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] text-white/50">
          <span className="font-mono uppercase tracking-widest">Type</span>
          <span className="text-neon-cyan font-mono capitalize">{dataType}</span>
        </div>
        {dataType !== 'text' && dataType !== 'custom' && (
          <div className="flex items-center justify-between text-[10px] text-white/50">
            <span className="font-mono uppercase tracking-widest">Size</span>
            <span className="text-neon-cyan font-mono">{size}</span>
          </div>
        )}
      </div>
    </BaseNode>
  )
}
