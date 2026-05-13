import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { MdPayments, MdPerson, MdHandshake, MdScore } from 'react-icons/md';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Cell } from 'recharts';
import api from '../utils/api';
import './Dashboard.css';

const Dashboard = () => {
  const { search } = useOutletContext();
  const [stats, setStats] = useState({ unassignedLeads: 0, assignedThisWeek: 0, activeSalesPeople: 0, conversionRate: 0 });
  const [graphData, setGraphData] = useState([]);
  const [activities, setActivities] = useState([]);
  const [activeSales, setActiveSales] = useState([]);

  useEffect(() => {
    fetchDashboard();
  }, []);

  useEffect(() => {
    fetchActiveSales();
  }, [search]);

  const fetchDashboard = async () => {
    try {
      const [statsRes, graphRes, actRes, salesRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/dashboard/graph'),
        api.get('/dashboard/activities'),
        api.get('/dashboard/active-sales')
      ]);
      setStats(statsRes.data);
      setGraphData(graphRes.data);
      setActivities(actRes.data);
      setActiveSales(salesRes.data);
    } catch (error) {
      console.error('Dashboard fetch error:', error);
    }
  };

  const fetchActiveSales = async () => {
    try {
      const res = await api.get(`/dashboard/active-sales?search=${search}`);
      setActiveSales(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hour${Math.floor(diff / 3600) > 1 ? 's' : ''} ago`;
    return `${Math.floor(diff / 86400)} day${Math.floor(diff / 86400) > 1 ? 's' : ''} ago`;
  };

  const cards = [
    { title: 'Unassigned Leads', value: stats.unassignedLeads, icon: <MdPayments /> },
    { title: 'Assigned This Week', value: stats.assignedThisWeek, icon: <MdPerson /> },
    { title: 'Active Salespeople', value: stats.activeSalesPeople, icon: <MdHandshake /> },
    { title: 'Conversion Rate', value: `${stats.conversionRate}%`, icon: <MdScore /> },
  ];

  return (
    <div className="dashboard">
      <div className="kpi-cards">
        {cards.map((card, i) => (
          <div className="kpi-card" key={i}>
            <div className="kpi-body">
              <div className="kpi-icon-circle">
                {card.icon}
              </div>
              <div className="kpi-info">
                <span className="kpi-title">{card.title}</span>
                <span className="kpi-value">{card.value}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="middle-section">
        <div className="chart-section">
          <h2 className="section-title">Sale Analytics</h2>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={graphData} barSize={20}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(217, 217, 217, 0.95)" vertical={false} />
                <XAxis
                  dataKey="day"
                  stroke="#616161"
                  fontSize={13}
                  fontFamily="REM"
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#616161"
                  fontSize={12}
                  fontFamily="REM"
                  tickLine={false}
                  axisLine={false}
                  unit="%"
                  domain={[0, 60]}
                  ticks={[0, 10, 20, 30, 40, 50, 60]}
                />
                <Bar dataKey="conversionRate" radius={[20, 20, 0, 0]}>
                  {graphData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="#D9D9D9" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="activity-feed">
          <h2 className="section-title">Recent Activity Feed</h2>
          <div className="activity-list">
            {activities.length === 0 && <p className="empty-text">No recent activities</p>}
            {activities.map((act, i) => (
              <p className="activity-item" key={i}>
                {act.message} – {formatTime(act.createdAt)}
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className="active-sales-section">
        <h2 className="section-title">Active Sales People</h2>
        <div className="active-sales-scroll">
          {activeSales.length === 0 && <p className="empty-text">No active sales people</p>}
          {activeSales.map((person, i) => (
            <div className="sales-person-row" key={i}>
              <div className="sp-avatar">
                {person.name.charAt(0)}
              </div>
              <div className="sp-info">
                <span className="sp-name">{person.name}</span>
                <span className="sp-id">{person.employeeId}</span>
              </div>
              <div className="sp-stats">
                <div className="sp-stat">
                  <span className="sp-stat-label">Assigned</span>
                  <span className="sp-stat-value">{person.assignedLeads}</span>
                </div>
                <div className="sp-stat">
                  <span className="sp-stat-label">Closed</span>
                  <span className="sp-stat-value">{person.closedLeads}</span>
                </div>
              </div>
              <span className={`sp-status ${person.status.toLowerCase()}`}>
                <span className="sp-status-dot"></span>
                {person.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
