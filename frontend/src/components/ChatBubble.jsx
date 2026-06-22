import React from 'react';
import { User, Cpu } from 'lucide-react';

const ChatBubble = ({ message, onSelectCitation }) => {
  const isUser = message.sender === 'user';

  // Helper to parse citations like [Source #1] and turn them into clickable badges
  const renderMessageContent = (text, citations) => {
    if (!text) return '';
    if (!citations || citations.length === 0) return text;

    const regex = /\[Source #(\d+)\]/g;
    const elements = [];
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      const matchIndex = match.index;
      const citationIndex = parseInt(match[1], 10) - 1; // Convert 1-based index to 0-based

      // Add normal text preceding citation match
      if (matchIndex > lastIndex) {
        elements.push(<span key={`text-${lastIndex}`}>{text.slice(lastIndex, matchIndex)}</span>);
      }

      // Add citation link button
      const citation = citations[citationIndex];
      if (citation) {
        elements.push(
          <button
            key={`citation-${matchIndex}`}
            onClick={() => onSelectCitation(citation)}
            className="inline-flex items-center mx-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-primaryCyan/20 text-primaryCyan border border-primaryCyan/30 hover:bg-primaryCyan/30 active:scale-95 transition-all duration-100 align-middle"
            title={`Excerpt from: ${citation.documentTitle}`}
          >
            Source #{citationIndex + 1}
          </button>
        );
      } else {
        // Fallback to literal matches if reference index doesn't exist
        elements.push(<span key={`missing-${matchIndex}`} className="text-slate-400 font-mono">{match[0]}</span>);
      }

      lastIndex = regex.lastIndex;
    }

    // Add trailing text segment
    if (lastIndex < text.length) {
      elements.push(<span key={`text-end`}>{text.slice(lastIndex)}</span>);
    }

    return elements.length > 0 ? elements : text;
  };

  return (
    <div className={`flex gap-4 p-4 rounded-2xl w-full transition-colors ${
      isUser ? 'bg-slate-900/30' : 'bg-darkCard/40 border border-darkBorder/20'
    }`}>
      {/* Avatar Icon */}
      <div className={`h-9 w-9 rounded-xl flex items-center justify-center border shrink-0 ${
        isUser 
          ? 'bg-slate-800 border-slate-700 text-slate-300' 
          : 'bg-gradient-to-tr from-primaryBlue/20 to-primaryCyan/20 border-primaryCyan/40 text-primaryCyan'
      }`}>
        {isUser ? <User size={16} /> : <Cpu size={16} />}
      </div>

      {/* Message Text Content */}
      <div className="flex-1 space-y-1">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
          {isUser ? 'Operator' : 'Knowledge Agent'}
        </p>
        <div className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap select-text">
          {isUser ? message.text : renderMessageContent(message.text, message.citations)}
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;
