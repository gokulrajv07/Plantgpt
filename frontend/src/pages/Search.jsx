import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Search as SearchIcon, 
  FileText, 
  ChevronRight, 
  BookOpen, 
  Eye, 
  Sliders, 
  HelpCircle,
  Inbox,
  AlertCircle
} from 'lucide-react';

const Search = () => {
  const [query, setQuery] = useState('');
  const [documents, setDocuments] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  
  // Inspect single chunk modal
  const [activeChunk, setActiveChunk] = useState(null);

  // Suggested keywords
  const suggestKeywords = [
    'Lockout steps',
    'Boiler safety thresholds',
    'Preventive lubrication',
    'High pressure seal overhaul'
  ];

  // Fetch documents list for search filter dropdown
  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const res = await axios.get('/api/documents');
        setDocuments(res.data);
      } catch (error) {
        console.error('Failed to retrieve documents for search filter:', error);
      }
    };
    fetchDocs();
  }, []);

  const handleSearchSubmit = async (e, queryOverride = '') => {
    if (e) e.preventDefault();
    const searchQuery = (queryOverride || query).trim();
    if (!searchQuery) return;

    if (queryOverride) {
      setQuery(queryOverride);
    }

    setLoading(true);
    setSearched(true);

    try {
      const res = await axios.post('/api/chat/search', {
        query: searchQuery,
        documentId: selectedDocId || undefined,
        limit: 10
      });
      setResults(res.data);
    } catch (error) {
      console.error('Vector semantic search failed:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header welcome */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Semantic Knowledge Search</h1>
        <p className="text-xs text-slate-400 font-medium">Use high-dimensional vector search to locate specific operations instructions and regulatory texts</p>
      </div>

      {/* Main Search Panel */}
      <div className="glass-panel rounded-2xl p-6 space-y-5">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-4">
          {/* Query input */}
          <div className="relative flex-1">
            <SearchIcon size={16} className="absolute left-4 top-4 text-slate-500" />
            <input
              type="text"
              placeholder="Describe what procedure or specification you are looking for..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 glass-input text-sm"
              required
            />
          </div>

          {/* Doc filter dropdown */}
          <div className="md:w-64">
            <select
              value={selectedDocId}
              onChange={(e) => setSelectedDocId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-xs px-4 py-3.5 rounded-lg focus:outline-none focus:border-primaryCyan"
            >
              <option value="">Search Across All Files</option>
              {documents.map(doc => (
                <option key={doc._id} value={doc._id}>{doc.title}</option>
              ))}
            </select>
          </div>

          {/* Search Button */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary px-8 font-bold text-sm py-3.5 shrink-0"
          >
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
            ) : (
              'Query Vectors'
            )}
          </button>
        </form>

        {/* Suggested search chips */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="text-slate-500 font-medium flex items-center gap-1.5">
            <HelpCircle size={14} className="text-primaryCyan" />
            Suggested concepts:
          </span>
          {suggestKeywords.map((kw, idx) => (
            <button
              key={idx}
              onClick={(e) => handleSearchSubmit(e, kw)}
              className="px-3 py-1 rounded-full border border-darkBorder hover:border-primaryCyan/40 bg-slate-900/30 text-slate-400 hover:text-primaryCyan transition-all duration-150 text-[11px]"
            >
              {kw}
            </button>
          ))}
        </div>
      </div>

      {/* Search results viewport */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-12 text-center text-slate-500 text-xs">
            Querying embedding dimensions, checking weights...
          </div>
        ) : !searched ? (
          /* Pre-search panel placeholder */
          <div className="py-16 text-center text-slate-500 text-xs glass-panel rounded-2xl flex flex-col items-center justify-center p-8 space-y-3">
            <BookOpen size={24} className="text-slate-600" />
            <p>Input a technical question or query topic above to display semantic document excerpts.</p>
          </div>
        ) : results.length === 0 ? (
          /* Empty search match state */
          <div className="py-16 text-center text-slate-500 text-xs glass-panel rounded-2xl flex flex-col items-center justify-center p-8 space-y-3">
            <Inbox size={24} className="text-slate-600" />
            <p>No document excerpts matched the vector dimensions. Try rephrasing your search query.</p>
          </div>
        ) : (
          /* Results list */
          <div className="space-y-4">
            <div className="flex justify-between items-center text-xs text-slate-500 px-2 font-medium">
              <span>Located {results.length} relevant passages</span>
              <span>Sorted by cosine similarity</span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {results.map((result, index) => (
                <div 
                  key={index} 
                  className="glass-panel rounded-2xl p-5 border border-darkBorder/40 hover:border-slate-800 flex flex-col md:flex-row justify-between gap-6 transition-all duration-200 group relative overflow-hidden"
                >
                  <div className="space-y-3 flex-1 min-w-0">
                    {/* Source details header */}
                    <div className="flex items-center gap-2">
                      <FileText size={14} className="text-primaryCyan shrink-0" />
                      <span className="font-semibold text-xs text-slate-200 truncate">{result.documentTitle}</span>
                      <span className="text-[10px] text-slate-500 font-semibold px-2 py-0.5 rounded bg-slate-900 border border-slate-850">
                        Chunk #{result.chunkIndex}
                      </span>
                    </div>

                    {/* Excerpt preview */}
                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-3 select-text pr-4">
                      {result.text}
                    </p>
                  </div>

                  {/* Similarity rating score & Action */}
                  <div className="flex flex-row md:flex-col justify-between md:justify-center items-center gap-4 shrink-0 border-t md:border-t-0 md:border-l border-darkBorder/40 pt-4 md:pt-0 md:pl-6">
                    <div className="space-y-1 md:text-center">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Match Score</p>
                      <p className="text-sm font-extrabold text-primaryCyan">{(result.score * 100).toFixed(1)}%</p>
                    </div>

                    <button
                      onClick={() => setActiveChunk(result)}
                      className="btn-secondary text-[10px] py-1.5 px-3 font-semibold text-slate-300 hover:text-white"
                    >
                      <Eye size={12} />
                      <span>Inspect excerpt</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal: Full passage details overlay */}
      {activeChunk && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-xl bg-darkCard border border-darkBorder rounded-3xl p-6 space-y-6 max-h-[85vh] overflow-y-auto relative animate-float">
            
            {/* Modal Header */}
            <div className="flex justify-between items-start border-b border-darkBorder/40 pb-4">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <FileText size={16} className="text-primaryCyan" />
                  <span>Passage Inspector</span>
                </h3>
                <p className="text-xs text-slate-200 mt-1.5 font-semibold truncate max-w-[400px]" title={activeChunk.documentTitle}>
                  {activeChunk.documentTitle}
                </p>
              </div>
              <button 
                onClick={() => setActiveChunk(null)}
                className="text-slate-500 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800"
              >
                {/* Close X icon */}
                <svg xmlns="http://www.w3.org/2500/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>

            {/* Modal Content */}
            <div className="space-y-4 text-xs">
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase">
                <span>Vector Chunk Match Index: #{activeChunk.chunkIndex}</span>
                <span className="text-primaryCyan">Similarity Score: {(activeChunk.score * 100).toFixed(1)}%</span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/40 border border-darkBorder/40 leading-relaxed text-slate-200 whitespace-pre-wrap select-text font-mono text-[11px] relative shadow-inner">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-primaryCyan rounded-l-2xl"></div>
                {activeChunk.text}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/30 border border-darkBorder/30 flex gap-2.5 items-start text-slate-400 leading-relaxed">
                <AlertCircle size={14} className="text-slate-500 shrink-0 mt-0.5" />
                <p className="text-[10px]">
                  Cosine Similarity indicates semantic overlap, computed against Gemini's high-dimensional embedding values.
                </p>
              </div>
            </div>

            {/* Modal Footer close */}
            <div className="flex justify-end pt-3 border-t border-darkBorder/40">
              <button 
                onClick={() => setActiveChunk(null)}
                className="btn-secondary px-5 text-xs py-2"
              >
                Close Panel
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default Search;
