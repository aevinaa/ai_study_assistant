import React, { useState, useRef, useEffect } from 'react';

function App() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setUploadStatus({ type: 'error', message: 'Please upload a valid PDF.' });
      return;
    }

    setUploadedFileName(file.name);
    setIsUploading(true);
    setUploadStatus(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://127.0.0.1:8000/upload/', {
        method: 'POST',
        body: formData,
        headers: {
          // VERY IMPORTANT: let browser set content-type automatically
          // do NOT manually set Content-Type
        }
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      setUploadStatus({ type: 'success', message: 'Ready to analyze!' });

      // Auto clear success message after 5 seconds
      setTimeout(() => {
        setUploadStatus(null);
      }, 5000);
    } catch (error) {
      console.error("UPLOAD ERROR:", error);
      setUploadStatus({ type: 'error', message: 'Upload failed.' });
      setUploadedFileName('');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSendMessage = async (textToSend) => {
    const text = typeof textToSend === 'string' ? textToSend : inputValue;
    if (!text.trim()) return;

    const userMessage = { role: 'user', content: text.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch(`http://127.0.0.1:8000/ask/?question=${encodeURIComponent(userMessage.content)}`, {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      const aiMessage = {
        role: 'ai',
        content: data.answer || data.response || (typeof data === 'string' ? data : 'Sorry, received empty response.')
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("ASK ERROR:", error);
      setMessages((prev) => [...prev, { role: 'error', content: 'Connectivity error. Please try again later.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputValue);
    }
  };

  const suggestions = [
    { title: "Summarize the uploaded notes", icon: "📝" },
    { title: "Explain key points from document", icon: "🔑" },
    { title: "What topics are covered?", icon: "💡" },
    { title: "Give important highlights", icon: "🎯" }
  ];

  return (
    <div className="h-screen bg-[#09090b] text-gray-100 flex flex-col items-center font-sans overflow-hidden selection:bg-indigo-500/30">

      {/* Header */}
      <div className="w-full flex justify-between items-center py-4 px-6 md:px-10 bg-[#09090b]/80 backdrop-blur-xl border-b border-white/5 z-20 shrink-0 shadow-sm relative">
        <div className="flex items-center gap-3 group cursor-default">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-[1px] shadow-[0_0_15px_rgba(99,102,241,0.2)] group-hover:shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all duration-300">
            <div className="w-full h-full bg-[#09090b] rounded-xl flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-400 group-hover:text-indigo-300 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-100">AI Study Assistant</h1>
            <p className="text-[10px] uppercase font-bold tracking-widest text-indigo-400/80">Your Smart Study Partner</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* File state display */}
          {uploadedFileName && (
            <div className="hidden sm:flex items-center gap-2 max-w-[200px] px-3 py-1.5 bg-[#18181b] border border-white/5 rounded-full animate-fade-in">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-emerald-400 fill-emerald-400/20" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-xs text-gray-300 truncate">{uploadedFileName}</span>
            </div>
          )}

          <div className="relative">
            <input
              type="file"
              accept=".pdf"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileUpload}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className={`group flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 overflow-hidden relative ${isUploading
                ? 'bg-[#18181b] text-gray-400 cursor-not-allowed border border-white/5'
                : 'bg-white text-black hover:bg-gray-100 hover:shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:scale-[1.02]'
                }`}
            >
              {isUploading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  <span>{uploadedFileName ? 'Upload New' : 'Upload PDF'}</span>
                </>
              )}
            </button>

            {uploadStatus && (
              <div className={`absolute top-[120%] right-0 text-xs font-medium px-3 py-1.5 rounded bg-[#18181b] border shadow-2xl transition-all animate-slide-up-fade whitespace-nowrap z-50 ${uploadStatus.type === 'success' ? 'text-emerald-400 border-emerald-500/20' : 'text-rose-400 border-rose-500/20'
                }`}>
                {uploadStatus.message}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Chat Container */}
      <div className="flex-1 w-full max-w-4xl flex flex-col relative min-h-0">

        {/* Messages Dashboard */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-8 scroll-smooth css-scrollbar">
          {messages.length === 0 ? (
            <div className="min-h-full flex flex-col items-center justify-center -mt-[5vh] text-center px-4 animate-fade-in-up">
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-indigo-500 blur-[40px] opacity-20 rounded-full"></div>
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#18181b] to-[#121216] border border-white/5 flex items-center justify-center p-[2px] shadow-2xl relative z-10">
                  <div className="w-full h-full bg-[#18181b] rounded-3xl flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                </div>
              </div>

              <h2 className="text-3xl md:text-5xl font-bold mb-4 tracking-tight text-white">
                Your AI Study Partner <span className="inline-block animate-pulse-slow">📚</span>
              </h2>
              <p className="text-gray-400 text-lg md:text-xl mb-12 max-w-lg font-light">
                Upload your lecture notes, slides, or syllabus and explore them instantly.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl px-2">
                {suggestions.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(item.title)}
                    className="group flex flex-col items-start p-4 bg-[#18181b] border border-white/5 rounded-2xl hover:border-indigo-500/30 hover:bg-[#1f1f23] transition-all duration-300 text-left relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/0 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <span className="text-2xl mb-2">{item.icon}</span>
                    <span className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors">{item.title}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-8 pb-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex w-full animate-fade-in-up ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  style={{ animationFillMode: 'both', animationDelay: '50ms' }}
                >
                  {message.role === 'ai' && (
                    <div className="w-8 h-8 rounded-full bg-[#18181b] border border-white/10 shrink-0 mr-4 flex items-center justify-center mt-1">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-indigo-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}

                  <div className={`max-w-[85%] sm:max-w-[75%] rounded-[24px] px-6 py-4 relative shadow-sm ${message.role === 'user'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-md shadow-[0_4px_20px_rgba(79,70,229,0.25)] border border-indigo-500/50'
                    : message.role === 'error'
                      ? 'bg-red-950/40 text-red-100 border border-red-900/50 rounded-bl-md'
                      : 'bg-[#18181b] text-gray-200 rounded-bl-md border border-white/5 shadow-2xl'
                    }`}>
                    {message.role === 'ai' && <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-[24px]"></div>}

                    <div className="whitespace-pre-wrap leading-[1.7] text-[15px] relative z-10">
                      {message.content}
                    </div>
                  </div>
                </div>
              ))}

              {/* Thinking indicator */}
              {isLoading && (
                <div className="flex justify-start w-full animate-fade-in">
                  <div className="w-8 h-8 rounded-full bg-[#18181b] border border-white/10 shrink-0 mr-4 flex items-center justify-center mt-1 shadow-sm">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-indigo-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="bg-[#18181b] text-gray-400 border border-white/5 rounded-[24px] rounded-bl-md px-6 py-4 flex items-center gap-3 w-fit shadow-lg relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent rounded-[24px]"></div>
                    <span className="text-sm font-medium tracking-wide relative z-10">AI is thinking</span>
                    <div className="flex gap-1.5 relative z-10">
                      <div className="w-1.5 h-1.5 bg-indigo-500/70 rounded-full animate-pulse"></div>
                      <div className="w-1.5 h-1.5 bg-indigo-500/70 rounded-full animate-pulse" style={{ animationDelay: '200ms' }}></div>
                      <div className="w-1.5 h-1.5 bg-indigo-500/70 rounded-full animate-pulse" style={{ animationDelay: '400ms' }}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} className="h-px" />
            </div>
          )}
        </div>

        {/* Input Form at Bottom */}
        <div className="px-4 pb-6 pt-2 shrink-0 relative bg-gradient-to-t from-[#09090b] via-[#09090b] to-transparent">
          <form
            onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputValue); }}
            className="flex items-end bg-[#18181b] rounded-3xl border border-white/10 focus-within:border-indigo-500/40 focus-within:shadow-[0_0_20px_rgba(99,102,241,0.1)] transition-all duration-300 relative overflow-hidden group max-w-4xl mx-auto"
          >
            {/* Subtle glow underneath input */}
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent group-focus-within:via-indigo-500/50 transition-colors"></div>

            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={uploadedFileName ? "Ask anything about your document..." : "Upload a PDF first to ask questions..."}
              className="w-full max-h-[200px] min-h-[60px] py-4 pl-6 pr-14 bg-transparent border-none focus:ring-0 resize-none text-[15px] text-gray-100 placeholder-gray-500 rounded-3xl outline-none"
              rows={1}
              style={{ height: 'auto' }}
            />

            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              className={`absolute right-3 bottom-2.5 p-2 rounded-xl transition-all duration-300 flex items-center justify-center outline-none ${isLoading || !inputValue.trim()
                ? 'bg-transparent text-gray-600 cursor-not-allowed scale-95'
                : 'bg-white text-black hover:bg-indigo-50 shadow-[0_0_10px_rgba(255,255,255,0.4)] hover:shadow-[0_0_15px_rgba(255,255,255,0.6)] hover:scale-105 active:scale-95'
                }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 font-bold">
                <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
              </svg>
            </button>
          </form>
          <div className="text-center mt-3">
            <span className="text-[11px] font-medium tracking-wide text-gray-500">
              AI Study Assistant operates as a learning tool.
            </span>
          </div>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes fade-in-up {
          0% { opacity: 0; transform: translateY(15px) scale(0.98); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes slide-up-fade {
          0% { opacity: 0; transform: translateY(5px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-slide-up-fade {
          animation: slide-up-fade 0.3s ease-out forwards;
        }
        .animate-pulse-slow {
          animation: pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        
        .css-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .css-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .css-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .css-scrollbar:hover::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
        }
      `}} />
    </div>
  );
}

export default App;
