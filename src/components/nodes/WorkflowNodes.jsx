import { Handle, NodeToolbar, Position } from '@xyflow/react';
import {
  Bot,
  Copy,
  Grip,
  Image as ImageIcon,
  Play,
  Power,
  Sparkles,
  Trash2,
  Type,
  Upload,
  Plug,
  Settings,
  FolderOpen
} from 'lucide-react';

function NodeFrame({ selected, icon: Icon, iconColor = 'text-slate-900', title, headerRight, children, outputColor, outputLabel }) {
  return (
    <div className="relative group">
      {selected && (
        <div className="absolute -inset-[3px] rounded-[20px] border-2 border-blue-500/40 pointer-events-none animate-pulse" />
      )}
      <NodeToolbar
        isVisible={selected}
        position={Position.Top}
        offset={14}
        className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-node)]/[0.96] p-1 shadow-2xl backdrop-blur-md"
      >
        <div className="flex items-center gap-1">
          <button className="node-tool" title="Move">
            <Grip size={15} />
          </button>
          <button className="node-tool" title="Toggle">
            <Power size={15} />
          </button>
          <button
            className="node-tool"
            title="Duplicate"
            onClick={() => window.workflowNodeActions?.duplicate?.()}
          >
            <Copy size={15} />
          </button>
          <button className="node-tool-danger" title="Delete" onClick={() => window.workflowNodeActions?.delete?.()}>
            <Trash2 size={15} />
          </button>
        </div>
      </NodeToolbar>

      <section
        className={`node-card relative w-[300px] rounded-[16px] border bg-[var(--bg-node)] p-4 shadow-[0_10px_30px_rgba(0,0,0,0.08)] overflow-visible transition-all duration-300 ${
          selected ? 'border-blue-400 ring-2 ring-blue-400/20' : 'hover:border-blue-400/40'
        }`}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--bg-icon-header)] shadow-sm ${iconColor}`}>
              <Icon size={16} strokeWidth={2.5} />
            </div>
            <h2 className="text-[14px] font-bold text-[var(--text-primary)] tracking-tight">{title}</h2>
          </div>
          {headerRight && <div className="flex items-center gap-3">{headerRight}</div>}
        </div>

        {children}

        {outputColor && (
          <div className="absolute right-0 top-[28px] z-10 pointer-events-none">
            <Handle
              id="out"
              type="source"
              position={Position.Right}
              className={`workflow-handle ${outputColor} !border-white !w-3 !h-3 !pointer-events-auto`}
            />
            {selected && outputLabel && (
              <div className="absolute left-[14px] top-[-26px] z-[1200] pointer-events-none">
                <div className={`relative z-[1200] px-2 py-0.5 rounded text-[10px] font-bold ${outputColor.replace('bg-', 'text-').replace('-400', '-900')} ${outputColor.replace('-400', '-100')} shadow-lg border border-white/20 whitespace-nowrap`}>
                  {outputLabel}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function InputHandle({ id, top, color = 'bg-green-400', label, showLabel }) {
  return (
    <div className="absolute left-0 z-10 pointer-events-none" style={{ top }}>
      <Handle
        id={id}
        type="target"
        position={Position.Left}
        className={`workflow-handle ${color} !border-white !w-3 !h-3 !pointer-events-auto`}
      />
      {showLabel && label && (
        <div className="absolute right-[14px] top-[-26px] z-[1200] pointer-events-none">
          <div className={`relative z-[1200] px-2 py-0.5 rounded text-[10px] font-bold ${color.replace('bg-', 'text-').replace('-400', '-900')} ${color.replace('-400', '-100')} shadow-lg border border-white/20 whitespace-nowrap`}>
            {label}
          </div>
        </div>
      )}
    </div>
  );
}

export function TextNode({ data, selected }) {
  return (
    <NodeFrame 
      selected={selected} 
      icon={Type} 
      title={data.label || 'Text'} 
      outputColor="bg-green-400"
      outputLabel="Text"
    >
      <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-node-inner)] p-3 h-[180px] shadow-inner">
        <textarea
          defaultValue={data.prompt}
          placeholder="Type a prompt..."
          className="nodrag h-full w-full resize-none bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-slate-400 font-medium"
        />
      </div>
    </NodeFrame>
  );
}

export function ImageNode({ data, selected }) {
  return (
    <NodeFrame 
      selected={selected} 
      icon={ImageIcon} 
      title={data.label || 'Image'} 
      outputColor="bg-blue-400"
      outputLabel="Image"
    >
      <div className="flex h-[134px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border-primary)] bg-[var(--bg-node-inner)] text-center transition-colors hover:border-blue-400 shadow-inner group/upload">
        <Upload size={24} className="mb-3 text-slate-400 group-hover/upload:text-blue-400 transition-colors" />
        <p className="text-sm font-semibold text-slate-400">Click to upload</p>
      </div>
      <button className="nodrag mt-3 w-full rounded-xl border border-[var(--border-primary)] bg-slate-100 dark:bg-[#3a4255] py-2.5 text-[13px] font-bold text-slate-700 dark:text-white transition-all hover:bg-slate-200 dark:hover:bg-[#4a5265] active:scale-[0.98] shadow-sm">
        <div className="flex items-center justify-center gap-2">
          <FolderOpen size={16} />
          Select asset
        </div>
      </button>
    </NodeFrame>
  );
}

export function AiModelNode({ data, selected }) {
  const getIconAndColor = () => {
    const label = data.label || '';
    if (label.includes('Nano')) return { icon: Bot, color: 'text-emerald-500' };
    if (label.includes('Veo')) return { icon: Bot, color: 'text-emerald-500' };
    return { icon: Sparkles, color: 'text-purple-500' };
  };

  const { icon, color } = getIconAndColor();

  return (
    <NodeFrame
      selected={selected}
      icon={icon}
      iconColor={color}
      title={data.label || 'AI Model'}
      outputColor="bg-blue-400"
      outputLabel="Result"
      headerRight={
        <>
          <Plug size={14} className="text-emerald-400" />
          <Settings size={14} className="text-slate-400" />
        </>
      }
    >
      <InputHandle id="in1" top={64} color="bg-green-400" label="Prompt" showLabel={selected} />
      <InputHandle id="in2" top={92} color="bg-blue-400" label="Image" showLabel={selected} />
      
      <div className="flex h-[130px] items-center justify-center rounded-xl bg-[var(--bg-node-inner)] border border-[var(--border-primary)] shadow-inner">
        <p className="text-sm font-medium text-slate-400 italic">Output will appear here</p>
      </div>
      
      <div className="mt-4 flex items-center justify-between">
        <div className="rounded-lg bg-slate-100 dark:bg-[#3a4255] px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-200 border border-black/5 dark:border-white/5 shadow-sm">~$0</div>
        <button className="nodrag flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-1.5 text-[13px] font-black text-white transition-all hover:bg-blue-500 active:scale-[0.95] shadow-lg shadow-blue-900/20">
          <Play size={14} fill="white" strokeWidth={0} />
          RUN
        </button>
      </div>
    </NodeFrame>
  );
}
