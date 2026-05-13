import React, { useState, useEffect } from 'react';
import { MdClose, MdChevronLeft, MdChevronRight, MdFilterList, MdSearch } from 'react-icons/md';
import api from '../utils/api';
import './MyLeads.css';

const MyLeads = () => {
  const [leads, setLeads] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [form, setForm] = useState({ type: '', status: 'Ongoing', scheduledDate: '' });
  const [stats, setStats] = useState({ total: 0, ongoing: 0, closed: 0, scheduled: 0 });

  useEffect(() => {
    fetchLeads();
  }, [currentPage, statusFilter, search]);

  const fetchLeads = async () => {
    try {
      const params = `page=${currentPage}&status=${statusFilter}&search=${search}`;
      const res = await api.get(`/leads?${params}`);
      setLeads(res.data.leads);
      setTotal(res.data.total);
      setPages(res.data.pages);

      const allRes = await api.get('/leads?page=1&status=All');
      const allLeads = allRes.data.total;
      const ongoingRes = await api.get('/leads?page=1&status=Ongoing');
      const closedRes = await api.get('/leads?page=1&status=Closed');

      let scheduledCount = 0;
      const fullRes = await api.get('/leads?page=1&status=All');
      if (fullRes.data.leads) {
        scheduledCount = fullRes.data.leads.filter(l => l.type === 'Scheduled').length;
      }

      setStats({
        total: allLeads,
        ongoing: ongoingRes.data.total,
        closed: closedRes.data.total,
        scheduled: scheduledCount
      });
    } catch (err) {
      console.error(err);
    }
  };

  const openUpdateModal = (lead) => {
    setEditingLead(lead);
    setForm({
      type: lead.type || '',
      status: lead.status,
      scheduledDate: lead.scheduledDate ? new Date(lead.scheduledDate).toISOString().split('T')[0] : ''
    });
    setShowModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const payload = { type: form.type, status: form.status };
      if (form.type === 'Scheduled') {
        payload.scheduledDate = form.scheduledDate;
      }
      await api.put(`/leads/${editingLead._id}`, payload);
      setShowModal(false);
      fetchLeads();
    } catch (err) {
      console.error(err);
    }
  };

  const getTypeBadge = (type) => {
    const colors = {
      Hot: { bg: '#FEF2F2', color: '#EF4444' },
      Warm: { bg: '#FFFBEB', color: '#F59E0B' },
      Cold: { bg: '#EFF6FF', color: '#3B82F6' },
      Scheduled: { bg: '#F0FDF4', color: '#10B981' },
    };
    if (!type) return <span className="type-badge none">-</span>;
    const style = colors[type] || { bg: '#F1F5F9', color: '#64748B' };
    return <span className="type-badge" style={{ background: style.bg, color: style.color }}>{type}</span>;
  };

  const statCards = [
    { label: 'Total Assigned', value: stats.total, color: '#3B82F6', bg: '#EFF6FF' },
    { label: 'Ongoing', value: stats.ongoing, color: '#F59E0B', bg: '#FFFBEB' },
    { label: 'Closed', value: stats.closed, color: '#10B981', bg: '#ECFDF5' },
    { label: 'Scheduled', value: stats.scheduled, color: '#8B5CF6', bg: '#F5F3FF' },
  ];

  return (
    <div className="my-leads-page">
      <div className="page-header">
        <h1>My Leads <span className="lead-count">({total})</span></h1>
      </div>

      <div className="stats-row">
        {statCards.map((card, i) => (
          <div className="stat-card" key={i}>
            <div className="stat-dot" style={{ background: card.color }}></div>
            <div className="stat-info">
              <span className="stat-value">{card.value}</span>
              <span className="stat-label">{card.label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="filters-bar">
        <div className="filter-group">
          <MdFilterList />
          <div className="status-filters">
            {['All', 'Ongoing', 'Closed'].map((s) => (
              <button key={s} className={`filter-btn ${statusFilter === s ? 'active' : ''}`}
                onClick={() => { setStatusFilter(s); setCurrentPage(1); }}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="search-wrapper">
          <MdSearch className="search-icon" />
          <input type="text" placeholder="Search by name..." value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} />
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Source</th>
              <th>Date</th>
              <th>Location</th>
              <th>Language</th>
              <th>Status</th>
              <th>Type</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 ? (
              <tr><td colSpan="9" className="empty-row">No leads found</td></tr>
            ) : (
              leads.map((lead) => (
                <tr key={lead._id}>
                  <td className="name-cell">{lead.name}</td>
                  <td>{lead.email}</td>
                  <td>{lead.source}</td>
                  <td>{lead.date ? new Date(lead.date).toLocaleDateString() : '-'}</td>
                  <td>{lead.location}</td>
                  <td><span className="lang-tag">{lead.language}</span></td>
                  <td><span className={`status-badge ${lead.status.toLowerCase()}`}>{lead.status}</span></td>
                  <td>{getTypeBadge(lead.type)}</td>
                  <td>
                    <button className="update-btn" onClick={() => openUpdateModal(lead)}>Update</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="pagination">
          <button className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>
            <MdChevronLeft /> Prev
          </button>
          {Array.from({ length: pages }, (_, i) => i + 1).map((num) => (
            <button key={num} className={`page-num ${currentPage === num ? 'active' : ''}`} onClick={() => setCurrentPage(num)}>
              {num}
            </button>
          ))}
          <button className="page-btn" disabled={currentPage === pages} onClick={() => setCurrentPage((p) => p + 1)}>
            Next <MdChevronRight />
          </button>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Update Lead - {editingLead?.name}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}><MdClose /></button>
            </div>
            <form onSubmit={handleUpdate}>
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="">Select Type</option>
                  <option value="Hot">Hot</option>
                  <option value="Warm">Warm</option>
                  <option value="Cold">Cold</option>
                  <option value="Scheduled">Scheduled</option>
                </select>
              </div>
              {form.type === 'Scheduled' && (
                <div className="form-group">
                  <label>Scheduled Date</label>
                  <input type="date" required value={form.scheduledDate}
                    onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} />
                </div>
              )}
              <div className="form-group">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="Ongoing">Ongoing</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyLeads;
