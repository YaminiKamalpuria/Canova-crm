import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import API from '../../utils/api';

const AV = ['av-blue','av-orange','av-teal','av-purple','av-pink'];
const initials = (f,l) => `${f?.[0]||''}${l?.[0]||''}`.toUpperCase();

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/dashboard').then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading...</div>;
  if (!data)   return <div className="loading">Failed to load</div>;

  const { stats, analytics, employees } = data;
  const maxCount = Math.max(...analytics.map(d => d.count), 1);
  const chartData = analytics.map(d => ({
    name: new Date(d.date).toLocaleDateString('en',{weekday:'short'}),
    value: Math.round((d.count / maxCount) * 60),
    count: d.count,
  }));

  return (
    <div>
      <div className="bc"><span>Home</span><span>›</span><span>Dashboard</span></div>

      <div className="stats-grid">
        {[
          {icon:'📋', label:'Unassigned Leads',  value: stats.unassigned},
          {icon:'👤', label:'Assigned This Week', value: stats.assignedThisWeek},
          {icon:'🏷️', label:'Active Salespeople', value: stats.activeSalespeople},
          {icon:'📊', label:'Conversion Rate',    value: stats.conversionRate+'%'},
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <div className="card">
          <div className="card-title">Sale Analytics</div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} barSize={14} margin={{top:5,right:10,left:0,bottom:0}}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                <XAxis dataKey="name" tick={{fontSize:10,fill:'#9CA3AF'}} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={v=>`${v}%`} domain={[0,60]} ticks={[0,10,20,30,40,50,60]}
                  tick={{fontSize:10,fill:'#9CA3AF'}} axisLine={false} tickLine={false} width={35} />
                <Tooltip formatter={(_,__,p) => [p.payload.count+' leads','Leads']}
                  contentStyle={{borderRadius:8,fontSize:12}} cursor={{fill:'#F3F4F6'}} />
                <Bar dataKey="value" fill="#D1D5DB" radius={[3,3,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Recent Activity Feed</div>
          <div className="activity">
            <div className="activity-item"><span className="activity-dot"/><span>You assigned a lead to Priya – <span style={{color:'#9CA3AF'}}>1 hour ago</span></span></div>
            <div className="activity-item"><span className="activity-dot"/><span>Jay closed a deal – <span style={{color:'#9CA3AF'}}>2 hours ago</span></span></div>
          </div>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Name</th><th>Employee ID</th><th>Assigned Leads</th><th>Closed Leads</th><th>Status</th></tr></thead>
          <tbody>
            {employees.length===0 ? <tr><td colSpan={5} className="empty">No employees yet</td></tr>
             : employees.map((e,i) => (
              <tr key={e._id}>
                <td><div className="emp-cell">
                  <div className={`avatar ${AV[i%AV.length]}`}>{initials(e.firstName,e.lastName)}</div>
                  <div><div className="emp-name">{e.firstName} {e.lastName}</div><div className="emp-email">@{e.email?.split('@')[0]}</div></div>
                </div></td>
                <td style={{color:'#3358D4',fontWeight:500,fontFamily:'monospace',fontSize:12}}>{e.employeeId||'—'}</td>
                <td>{e.assignedLeadsCount}</td>
                <td>{e.closedLeadsCount}</td>
                <td><span className={`badge ${e.isActive?'badge-green':'badge-red'}`}>{e.isActive?'Active':'Inactive'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
