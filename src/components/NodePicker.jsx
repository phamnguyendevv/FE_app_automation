import { useMemo, useState } from 'react';
import {
  Crown,
  Image,
  Mic2,
  Search,
  Sparkles,
  Type,
  Video,
  X,
  ChevronRight,
} from 'lucide-react';

const categoriesTop = ['New nodes', 'Recently used'];
const categoriesBottom = ['Video', 'Image', 'Audio', 'Text'];

const templates = [
  {
    label: 'Text',
    type: 'textNode',
    category: 'Text',
    description: 'text',
    icon: Type,
    isAI: false,
    defaultTargetHandle: 'prompt',
  },
  {
    label: 'Image',
    type: 'imageNode',
    category: 'Image',
    description: 'image',
    icon: Image,
    isAI: false,
    defaultTargetHandle: 'input',
  },
  {
    label: 'Audio',
    type: 'textNode',
    category: 'Audio',
    description: 'audio',
    icon: Mic2,
    isAI: false,
    defaultTargetHandle: 'prompt',
  },
  {
    label: 'Video',
    type: 'imageNode',
    category: 'Video',
    description: 'video',
    icon: Video,
    isAI: false,
    defaultTargetHandle: 'input',
  },
  {
    label: 'Nano Banana 2',
    type: 'aiNode',
    category: 'Recently used',
    description: 'Image Generation',
    icon: Sparkles,
    isAI: true,
    model: 'creative-video',
    defaultTargetHandle: 'system',
  },
  {
    label: 'Nano Banana Pro',
    type: 'aiNode',
    category: 'New nodes',
    description: 'Professional Image',
    icon: Crown,
    isAI: true,
    model: 'pro-image',
    defaultTargetHandle: 'system',
  },
  {
    label: 'Gemini 2.5 Flash',
    type: 'aiNode',
    category: 'New nodes',
    description: 'Text Generation',
    icon: Sparkles,
    isAI: true,
    model: 'text-generation',
    defaultTargetHandle: 'system',
  },
];

export default function NodePicker({ x, y, onClose, onSelect }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('New nodes');
  const [keepOpen, setKeepOpen] = useState(false);

  const filteredTemplates = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return templates.filter((template) => {
      const matchesQuery =
        !normalizedQuery ||
        template.label.toLowerCase().includes(normalizedQuery) ||
        template.description.toLowerCase().includes(normalizedQuery) ||
        template.category.toLowerCase().includes(normalizedQuery);
      
      let matchesCategory = false;
      if (category === 'New nodes' || category === 'Recently used') {
         // Show some nodes for these tabs, e.g. all AI nodes + some standard nodes if empty
         matchesCategory = true; 
      } else {
         matchesCategory = template.category === category;
      }

      return matchesQuery && matchesCategory;
    });
  }, [category, query]);

  const handleSelect = (template) => {
    onSelect(template);
    if (!keepOpen) {
      onClose();
    }
  };

  return (
    <div
      className="node-picker absolute z-40 flex w-[500px] flex-col overflow-hidden rounded-[16px] border border-white/[0.04] bg-[#1e232b] shadow-[0_24px_70px_rgba(0,0,0,0.5)]"
      style={{
        left: Math.min(Math.max(x, 16), window.innerWidth - 520),
        top: Math.min(Math.max(y, 16), window.innerHeight - 600),
      }}
      onClick={(event) => event.stopPropagation()}
    >
      {/* Search Header */}
      <div className="flex h-14 items-center gap-3 border-b border-white/[0.04] px-4">
        <Search size={18} className="text-slate-400" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoFocus
          placeholder="Search nodes..."
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-slate-100 outline-none placeholder:text-slate-400"
        />
        <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white">
          <X size={18} />
        </button>
      </div>

      <div className="flex h-[380px]">
        {/* Sidebar */}
        <div className="w-[140px] shrink-0 border-r border-white/[0.04] bg-[#1a1e25] py-2">
          <div className="flex flex-col">
            {categoriesTop.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`flex h-9 w-full items-center px-4 text-sm font-medium transition-colors ${
                  category === item
                    ? 'bg-white/5 text-white'
                    : 'text-slate-400 hover:bg-white/[0.02] hover:text-slate-200'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          
          <div className="mx-4 my-3 h-px bg-white/[0.04]" />
          
          <div className="flex flex-col">
            {categoriesBottom.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`flex h-9 w-full items-center px-4 text-[13px] transition-colors ${
                  category === item
                    ? 'bg-white/5 text-white'
                    : 'text-slate-400 hover:bg-white/[0.02] hover:text-slate-200'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Node List */}
        <div className="flex-1 overflow-y-auto bg-[#1e232b] p-3">
          <div className="flex flex-col gap-1">
            {filteredTemplates.map((template) => {
              const Icon = template.icon;
              return (
                <button
                  key={`${template.category}-${template.label}`}
                  onClick={() => handleSelect(template)}
                  className="group flex w-full items-center gap-4 rounded-xl p-2.5 transition-colors hover:bg-white/[0.03]"
                >
                  <div
                    className={`flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[10px] ${
                      template.isAI ? 'bg-[#e2fae9] text-[#0f7a3f]' : 'bg-white text-slate-800'
                    }`}
                  >
                    <Icon size={20} strokeWidth={1.5} />
                  </div>
                  <div className="flex flex-1 flex-col items-start">
                    <span className="text-[14px] font-semibold text-white">{template.label}</span>
                    <span className="text-[12px] text-slate-500">{template.description}</span>
                  </div>
                  <ChevronRight size={16} className="text-slate-500 opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Toggle */}
      <div className="flex h-12 items-center justify-between border-t border-white/[0.04] px-4">
        <span className="text-[13px] text-slate-500">Keep open</span>
        <button
          onClick={() => setKeepOpen(!keepOpen)}
          className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
            keepOpen ? 'bg-cyan-500' : 'bg-white/10'
          }`}
        >
          <div
            className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
              keepOpen ? 'translate-x-4' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </div>
  );
}

