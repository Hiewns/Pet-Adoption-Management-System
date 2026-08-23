import { useContext, useState } from "react";
import { PetAdoptionContext } from "../context/PetAdoptionContext";
import { 
  Container, Row, Col, Card, Button, Form, Modal, 
  ProgressBar, Badge, InputGroup 
} from "react-bootstrap";
import { 
  FaBuilding, FaUsers, FaBox, FaPlus, FaSearch, 
  FaMapMarkerAlt, FaPhone, FaEnvelope, FaCheckCircle 
} from "react-icons/fa";

export default function Shelters() {
  const { shelters, currentAccount, addShelter, updateShelter, deleteShelter } = useContext(PetAdoptionContext);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingShelter, setEditingShelter] = useState(null);
  const [shelterForm, setShelterForm] = useState({ name: "", city: "", address: "", status: "Active", capacity: "", housed: "", petsThisMonth: "", adoptionsThisMonth: "", contactName: "", phone: "", email: "" });
  const isAdmin = currentAccount?.role === "admin";

  const openShelterForm = shelter => {
    setEditingShelter(shelter || null);
    setShelterForm(shelter ? { ...shelter } : { name: "", city: "", address: "", status: "Active", capacity: "", housed: "", petsThisMonth: "", adoptionsThisMonth: "", contactName: "", phone: "", email: "" });
    setShowForm(true);
  };

  const handleShelterSubmit = async event => {
    event.preventDefault();
    const data = { ...shelterForm, capacity: Number(shelterForm.capacity), housed: Number(shelterForm.housed), petsThisMonth: Number(shelterForm.petsThisMonth), adoptionsThisMonth: Number(shelterForm.adoptionsThisMonth) };
    const result = editingShelter ? await updateShelter({ ...data, id: editingShelter.id }) : await addShelter(data);
    if (result?.success !== false) setShowForm(false);
  };

  const handleShelterDelete = async shelter => {
    if (window.confirm(`Delete ${shelter.name}?`)) await deleteShelter(shelter.id);
  };

  // Summary Metrics (Admin only calculations)
  const totalShelters = shelters.length;
  const activeShelters = shelters.filter(s => s.status === "Active").length;
  const totalCapacity = shelters.reduce((acc, s) => acc + (s.capacity || 0), 0);
  const currentlyHoused = shelters.reduce((acc, s) => acc + (s.housed || 0), 0);
  const availableSpaces = totalCapacity - currentlyHoused;
  const occupancyRate = totalCapacity > 0 ? Math.round((currentlyHoused / totalCapacity) * 100) : 0;

  // Filter logic
  const filteredShelters = shelters.filter(shelter => {
    const matchesSearch = 
      shelter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shelter.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shelter.contactName?.toLowerCase().includes(searchTerm.toLowerCase());

    if (activeTab === "All") return matchesSearch;
    if (activeTab === "Active") return matchesSearch && shelter.status === "Active";
    if (activeTab === "At Capacity") return matchesSearch && shelter.housed >= shelter.capacity;
    if (activeTab === "Maintenance") return matchesSearch && shelter.status === "Maintenance";
    return matchesSearch;
  });

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-5 text-stone-800">
      <Container fluid="xxl" className="px-4">
        
        {/* Header */}
        <div className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <h1 className="fw-serif fw-bold text-dark mb-1" style={{ fontSize: "2.25rem" }}>Shelters</h1>
            <p className="text-muted mb-0">{totalShelters} partner locations across the network</p>
          </div>
          {isAdmin && <Button onClick={() => openShelterForm()} style={{ backgroundColor: "#A35C3E", borderColor: "#A35C3E" }} className="d-flex align-items-center gap-2 px-3 py-2">
            <FaPlus size={16} /> Add Shelter
          </Button>}
        </div>

        {/* Top Summary Cards (Admin Only) */}
        {isAdmin && (
          <Row className="g-3 mb-4">
            <Col md={3}>
              <Card className="border-0 shadow-sm rounded-4 p-3 h-100">
                <Card.Body className="p-0">
                  <span className="text-muted small fw-medium">Partner Shelters</span>
                  <h2 className="fw-serif fw-bold my-2 text-dark">{totalShelters}</h2>
                  <span className="text-muted" style={{ fontSize: "0.75rem" }}>{activeShelters} active</span>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="border-0 shadow-sm rounded-4 p-3 h-100">
                <Card.Body className="p-0">
                  <span className="text-muted small fw-medium">Total Capacity</span>
                  <h2 className="fw-serif fw-bold my-2 text-dark">{totalCapacity}</h2>
                  <span className="text-muted" style={{ fontSize: "0.75rem" }}>across all locations</span>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="border-0 shadow-sm rounded-4 p-3 h-100">
                <Card.Body className="p-0">
                  <span className="text-muted small fw-medium">Currently Housed</span>
                  <h2 className="fw-serif fw-bold my-2 text-dark">{currentlyHoused}</h2>
                  <span className="text-muted" style={{ fontSize: "0.75rem" }}>{occupancyRate}% occupancy rate</span>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="border-0 shadow-sm rounded-4 p-3 h-100">
                <Card.Body className="p-0">
                  <span className="text-muted small fw-medium">Available Spaces</span>
                  <h2 className="fw-serif fw-bold my-2 text-dark">{availableSpaces}</h2>
                  <span className="text-muted" style={{ fontSize: "0.75rem" }}>open beds network-wide</span>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}

        {/* Network Occupancy Bar (Admin Only) */}
        {isAdmin && (
          <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="fw-semibold text-dark">Network Occupancy</span>
              <span className="small fw-semibold text-secondary">{currentlyHoused} / {totalCapacity}</span>
            </div>
            <ProgressBar now={occupancyRate} style={{ height: "10px", backgroundColor: "#f1f1f1" }} className="rounded-pill overflow-hidden">
              <ProgressBar striped variant="success" now={occupancyRate} className="rounded-pill" style={{ backgroundColor: "#10B981" }} />
            </ProgressBar>
            <div className="d-flex justify-content-between align-items-center mt-2 text-muted" style={{ fontSize: "0.75rem" }}>
              <span>{occupancyRate}% occupied</span>
              <span>{availableSpaces} spaces available</span>
            </div>
          </Card>
        )}

        {/* Search & Filter Tabs */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <div style={{ maxWidth: "320px", width: "100%" }}>
            <InputGroup className="bg-white rounded-3 border">
              <InputGroup.Text className="bg-transparent border-0 text-muted ps-3">
                <FaSearch size={14} />
              </InputGroup.Text>
              <Form.Control
                placeholder="Search name, city, contact..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent border-0 shadow-none small"
              />
            </InputGroup>
          </div>

          <div className="d-flex align-items-center gap-2 overflow-auto pb-2 pb-md-0">
            {["All", "Active", "At Capacity", "Maintenance"].map((tab) => (
              <Button
                key={tab}
                variant={activeTab === tab ? "secondary" : "light"}
                onClick={() => setActiveTab(tab)}
                className={`small px-3 py-2 fw-medium border ${
                  activeTab === tab ? "bg-stone-300 text-dark border-0" : "bg-white text-secondary"
                }`}
              >
                {tab}
              </Button>
            ))}
            <span className="text-muted small ms-2 d-none d-md-inline">
              {filteredShelters.length} of {totalShelters} shelters
            </span>
          </div>
        </div>

        {/* Shelters Grid */}
        <Row className="g-4">
          {filteredShelters.map((shelter) => {
            const shelterOccupancy = Math.round(((shelter.housed || 0) / (shelter.capacity || 1)) * 100);
            const isHighOccupancy = shelterOccupancy >= 85;

            return (
              <Col md={4} key={shelter.id}>
                <Card className="border-0 shadow-sm rounded-4 h-100 d-flex flex-column justify-content-between overflow-hidden">
                  <div>
                    {/* Card Header */}
                    <Card.Body className="p-4 border-bottom border-light">
                      <div className="d-flex align-items-start gap-3">
                        <div className="p-3 rounded-3" style={{ backgroundColor: "#F4ECE1", color: "#A35C3E" }}>
                          <FaBuilding size={20} />
                        </div>
                        <div className="flex-grow-1">
                          <div className="d-flex justify-content-between align-items-start">
                            <Card.Title className="fw-serif fw-bold fs-5 text-dark mb-1">{shelter.name}</Card.Title>
                            <Badge bg="success" className="bg-opacity-10 text-success border border-success border-opacity-25 d-flex align-items-center gap-1 px-2 py-1 fw-normal small">
                              <FaCheckCircle size={10} /> {shelter.status}
                            </Badge>
                          </div>
                          <Card.Text className="text-muted small d-flex align-items-center gap-1 mb-0">
                            <FaMapMarkerAlt size={12} /> {shelter.address || shelter.city}
                          </Card.Text>
                        </div>
                      </div>
                    </Card.Body>

                    {/* Occupancy Indicator (Admin Only) */}
                    {isAdmin && (
                      <Card.Body className="p-4 border-bottom border-light">
                        <div className="d-flex justify-content-between small mb-2">
                          <span className="text-muted fw-medium">Occupancy</span>
                          <span className="fw-semibold text-secondary">{shelter.housed}/{shelter.capacity} ({shelterOccupancy}%)</span>
                        </div>
                        <ProgressBar style={{ height: "8px", backgroundColor: "#f1f1f1" }} className="rounded-pill overflow-hidden">
                          <ProgressBar 
                            now={shelterOccupancy} 
                            className="rounded-pill"
                            style={{ backgroundColor: isHighOccupancy ? '#f59e0b' : '#10B981' }} 
                          />
                        </ProgressBar>
                      </Card.Body>
                    )}

                    {/* Metrics Row (Admin Only) */}
                    {isAdmin && (
                      <Row className="g-0 p-4 border-bottom border-light bg-light bg-opacity-25">
                        <Col xs={6}>
                          <span className="text-muted d-flex align-items-center gap-1" style={{ fontSize: "0.75rem" }}>
                            <FaBox size={12} /> Pets this month
                          </span>
                          <h5 className="fw-bold text-dark mt-1 mb-0">{shelter.petsThisMonth || 0}</h5>
                        </Col>
                        <Col xs={6}>
                          <span className="text-muted d-flex align-items-center gap-1" style={{ fontSize: "0.75rem" }}>
                            <FaUsers size={12} /> Adoptions this month
                          </span>
                          <h5 className="fw-bold text-dark mt-1 mb-0">{shelter.adoptionsThisMonth || 0}</h5>
                        </Col>
                      </Row>
                    )}
                  </div>

                  {/* Contact Information */}
                  <Card.Footer className="bg-white border-0 p-4 pt-3 small text-secondary">
                    <p className="text-uppercase text-muted fw-semibold mb-2" style={{ fontSize: "0.65rem", letterSpacing: "0.05em" }}>Contact</p>
                    <p className="fw-medium text-dark mb-1">{shelter.contactName}</p>
                    <p className="d-flex align-items-center gap-2 text-muted mb-1">
                      <FaPhone size={11} /> {shelter.phone}
                    </p>
                    <p className="d-flex align-items-center gap-2 text-muted mb-0">
                      <FaEnvelope size={11} /> {shelter.email}
                    </p>
                    {isAdmin && <div className="d-flex gap-2 mt-3">
                      <Button size="sm" variant="outline-secondary" className="flex-grow-1" onClick={() => openShelterForm(shelter)}>Edit</Button>
                      <Button size="sm" variant="outline-danger" className="flex-grow-1" onClick={() => handleShelterDelete(shelter)}>Delete</Button>
                    </div>}
                  </Card.Footer>
                </Card>
              </Col>
            );
          })}
        </Row>

      </Container>
      <Modal show={showForm} onHide={() => setShowForm(false)} centered size="lg">
        <Modal.Header closeButton><Modal.Title>{editingShelter ? "Edit shelter" : "Add shelter"}</Modal.Title></Modal.Header>
        <Form onSubmit={handleShelterSubmit}>
          <Modal.Body><Row className="g-2">
            {[["name", "Name"], ["city", "City"], ["address", "Address"], ["contactName", "Contact name"], ["phone", "Phone"], ["email", "Email"], ["capacity", "Capacity"], ["housed", "Housed"], ["petsThisMonth", "Pets this month"], ["adoptionsThisMonth", "Adoptions this month"]].map(([field, label]) => <Col md={field === "address" || field === "name" ? 12 : 6} key={field}>
              <Form.Group><Form.Label>{label}</Form.Label><Form.Control required={!["petsThisMonth", "adoptionsThisMonth"].includes(field)} type={field === "email" ? "email" : ["capacity", "housed", "petsThisMonth", "adoptionsThisMonth"].includes(field) ? "number" : "text"} value={shelterForm[field] || ""} onChange={event => setShelterForm({ ...shelterForm, [field]: event.target.value })} /></Form.Group>
            </Col>)}
            <Col md={6}><Form.Group><Form.Label>Status</Form.Label><Form.Select value={shelterForm.status} onChange={event => setShelterForm({ ...shelterForm, status: event.target.value })}><option>Active</option><option>Maintenance</option></Form.Select></Form.Group></Col>
          </Row></Modal.Body>
          <Modal.Footer><Button variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button><Button variant="dark" type="submit">Save</Button></Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}