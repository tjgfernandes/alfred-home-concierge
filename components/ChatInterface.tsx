import React, { useState, useRef, useEffect } from 'react';
import { useAgent } from '../context/AppContext';
import { GeminiAgent } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

const ChatInterface: React.FC = () => {
  const { state, addMessage, addMeal, addGroceryItem, addTask, updateUserPreferences, clearHistory } = useAgent();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Singleton instance of agent service
  const agentRef = useRef(new GeminiAgent());

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [state.chatHistory, isLoading]);

  const handleToolCall = async (name: string, args: any) => {
    console.log(`Executing tool: ${name}`, args);
    switch (name) {
      case 'addMeal':
        addMeal(args);
        return { status: 'success', message: `Added ${args.name} to meal plan.` };
      case 'addGrocery':
        args.items.forEach((i: string) => addGroceryItem(i));
        return { status: 'success', message: `Added ${args.items.length} items to groceries.` };
      case 'addTask':
        addTask({ title: args.title, priority: args.priority || 'Medium', description: args.dueDate ? `Due: ${args.dueDate}` : '' });
        return { status: 'success', message: 'Task added.' };
      case 'updateMemory':
        updateUserPreferences(args.observation);
        return { status: 'success', message: 'Memory updated.' };
      default:
        return { status: 'error', message: 'Unknown tool' };
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input;
    setInput('');
    addMessage('user', userText);
    setIsLoading(true);

    try {
      // Get location
      let location: { lat: number; lng: number } | undefined;
      try {
        const pos: GeolocationPosition = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        location = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      } catch (e) {
        console.warn("Location access denied or unavailable");
      }

      const response = await agentRef.current.sendMessage(
        userText,
        state,
        location,
        handleToolCall
      );

      addMessage('model', response.text, response.groundingMetadata);

    } catch (error) {
      console.error(error);
      addMessage('model', "I'm sorry, I encountered an error connecting to the service.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white">
            <h2 className="font-semibold text-slate-700">Alfred</h2>
            <button onClick={clearHistory} className="text-xs text-slate-400 hover:text-red-500 transition-colors">
                Clear Chat
            </button>
        </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50" ref={scrollRef}>
        {state.chatHistory.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`
                max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm
                ${msg.role === 'user' 
                  ? 'bg-primary-600 text-white rounded-br-none' 
                  : 'bg-white text-slate-700 border border-slate-100 rounded-bl-none'}
              `}
            >
                {/* Markdown rendering for AI responses */}
                {msg.role === 'model' ? (
                   <div className="prose prose-sm prose-teal max-w-none">
                       <ReactMarkdown>{msg.content}</ReactMarkdown>
                   </div>
                ) : (
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                )}
              
              {/* Display Map Grounding Sources if available */}
              {msg.groundingMetadata?.groundingChunks && (
                 <div className="mt-3 pt-3 border-t border-slate-100">
                    <p className="text-xs font-semibold mb-2 text-slate-500">Sources & Locations:</p>
                    <div className="space-y-2">
                        {msg.groundingMetadata.groundingChunks.map((chunk: any, idx: number) => {
                             if (chunk.web?.uri) {
                                return (
                                    <a key={idx} href={chunk.web.uri} target="_blank" rel="noopener noreferrer" className="block text-xs text-primary-600 hover:underline truncate">
                                        <i className="fa-solid fa-link mr-1"></i> {chunk.web.title || chunk.web.uri}
                                    </a>
                                )
                             }
                             if (chunk.maps?.placeAnswerSources?.length > 0) {
                                 // Usually maps data is rich, simplified here
                                 return chunk.maps.placeAnswerSources.map((place:any, pIdx:number) => (
                                     <div key={`${idx}-${pIdx}`} className="bg-slate-50 p-2 rounded border border-slate-100">
                                         <div className="font-bold text-xs">{place.placeName}</div>
                                         {place.reviewSnippets?.[0] && (
                                             <div className="text-[10px] text-slate-500 italic mt-1">"{place.reviewSnippets[0].text}"</div>
                                         )}
                                     </div>
                                 ));
                             }
                             return null;
                        })}
                    </div>
                 </div>
              )}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-none border border-slate-100 shadow-sm flex gap-2 items-center">
                <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce delay-150"></div>
             </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t border-slate-100">
        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask me to plan dinner, find a restaurant, or add a task..."
            className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 resize-none h-14 text-sm"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-2 p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors disabled:opacity-50"
          >
            <i className="fa-solid fa-paper-plane"></i>
          </button>
        </div>
        <p className="text-[10px] text-center text-slate-400 mt-2">
          Alfred can make mistakes. Please check important info.
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;