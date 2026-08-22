import { useContext, useState } from "react";
import { PetAdoptionContext } from "../context/PetAdoptionContext";
import { Container, Row, Col, Card, Button, Table } from "react-bootstrap";
import { FaDownload, FaArrowUp } from "react-icons/fa";

export default function Reports() {
  const { reports } = useContext(PetAdoptionContext);
  const [timeRange, setTimeRange] = useState("6 months");

  const summary = reports?.summary || {
    adoptions: 143,
    adoptionsChange: "+47% vs prev period",
    animalsReceived: 149,
    applicationsSubmitted: 192,
    avgDaysToAdopt: 22,
    successRate: "96% success rate"
  };

  const monthlyData = reports?.monthlyBreakdown || [];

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

        {/* Time Period Filter Tabs */}
        <div className="d-flex align-items-center gap-2 mb-4">
          {["30 days", "3 months", "6 months", "Year to date"].map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? "light" : "white"}
              onClick={() => setTimeRange(range)}
              className={`small px-3 py-2 fw-medium border ${
                timeRange === range ? "bg-white text-dark shadow-sm border-0 fw-semibold" : "bg-transparent text-secondary border-0"
              }`}
            >
              {range}
            </Button>
          ))}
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

        {/* Chart 1: Intake vs Adoptions */}
        <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
          <Card.Title className="fw-serif fw-bold fs-5 text-dark mb-1">Intake vs Adoptions</Card.Title>
          <p className="text-muted small mb-4">Monthly comparison over the selected period</p>
          
          <div className="d-flex align-items-end justify-around border-bottom pb-4 mb-3" style={{ height: "220px" }}>
            {monthlyData.slice().reverse().map((item, idx) => (
              <div key={idx} className="d-flex flex-column align-items-center h-100 justify-content-end px-3">
                <div 
                  className="rounded-top" 
                  style={{ width: "24px", height: `${(item.adoptions / 35) * 160}px`, backgroundColor: "#3b82f6" }}
                ></div>
                <span className="text-muted small mt-2" style={{ fontSize: "0.75rem" }}>{item.month}</span>
              </div>
            ))}
          </div>
          <div className="d-flex align-items-center gap-4 justify-content-center small text-secondary">
            <span className="d-flex align-items-center gap-1"><span className="rounded-circle bg-danger" style={{width: 8, height: 8}}></span> Intake</span>
            <span className="d-flex align-items-center gap-1"><span className="rounded-circle bg-primary" style={{width: 8, height: 8}}></span> Adoptions</span>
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
                  <div className="bg-light rounded-pill overflow-hidden" style={{height: "10px"}}><div className="bg-primary rounded-pill h-100" style={{width: "75%"}}></div></div>
                </div>
                <div className="mb-3">
                  <div className="d-flex justify-content-between small mb-1"><span>Cats</span><span className="fw-bold">4</span></div>
                  <div className="bg-light rounded-pill overflow-hidden" style={{height: "10px"}}><div className="bg-primary rounded-pill h-100 opacity-75" style={{width: "50%"}}></div></div>
                </div>
                <div className="mb-3">
                  <div className="d-flex justify-content-between small mb-1"><span>Rabbits</span><span className="fw-bold">2</span></div>
                  <div className="bg-light rounded-pill overflow-hidden" style={{height: "10px"}}><div className="bg-primary rounded-pill h-100 opacity-50" style={{width: "25%"}}></div></div>
                </div>
                <div>
                  <div className="d-flex justify-content-between small mb-1"><span>Birds</span><span className="fw-bold">1</span></div>
                  <div className="bg-light rounded-pill overflow-hidden" style={{height: "10px"}}><div className="bg-primary rounded-pill h-100 opacity-25" style={{width: "12%"}}></div></div>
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

        {/* Adoption Trend Summary Card */}
        <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
          <Card.Title className="fw-serif fw-bold fs-5 text-dark mb-1">Adoption Trend</Card.Title>
          <p className="text-muted small mb-4">Monthly adoptions over the selected period</p>
          <div className="d-flex align-items-center justify-around py-4">
            {monthlyData.slice().reverse().map((item, idx) => (
              <div key={idx} className="text-center">
                <span className="fw-bold text-primary fs-5">{item.adoptions}</span>
                <div className="text-muted small mt-2" style={{ fontSize: "0.75rem" }}>{item.month}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Monthly Breakdown Table */}
        <Card className="border-0 shadow-sm rounded-4 p-4">
          <Card.Title className="fw-serif fw-bold fs-5 text-dark mb-4">Monthly Breakdown</Card.Title>
          <Table responsive hover className="align-middle mb-0">
            <thead className="text-uppercase text-muted" style={{ fontSize: "0.7rem", letterSpacing: "0.05em" }}>
              <tr>
                <th className="bg-transparent border-bottom pb-3">Month</th>
                <th className="bg-transparent border-bottom pb-3">Intake</th>
                <th className="bg-transparent border-bottom pb-3">Adoptions</th>
                <th className="bg-transparent border-bottom pb-3">Applications</th>
                <th className="bg-transparent border-bottom pb-3">Success Rate</th>
                <th className="bg-transparent border-bottom pb-3">Avg Days</th>
              </tr>
            </thead>
            <tbody className="small">
              {monthlyData.map((row) => (
                <tr key={row.id}>
                  <td className="fw-medium text-dark py-3">{row.month}</td>
                  <td className="text-secondary">{row.intake}</td>
                  <td className="text-dark fw-bold">{row.adoptions}</td>
                  <td className="text-secondary">{row.applications}</td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <div className="bg-light rounded-pill flex-grow-1" style={{ height: "6px", maxWidth: "80px" }}>
                        <div className="rounded-pill h-100" style={{ width: "70%", backgroundColor: "#A35C3E" }}></div>
                      </div>
                      <span className="fw-medium">{row.successRate}</span>
                    </div>
                  </td>
                  <td className="text-secondary">{row.avgDays}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>

      </Container>
    </div>
  );
}