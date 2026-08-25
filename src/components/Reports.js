import { useContext } from "react";
import { PetAdoptionContext } from "../context/PetAdoptionContext";
import { Container, Row, Col, Card } from "react-bootstrap";
import { FaArrowUp } from "react-icons/fa";

export default function Reports() {
  const { pets = [], applications = [], adoptions = [], shelters = [] } = useContext(PetAdoptionContext);

  const completedAdoptions = adoptions.filter(adoption => adoption.status === "Completed");
  const adoptionDurations = completedAdoptions
    .map(adoption => {
      const pet = pets.find(item => String(item.id) === String(adoption.petId));
      if (!pet?.intakeDate || !adoption.adoptionDate) return null;
      return (new Date(adoption.adoptionDate) - new Date(pet.intakeDate)) / (1000 * 60 * 60 * 24);
    })
    .filter(days => Number.isFinite(days) && days >= 0);
  const averageDaysToAdopt = adoptionDurations.length > 0
    ? Math.round(adoptionDurations.reduce((total, days) => total + days, 0) / adoptionDurations.length)
    : "N/A";

  const summary = {
    adoptions: adoptions.length,
    adoptionsChange: `${completedAdoptions.length} completed`,
    animalsReceived: pets.length,
    applicationsSubmitted: applications.length,
    avgDaysToAdopt: averageDaysToAdopt,
    successRate: adoptions.length > 0
      ? `${Math.round((completedAdoptions.length / adoptions.length) * 100)}% completed`
      : "0% completed"
  };

  const speciesCounts = pets.reduce((counts, pet) => {
    const species = pet.species || "Other";
    counts[species] = (counts[species] || 0) + 1;
    return counts;
  }, {});
  const speciesData = Object.entries(speciesCounts).sort(([, countA], [, countB]) => countB - countA);
  const maxSpeciesCount = Math.max(...speciesData.map(([, count]) => count), 1);

  const applicationStatuses = ["Pending", "In Review", "Approved", "Rejected"];
  const pipelineData = applicationStatuses.map(status => ({
    status,
    count: applications.filter(application => application.status === status).length
  }));
  const maxPipelineCount = Math.max(...pipelineData.map(item => item.count), 1);
  const shelterData = shelters.map(shelter => ({
    name: shelter.name,
    intake: Number(shelter.petsThisMonth) || 0,
    adoptions: Number(shelter.adoptionsThisMonth) || 0
  }));
  const maxShelterValue = Math.max(
    ...shelterData.flatMap(item => [item.intake, item.adoptions]),
    1
  );

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-5 text-stone-800">
      <Container fluid="xxl" className="px-4">

        {/* Header & Export Button */}
        <div className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <h1 className="fw-serif fw-bold text-dark mb-1" style={{ fontSize: "2.25rem" }}>Reports</h1>
            <p className="text-muted mb-0">Shelter performance and adoption trends</p>
          </div>
        </div>

        {/* Top 4 KPI Cards */}
        <Row className="g-3 mb-4">
          <Col md={3}>
            <Card className="border-0 shadow-sm rounded-4 p-3 h-100">
              <Card.Body className="p-0">
                <span className="text-muted small fw-medium">Adoptions</span>
                <h2 className="fw-serif fw-bold my-2 text-dark">{summary.adoptions}</h2>
                <span className="text-success small d-flex align-items-center gap-1 fw-medium" style={{ fontSize: "0.75rem" }}>
                  <FaArrowUp size={10} /> {summary.adoptionsChange}
                </span>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-0 shadow-sm rounded-4 p-3 h-100">
              <Card.Body className="p-0">
                <span className="text-muted small fw-medium">Animals Received</span>
                <h2 className="fw-serif fw-bold my-2 text-dark">{summary.animalsReceived}</h2>
                <span className="text-muted" style={{ fontSize: "0.75rem" }}>intake total</span>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-0 shadow-sm rounded-4 p-3 h-100">
              <Card.Body className="p-0">
                <span className="text-muted small fw-medium">Applications</span>
                <h2 className="fw-serif fw-bold my-2 text-dark">{summary.applicationsSubmitted}</h2>
                <span className="text-muted" style={{ fontSize: "0.75rem" }}>submitted</span>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-0 shadow-sm rounded-4 p-3 h-100">
              <Card.Body className="p-0">
                <span className="text-muted small fw-medium">Avg Days to Adopt</span>
                <h2 className="fw-serif fw-bold my-2 text-dark">{summary.avgDaysToAdopt}</h2>
                <span className="text-muted" style={{ fontSize: "0.75rem" }}>{summary.successRate}</span>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Chart: Shelter intake vs adoptions */}
        <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
          <Card.Title className="fw-serif fw-bold fs-5 text-dark mb-1">Shelter Intake vs Adoptions</Card.Title>
          <p className="text-muted small mb-4">Current totals reported by each shelter</p>

          <div className="d-flex align-items-end justify-around border-bottom pb-4 mb-3" style={{ height: "220px" }}>
            {shelterData.map((item, idx) => (
              <div key={idx} className="d-flex flex-column align-items-center h-100 justify-content-end px-2">
                <div className="d-flex align-items-end gap-1 h-100">
                  {/* Intake Bar */}
                  <div
                    className="rounded-top bg-danger opacity-75"
                    style={{ width: "16px", height: `${(item.intake / maxShelterValue) * 160}px` }}
                    title={`Intake: ${item.intake}`}
                  ></div>
                  {/* Adoptions Bar */}
                  <div
                    className="rounded-top bg-primary"
                    style={{ width: "16px", height: `${(item.adoptions / maxShelterValue) * 160}px` }}
                    title={`Adoptions: ${item.adoptions}`}
                  ></div>
                </div>
                <span className="text-muted small mt-2 text-center" style={{ fontSize: "0.75rem", maxWidth: "90px" }}>{item.name}</span>
              </div>
            ))}
          </div>
          <div className="d-flex align-items-center gap-4 justify-content-center small text-secondary">
            <span className="d-flex align-items-center gap-1"><span className="rounded-circle bg-danger" style={{ width: 8, height: 8 }}></span> Intake</span>
            <span className="d-flex align-items-center gap-1"><span className="rounded-circle bg-primary" style={{ width: 8, height: 8 }}></span> Adoptions</span>
          </div>
        </Card>

        {/* Two-Column Middle Section */}
        <Row className="g-4 mb-4">
          {/* Species in Care */}
          <Col md={6}>
            <Card className="border-0 shadow-sm rounded-4 p-4 h-100">
              <Card.Title className="fw-serif fw-bold fs-5 text-dark mb-1">Species in Care</Card.Title>
              <p className="text-muted small mb-4">Current distribution across all shelters</p>

              <div className="mb-4">
                {speciesData.map(([species, count], index) => (
                  <div className="mb-3" key={species}>
                    <div className="d-flex justify-content-between small mb-1"><span>{species}</span><span className="fw-bold">{count}</span></div>
                    <div className="bg-light rounded-pill overflow-hidden" style={{ height: "10px" }}><div className="bg-primary rounded-pill h-100" style={{ width: `${(count / maxSpeciesCount) * 100}%`, opacity: Math.max(0.45, 1 - index * 0.15) }}></div></div>
                  </div>
                ))}
              </div>
              <div className="d-flex flex-wrap gap-3 small text-muted pt-3 border-top">
                {speciesData.map(([species, count]) => <span key={species}>{species}: {count}</span>)}
              </div>
            </Card>
          </Col>

          {/* Application Pipeline */}
          <Col md={6}>
            <Card className="border-0 shadow-sm rounded-4 p-4 h-100">
              <Card.Title className="fw-serif fw-bold fs-5 text-dark mb-1">Application Pipeline</Card.Title>
              <p className="text-muted small mb-4">Current status of all applications</p>

              <div className="d-flex align-items-end justify-around border-bottom pb-4 mb-3" style={{ height: "180px" }}>
                {pipelineData.map(({ status, count }) => (
                  <div className="d-flex flex-column align-items-center h-100 justify-content-end" key={status}>
                    <div className={`rounded-top ${status === "Pending" ? "bg-warning" : status === "In Review" ? "bg-primary" : status === "Approved" ? "bg-success" : "bg-danger"}`} style={{ width: "32px", height: `${(count / maxPipelineCount) * 120}px` }}></div>
                    <span className="text-muted small mt-2">{status}</span>
                  </div>
                ))}
              </div>
              <div className="d-flex flex-wrap gap-3 small text-muted justify-content-center">
                {pipelineData.map(({ status, count }) => <span key={status}>{status}: {count}</span>)}
              </div>
            </Card>
          </Col>
        </Row>

      </Container>
    </div>
  );
}