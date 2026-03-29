export { InputNode } from './InputNode'
export { TransformNode } from './TransformNode'
export { AINode } from './AINode'
export { OutputNode } from './OutputNode'

import { InputNode } from './InputNode'
import { TransformNode } from './TransformNode'
import { AINode } from './AINode'
import { OutputNode } from './OutputNode'

export const nodeTypes = {
  input:     InputNode,
  transform: TransformNode,
  ai:        AINode,
  output:    OutputNode,
}
