import { useState, useEffect } from 'react';
import { Card, Row, Col, Form, Button } from 'react-bootstrap';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';
import { FaFileExcel, FaFilePdf, FaChartBar } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { reportService } from '../../services';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { downloadBlob, getStatusLabel } from '../../utils/helpers';

const Reports = () => {
  const [statusData, setStatusData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ start_date: '', end_date: '', year: new Date().getFullYear() });

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.start_date) params.start_date = filters.start_date;
      if (filters.end_date) params.end_date = filters.end_date;
      const [statusRes, monthlyRes] = await Promise.all([
        reportService.statusSummary(params),
        reportService.monthlySummary({ year: filters.year }),
      ]);
      setStatusData(statusRes.data.data);
      setMonthlyData(monthlyRes.data.data);
    } catch (err) { toast.error('Failed to load reports.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleExportExcel = async () => {
    try {
      const params = {};
      if (filters.start_date) params.start_date = filters.start_date;
      if (filters.end_date) params.end_date = filters.end_date;
      const response = await reportService.exportExcel(params);
      downloadBlob(new Blob([response.data]), `candidates-report-${Date.now()}.xlsx`);
      toast.success('Excel downloaded.');
    } catch (err) { toast.error('Export failed.'); }
  };

  const handleExportPdf = async () => {
    try {
      const params = {};
      if (filters.start_date) params.start_date = filters.start_date;
      if (filters.end_date) params.end_date = filters.end_date;
      const response = await reportService.exportPdf(params);
      downloadBlob(new Blob([response.data]), `candidates-report-${Date.now()}.pdf`);
      toast.success('PDF downloaded.');
    } catch (err) { toast.error('Export failed.'); }
  };

  const statusColors = ['#4f46e5','#0891b2','#d97706','#059669','#dc2626','#64748b','#3b82f6','#8b5cf6','#16a34a'];

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h4 className="fw-bold mb-4">Reports & Analytics</h4>

      <Card className="border-0 shadow-sm mb-4">
        <Card.Body>
          <Row className="g-2 align-items-end">
            <Col md={3}><Form.Label>Start Date</Form.Label><Form.Control type="date" value={filters.start_date} onChange={(e) => setFilters({ ...filters, start_date: e.target.value })} /></Col>
            <Col md={3}><Form.Label>End Date</Form.Label><Form.Control type="date" value={filters.end_date} onChange={(e) => setFilters({ ...filters, end_date: e.target.value })} /></Col>
            <Col md="auto"><Button variant="primary" onClick={fetchData}>Apply</Button></Col>
            <Col md="auto"><Button variant="success" onClick={handleExportExcel}><FaFileExcel className="me-1" /> Excel</Button></Col>
            <Col md="auto"><Button variant="danger" onClick={handleExportPdf}><FaFilePdf className="me-1" /> PDF</Button></Col>
          </Row>
        </Card.Body>
      </Card>

      <Row className="g-3 mb-4">
        <Col lg={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-white"><h6 className="fw-bold mb-0">Application Status Distribution</h6></Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={statusData} dataKey="count" nameKey="label" cx="50%" cy="50%" outerRadius={100} label={({ label, percent }) => `${label}: ${(percent * 100).toFixed(0)}%`}>
                    {statusData.map((entry, i) => <Cell key={i} fill={statusColors[i % statusColors.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-white"><h6 className="fw-bold mb-0">Monthly Summary ({filters.year})</h6></Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="registrations" name="Registrations" fill="#4f46e5" radius={[4,4,0,0]} />
                  <Bar dataKey="approved" name="Approved" fill="#059669" radius={[4,4,0,0]} />
                  <Bar dataKey="selected" name="Selected" fill="#16a34a" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-white"><h6 className="fw-bold mb-0">Status Summary Table</h6></Card.Header>
        <Card.Body className="p-0">
          <table className="table mb-0">
            <thead><tr><th>Status</th><th className="text-end">Count</th></tr></thead>
            <tbody>
              {statusData.map((s, i) => (
                <tr key={i}><td className="fw-semibold">{s.label}</td><td className="text-end fw-bold">{s.count}</td></tr>
              ))}
            </tbody>
          </table>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Reports;