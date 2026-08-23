import { useContext, useState } from "react";
import { PetAdoptionContext } from "../context/PetAdoptionContext";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { FaDownload, FaArrowUp } from "react-icons/fa";

export default function Reports() {
  const { reports } = useContext(PetAdoptionContext);
  const [timeRange, setTimeRange] = useState("6 months");

  // Determine how many months to slice based on the selected time range
  const getFilteredData = () => {
    const monthlyData = reports?.monthlyBreakdown || [];
    if (timeRange === "30 days") return monthlyData.slice(0, 1);
    if (timeRange === "3 months") return monthlyData.slice(0, 3);
    if (timeRange === "6 months") return monthlyData.slice(0, 6);
    return monthlyData; // "Year to date" or default
  };

  const monthlyData = getFilteredData();

  const summary = reports?.summary || {
    adoptions: 143,
    adoptionsChange: "+47% vs prev period",
    animalsReceived: 149,
    applicationsSubmitted: 192,
    avgDaysToAdopt: 22,
    successRate: "96% success rate"
  };

  // Export CSV Handler
  const exportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,Month,Intake,Adoptions,Applications,Success Rate,Avg Days\n";
    monthlyData.forEach(row => {
      csvContent += `${row.month},${row.intake},${row.adoptions},${row.applications},${row.successRate},${row.avgDays}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "shelter_reports.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-5 text-stone-800">
      <Container fluid="xxl" className="px-4">

        {/* Header & Export Button */}
        <div className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <h1 className="fw-serif fw-bold text-dark mb-1" style={{ fontSize: "2.25rem" }}>Reports</h1>
            <p className="text-muted mb-0">Shelter performance and adoption trends</p>
          </div>
          <Button
            variant="light"
            onClick={exportCSV}
            className="border shadow-sm d-flex align-items-center gap-2 px-3 py-2 bg-white text-dark fw-medium"
          >
            <FaDownload size={14} /> Export CSV
          </Button>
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

        {/* Time Period Filter Tabs */}
        <div className="d-flex align-items-center gap-2 mb-4">
          {["30 days", "3 months", "6 months", "Year to date"].map((range) => (
            <Button
              key={range}
              // variant={timeRange === range ? "light" : "outline-secondary"}
              onClick={() => setTimeRange(range)}
              className={`small px-3 py-2 fw-medium ${timeRange === range
                  ? "bg-success text-white shadow-sm border-black fw-semibold"
                  : "bg-transparent text-secondary border-1 border-black"
                }`}
            >
              {range}
            </Button>
          ))}
        </div>

        {/* Chart 1: Intake vs Adoptions */}
        <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
          <Card.Title className="fw-serif fw-bold fs-5 text-dark mb-1">Intake vs Adoptions</Card.Title>
          <p className="text-muted small mb-4">Monthly comparison over the selected period</p>

          <div className="d-flex align-items-end justify-around border-bottom pb-4 mb-3" style={{ height: "220px" }}>
            {monthlyData.slice().reverse().map((item, idx) => (
              <div key={idx} className="d-flex flex-column align-items-center h-100 justify-content-end px-2">
                <div className="d-flex align-items-end gap-1 h-100">
                  {/* Intake Bar */}
                  <div
                    className="rounded-top bg-danger opacity-75"
                    style={{ width: "16px", height: `${(item.intake / 40) * 160}px` }}
                    title={`Intake: ${item.intake}`}
                  ></div>
                  {/* Adoptions Bar */}
                  <div
                    className="rounded-top bg-primary"
                    style={{ width: "16px", height: `${(item.adoptions / 40) * 160}px` }}
                    title={`Adoptions: ${item.adoptions}`}
                  ></div>
                </div>
                <span className="text-muted small mt-2" style={{ fontSize: "0.75rem" }}>{item.month}</span>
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
                <div className="mb-3">
                  <div className="d-flex justify-content-between small mb-1"><span>Dogs</span><span className="fw-bold">6</span></div>
                  <div className="bg-light rounded-pill overflow-hidden" style={{ height: "10px" }}><div className="bg-primary rounded-pill h-100" style={{ width: "75%" }}></div></div>
                </div>
                <div className="mb-3">
                  <div className="d-flex justify-content-between small mb-1"><span>Cats</span><span className="fw-bold">4</span></div>
                  <div className="bg-light rounded-pill overflow-hidden" style={{ height: "10px" }}><div className="bg-primary rounded-pill h-100 opacity-75" style={{ width: "50%" }}></div></div>
                </div>
                <div className="mb-3">
                  <div className="d-flex justify-content-between small mb-1"><span>Rabbits</span><span className="fw-bold">2</span></div>
                  <div className="bg-light rounded-pill overflow-hidden" style={{ height: "10px" }}><div className="bg-primary rounded-pill h-100 opacity-50" style={{ width: "25%" }}></div></div>
                </div>
                <div>
                  <div className="d-flex justify-content-between small mb-1"><span>Birds</span><span className="fw-bold">1</span></div>
                  <div className="bg-light rounded-pill overflow-hidden" style={{ height: "10px" }}><div className="bg-primary rounded-pill h-100 opacity-25" style={{ width: "12%" }}></div></div>
                </div>
              </div>
              <div className="d-flex gap-3 small text-muted pt-3 border-top">
                <span>🟢 Dogs: 6</span><span>🔵 Cats: 4</span><span>🟡 Rabbits: 2</span><span>⚪ Birds: 1</span>
              </div>
            </Card>
          </Col>

          {/* Application Pipeline */}
          <Col md={6}>
            <Card className="border-0 shadow-sm rounded-4 p-4 h-100">
              <Card.Title className="fw-serif fw-bold fs-5 text-dark mb-1">Application Pipeline</Card.Title>
              <p className="text-muted small mb-4">Current status of all applications</p>

              <div className="d-flex align-items-end justify-around border-bottom pb-4 mb-3" style={{ height: "180px" }}>
                <div className="d-flex flex-column align-items-center h-100 justify-content-end">
                  <div className="rounded-top bg-warning" style={{ width: "32px", height: "120px" }}></div>
                  <span className="text-muted small mt-2">Pending</span>
                </div>
                <div className="d-flex flex-column align-items-center h-100 justify-content-end">
                  <div className="rounded-top bg-primary" style={{ width: "32px", height: "120px" }}></div>
                  <span className="text-muted small mt-2">In Review</span>
                </div>
                <div className="d-flex flex-column align-items-center h-100 justify-content-end">
                  <div className="rounded-top bg-success" style={{ width: "32px", height: "120px" }}></div>
                  <span className="text-muted small mt-2">Approved</span>
                </div>
                <div className="d-flex flex-column align-items-center h-100 justify-content-end">
                  <div className="rounded-top bg-danger" style={{ width: "32px", height: "40px" }}></div>
                  <span className="text-muted small mt-2">Rejected</span>
                </div>
              </div>
              <div className="d-flex gap-3 small text-muted justify-content-center">
                <span>🟠 Pending: 3</span><span>🔵 In Review: 3</span><span>🟢 Approved: 3</span><span>🔴 Rejected: 1</span>
              </div>
            </Card>
          </Col>
        </Row>

      </Container>
    </div>
  );
}