
import React, { useState, useEffect, useCallback } from 'react';
import { KeycapDesign, MaterialType, ChatMessage } from './types';
import { getDesignGuidance, generateLegendImage } from './services/geminiService';
import Viewer3D from './components/Viewer3D';

const INITIAL_DESIGN: KeycapDesign = {
  id: 'project-01',
  name: 'Minimalist Base',
  baseColor: '#F2F2F2',
  accentColor: '#8D6E63',
  material: MaterialType.PBT,
  textureDetail: 'Smooth matte finish with fine grain.',
  layout: 'Top'
};

const App: React.FC = () => {
  const [design, setDesign] = useState<KeycapDesign>(INITIAL_DESIGN);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'layers' | 'presets'>('layers');

  const handleAISuggestion = async (prompt: string) => {
    if (!prompt.trim()) return;
    
    setIsLoading(true);
    const userMsg: ChatMessage = { role: 'user', content: prompt };
    setChatHistory(prev => [...prev, userMsg]);
    setInputValue('');

    try {
      // 1. Get Design Parameters
      const guidance = await getDesignGuidance(prompt);
      
      // Update basic design state
      setDesign(prev => ({
        ...prev,
        baseColor: guidance.base_color,
        accentColor: guidance.accent_color,
        material: guidance.material,
        textureDetail: guidance.texture_detail,
        layout: guidance.design_layout,
        legendPrompt: guidance.prompt_for_visual
      }));

      // 2. Generate Legend Image based on Gemini's visual prompt
      const legendUrl = await generateLegendImage(guidance.prompt_for_visual);
      if (legendUrl) {
        setDesign(prev => ({ ...prev, legendImage: legendUrl }));
      }

      const assistantMsg: ChatMessage = { 
        role: 'assistant', 
        content: `I've analyzed your concept: "${prompt}". Applied a ${guidance.material} base in ${guidance.base_color} with ${guidance.accent_color} accents. The design features ${guidance.texture_detail}.`
      };
      setChatHistory(prev => [...prev, assistantMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = { role: 'assistant', content: "I encountered an error while processing that design. Please try a different concept." };
      setChatHistory(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#F2F2F2] text-[#2C2C2C]">
      {/* Header */}
      <header className="h-16 border-b border-[#E5E5E5] flex items-center justify-between px-8 bg-white/50 backdrop-blur-sm z-10">
        <div className="flex items-center space-x-4">
          <div className="w-8 h-8 bg-[#8D6E63] rounded flex items-center justify-center">
            <span className="text-white text-lg font-bold">K</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight">K-CRAFT <span className="text-sm font-medium text-gray-400">STUDIO</span></h1>
        </div>
        <div className="flex items-center space-x-6">
          <button className="text-sm font-medium hover:text-[#8D6E63] transition-colors">PROJECTS</button>
          <button className="text-sm font-medium hover:text-[#8D6E63] transition-colors">EXPORT</button>
          <div className="h-4 w-px bg-gray-300"></div>
          <button className="px-4 py-1.5 bg-[#2C2C2C] text-white text-sm rounded-full hover:bg-black transition-colors">SAVE WORKSPACE</button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Panel: Design Controls */}
        <aside className="w-80 border-r border-[#E5E5E5] bg-white flex flex-col">
          <div className="flex border-b border-[#E5E5E5]">
            <button 
              onClick={() => setActiveTab('layers')}
              className={`flex-1 py-3 text-xs font-bold tracking-wider ${activeTab === 'layers' ? 'border-b-2 border-[#8D6E63] text-[#8D6E63]' : 'text-gray-400'}`}
            >
              LAYERS
            </button>
            <button 
              onClick={() => setActiveTab('presets')}
              className={`flex-1 py-3 text-xs font-bold tracking-wider ${activeTab === 'presets' ? 'border-b-2 border-[#8D6E63] text-[#8D6E63]' : 'text-gray-400'}`}
            >
              PRESETS
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            <section>
              <h3 className="text-[10px] font-bold text-gray-400 tracking-widest uppercase mb-4">Base Configuration</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold mb-2 block">Material</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.values(MaterialType).map(m => (
                      <button 
                        key={m}
                        onClick={() => setDesign(prev => ({ ...prev, material: m }))}
                        className={`py-2 text-[10px] border rounded transition-all ${design.material === m ? 'border-[#8D6E63] bg-[#8D6E63]/5 text-[#8D6E63] font-bold' : 'border-gray-200 text-gray-500'}`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold mb-2 block">Base Color</label>
                  <div className="flex items-center space-x-3">
                    <input 
                      type="color" 
                      value={design.baseColor}
                      onChange={(e) => setDesign(prev => ({ ...prev, baseColor: e.target.value }))}
                      className="w-8 h-8 rounded border-none cursor-pointer"
                    />
                    <input 
                      type="text" 
                      value={design.baseColor}
                      onChange={(e) => setDesign(prev => ({ ...prev, baseColor: e.target.value }))}
                      className="flex-1 text-xs border border-gray-200 px-2 py-1.5 rounded uppercase font-mono"
                    />
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-[10px] font-bold text-gray-400 tracking-widest uppercase mb-4">Legend (Icon)</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold mb-2 block">Accent Color</label>
                  <div className="flex items-center space-x-3">
                    <input 
                      type="color" 
                      value={design.accentColor}
                      onChange={(e) => setDesign(prev => ({ ...prev, accentColor: e.target.value }))}
                      className="w-8 h-8 rounded border-none cursor-pointer"
                    />
                    <input 
                      type="text" 
                      value={design.accentColor}
                      onChange={(e) => setDesign(prev => ({ ...prev, accentColor: e.target.value }))}
                      className="flex-1 text-xs border border-gray-200 px-2 py-1.5 rounded uppercase font-mono"
                    />
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-100 flex flex-col items-center">
                  {design.legendImage ? (
                    <img src={design.legendImage} alt="Legend" className="w-16 h-16 object-contain invert" style={{ filter: `drop-shadow(0 0 1px ${design.accentColor}) grayscale(1)` }} />
                  ) : (
                    <div className="w-16 h-16 border-2 border-dashed border-gray-200 rounded flex items-center justify-center text-gray-300">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                  )}
                  <p className="mt-2 text-[10px] text-gray-400 text-center">{design.legendPrompt || "No legend active"}</p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-[10px] font-bold text-gray-400 tracking-widest uppercase mb-4">Physical Attributes</h3>
              <div className="p-3 bg-gray-100 rounded text-[11px] leading-relaxed text-gray-600">
                {design.textureDetail}
              </div>
            </section>
          </div>
          
          <div className="p-6 border-t border-[#E5E5E5] bg-gray-50/50">
            <button className="w-full py-3 bg-[#8D6E63] text-white text-xs font-bold rounded hover:bg-[#7D5E53] transition-colors tracking-widest">
              GENERATE DXF DRAWING
            </button>
          </div>
        </aside>

        {/* Center: 3D Viewer */}
        <div className="flex-1 flex flex-col p-8 relative">
          <Viewer3D design={design} />
          
          {/* Bottom Timeline Bar */}
          <div className="mt-8 h-20 flex items-center space-x-4">
             <div className="w-16 h-16 bg-white border border-[#8D6E63] rounded-lg shadow-sm flex items-center justify-center flex-shrink-0 cursor-pointer">
                <div className="w-8 h-8 rounded-sm" style={{ backgroundColor: design.baseColor }}></div>
             </div>
             <div className="w-16 h-16 bg-white border border-gray-200 rounded-lg shadow-sm flex items-center justify-center flex-shrink-0 grayscale opacity-40 hover:opacity-100 transition-all cursor-pointer">
                <div className="w-8 h-8 bg-gray-400 rounded-sm"></div>
             </div>
             <div className="flex-1 border-t border-dashed border-gray-300"></div>
             <div className="text-[10px] font-bold text-gray-400 tracking-widest uppercase">HISTORY TIMELINE</div>
          </div>
        </div>

        {/* Right Panel: AI Assistant */}
        <aside className="w-80 border-l border-[#E5E5E5] bg-white flex flex-col">
          <div className="p-4 border-b border-[#E5E5E5] flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span className="text-xs font-bold tracking-wider">AI DESIGN ASSISTANT</span>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatHistory.length === 0 && (
              <div className="text-center py-8">
                <p className="text-xs text-gray-400 leading-relaxed px-4">
                  "Try: 'A warm autumn sunset over mountains' or 'Minimalist cyberpunk vibes with soft neon'."
                </p>
              </div>
            )}
            {chatHistory.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] p-3 rounded-xl text-xs leading-relaxed ${msg.role === 'user' ? 'bg-[#2C2C2C] text-white' : 'bg-gray-100 text-gray-800'}`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 p-3 rounded-xl flex items-center space-x-2">
                  <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                  <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-[#E5E5E5]">
            <div className="relative">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleAISuggestion(inputValue))}
                placeholder="Describe your vision..."
                className="w-full bg-gray-100 border-none rounded-xl p-4 text-xs resize-none focus:ring-1 focus:ring-[#8D6E63] h-24"
              />
              <button 
                onClick={() => handleAISuggestion(inputValue)}
                disabled={isLoading || !inputValue.trim()}
                className="absolute bottom-3 right-3 p-2 bg-[#8D6E63] text-white rounded-lg hover:bg-[#7D5E53] disabled:opacity-50 transition-all"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
              </button>
            </div>
            <p className="text-[9px] text-gray-400 mt-2 text-center">Powered by Gemini AI Engine</p>
          </div>
        </aside>
      </main>
    </div>
  );
};

export default App;
