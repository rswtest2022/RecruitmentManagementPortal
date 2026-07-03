import { useState, useEffect } from 'react';
import { Card, Row, Col, Form, Button, Tabs, Tab, Table, Badge } from 'react-bootstrap';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { FaFileExcel, FaFilePdf, FaChartBar, FaUsers, FaClock, FaCheck, FaTimes, FaBan, FaCalendarAlt, FaStar, FaFileAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { reportService } from '../../services';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { downloadBlob, getStatusLabel, getStatusBadge, formatDate, formatCurrency } from '../../utils/helpers';

const Reports = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [statusData, setStatusData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ start_date: '', end_date: '', status: '', year: new Date().getFullYear() });

  const reportTypes = [
    { key: '', label: 'All Reports', icon: FaFileAlt },
    { key: 'submitted', label: 'Candidate Registration', icon: FaUsers },
    { key: 'pending', label: 'Pending Applications', icon: FaClock },
    { key: 'approved', label: 'Approved Candidates', icon: FaCheck },
    { key: 'rejected', label: 'Rejected Candidates', icon: FaTimes },
    { key: 'cancelled', label: 'Cancelled Applications', icon: FaBan },
    { key: 'interview_scheduled', label: 'Interview Schedule', icon: FaCalendarAlt },
    { key: 'selected', label: 'Selected Candidates', icon: FaStar },
  ];

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.start_date) params.start_date = filters.start_date;
      if (filters.end_date) params.end_date = filters.end_date;
      if (filters.status) params.status = filters.status;
      const [statusRes, monthlyRes, reportRes] = await Promise.all([
        reportService.statusSummary(params),
        reportService.monthlySummary({ year: filters.year }),
        reportService.candidates(params),
      ]);
      setStatusData(statusRes.data.data);
      setMonthlyData(monthlyRes.data.data);
      setReportData(reportRes.data.data);
    } catch (err) { toast.error('Failed to load reports.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleExportExcel = async () => {
    try {
      const params = {};
      if (filters.start_date) params.start_date = filters.start_date;
      if (filters.end_date) params.end_date = filters.end_date;
      if (filters.status) params.status = filters.status;
      const response = await reportService.exportExcel(params);
      downloadBlob(new Blob([response.data]), 'candidates-report-' + Date.now() + '.xlsx');
      toast.success('Excel downloaded.');
    } catch (err) { toast.error('Export failed.'); }
  };

  const handleExportPdf = async () => {
    try {
      const params = {};
      if (filters.start_date) params.start_date = filters.start_date;
      if (filters.end_date) params.end_date = filters.end_date;
      if (filters.status) params.status = filters.status;
      const response = await reportService.exportPdf(params);
      downloadBlob(new Blob([response.data]), 'candidates-report-' + Date.now() + '.pdf');
      toast.success('PDF downloaded.');
    } catch (err) { toast.error('Export failed.'); }
  };

  const statusColors = ['#4f46e5','#0891b2','#d97706','#059669','#dc2626','#64748b','#3b82f6','#8b5cf6','#16a34a'];
  const totalCandidates = reportData.length;

  return (
    <div>
      <h4 className="fw-bold mb-4">Reports & Analytics</h4>

      {/* Filters */}
      <Card className="border-0 shadow-sm mb-4">
        <Card.Body>
          <Row className="g-2 align-items-end">
            <Col md={3}><Form.Label className="small fw-semibold">Start Date</Form.Label><Form.Control type="date" value={filters.start_date} onChange={(e) => setFilters({ ...filters, start_date: e.target.value })} /></Col>
            <Col md={3}><Form.Label className="small fw-semibold">End Date</Form.Label><Form.Control type="date" value={filters.end_date} onChange={(e) => setFilters({ ...filters, end_date: e.target.value })} /></Col>
            <Col md={3}><Form.Label className="small fw-semibold">Report Type</Form.Label>
              <Form.Select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
                {reportTypes.map(rt => <option key={rt.key} value={rt.key}>{rt.label}</option>)}
              </Form.Select>
            </Col>
            <Col md="auto"><Button variant="primary" onClick={fetchData}>Apply Filter</Button></Col>
            <Col md="auto"><Button variant="success" onClick={handleExportExcel}><FaFileExcel className="me-1" /> Excel</Button></Col>
            <Col md="auto"><Button variant="danger" onClick={handleExportPdf}><FaFilePdf className="me-1" /> PDF</Button></Col>
          </Row>
        </Card.Body>
      </Card>

      {loading ? <LoadingSpinner /> : (
        <>
          {/* Summary Cards */}
          <Row className="g-3 mb-4">
            {statusData.map((s, i) => (
              <Col key={i} xs={6} md={4} lg={2}>
                <Card className="border-0 shadow-sm text-center h-100 p-3" style={{ borderTop: '3px solid ' + statusColors[i % statusColors.length] }}>
                  <div className="fw-bold" style={{ fontSize: '1.5rem', color: statusColors[i % statusColors.length] }}>{s.count}</div>
                  <small className="text-muted">{s.label}</small>
                </Card>
              </Col>
            ))}
          </Row>

          <Tabs activeKey={activeTab} onSelect={setActiveTab} className="mb-3">
            {/* Overview Tab */}
            <Tab eventKey="overview" title="Overview Charts">
              <Row className="g-3">
                <Col lg={6}>
                  <Card className="border-0 shadow-sm h-100">
                    <Card.Header className="bg-white"><h6 className="fw-bold mb-0">Application Status Distribution</h6></Card.Header>
                    <Card.Body>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie data={statusData} dataKey="count" nameKey="label" cx="50%" cy="50%" outerRadius={100} label={(e) => e.label + ': ' + Math.round(e.percent * 100) + '%'}>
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
                    <Card.Header className="bg-white"><h6 className="fw-bold mb-0">Monthly Trend ({filters.year})</h6></Card.Header>
                    <Card.Body>
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={monthlyData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Legend />
                          <Line type="monotone" dataKey="registrations" name="Registrations" stroke="#4f46e5" strokeWidth={2} />
                          <Line type="monotone" dataKey="approved" name="Approved" stroke="#059669" strokeWidth={2} />
                          <Line type="monotone" dataKey="selected" name="Selected" stroke="#16a34a" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </Tab>

            {/* Monthly Summary Tab */}
            <Tab eventKey="monthly" title="Monthly Recruitment Report">
              <Card className="border-0 shadow-sm">
                <Card.Header className="bg-white"><h6 className="fw-bold mb-0">Monthly Recruitment Summary - {filters.year}</h6></Card.Header>
                <Card.Body className="p-0">
                  <Table responsive hover className="mb-0">
                    <thead><tr><th>Month</th><th>Registrations</th><th>Applications</th><th>Approved</th><th>Rejected</th><th>Selected</th></tr></thead>
                    <tbody>
                      {monthlyData.map((m, i) => (
                        <tr key={i}>
                          <td className="fw-semibold">{m.month}</td>
                          <td>{m.registrations}</td>
                          <td>{m.applications}</td>
                          <td><Badge bg="success">{m.approved}</Badge></td>
                          <td><Badge bg="danger">{m.rejected}</Badge></td>
                          <td><Badge bg="primary">{m.selected}</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Tab>

            {/* Detailed Report Tab */}
            <Tab eventKey="detailed" title={'Detailed Report (' + totalCandidates + ' records)'}>
              <Card className="border-0 shadow-sm">
                <Card.Body className="p-0">
                  {reportData.length > 0 ? (
                    <div className="table-responsive">
                      <Table hover className="mb-0">
                        <thead><tr><th>Candidate ID</th><th>Name</th><th>Email</th><th>Mobile</th><th>Qualification</th><th>Experience</th><th>Company</th><th>Designation</th><th>Expected Salary</th><th>Status</th><th>Registered</th></tr></thead>
                        <tbody>
                          {reportData.map((c) => (
                            <tr key={c.id}>
                              <td style={{ fontSize: '0.75rem' }}>{c.candidate_id}</td>
                              <td className="fw-semibold">{c.full_name}</td>
                              <td style={{ fontSize: '0.8rem' }}>{c.email}</td>
                              <td>{c.mobile}</td>
                              <td>{c.highest_qualification || 'N/A'}</td>
                              <td>{c.total_experience} yrs</td>
                              <td style={{ fontSize: '0.8rem' }}>{c.current_company || 'N/A'}</td>
                              <td style={{ fontSize: '0.8rem' }}>{c.current_designation || 'N/A'}</td>
                              <td>{c.expected_salary ? formatCurrency(c.expected_salary) : 'N/A'}</td>
                              <td>{c.latest_application && <Badge bg={getStatusBadge(c.latest_application.status)}>{getStatusLabel(c.latest_application.status)}</Badge>}</td>
                              <td style={{ fontSize: '0.8rem' }}>{formatDate(c.registration_date)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  ) : <EmptyState icon={FaChartBar} title="No Data" message="No records match your filter." />}
                </Card.Body>
              </Card>
            </Tab>
          </Tabs>
        </>
      )}
    </div>
  );
};

export default Reports;