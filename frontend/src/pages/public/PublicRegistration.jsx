import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Form, Button, Row, Col, Card, ProgressBar } from 'react-bootstrap';
import { FaUser, FaGraduationCap, FaBriefcase, FaFileUpload, FaCamera, FaCheckCircle, FaArrowLeft } from 'react-icons/fa';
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
  const [photoPreview, setPhotoPreview] = useState(null);
  const [formData, setFormData] = useState({
    token, full_name: '', email: '', mobile: '', whatsapp_number: '', password: '', password_confirmation: '',
    dob: '', gender: '', address: '',
    highest_qualification: '', specialization: '', passing_year: '',
    total_experience: '', current_company: '', current_designation: '', current_salary: '', expected_salary: '',
    preferred_location: '', technical_skills: '',
    resume: null, photo: null, declaration: false,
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
    if (name === 'photo' && files[0]) { setPhotoPreview(URL.createObjectURL(files[0])); }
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
    if (step === 4) { if (!formData.declaration) { toast.error('Please accept the declaration.'); return false; } }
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
        else if (key === 'photo' && formData[key]) submitData.append('photo', formData[key]);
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
            <p className="text-muted">This registration link is invalid or has expired.</p>
          </Card.Body>
        </Card>
      </div>
    );
  }

  const steps = [
    { num: 1, label: 'Personal', icon: FaUser },
    { num: 2, label: 'Education', icon: FaGraduationCap },
    { num: 3, label: 'Professional', icon: FaBriefcase },
    { num: 4, label: 'Resume & Photo', icon: FaFileUpload },
  ];

  return (
    <div className="min-vh-100 py-4" style={{ background: 'linear-gradient(135deg, #e0e7ff 0%, #f0f4ff 50%, #e0e7ff 100%)' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9">
            <Card className="shadow-lg border-0" style={{ borderRadius: '20px', overflow: 'hidden' }}>
              <div style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)', padding: '30px 40px' }} className="text-white text-center">
                <h2 className="fw-bold mb-1">Candidate Registration</h2>
                {linkInfo?.name && <p className="mb-0 opacity-75">Campaign: {linkInfo.name}</p>}
              </div>
              <Card.Body className="p-4 p-md-5">
                <div className="d-flex justify-content-between mb-4">
                  {steps.map((s, i) => (
                    <div key={s.num} className="text-center flex-fill position-relative">
                      {i < steps.length - 1 && <div style={{ position: 'absolute', top: '22px', left: '60%', right: '-40%', height: '3px', background: step > s.num ? '#4f46e5' : '#e2e8f0', zIndex: 0 }} />}
                      <div className={'d-inline-flex align-items-center justify-content-center rounded-circle mb-1 position-relative ' + (step >= s.num ? 'bg-primary text-white' : 'bg-light text-muted')} style={{ width: '46px', height: '46px', border: step >= s.num ? '3px solid #c7d2fe' : '3px solid #e2e8f0' }}>
                        <s.icon size={16} />
                      </div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 600 }} className={step >= s.num ? 'text-primary' : 'text-muted'}>{s.label}</div>
                    </div>
                  ))}
                </div>
                <ProgressBar now={(step / 4) * 100} className="mb-4" style={{ height: '6px', borderRadius: '10px' }} />

                {step === 1 && (
                  <div>
                    <h5 className="fw-bold mb-3 d-flex align-items-center gap-2"><FaUser className="text-primary" />Personal Information</h5>
                    <Row className="g-3">
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold small">Full Name *</Form.Label><Form.Control size="lg" name="full_name" value={formData.full_name} onChange={handleChange} required /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold small">Email *</Form.Label><Form.Control size="lg" type="email" name="email" value={formData.email} onChange={handleChange} required /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold small">Mobile *</Form.Label><Form.Control size="lg" name="mobile" value={formData.mobile} onChange={handleChange} required /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold small">WhatsApp Number</Form.Label><Form.Control size="lg" name="whatsapp_number" value={formData.whatsapp_number} onChange={handleChange} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold small">Password *</Form.Label><Form.Control size="lg" type="password" name="password" value={formData.password} onChange={handleChange} required minLength={8} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold small">Confirm Password *</Form.Label><Form.Control size="lg" type="password" name="password_confirmation" value={formData.password_confirmation} onChange={handleChange} required /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold small">Date of Birth</Form.Label><Form.Control size="lg" type="date" name="dob" value={formData.dob} onChange={handleChange} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold small">Gender</Form.Label><Form.Select size="lg" name="gender" value={formData.gender} onChange={handleChange}><option value="">Select</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></Form.Select></Form.Group></Col>
                      <Col md={12}><Form.Group><Form.Label className="fw-semibold small">Address</Form.Label><Form.Control as="textarea" rows={2} name="address" value={formData.address} onChange={handleChange} /></Form.Group></Col>
                    </Row>
                    <div className="d-flex justify-content-end mt-4"><Button size="lg" variant="primary" className="px-4" onClick={nextStep}>Continue</Button></div>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <h5 className="fw-bold mb-3 d-flex align-items-center gap-2"><FaGraduationCap className="text-primary" />Education Details</h5>
                    <Row className="g-3">
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold small">Highest Qualification</Form.Label><Form.Control size="lg" name="highest_qualification" value={formData.highest_qualification} onChange={handleChange} placeholder="e.g. B.Tech" /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold small">Specialization</Form.Label><Form.Control size="lg" name="specialization" value={formData.specialization} onChange={handleChange} placeholder="e.g. Computer Science" /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold small">Passing Year</Form.Label><Form.Control size="lg" name="passing_year" value={formData.passing_year} onChange={handleChange} placeholder="e.g. 2023" /></Form.Group></Col>
                    </Row>
                    <div className="d-flex justify-content-between mt-4"><Button size="lg" variant="outline-secondary" className="px-4" onClick={prevStep}><FaArrowLeft className="me-1" /> Back</Button><Button size="lg" variant="primary" className="px-4" onClick={nextStep}>Continue</Button></div>
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <h5 className="fw-bold mb-3 d-flex align-items-center gap-2"><FaBriefcase className="text-primary" />Professional Information</h5>
                    <Row className="g-3">
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold small">Total Experience (Years)</Form.Label><Form.Control size="lg" type="number" step="0.1" name="total_experience" value={formData.total_experience} onChange={handleChange} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold small">Current Company</Form.Label><Form.Control size="lg" name="current_company" value={formData.current_company} onChange={handleChange} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold small">Current Designation</Form.Label><Form.Control size="lg" name="current_designation" value={formData.current_designation} onChange={handleChange} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold small">Current Salary</Form.Label><Form.Control size="lg" type="number" name="current_salary" value={formData.current_salary} onChange={handleChange} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold small">Expected Salary</Form.Label><Form.Control size="lg" type="number" name="expected_salary" value={formData.expected_salary} onChange={handleChange} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label className="fw-semibold small">Preferred Location</Form.Label><Form.Control size="lg" name="preferred_location" value={formData.preferred_location} onChange={handleChange} /></Form.Group></Col>
                      <Col md={12}><Form.Group><Form.Label className="fw-semibold small">Technical Skills</Form.Label><Form.Control as="textarea" rows={2} name="technical_skills" value={formData.technical_skills} onChange={handleChange} placeholder="e.g. Java, React, MySQL" /></Form.Group></Col>
                    </Row>
                    <div className="d-flex justify-content-between mt-4"><Button size="lg" variant="outline-secondary" className="px-4" onClick={prevStep}><FaArrowLeft className="me-1" /> Back</Button><Button size="lg" variant="primary" className="px-4" onClick={nextStep}>Continue</Button></div>
                  </div>
                )}

                {step === 4 && (
                  <div>
                    <h5 className="fw-bold mb-3 d-flex align-items-center gap-2"><FaFileUpload className="text-primary" />Documents Upload</h5>
                    <Row className="g-3">
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label className="fw-semibold small d-flex align-items-center gap-2"><FaCamera className="text-primary" />Passport Size Photo (JPG/PNG, max 2MB)</Form.Label>
                          <div className="text-center p-3 rounded-3" style={{ border: '2px dashed ' + (photoPreview ? '#4f46e5' : '#e2e8f0'), background: '#f8fafc' }}>
                            {photoPreview ? (
                              <div className="position-relative d-inline-block">
                                <img src={photoPreview} alt="Preview" style={{ width: '120px', height: '140px', objectFit: 'cover', borderRadius: '10px' }} className="shadow-sm" />
                                <button type="button" className="btn btn-sm btn-danger position-absolute top-0 end-0 rounded-circle" style={{ marginTop: '-8px', marginRight: '-8px', width: '24px', height: '24px', padding: 0, fontSize: '14px', lineHeight: '1' }} onClick={() => { setPhotoPreview(null); setFormData({ ...formData, photo: null }); }}>x</button>
                              </div>
                            ) : (
                              <div className="py-3">
                                <FaCamera size={32} className="text-muted mb-2" />
                                <p className="mb-2 text-muted small">Upload passport photo</p>
                                <Form.Control type="file" accept=".jpeg,.jpg,.png" name="photo" onChange={handleChange} />
                              </div>
                            )}
                          </div>
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label className="fw-semibold small">Resume (PDF only, max 2MB)</Form.Label>
                          <div className="p-3 rounded-3" style={{ border: '2px dashed ' + (formData.resume ? '#4f46e5' : '#e2e8f0'), background: '#f8fafc' }}>
                            <FaFileUpload size={32} className={formData.resume ? 'text-primary mb-2' : 'text-muted mb-2'} />
                            <p className="mb-2 text-muted small">Upload your resume</p>
                            <Form.Control type="file" accept=".pdf" name="resume" onChange={handleChange} />
                            {formData.resume && <p className="text-success small mt-2 mb-0"><FaCheckCircle className="me-1" />{formData.resume.name}</p>}
                          </div>
                        </Form.Group>
                      </Col>
                    </Row>
                    <div className="mt-4 p-3 rounded-3" style={{ background: '#f0f4ff' }}>
                      <Form.Check type="checkbox" name="declaration" checked={formData.declaration} onChange={handleChange} label="I declare that all the information provided above is true and accurate to the best of my knowledge." required className="fw-semibold" />
                    </div>
                    <div className="d-flex justify-content-between mt-4">
                      <Button size="lg" variant="outline-secondary" className="px-4" onClick={prevStep}><FaArrowLeft className="me-1" /> Back</Button>
                      <Button size="lg" variant="success" className="px-5" onClick={handleSubmit} disabled={submitting}>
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