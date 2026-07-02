import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Form, Button, Row, Col, Card, Alert, ProgressBar } from 'react-bootstrap';
import { FaUser, FaGraduationCap, FaBriefcase, FaFileUpload, FaCheckCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { publicService } from '../../services';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

const PublicRegistration = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [linkValid, setLinkValid] = useState(true);
  const [linkInfo, setLinkInfo] = useState(null);
  const [formData, setFormData] = useState({
    token, full_name: '', email: '', mobile: '', whatsapp_number: '', password: '', password_confirmation: '',
    dob: '', gender: '', address: '',
    highest_qualification: '', specialization: '', passing_year: '',
    total_experience: '', current_company: '', current_designation: '', current_salary: '', expected_salary: '',
    preferred_location: '', technical_skills: '',
    resume: null, declaration: false,
  });

  useEffect(() => {
    const validateLink = async () => {
      try {
        const response = await publicService.validateLink(token);
        setLinkInfo(response.data.data);
        setLinkValid(true);
      } catch (err) {
        setLinkValid(false);
        toast.error(err?.data?.message || 'Invalid or expired link.');
      } finally { setLoading(false); }
    };
    validateLink();
  }, [token]);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : type === 'file' ? files[0] : value }));
  };

  const validateStep = () => {
    if (step === 1) {
      if (!formData.full_name || !formData.email || !formData.mobile || !formData.password) {
        toast.error('Please fill all required fields.'); return false;
      }
      if (formData.password !== formData.password_confirmation) {
        toast.error('Passwords do not match.'); return false;
      }
      if (formData.password.length < 8) { toast.error('Password must be at least 8 characters.'); return false; }
    }
    if (step === 4) {
      if (!formData.declaration) { toast.error('Please accept the declaration.'); return false; }
    }
    return true;
  };

  const nextStep = () => { if (validateStep()) setStep(step + 1); };
  const prevStep = () => setStep(step - 1);

  const handleSubmit = async () => {
    if (!validateStep()) return;
    setSubmitting(true);
    try {
      const submitData = new FormData();
      Object.keys(formData).forEach(key => {
        if (key === 'resume' && formData[key]) submitData.append('resume', formData[key]);
        else if (key !== 'declaration' && formData[key] !== '' && formData[key] !== null) submitData.append(key, formData[key]);
      });
      submitData.append('declaration', '1');
      const response = await publicService.register(submitData);
      toast.success('Registration successful!');
      navigate('/register/success', { state: response.data.data });
    } catch (err) {
      const errors = err?.data?.errors;
      if (errors) { Object.values(errors).flat().forEach(e => toast.error(e)); }
      else toast.error(err?.data?.message || 'Registration failed.');
    } finally { setSubmitting(false); }
  };

  if (loading) return <div className="candidate-portal-bg min-vh-100 d-flex align-items-center justify-content-center"><LoadingSpinner /></div>;

  if (!linkValid) {
    return (
      <div className="candidate-portal-bg min-vh-100 d-flex align-items-center justify-content-center p-3">
        <Card className="shadow border-0 text-center" style={{ maxWidth: '500px' }}>
          <Card.Body className="p-5">
            <h3 className="text-danger fw-bold">Invalid Link</h3>
            <p className="text-muted">This registration link is invalid or has expired. Please contact the recruiter for a new link.</p>
          </Card.Body>
        </Card>
      </div>
    );
  }

  const steps = [
    { num: 1, label: 'Personal', icon: FaUser },
    { num: 2, label: 'Education', icon: FaGraduationCap },
    { num: 3, label: 'Professional', icon: FaBriefcase },
    { num: 4, label: 'Resume', icon: FaFileUpload },
  ];

  return (
    <div className="candidate-portal-bg min-vh-100 py-4">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-9">
            <Card className="shadow-lg border-0">
              <Card.Body className="p-4 p-md-5">
                <div className="text-center mb-4">
                  <h2 className="fw-bold">Candidate Registration</h2>
                  {linkInfo?.name && <p className="text-muted">Campaign: {linkInfo.name}</p>}
                </div>

                {/* Progress Steps */}
                <div className="d-flex justify-content-between mb-4">
                  {steps.map((s) => (
                    <div key={s.num} className="text-center flex-fill">
                      <div className={`d-inline-flex align-items-center justify-content-center rounded-circle mb-1 ${step >= s.num ? 'bg-primary text-white' : 'bg-light text-muted'}`} style={{ width: '40px', height: '40px' }}>
                        <s.icon />
                      </div>
                      <div style={{ fontSize: '0.75rem' }} className={step >= s.num ? 'fw-bold text-primary' : 'text-muted'}>{s.label}</div>
                    </div>
                  ))}
                </div>
                <ProgressBar now={(step / 4) * 100} className="mb-4" />

                {/* Step 1: Personal */}
                {step === 1 && (
                  <div>
                    <h5 className="fw-bold mb-3"><FaUser className="me-2 text-primary" />Personal Information</h5>
                    <Row className="g-3">
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold">Full Name *</Form.Label><Form.Control name="full_name" value={formData.full_name} onChange={handleChange} required /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold">Email *</Form.Label><Form.Control type="email" name="email" value={formData.email} onChange={handleChange} required /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold">Mobile *</Form.Label><Form.Control name="mobile" value={formData.mobile} onChange={handleChange} required /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold">WhatsApp Number</Form.Label><Form.Control name="whatsapp_number" value={formData.whatsapp_number} onChange={handleChange} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold">Password *</Form.Label><Form.Control type="password" name="password" value={formData.password} onChange={handleChange} required minLength={8} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold">Confirm Password *</Form.Label><Form.Control type="password" name="password_confirmation" value={formData.password_confirmation} onChange={handleChange} required /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold">Date of Birth</Form.Label><Form.Control type="date" name="dob" value={formData.dob} onChange={handleChange} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold">Gender</Form.Label><Form.Select name="gender" value={formData.gender} onChange={handleChange}><option value="">Select</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></Form.Select></Form.Group></Col>
                      <Col md={12}><Form.Group><Form.Label className="fw-semibold">Address</Form.Label><Form.Control as="textarea" rows={2} name="address" value={formData.address} onChange={handleChange} /></Form.Group></Col>
                    </Row>
                    <div className="d-flex justify-content-end mt-3"><Button variant="primary" onClick={nextStep}>Next</Button></div>
                  </div>
                )}

                {/* Step 2: Education */}
                {step === 2 && (
                  <div>
                    <h5 className="fw-bold mb-3"><FaGraduationCap className="me-2 text-primary" />Education Details</h5>
                    <Row className="g-3">
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold">Highest Qualification</Form.Label><Form.Control name="highest_qualification" value={formData.highest_qualification} onChange={handleChange} placeholder="e.g. B.Tech, MCA" /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold">Specialization</Form.Label><Form.Control name="specialization" value={formData.specialization} onChange={handleChange} placeholder="e.g. Computer Science" /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold">Passing Year</Form.Label><Form.Control name="passing_year" value={formData.passing_year} onChange={handleChange} placeholder="e.g. 2023" /></Form.Group></Col>
                    </Row>
                    <div className="d-flex justify-content-between mt-3"><Button variant="secondary" onClick={prevStep}>Back</Button><Button variant="primary" onClick={nextStep}>Next</Button></div>
                  </div>
                )}

                {/* Step 3: Professional */}
                {step === 3 && (
                  <div>
                    <h5 className="fw-bold mb-3"><FaBriefcase className="me-2 text-primary" />Professional Information</h5>
                    <Row className="g-3">
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold">Total Experience (Years)</Form.Label><Form.Control type="number" step="0.1" name="total_experience" value={formData.total_experience} onChange={handleChange} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold">Current Company</Form.Label><Form.Control name="current_company" value={formData.current_company} onChange={handleChange} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold">Current Designation</Form.Label><Form.Control name="current_designation" value={formData.current_designation} onChange={handleChange} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold">Current Salary</Form.Label><Form.Control type="number" name="current_salary" value={formData.current_salary} onChange={handleChange} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold">Expected Salary</Form.Label><Form.Control type="number" name="expected_salary" value={formData.expected_salary} onChange={handleChange} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold">Preferred Location</Form.Label><Form.Control name="preferred_location" value={formData.preferred_location} onChange={handleChange} /></Form.Group></Col>
                      <Col md={12}><Form.Group><Form.Label className="fw-semibold">Technical Skills</Form.Label><Form.Control as="textarea" rows={2} name="technical_skills" value={formData.technical_skills} onChange={handleChange} placeholder="e.g. Java, Python, React, MySQL" /></Form.Group></Col>
                    </Row>
                    <div className="d-flex justify-content-between mt-3"><Button variant="secondary" onClick={prevStep}>Back</Button><Button variant="primary" onClick={nextStep}>Next</Button></div>
                  </div>
                )}

                {/* Step 4: Resume + Declaration */}
                {step === 4 && (
                  <div>
                    <h5 className="fw-bold mb-3"><FaFileUpload className="me-2 text-primary" />Resume Upload & Declaration</h5>
                    <Form.Group className="mb-3">
                      <Form.Label className="fw-semibold">Upload Resume (PDF only, max 2MB)</Form.Label>
                      <Form.Control type="file" accept=".pdf" name="resume" onChange={handleChange} />
                      {formData.resume && <Form.Text className="text-success">Selected: {formData.resume.name}</Form.Text>}
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Check type="checkbox" name="declaration" checked={formData.declaration} onChange={handleChange} label="I declare that all the information provided above is true and accurate to the best of my knowledge." required />
                    </Form.Group>
                    <div className="d-flex justify-content-between mt-3">
                      <Button variant="secondary" onClick={prevStep}>Back</Button>
                      <Button variant="success" onClick={handleSubmit} disabled={submitting}>
                        {submitting ? <><span className="loading-spinner me-2"></span>Submitting...</> : 'Submit Application'}
                      </Button>
                    </div>
                  </div>
                )}
              </Card.Body>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicRegistration;