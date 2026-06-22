import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FileText, 
  UploadCloud, 
  Trash2, 
  Eye, 
  File, 
  Calendar, 
  HardDrive,
  CheckCircle,
  AlertCircle,
  X,
  Plus
} from 'lucide-react';

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadTitle, setUploadTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  
  // Upload status tracker
  const [uploadStatus, setUploadStatus] = useState('idle'); // idle, uploading, parsing, indexing, success, error
  const [statusMessage, setStatusMessage] = useState('');
  
  // Inspection Modal state
  const [inspectDoc, setInspectDoc] = useState(null);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/documents');
      setDocuments(res.data);
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      // Auto fill title if empty
      if (!uploadTitle) {
        const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
        setUploadTitle(baseName);
      }
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploadStatus('uploading');
    setStatusMessage('Uploading file to plant repository...');

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('title', uploadTitle);

    try {
      // Simulate/Show step progressions
      setTimeout(() => {
        setUploadStatus('parsing');
        setStatusMessage('Extracting document body and formatting text...');
      }, 1500);

      setTimeout(() => {
        setUploadStatus('indexing');
        setStatusMessage('Extracting machinery metadata & compiling vector embeddings...');
      }, 3500);

      const res = await axios.post('/api/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setUploadStatus('success');
      setStatusMessage('Document parsed, analyzed, and indexed in RAG!');
      setUploadTitle('');
      setSelectedFile(null);
      
      // Refresh library list
      fetchDocuments();
      
      setTimeout(() => {
        setUploadStatus('idle');
      }, 3000);

    } catch (error) {
      console.error('Upload failed:', error);
      setUploadStatus('error');
      setStatusMessage(error.response?.data?.message || 'Upload processing failed.');
    }
  };

  const handleDeleteDoc = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document? All vector indices and files will be permanently purged.')) return;
    
    try {
      await axios.delete(`/api/documents/${id}`);
      setDocuments(documents.filter(doc => doc._id !== id));
      if (inspectDoc && inspectDoc._id === id) {
        setInspectDoc(null);
      }
    } catch (error) {
      console.error('Deletion failed:', error);
      alert('Failed to delete document from library.');
    }
  };

  const filteredDocs = documents.filter(doc => 
    doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-8 space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Document Library</h1>
        <p className="text-xs text-slate-400 font-medium">Index plant operations manuals, equipment datasheets, and safety logs for RAG querying</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Drag & Drop Upload Zone */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel rounded-2xl p-6 space-y-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-400">Upload Document</h3>
            
            {uploadStatus === 'idle' ? (
              <form onSubmit={handleUploadSubmit} className="space-y-4">
                {/* Drag and Drop Box */}
                <label className="border-2 border-dashed border-darkBorder/80 hover:border-primaryCyan/50 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer bg-darkBg/30 hover:bg-slate-900/10 transition-all group">
                  <input 
                    type="file" 
                    onChange={handleFileChange} 
                    className="hidden" 
                    accept=".pdf,.docx,.xlsx,.xls,.txt"
                  />
                  <UploadCloud size={36} className="text-slate-500 group-hover:text-primaryCyan transition-colors mb-3" />
                  <span className="text-xs font-bold text-slate-300">Select Document File</span>
                  <span className="text-[10px] text-slate-500 mt-1">PDF, DOCX, XLSX, or TXT up to 15MB</span>
                </label>

                {selectedFile && (
                  <div className="p-3.5 rounded-xl bg-slate-900/60 border border-darkBorder/40 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <File size={16} className="text-primaryCyan shrink-0" />
                      <span className="text-slate-300 font-medium truncate" title={selectedFile.name}>{selectedFile.name}</span>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => { setSelectedFile(null); setUploadTitle(''); }}
                      className="text-slate-500 hover:text-slate-300 active:scale-90"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                {/* Form Title Input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Document Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Boiler Maintenance Manual"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    className="w-full glass-input text-xs py-2.5"
                    required
                    disabled={!selectedFile}
                  />
                </div>

                <button
                  type="submit"
                  disabled={!selectedFile}
                  className="w-full btn-primary font-semibold text-xs py-2.5"
                >
                  <Plus size={14} />
                  <span>Index Document</span>
                </button>
              </form>
            ) : (
              /* Uploding step status indicators */
              <div className="py-8 flex flex-col items-center justify-center text-center space-y-4">
                {uploadStatus === 'uploading' && (
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-800 border-t-primaryBlue"></div>
                )}
                {uploadStatus === 'parsing' && (
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-800 border-t-primaryCyan"></div>
                )}
                {uploadStatus === 'indexing' && (
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-800 border-t-accentViolet"></div>
                )}
                {uploadStatus === 'success' && (
                  <CheckCircle size={40} className="text-emerald-400 animate-bounce" />
                )}
                {uploadStatus === 'error' && (
                  <AlertCircle size={40} className="text-red-400" />
                )}

                <div className="space-y-1">
                  <p className="text-xs font-bold text-white capitalize">{uploadStatus}...</p>
                  <p className="text-[10px] text-slate-400 font-medium max-w-[220px] mx-auto leading-relaxed">{statusMessage}</p>
                </div>

                {uploadStatus === 'error' && (
                  <button 
                    onClick={() => setUploadStatus('idle')}
                    className="btn-secondary text-[10px] py-1.5 px-4 font-bold"
                  >
                    Try Again
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Documents Explorer List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            
            {/* Table Header Filter */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-400">Indexed Files</h3>
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  placeholder="Filter by title or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-4 pr-10 py-2 text-xs glass-input"
                />
              </div>
            </div>

            {/* List Table */}
            {loading ? (
              <div className="py-12 flex justify-center text-slate-500 text-xs">
                Loading library index...
              </div>
            ) : filteredDocs.length === 0 ? (
              <div className="py-16 text-center text-slate-500 text-xs">
                {searchQuery ? 'No documents match your filter query.' : 'Document library is empty. Upload files to get started.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-darkBorder/40 text-slate-500 font-semibold uppercase">
                      <th className="py-3 px-4">Title</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Size</th>
                      <th className="py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDocs.map((doc) => (
                      <tr 
                        key={doc._id} 
                        className="border-b border-darkBorder/20 hover:bg-slate-900/10 text-slate-300 transition-colors"
                      >
                        <td className="py-3 px-4 font-semibold text-slate-200 flex items-center gap-2.5">
                          <span className={`text-[9px] uppercase font-extrabold px-1.5 py-0.5 rounded ${
                            doc.fileType === 'pdf' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                            doc.fileType === 'docx' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                            doc.fileType === 'xlsx' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                          }`}>
                            {doc.fileType}
                          </span>
                          <span className="truncate max-w-[220px]" title={doc.title}>{doc.title}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            doc.category === 'Safety' ? 'bg-rose-950/20 text-rose-400 border-rose-900/30' :
                            doc.category === 'Maintenance' ? 'bg-amber-950/20 text-amber-400 border-amber-900/30' :
                            doc.category === 'Operations' ? 'bg-cyan-950/20 text-cyan-400 border-cyan-900/30' :
                            doc.category === 'Technical' ? 'bg-indigo-950/20 text-indigo-400 border-indigo-900/30' :
                            'bg-slate-900 text-slate-400 border-slate-800'
                          }`}>
                            {doc.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-400">
                          {(doc.fileSize / 1024).toFixed(1)} KB
                        </td>
                        <td className="py-3 px-4 flex gap-2">
                          <button
                            onClick={() => setInspectDoc(doc)}
                            className="p-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
                            title="Inspect parsed metadata"
                          >
                            <Eye size={13} />
                          </button>
                          <button
                            onClick={() => handleDeleteDoc(doc._id)}
                            className="p-1.5 rounded bg-red-950/30 text-red-400 border border-red-900/20 hover:bg-red-900/40 hover:text-red-300 transition-colors"
                            title="Delete file index"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Modal: Document Metadata Inspector */}
      {inspectDoc && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-2xl bg-darkCard border border-darkBorder rounded-3xl p-6 space-y-6 max-h-[90vh] overflow-y-auto relative animate-float">
            
            {/* Modal Header */}
            <div className="flex justify-between items-start border-b border-darkBorder/40 pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-primaryCyan/20 text-primaryCyan border border-primaryCyan/30">
                  {inspectDoc.fileType} • {inspectDoc.category}
                </span>
                <h3 className="text-lg font-bold text-white mt-1.5">{inspectDoc.title}</h3>
              </div>
              <button 
                onClick={() => setInspectDoc(null)}
                className="text-slate-500 hover:text-slate-300 p-1 rounded-lg hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="space-y-5 text-slate-300 text-xs">
              
              {/* Summary */}
              <div className="space-y-1.5">
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">AI Summary</h4>
                <p className="p-3.5 rounded-xl bg-slate-900/60 border border-darkBorder/30 leading-relaxed text-slate-200">
                  {inspectDoc.summary || 'Summary unavailable.'}
                </p>
              </div>

              {/* Extracted Entities Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Equipment Tags */}
                <div className="space-y-1.5">
                  <h4 className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">Equipment Mentions</h4>
                  <div className="p-3 rounded-xl bg-cyan-950/10 border border-cyan-900/20 space-y-1 max-h-40 overflow-y-auto">
                    {inspectDoc.extractedEquipment?.map((item, idx) => (
                      <div key={idx} className="py-0.5 px-1 bg-cyan-900/20 text-cyan-300 rounded border border-cyan-800/10 text-[10px] truncate">
                        {item}
                      </div>
                    ))}
                    {(!inspectDoc.extractedEquipment || inspectDoc.extractedEquipment.length === 0) && (
                      <p className="text-[10px] text-slate-500 text-center py-2">No equipment tags.</p>
                    )}
                  </div>
                </div>

                {/* Maintenance Tags */}
                <div className="space-y-1.5">
                  <h4 className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">Maintenance Actions</h4>
                  <div className="p-3 rounded-xl bg-amber-950/10 border border-amber-900/20 space-y-1 max-h-40 overflow-y-auto">
                    {inspectDoc.extractedMaintenance?.map((item, idx) => (
                      <div key={idx} className="py-0.5 px-1 bg-amber-900/20 text-amber-300 rounded border border-amber-800/10 text-[10px] truncate">
                        {item}
                      </div>
                    ))}
                    {(!inspectDoc.extractedMaintenance || inspectDoc.extractedMaintenance.length === 0) && (
                      <p className="text-[10px] text-slate-500 text-center py-2">No maintenance tags.</p>
                    )}
                  </div>
                </div>

                {/* Safety Tags */}
                <div className="space-y-1.5">
                  <h4 className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">Safety Protocols</h4>
                  <div className="p-3 rounded-xl bg-rose-950/10 border border-rose-900/20 space-y-1 max-h-40 overflow-y-auto">
                    {inspectDoc.extractedSafety?.map((item, idx) => (
                      <div key={idx} className="py-0.5 px-1 bg-rose-900/20 text-rose-300 rounded border border-rose-800/10 text-[10px] truncate">
                        {item}
                      </div>
                    ))}
                    {(!inspectDoc.extractedSafety || inspectDoc.extractedSafety.length === 0) && (
                      <p className="text-[10px] text-slate-500 text-center py-2">No safety tags.</p>
                    )}
                  </div>
                </div>

              </div>

              {/* Physical metadata details */}
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-[10px] text-slate-400 pt-3 border-t border-darkBorder/30">
                <div className="flex items-center gap-1">
                  <Calendar size={12} className="text-slate-500" />
                  <span>Uploaded: {new Date(inspectDoc.createdAt).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-1">
                  <HardDrive size={12} className="text-slate-500" />
                  <span>Storage Path: backend/{inspectDoc.filepath}</span>
                </div>
              </div>

            </div>

            {/* Modal Footer Close */}
            <div className="flex justify-end pt-3 border-t border-darkBorder/40">
              <button 
                onClick={() => setInspectDoc(null)}
                className="btn-secondary px-5 text-xs py-2"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default Documents;
