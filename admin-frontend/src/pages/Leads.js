import React, { useState, useEffect } from 'react';
import { MdClose, MdChevronLeft, MdChevronRight } from 'react-icons/md';
import api from '../utils/api';
import './Leads.css';

const LANGUAGES = ['All', 'Marathi', 'Kannada', 'Hindi', 'English', 'Bengali'];

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('All');
  const [languageFilter, setLanguageFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState('');
  const [form, setForm] = useState({ name: '', email: '', source: '', date: '', location: '', language: 'Hindi' });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLeads();
  }, [currentPage, statusFilter, languageFilter, search]);

  const fetchLeads = async () => {
    try {
      const params = `page=${currentPage}&status=${statusFilter}&language=${languageFilter}&search=${search}`;
      const res = await api.get(`/leads?${params}`);
      setLeads(res.data.leads);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddLead = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/leads', form);
      setShowAddModal(false);
      setForm({ name: '', email: '', source: '', date: '', location: '', language: 'Hindi' });
      setCurrentPage(1);
      fetchLeads();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
  };

  const handleCsvUpload = async () => {
    if (!csvFile) return;
    setUploading(true);
    setUploadResult('');
    try {
      const formData = new FormData();
      formData.append('file', csvFile);
      const res = await api.post('/leads/upload-csv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadResult(res.data.message);
      setCsvFile(null);
      fetchLeads();
    } catch (err) {
      setUploadResult(err.response?.data?.message || 'Upload failed');
    }
    setUploading(false);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  };

  const startIndex = (currentPage - 1) * 10;

  const renderPagination = () => {
    const pageNumbers = [];
    for (let i = 1; i <= pages; i++) pageNumbers.push(i);
    return (
      <div className="leads-pagination">
        <button
          className="leads-page-btn"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((p) => p - 1)}
        >
          <MdChevronLeft className="leads-page-arrow" />
          <span>Previous</span>
        </button>
        <div className="leads-page-numbers">
          {pageNumbers.map((num) => (
            <button
              key={num}
              className={`leads-page-num ${currentPage === num ? 'active' : ''}`}
              onClick={() => setCurrentPage(num)}
            >
              {num}
            </button>
          ))}
        </div>
        <button
          className="leads-page-btn"
          disabled={currentPage === pages}
          onClick={() => setCurrentPage((p) => p + 1)}
        >
          <span>Next</span>
          <MdChevronRight className="leads-page-arrow" />
        </button>
      </div>
    );
  };

  return (
    <div className="leads-page">
      <div className="leads-top-bar">
        <div></div>
        <div className="leads-top-actions">
          <button className="leads-action-btn" onClick={() => { setShowAddModal(true); setError(''); }}>
            Add Manually
          </button>
          <button className="leads-action-btn" onClick={() => setShowCsvModal(true)}>
            Add CSV
          </button>
        </div>
      </div>

      <div className="leads-table-container">
        <div className="leads-table-header">
          <span className="lt-col lt-no">No.</span>
          <span className="lt-col lt-name">Name</span>
          <span className="lt-col lt-email">Email</span>
          <span className="lt-col lt-source">Source</span>
          <span className="lt-col lt-date">Date</span>
          <span className="lt-col lt-location">Location</span>
          <span className="lt-col lt-language">Language</span>
          <span className="lt-col lt-assigned">Assigned To</span>
          <span className="lt-col lt-status">Status</span>
          <span className="lt-col lt-type">Type</span>
          <span className="lt-col lt-scheduled">Scheduled Date</span>
        </div>
        <div className="leads-table-divider"></div>
        <div className="leads-table-body">
          {leads.length === 0 ? (
            <div className="leads-empty-row">No leads found</div>
          ) : (
            leads.map((lead, i) => (
              <div className="leads-row" key={lead._id}>
                <span className="lt-col lt-no">{startIndex + i + 1}</span>
                <span className="lt-col lt-name">{lead.name}</span>
                <span className="lt-col lt-email">{lead.email}</span>
                <span className="lt-col lt-source">{lead.source || '-'}</span>
                <span className="lt-col lt-date">{formatDate(lead.date)}</span>
                <span className="lt-col lt-location">{lead.location || '-'}</span>
                <span className="lt-col lt-language">{lead.language || '-'}</span>
                <span className="lt-col lt-assigned">
                  {lead.assignedTo ? lead.assignedTo.employeeId : '-'}
                </span>
                <span className="lt-col lt-status">{lead.status}</span>
                <span className="lt-col lt-type">{lead.type || '-'}</span>
                <span className="lt-col lt-scheduled">
                  {lead.scheduledDate ? formatDate(lead.scheduledDate) : '-'}
                </span>
              </div>
            ))
          )}
        </div>
        {pages > 0 && renderPagination()}
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Lead</h2>
              <button className="close-btn" onClick={() => setShowAddModal(false)}><MdClose /></button>
            </div>
            {error && <div className="modal-error">{error}</div>}
            <form onSubmit={handleAddLead}>
              <div className="form-group">
                <label>Name</label>
                <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Source</label>
                  <input type="text" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Location</label>
                  <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Language</label>
                  <select value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}>
                    {LANGUAGES.filter(l => l !== 'All').map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Lead</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showCsvModal && (
        <div className="modal-overlay" onClick={() => setShowCsvModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Upload CSV</h2>
              <button className="close-btn" onClick={() => setShowCsvModal(false)}><MdClose /></button>
            </div>
            <div className="csv-upload-area">
              <p className="csv-info">Upload a CSV file with columns: Name, Email, Source, Date, Location, Language</p>
              <input
                type="file"
                accept=".csv"
                onChange={(e) => setCsvFile(e.target.files[0])}
                className="file-input"
              />
              {csvFile && <p className="file-name">Selected: {csvFile.name}</p>}
              {uploadResult && <p className="upload-result">{uploadResult}</p>}
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowCsvModal(false)}>Close</button>
              <button className="btn btn-primary" onClick={handleCsvUpload} disabled={!csvFile || uploading}>
                {uploading ? 'Uploading...' : 'Upload'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leads;
