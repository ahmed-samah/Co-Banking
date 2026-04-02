import React, { useMemo } from 'react';
import { MoneyChangerApplication } from '../../types';
import { ArrowDownTrayIconSolid as ArrowDownTrayIcon } from '../icons';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { teamMembers } from './data';

interface ReportsProps {
    applications: MoneyChangerApplication[]; 
    onStatusFilter: (status: string) => void;
    onMonthFilter: (month: string) => void;
}

const Reports: React.FC<ReportsProps> = ({ applications, onStatusFilter, onMonthFilter }) => {
    const statusData = useMemo(() => {
      if (!Array.isArray(applications)) return {};
      return applications.reduce((acc, app) => {
          const status = app.applicationStatus || 'N/A';
          acc[status] = (acc[status] || 0) + 1;
          return acc;
      }, {} as Record<string, number>);
    }, [applications]);

    const pieData = Object.entries(statusData).map(([name, value]) => ({ name, value }));
    const COLORS = { 'Approved': '#22c55e', 'Pending': '#f59e0b', 'Rejected': '#ef4444', 'Withdrawn': '#64748b', 'Draft': '#9ca3af' };

    const barData = useMemo(() => {
        if (!Array.isArray(applications)) return [];
        const submissionsByMonth = applications.reduce((acc, app) => {
            if (!app.submissionDate) return acc;
            const monthKey = app.submissionDate.substring(0, 7);
            acc[monthKey] = (acc[monthKey] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return Object.entries(submissionsByMonth)
            .map(([monthKey, count]) => {
                const date = new Date(`${monthKey}-01T00:00:00Z`);
                return {
                    month: date.toLocaleString('default', { month: 'short', year: '2-digit', timeZone: 'UTC' }),
                    count,
                    sortKey: monthKey
                };
            })
            .sort((a, b) => a.sortKey.localeCompare(b.sortKey));
    }, [applications]);
    
    const efficiencyData = useMemo(() => {
        if (!Array.isArray(applications)) return [];
        const durations: Record<string, number[]> = {
            'Submission to DA Approval': [], 'DA to Supervisor Approval': [],
            'Supervisor to License Issue': [], 'License to Commencement': [],
        };
        const dateDiffInDays = (d1?: string, d2?: string) => d1 && d2 ? (new Date(d2).getTime() - new Date(d1).getTime()) / (1000*3600*24) : null;
        applications.forEach(app => {
            let d = dateDiffInDays(app.submissionDate, app.daApprovalDate); if(d!==null) durations['Submission to DA Approval'].push(d);
            d = dateDiffInDays(app.daApprovalDate, app.boardApprovalDate); if(d!==null) durations['DA to Supervisor Approval'].push(d);
            d = dateDiffInDays(app.boardApprovalDate, app.licenseIssueDate); if(d!==null) durations['Supervisor to License Issue'].push(d);
            d = dateDiffInDays(app.licenseIssueDate, app.businessCommencementDate); if(d!==null) durations['License to Commencement'].push(d);
        });
        
        return Object.entries(durations).map(([stage, times]: [string, number[]]) => {
            return {
                stage, avgDays: times.length > 0 ? (times.reduce((a, b) => a + b, 0) / times.length) : 0,
            };
        });
    }, [applications]);

    const teamPerformanceData = useMemo(() => {
        if (!Array.isArray(applications)) return { workload: [], outcomes: [], efficiencies: [] };
        const workload: Record<string, number> = {};
        const outcomes: Record<string, { Approved: number; Rejected: number; Withdrawn: number; Pending: number; Draft: number; }> = {};
        type EfficiencyStages = 'Submission to DA' | 'DA to Supervisor' | 'Supervisor to License';
        const efficiencies: Record<string, Record<EfficiencyStages, number[]>> = {};

        teamMembers.forEach(m => {
            workload[m] = 0;
            outcomes[m] = { Approved: 0, Rejected: 0, Withdrawn: 0, Pending: 0, Draft: 0 };
            efficiencies[m] = { 'Submission to DA': [], 'DA to Supervisor': [], 'Supervisor to License': [] };
        });

        const dateDiff = (d1?: string, d2?: string) => d1 && d2 ? (new Date(d2).getTime() - new Date(d1).getTime()) / (1000*3600*24) : null;

        applications.forEach(app => {
            const member = app.assignedTo || 'Unassigned';
            if (!workload.hasOwnProperty(member)) {
                workload[member] = 0;
                outcomes[member] = { Approved: 0, Rejected: 0, Withdrawn: 0, Pending: 0, Draft: 0 };
                efficiencies[member] = { 'Submission to DA': [], 'DA to Supervisor': [], 'Supervisor to License': [] };
            }
            workload[member]++;
            if(outcomes[member] && app.applicationStatus in outcomes[member]) {
                outcomes[member][app.applicationStatus as keyof typeof outcomes[string]]++;
            }

            let diff = dateDiff(app.submissionDate, app.daApprovalDate); if(diff!==null) efficiencies[member]['Submission to DA'].push(diff);
            diff = dateDiff(app.daApprovalDate, app.boardApprovalDate); if(diff!==null) efficiencies[member]['DA to Supervisor'].push(diff);
            diff = dateDiff(app.boardApprovalDate, app.licenseIssueDate); if(diff!==null) efficiencies[member]['Supervisor to License'].push(diff);
        });

        const avg = (arr: number[] | undefined) => (Array.isArray(arr) && arr.length > 0) ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
        
        return {
            workload: Object.entries(workload).map(([name, appCount]) => ({ name, applications: appCount })),
            outcomes: Object.entries(outcomes).map(([name, outcomesData]) => ({ name, ...outcomesData })),
            efficiencies: Object.entries(efficiencies).map(([name, data]) => ({ name, 'Submission to DA': avg(data['Submission to DA']), 'DA to Supervisor': avg(data['DA to Supervisor']), 'Supervisor to License': avg(data['Supervisor to License']) })),
        };
    }, [applications]);

    const exportToCSV = () => {
        if (!Array.isArray(applications) || applications.length === 0) return;
        const headers = Object.keys(applications[0]);
        const rows = applications.map(app => headers.map(header => { const key = header as keyof MoneyChangerApplication; const value = app[key]; let cellValue = ''; if (value !== null && value !== undefined) { cellValue = typeof value === 'object' ? JSON.stringify(value) : String(value); } return `"${cellValue.replace(/"/g, '""')}"`; }).join(','));
        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
        const link = document.createElement("a");
        link.setAttribute("href", encodeURI(csvContent));
        link.setAttribute("download", "money-changer-applications.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Reports & Analytics</h2>
                <button onClick={exportToCSV} className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"><ArrowDownTrayIcon className="h-5 w-5 mr-2" />Export to CSV</button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Applications by Status</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label onClick={(data) => onStatusFilter(data.name)} className="cursor-pointer">{pieData.map((e, i) => <Cell key={`c-${i}`} fill={COLORS[e.name as keyof typeof COLORS] ?? '#ccc'} />)}</Pie>
                            <Tooltip /><Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Submissions Over Time</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={barData}>
                            <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis /><Tooltip /><Bar dataKey="count" fill="#3b82f6" name="Submissions" onClick={(data) => onMonthFilter(data.payload.sortKey)} className="cursor-pointer"/>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Process Efficiency (Overall)</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={efficiencyData} layout="vertical" margin={{ top: 5, right: 30, left: 100, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" /><XAxis type="number" /><YAxis dataKey="stage" type="category" width={150} /><Tooltip formatter={(v) => `${Number(v).toFixed(1)} days`} /><Bar dataKey="avgDays" fill="#8884d8" name="Average Days" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Team Performance</h3>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
                    <div>
                        <h4 className="font-medium text-center mb-2">Workload Distribution</h4>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={teamPerformanceData.workload}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="applications" fill="#3b82f6" /></BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div>
                        <h4 className="font-medium text-center mb-2">Outcome Analysis</h4>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={teamPerformanceData.outcomes}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Legend /><Bar dataKey="Approved" stackId="a" fill="#22c55e" /><Bar dataKey="Pending" stackId="a" fill="#f59e0b" /><Bar dataKey="Rejected" stackId="a" fill="#ef4444" /></BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div>
                        <h4 className="font-medium text-center mb-2">Average Days per Stage</h4>
                        <ResponsiveContainer width="100%" height={250}>
                             <BarChart data={teamPerformanceData.efficiencies}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip formatter={(v) => Number(v).toFixed(1)} /><Legend /><Bar dataKey="Submission to DA" fill="#8884d8" /><Bar dataKey="DA to Supervisor" fill="#82ca9d" /></BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Reports;