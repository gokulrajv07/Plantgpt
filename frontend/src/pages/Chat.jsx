import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import ChatBubble from '../components/ChatBubble';
import { 
  Send, 
  BookOpen, 
  HelpCircle, 
  Sliders, 
  Info, 
  ChevronRight,
  MessageSquare,
  FileText,
  AlertCircle
} from 'lucide-react';

const Chat = () => {
  const [messages, setMessages] = useState([
    {
      sender: 'assistant',
      text: 'Hello! I am your Industrial Knowledge RAG Assistant. Ask me anything about your uploaded technical manuals, safety instructions, or maintenance documents. I will search the vector database and citation links will appear next to facts.',
      citations: []
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [documents, setDocuments] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedCitation, setSelectedCitation] = useState(null);

  const messagesEndRef = useRef(null);

  // Suggested Prompts
  const suggestedPrompts = [
    { title: 'Lockout/Tagout', query: 'What are the main steps for lockout tagout (LOTO)?' },
    { title: 'Pump Maintenance', query: 'Describe the preventive maintenance workflow for centrifugal pumps.' },
    { title: 'Safety Gear', query: 'What PPE is required when handling high pressure valves?' }
  ];

  // Fetch document lists for the dropdown filter
  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const res = await axios.get('/api/documents');
        setDocuments(res.data);
      } catch (error) {
        console.error('Failed to load documents:', error);
      }
    };
    fetchDocs();
  }, []);

  // Auto scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (e, textOverride = '') => {
    if (e) e.preventDefault();
    
    const query = (textOverride || inputText).trim();
    if (!query) return;

    setMessages(prev => [...prev, { sender: 'user', text: query }]);
    setInputText('');
    setLoading(true);
    setSelectedCitation(null); // Clear last inspection

    try {
      const res = await axios.post('/api/chat', {
        message: query,
        documentId: selectedDocId || undefined
      });

      setMessages(prev => [...prev, {
        sender: 'assistant',
        text: res.data.answer,
        citations: res.data.citations
      }]);
    } catch (error) {
      console.error('RAG query failed:', error);
      setMessages(prev => [...prev, {
        sender: 'assistant',
        text: 'ERROR: I failed to compile a response from the database. Please verify your GEMINI_API_KEY is active and MongoDB is connected.',
        citations: []
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleCitationClick = (citation) => {
    setSelectedCitation(citation);
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-darkBg text-slate-100 overflow-hidden relative">
      
      {/* Left Area: Chat Canvas (70% width) */}
      <div className={`flex flex-col flex-1 h-full transition-all duration-300 ${selectedCitation ? 'lg:max-w-[65%]' : ''}`}>
        
        {/* Chat Control Filters */}
        <div className="p-4 border-b border-darkBorder/30 bg-darkCard/30 backdrop-blur-md flex flex-wrap gap-4 items-center justify-between z-10">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <Sliders size={14} className="text-primaryCyan" />
            <span>Search Filter Scope:</span>
            <select
              value={selectedDocId}
              onChange={(e) => setSelectedDocId(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-slate-200 text-xs px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-primaryCyan"
            >
              <option value="">All Uploaded Manuals</option>
              {documents.map(doc => (
                <option key={doc._id} value={doc._id}>{doc.title}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Message Logs viewport */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-950/20">
          {messages.map((msg, index) => (
            <ChatBubble 
              key={index} 
              message={msg} 
              onSelectCitation={handleCitationClick} 
            />
          ))}

          {/* Typing loader */}
          {loading && (
            <div className="flex gap-4 p-4 rounded-2xl w-full bg-darkCard/40 border border-darkBorder/20">
              <div className="h-9 w-9 rounded-xl flex items-center justify-center border border-primaryCyan/40 text-primaryCyan bg-primaryBlue/10 shrink-0">
                <MessageSquare size={16} className="animate-bounce" />
              </div>
              <div className="flex-1 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Knowledge Agent</p>
                <div className="flex items-center gap-1.5 py-1">
                  <div className="h-2 w-2 rounded-full bg-primaryCyan animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="h-2 w-2 rounded-full bg-primaryCyan animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="h-2 w-2 rounded-full bg-primaryCyan animate-bounce"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Prompts (renders if chat is just starting) */}
        {messages.length === 1 && !loading && (
          <div className="px-6 py-3 border-t border-darkBorder/20 bg-darkCard/10 space-y-2">
            <p className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
              <HelpCircle size={12} className="text-primaryCyan" />
              <span>Suggested Inquiries</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {suggestedPrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={(e) => handleSendMessage(e, p.query)}
                  className="px-3 py-1.5 rounded-xl border border-darkBorder/60 bg-darkCard/40 text-xs font-medium text-slate-300 hover:border-primaryCyan/40 hover:text-primaryCyan active:scale-95 transition-all duration-150 flex items-center gap-1"
                >
                  <span>{p.title}</span>
                  <ChevronRight size={12} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Form Box */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-darkBorder/30 bg-darkCard/40 flex gap-3">
          <input
            type="text"
            placeholder="Query details from manuals (e.g. LOTO procedures, safety checks)..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={loading}
            className="flex-1 glass-input py-3 text-sm placeholder:text-slate-500"
          />
          <button
            type="submit"
            disabled={loading || !inputText.trim()}
            className="btn-primary px-6"
          >
            <Send size={16} />
            <span className="hidden sm:inline">Ask AI</span>
          </button>
        </form>

      </div>

      {/* Right Area: Citation Detail Panel (35% width, displays on selection) */}
      {selectedCitation && (
        <div className="w-full lg:w-[35%] border-l border-darkBorder bg-darkCard/95 flex flex-col h-full z-20 absolute lg:relative right-0 shadow-2xl transition-all duration-300">
          {/* Panel Header */}
          <div className="p-4 border-b border-darkBorder/30 flex items-center justify-between bg-darkBg/30">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <BookOpen size={16} className="text-primaryCyan" />
              <span>Citation Context</span>
            </h3>
            <button 
              onClick={() => setSelectedCitation(null)}
              className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800/80 transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Panel Content Scrollable */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs text-slate-300">
            
            {/* Parent Document Info */}
            <div className="p-4 rounded-xl bg-slate-900/60 border border-darkBorder/40 flex items-start gap-3">
              <FileText size={20} className="text-primaryCyan shrink-0 mt-0.5" />
              <div className="overflow-hidden">
                <h4 className="font-bold text-slate-200 truncate">{selectedCitation.documentTitle}</h4>
                <p className="text-[10px] text-slate-500 mt-0.5">Chunk Index #{selectedCitation.chunkIndex}</p>
              </div>
            </div>

            {/* Relevance Score Indicator */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase">
                <span>Vector Similarity Score</span>
                <span className="text-primaryCyan">{(selectedCitation.score * 100).toFixed(1)}% Match</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-primaryBlue to-primaryCyan h-full rounded-full" 
                  style={{ width: `${selectedCitation.score * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Content Text Snippet */}
            <div className="space-y-2">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Original Source Text</h4>
              <div className="p-4 rounded-2xl bg-slate-950/40 border border-darkBorder/50 leading-relaxed text-slate-200 whitespace-pre-wrap select-text relative font-mono text-[11px] shadow-inner">
                {/* Visual Highlight indicator */}
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-primaryCyan rounded-l-2xl"></div>
                {selectedCitation.text}
              </div>
            </div>

            {/* Warning details */}
            <div className="p-3.5 rounded-xl bg-slate-900/30 border border-darkBorder/30 flex gap-2.5 items-start">
              <Info size={14} className="text-slate-500 shrink-0 mt-0.5" />
              <p className="text-[10px] text-slate-400 leading-relaxed">
                This excerpt is extracted directly from the uploaded reference file. Verify the document version details and check specific site guidelines before performing maintenance tasks.
              </p>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

// Close Button Helper
const X = ({ size }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);

export default Chat;
