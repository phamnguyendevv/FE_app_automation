import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Background,
  ConnectionLineType,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
  useOnSelectionChange
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  ChevronLeft,
  ChevronDown,
  Download,
  File,
  FileJson,
  FileText,
  FolderClosed,
  FolderOpen,
  Grid,
  Hammer,
  Maximize,
  MessageSquare,
  Moon,
  MousePointer2,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Target,
  Undo2,
  Wand2,
  Workflow,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AiModelNode, ImageNode, TextNode } from './nodes/WorkflowNodes.jsx';
import NodePicker from './NodePicker.jsx';

const nodeTypes = {
  textNode: TextNode,
  imageNode: ImageNode,
  aiNode: AiModelNode,
};

const initialNodes = [];
const initialEdges = [];


const sidebarItems = [
  { label: 'Project', icon: FolderClosed },
  { label: 'Tool', icon: SlidersHorizontal },
  { label: 'Apps', icon: Grid },
  { label: 'Store', icon: ShoppingBag },
  { label: 'Chat', icon: MessageSquare },
  { label: 'Workflows', icon: Workflow, active: true },
  { label: 'Automation', icon: Wand2 },
  { label: 'Builder', icon: Hammer },
];

const snapGrid = [24, 24];

const getClientPoint = (event) => {
  if ('changedTouches' in event && event.changedTouches?.length) {
    return {
      x: event.changedTouches[0].clientX,
      y: event.changedTouches[0].clientY,
    };
  }

  if ('touches' in event && event.touches?.length) {
    return {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  }

  return {
    x: event.clientX,
    y: event.clientY,
  };
};

function WorkflowBuilderCanvas() {
  const wrapperRef = useRef(null);
  const ignorePaneClickUntilRef = useRef(0);
  const nodeIdRef = useRef(4);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [picker, setPicker] = useState(null);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState(null);
  const [theme, setTheme] = useState('dark');
  const [isCanvasHovered, setIsCanvasHovered] = useState(false);
  const { screenToFlowPosition, fitView } = useReactFlow();

  const dotGrid = useMemo(() => {
    if (theme === 'light') {
      return {
        color: isCanvasHovered ? 'rgba(148, 163, 184, 0.40)' : 'rgba(148, 163, 184, 0.22)',
        size: isCanvasHovered ? 1.4 : 1,
      };
    }
    return {
      color: isCanvasHovered ? 'rgba(148, 163, 184, 0.24)' : 'rgba(148, 163, 184, 0.12)',
      size: isCanvasHovered ? 1.4 : 1,
    };
  }, [theme, isCanvasHovered]);

  // Handle keyboard shortcuts for deletion
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Delete' || event.key === 'Backspace') {
        // Prevent deletion if the user is typing in a textarea or input
        if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
          return;
        }

        if (selectedNodeId) {
          setNodes((nds) => nds.filter((node) => node.id !== selectedNodeId));
          setEdges((eds) => eds.filter((edge) => edge.source !== selectedNodeId && edge.target !== selectedNodeId));
          setSelectedNodeId(null);
        } else if (selectedEdgeId) {
          setEdges((eds) => eds.filter((edge) => edge.id !== selectedEdgeId));
          setSelectedEdgeId(null);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeId, selectedEdgeId, setNodes, setEdges]);

  // Track selection changes
  useOnSelectionChange({
    onChange: ({ nodes, edges }) => {
      setSelectedNodeId(nodes[0]?.id || null);
      setSelectedEdgeId(edges[0]?.id || null);
    },
  });

  const selectedNode = nodes.find((node) => node.id === selectedNodeId);

  const styledEdges = useMemo(
    () =>
      edges.map((edge) => {
        const isHighlighted =
          selectedNodeId && (edge.source === selectedNodeId || edge.target === selectedNodeId);

        return {
          ...edge,
          type: 'smoothstep',
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 18,
            height: 18,
            color: isHighlighted ? '#36f0a2' : '#4a9aa1',
          },
          style: {
            stroke: isHighlighted ? '#36f0a2' : '#4a9aa1',
            strokeWidth: isHighlighted ? 3 : 2,
            filter: isHighlighted ? 'drop-shadow(0 0 8px rgba(54, 240, 162, 0.8))' : 'none',
          },
          animated: isHighlighted || edge.animated,
        };
      }),
    [edges, selectedNodeId],
  );

  const closePicker = useCallback(() => setPicker(null), []);

  const onConnect = useCallback(
    (connection) => {
      setEdges((existingEdges) =>
        addEdge(
          {
            ...connection,
            type: 'smoothstep',
            animated: true,
          },
          existingEdges,
        ),
      );
    },
    [setEdges],
  );

  const openPickerAtEvent = useCallback(
    (event, meta = {}) => {
      event.preventDefault();
      const bounds = wrapperRef.current?.getBoundingClientRect();
      const point = getClientPoint(event);
      const clientX = point.x ?? (bounds?.left ?? 0) + 360;
      const clientY = point.y ?? (bounds?.top ?? 0) + 180;
      setPicker({
        x: clientX - (bounds?.left ?? 0),
        y: clientY - (bounds?.top ?? 0),
        flowPosition: screenToFlowPosition({ x: clientX, y: clientY }),
        connectFrom: meta.connectFrom,
        mode: meta.mode ?? 'context',
      });
    },
    [screenToFlowPosition],
  );

  const onPaneContextMenu = useCallback(
    (event) => {
      openPickerAtEvent(event);
    },
    [openPickerAtEvent],
  );

  const isInsideCanvas = useCallback((event) => {
    const bounds = wrapperRef.current?.getBoundingClientRect();
    const point = getClientPoint(event);

    if (!bounds || point.x == null || point.y == null) {
      return false;
    }

    return (
      point.x >= bounds.left &&
      point.x <= bounds.right &&
      point.y >= bounds.top &&
      point.y <= bounds.bottom
    );
  }, []);

  const onConnectEnd = useCallback(
    (event, connectionState) => {
      if (!connectionState?.fromNode) return;

      const droppedOnEmptyCanvas = isInsideCanvas(event) && !connectionState.isValid;

      // Chỉ mở bảng gợi ý khi thả KHÔNG vào handle (không tạo kết nối),
      // nhưng vẫn thuộc vùng canvas của ReactFlow.
      if (droppedOnEmptyCanvas) {
        ignorePaneClickUntilRef.current = Date.now() + 250;
        openPickerAtEvent(event, {
          mode: 'suggestion',
          connectFrom: {
            nodeId: connectionState.fromNode.id,
            handleId: connectionState.fromHandle?.id ?? null,
            handleType: connectionState.fromHandle?.type ?? 'source',
          },
        });
      }
    },
    [isInsideCanvas, openPickerAtEvent],
  );

  const onNodeClick = useCallback((_, node) => {
    setSelectedNodeId(node.id);
  }, []);

  const onPaneClick = useCallback(() => {
    if (Date.now() < ignorePaneClickUntilRef.current) {
      ignorePaneClickUntilRef.current = 0;
      return;
    }
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    closePicker();
  }, [closePicker]);

  const deleteSelectedNode = useCallback(() => {
    if (!selectedNodeId) return;
    setNodes((existingNodes) => existingNodes.filter((node) => node.id !== selectedNodeId));
    setEdges((existingEdges) =>
      existingEdges.filter((edge) => edge.source !== selectedNodeId && edge.target !== selectedNodeId),
    );
    setSelectedNodeId(null);
  }, [selectedNodeId, setEdges, setNodes]);

  const duplicateSelectedNode = useCallback(() => {
    if (!selectedNode) return;
    const newNode = {
      ...selectedNode,
      id: `${selectedNode.type}-${nodeIdRef.current++}`,
      selected: false,
      position: {
        x: selectedNode.position.x + 72,
        y: selectedNode.position.y + 72,
      },
      data: {
        ...selectedNode.data,
        label: `${selectedNode.data.label} Copy`,
      },
    };
    setNodes((existingNodes) => existingNodes.concat(newNode));
    setSelectedNodeId(newNode.id);
  }, [selectedNode, setNodes]);

  const createNode = useCallback(
    (template) => {
      const position = picker?.flowPosition ?? { x: 280, y: 180 };
      const id = `${template.type}-${nodeIdRef.current++}`;
      const newNode = {
        id,
        type: template.type,
        position: {
          x: Math.round(position.x / snapGrid[0]) * snapGrid[0],
          y: Math.round(position.y / snapGrid[1]) * snapGrid[1],
        },
        data: {
          label: template.label,
          prompt: template.type === 'textNode' ? '' : undefined,
          model: template.model,
          asset: template.type === 'imageNode' ? 'No asset selected' : undefined,
          status: template.type === 'aiNode' ? 'Ready' : undefined,
        },
      };

      setNodes((existingNodes) => existingNodes.concat(newNode));
      setSelectedNodeId(id);

      // If we are connecting from another node (suggestion mode)
      if (picker?.connectFrom?.nodeId) {
        const { nodeId: sourceId, handleId: sourceHandle, handleType } = picker.connectFrom;
        
        setEdges((existingEdges) => {
          const isSource = handleType === 'source';
          const newEdge = {
            id: `e-${sourceId}-${id}-${Date.now()}`,
            source: isSource ? sourceId : id,
            target: isSource ? id : sourceId,
            sourceHandle: isSource ? sourceHandle : 'out',
            targetHandle: isSource ? (template.defaultTargetHandle || 'in1') : sourceHandle,
            type: 'smoothstep',
            animated: true,
          };
          return addEdge(newEdge, existingEdges);
        });
      }

      closePicker();
    },
    [closePicker, picker, setEdges, setNodes],
  );

  return (
    <div className="h-screen w-screen overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)]" data-theme={theme}>
      <aside className="absolute inset-y-0 left-0 top-[52px] z-30 flex w-[68px] flex-col items-center border-r border-[var(--border-primary)] bg-[var(--bg-sidebar)] py-2">
        <nav className="flex flex-1 flex-col items-center gap-1">
          {sidebarItems.map(({ label, icon: Icon, active }) => (
            <button
              key={label}
              className={`group flex h-14 w-full flex-col items-center justify-center gap-1 transition ${
                active
                  ? 'border-l-2 border-[#38bdf8] bg-[#38bdf8]/10 text-[#38bdf8]'
                  : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2 : 1.5} />
              <span className="text-[9px] font-medium">{label}</span>
            </button>
          ))}
        </nav>
        <div className="mb-2 flex flex-col items-center gap-5">
          <button 
            className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-white transition-colors"
            onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
          >
            {theme === 'light' ? <Moon size={18} strokeWidth={1.5} /> : <Search size={18} strokeWidth={1.5} />}
          </button>
          <div className="h-7 w-7 overflow-hidden rounded-full border border-[var(--border-primary)]">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="Avatar" className="h-full w-full" />
          </div>
          <button className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-white">
            <Settings size={18} strokeWidth={1.5} />
          </button>
        </div>
      </aside>

      <header className="absolute left-0 right-0 top-0 z-20 flex h-[52px] items-center justify-between border-b border-[var(--border-primary)] bg-[var(--bg-header)] px-4">
        <div className="flex items-center gap-5">
          <button className="text-slate-400 hover:text-slate-600 dark:text-slate-500 transition hover:text-white">
            <ChevronLeft size={18} />
          </button>
          <div className="flex items-center gap-6">
            <h1 className="text-[13px] font-medium tracking-wide text-[var(--text-primary)]">Text to Video (Copy)</h1>
            <span className="text-[11px] text-[var(--text-secondary)]">Last saved 11h ago</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="text-slate-400 hover:text-slate-600 dark:text-slate-400/80 dark:hover:text-white">
            <Save size={18} strokeWidth={1.5} />
          </button>
          <button className="text-slate-400 hover:text-slate-600 dark:text-slate-400/80 dark:hover:text-white">
            <Download size={18} strokeWidth={1.5} />
          </button>
          <button className="text-slate-400 hover:text-slate-600 dark:text-slate-400/80 dark:hover:text-white">
            <FileText size={18} strokeWidth={1.5} />
          </button>
          <div className="mx-1 h-4 w-px bg-[var(--border-primary)]" />
          <button className="flex items-center gap-1.5 text-[12px] font-medium text-slate-400 hover:text-slate-600 dark:text-slate-400/90 transition dark:hover:text-white">
            <Grid size={15} />
            Publish
          </button>
          <button className="flex h-8 items-center gap-1.5 rounded-lg bg-[#ff8a2a] px-4 text-[12px] font-bold text-white shadow-[0_0_20px_rgba(255,138,42,0.25)] transition hover:bg-[#ff9a4a]">
            <Play size={14} fill="white" />
            Run
          </button>
          <button className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-white/5 text-slate-400 transition hover:bg-slate-200 dark:hover:bg-white/10 dark:hover:text-white">
            <RotateCcw size={15} />
          </button>
        </div>
      </header>

      <main
        ref={wrapperRef}
        className="absolute inset-0 left-[68px] top-[52px]"
        onMouseEnter={() => setIsCanvasHovered(true)}
        onMouseLeave={() => setIsCanvasHovered(false)}
      >
        <ReactFlow
          nodes={nodes}
          edges={styledEdges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onConnectEnd={onConnectEnd}
          onPaneContextMenu={onPaneContextMenu}
          onPaneClick={onPaneClick}
          connectionLineType={ConnectionLineType.SmoothStep}
          connectionLineStyle={{ stroke: '#36f0a2', strokeWidth: 2.5 }}
          defaultEdgeOptions={{ type: 'smoothstep' }}
          fitView
          fitViewOptions={{ padding: 0.24 }}
          minZoom={0.35}
          maxZoom={1.8}
          snapToGrid
          snapGrid={snapGrid}
          panOnScroll
          selectionOnDrag
          proOptions={{ hideAttribution: true }}
          className="bg-[var(--bg-app)]"
        >
          <Background color={dotGrid.color} gap={24} size={dotGrid.size} variant="dots" />

          {/* Floating vertical toolbar */}
          <div className="absolute left-4 top-1/2 flex -translate-y-1/2 flex-col gap-2">
            <div className="flex flex-col gap-1 rounded-xl border border-white/[0.05] bg-[#0d1117]/80 p-1 backdrop-blur-md">
              <button className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white">
                <Plus size={18} />
              </button>
              <button className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white">
                <FolderOpen size={18} />
              </button>
              <button className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white">
                <FileText size={18} />
              </button>
              <button className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white">
                <Target size={18} />
              </button>
              <button className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white">
                <Settings size={18} />
              </button>
            </div>
          </div>

          {/* Bottom center toolbar */}
          <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-xl border border-white/[0.05] bg-[#0d1117]/80 p-1 shadow-2xl backdrop-blur-md">
            <button className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ff8a2a] text-white">
              <MousePointer2 size={18} />
            </button>
            <div className="mx-1 h-5 w-px bg-white/10" />
            <button className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white">
              <ZoomIn size={18} />
            </button>
            <button className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white">
              <ZoomOut size={18} />
            </button>
            <button className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white">
              <Maximize size={18} />
            </button>
            <button className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white">
              <Grid size={18} />
            </button>
            <div className="mx-1 h-5 w-px bg-white/10" />
            <button className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white">
              <Undo2 size={18} />
            </button>
            <button className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white">
              <Redo2 size={18} />
            </button>
          </div>

          <MiniMap
            position="bottom-right"
            pannable
            zoomable
            nodeColor={(node) => {
              if (node.type === 'aiNode') return '#38bdf8';
              if (node.type === 'imageNode') return '#a78bfa';
              return '#36f0a2';
            }}
            maskColor="rgba(13, 17, 23, 0.8)"
            className="workflow-minimap"
            style={{
              width: 160,
              height: 100,
              background: '#0d1117',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.05)',
            }}
          />
        </ReactFlow>

        {picker && (
          <NodePicker
            x={picker.x}
            y={picker.y}
            mode={picker.mode}
            onClose={closePicker}
            onSelect={createNode}
          />
        )}
      </main>

      <NodeActionBridge
        onDuplicate={duplicateSelectedNode}
        onDelete={deleteSelectedNode}
        selectedNodeId={selectedNodeId}
      />
    </div>
  );
}

function NodeActionBridge({ onDuplicate, onDelete, selectedNodeId }) {
  useEffect(() => {
    window.workflowNodeActions = {
      duplicate: onDuplicate,
      delete: onDelete,
    };
    return () => {
      window.workflowNodeActions = undefined;
    };
  }, [onDelete, onDuplicate, selectedNodeId]);

  return null;
}

export default function WorkflowBuilder() {
  return (
    <ReactFlowProvider>
      <WorkflowBuilderCanvas />
    </ReactFlowProvider>
  );
}
