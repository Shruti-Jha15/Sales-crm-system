import React, { useState, useEffect } from 'react';
import { MdDelete, MdEdit, MdMoreVert, MdClose, MdChevronLeft, MdChevronRight } from 'react-icons/md';
import api from '../utils/api';
import './Employees.css';

const LANGUAGES = ['Marathi', 'Kannada', 'Hindi', 'English', 'Bengali'];

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [menuOpen, setMenuOpen] = useState(null);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', location: '', languages: [], status: 'Active' });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEmployees();
  }, [currentPage, search]);

  const fetchEmployees = async () => {
    try {
      const res = await api.get(`/employees?page=${currentPage}&search=${search}`);
      setEmployees(res.data.employees);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelected(employees.map((emp) => emp._id));
    } else {
      setSelected([]);
    }
  };

  const handleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (selected.length === 0) return;
    if (!window.confirm(`Delete ${selected.length} employee(s)?`)) return;
    try {
      await api.post('/employees/bulk-delete', { ids: selected });
      setSelected([]);
      fetchEmployees();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this employee?')) return;
    try {
      await api.delete(`/employees/${id}`);
      setMenuOpen(null);
      fetchEmployees();
    } catch (err) {
      console.error(err);
    }
  };

  const openAddModal = () => {
    setEditingEmployee(null);
    setForm({ firstName: '', lastName: '', email: '', location: '', languages: [], status: 'Active' });
    setError('');
    setShowModal(true);
  };

  const openEditModal = (emp) => {
    setEditingEmployee(emp);
    const nameParts = (emp.name || '').split(' ');
    setForm({
      firstName: nameParts[0] || '',
      lastName: nameParts.slice(1).join(' ') || '',
      email: emp.email,
      location: emp.location || '',
      languages: emp.languages || [],
      status: emp.status
    });
    setError('');
    setMenuOpen(null);
    setShowModal(true);
  };

  const handleLanguageToggle = (lang) => {
    setForm((prev) => ({
      ...prev,
      languages: prev.languages.includes(lang)
        ? prev.languages.filter((l) => l !== lang)
        : [...prev.languages, lang]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const name = `${form.firstName} ${form.lastName}`.trim();
    const payload = { name, email: form.email, location: form.location, languages: form.languages, status: form.status };
    try {
      if (editingEmployee) {
        await api.put(`/employees/${editingEmployee._id}`, payload);
      } else {
        await api.post('/employees', payload);
      }
      setShowModal(false);
      setCurrentPage(1);
      fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
  };

  const getInitials = (name) => {
    if (!name) return '';
    return name.split(' ').map(p => p[0]).join('').toUpperCase().slice(0, 2);
  };

  const renderPagination = () => {
    const pageNumbers = [];
    for (let i = 1; i <= pages; i++) pageNumbers.push(i);
    return (
      <div className="emp-pagination">
        <button
          className="emp-page-btn"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((p) => p - 1)}
        >
          <MdChevronLeft className="emp-page-arrow" />
          <span>Previous</span>
        </button>
        <div className="emp-page-numbers">
          {pageNumbers.map((num) => (
            <button
              key={num}
              className={`emp-page-num ${currentPage === num ? 'active' : ''}`}
              onClick={() => setCurrentPage(num)}
            >
              {num}
            </button>
          ))}
        </div>
        <button
          className="emp-page-btn"
          disabled={currentPage === pages}
          onClick={() => setCurrentPage((p) => p + 1)}
        >
          <span>Next</span>
          <MdChevronRight className="emp-page-arrow" />
        </button>
      </div>
    );
  };

  return (
    <div className="employees-page">
      <div className="emp-top-bar">
        <div>
          {selected.length > 0 && (
            <button className="emp-delete-btn" onClick={handleBulkDelete}>
              <MdDelete /> Delete Selected ({selected.length})
            </button>
          )}
        </div>
        <button className="emp-action-btn" onClick={openAddModal}>
          Add Employees
        </button>
      </div>

      <div className="emp-table-container">
        <table className="emp-table">
          <thead>
            <tr>
              <th className="emp-th-check">
                <input
                  type="checkbox"
                  onChange={handleSelectAll}
                  checked={selected.length === employees.length && employees.length > 0}
                />
              </th>
              <th className="emp-th-name">Name</th>
              <th className="emp-th-id">Employee ID</th>
              <th className="emp-th-assigned">Assigned Leads</th>
              <th className="emp-th-closed">Closed Leads</th>
              <th className="emp-th-status">Status</th>
              <th className="emp-th-actions"></th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 ? (
              <tr><td colSpan="7" className="emp-empty-row">No employees found</td></tr>
            ) : (
              employees.map((emp, i) => (
                <tr key={emp._id} className={i % 2 === 0 ? 'emp-row-highlighted' : ''}>
                  <td className="emp-td-check">
                    <input
                      type="checkbox"
                      checked={selected.includes(emp._id)}
                      onChange={() => handleSelect(emp._id)}
                    />
                  </td>
                  <td className="emp-td-name">
                    <div className="emp-avatar">
                      <span>{getInitials(emp.name)}</span>
                    </div>
                    <div className="emp-person-info">
                      <span className="emp-person-name">{emp.name}</span>
                      <span className="emp-person-email">{emp.email}</span>
                    </div>
                  </td>
                  <td className="emp-td-badge">
                    <span className="emp-id-badge">{emp.employeeId}</span>
                  </td>
                  <td className="emp-td-center">{emp.assignedLeads}</td>
                  <td className="emp-td-center">{emp.closedLeads}</td>
                  <td className="emp-td-status">
                    <span className={`emp-status-badge ${emp.status.toLowerCase()}`}>
                      <span className="emp-status-dot"></span>
                      {emp.status}
                    </span>
                  </td>
                  <td className="emp-td-actions">
                    <div className="emp-action-menu-wrapper">
                      <button className="emp-menu-btn" onClick={() => setMenuOpen(menuOpen === emp._id ? null : emp._id)}>
                        <MdMoreVert />
                      </button>
                      {menuOpen === emp._id && (
                        <div className="emp-dropdown-menu">
                          <button onClick={() => openEditModal(emp)}>
                            <MdEdit /> Edit
                          </button>
                          <button className="danger" onClick={() => handleDelete(emp._id)}>
                            <MdDelete /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pages > 0 && renderPagination()}

      {showModal && (
        <div className="emp-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="emp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="emp-modal-header">
              <h2>{editingEmployee ? 'Edit Employee' : 'Add New Employee'}</h2>
              <button className="emp-close-btn" onClick={() => setShowModal(false)}><MdClose /></button>
            </div>
            {error && <div className="emp-modal-error">{error}</div>}
            <form onSubmit={handleSubmit} className="emp-modal-form">
              <div className="emp-form-group">
                <label>First Name</label>
                <input
                  type="text" required
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                />
              </div>
              <div className="emp-form-group">
                <label>Last Name</label>
                <input
                  type="text"
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                />
              </div>
              <div className="emp-form-group">
                <label>Email</label>
                <input
                  type="email" required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="emp-form-group">
                <label>Location</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>
              <div className="emp-form-group">
                <label>Languages Known</label>
                <select
                  value={form.languages[form.languages.length - 1] || ''}
                  onChange={(e) => {
                    const lang = e.target.value;
                    if (lang && !form.languages.includes(lang)) {
                      setForm({ ...form, languages: [...form.languages, lang] });
                    }
                  }}
                >
                  <option value="">Select language</option>
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
                {form.languages.length > 0 && (
                  <div className="emp-selected-langs">
                    {form.languages.map((lang) => (
                      <span key={lang} className="emp-lang-chip">
                        {lang}
                        <button type="button" onClick={() => setForm({ ...form, languages: form.languages.filter(l => l !== lang) })}>×</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="emp-modal-footer">
                <button type="submit" className="emp-save-btn">
                  {editingEmployee ? 'Save' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
