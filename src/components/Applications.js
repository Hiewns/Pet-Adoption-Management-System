import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Button,
    Card,
    Col,
    Container,
    Form,
    InputGroup,
    Row,
    Table
} from "react-bootstrap";
import { usePetAdoption } from "../hooks/usePetAdoption";
import { GoSearch, GoClock, GoInfo, GoCheck, GoX } from "react-icons/go";

const applicationTypes = ["All Types", "Adoption", "Meet & Greet"];

const applicationTypeStyle = type => type === "Meet & Greet"
    ? { backgroundColor: "#dbeafe", color: "#1d4ed8" }
    : { backgroundColor: "#f3f4f6", color: "#374151" };

function CustomerApplicationReview() {
    const { applications, pets, fees = [], currentAccount, markNotificationRead, respondToInfoRequest, payAdoptionFee, payMeetAndGreetFee } = usePetAdoption();
    const adoptionFee = fees.find(fee => fee.type === "Adoption")?.amount;
    const meetAndGreetFee = fees.find(fee => fee.type === "Meet & Greet")?.amount;
    const [responseText, setResponseText] = useState("");
    const [respondingTo, setRespondingTo] = useState(null);
    const [isResponding, setIsResponding] = useState(false);
    const [responseError, setResponseError] = useState("");
    const [paymentError, setPaymentError] = useState("");
    const [payingFor, setPayingFor] = useState(null);
    const ownApplications = applications.filter(application => application.applicantEmail === currentAccount.email);

    useEffect(() => {
        applications
            .filter(application => application.applicantEmail === currentAccount.email)
            .filter(application => application.status === "More Info Required" && application.notificationRead !== true)
            .forEach(application => markNotificationRead(application.id));
    }, [applications, currentAccount.email, markNotificationRead]);

    const handleInfoResponse = async event => {
        event.preventDefault();
        if (!responseText.trim()) return;
        setIsResponding(true);
        setResponseError("");
        const result = await respondToInfoRequest(respondingTo, responseText.trim());
        setIsResponding(false);
        if (result.success) {
            setResponseText("");
            setRespondingTo(null);
        } else {
            setResponseError(result.error);
        }
    };

    const handlePayment = async application => {
        setPayingFor(application.id);
        setPaymentError("");
        const result = await payAdoptionFee(application);
        setPayingFor(null);
        if (!result.success) setPaymentError(result.error);
    };

    const handleMeetAndGreetPayment = async application => {
        setPayingFor(application.id);
        setPaymentError("");
        const result = await payMeetAndGreetFee(application);
        setPayingFor(null);
        if (!result.success) setPaymentError(result.error);
    };

    return (
        <Container className="py-5">
            <h1 className="h3 fw-bold mb-2">My applications</h1>
            {ownApplications.length === 0 ? (
                <p className="text-muted">You have no pending application</p>
            ) : (
                <Row className="g-3 mt-2">
                    {ownApplications.map(application => {
                        const pet = pets.find(item => String(item.id) === String(application.petId));
                        return <Col xs={12} md={6} key={application.id}>
                            <Card className="border-0 shadow-sm"><Card.Body>
                                <h2 className="h5 mb-1">{pet?.name || "Unknown pet"}</h2>
                                <p className="text-muted mb-2">{application.applicationId}</p>
                                <span className="badge rounded-pill me-2" style={applicationTypeStyle(application.applicationType)}>{application.applicationType || "Adoption"}</span>
                                {application.meetAndGreetDate && <p className="small mb-2">Preferred date: {application.meetAndGreetDate}</p>}
                                {application.infoRequest && <div className="alert alert-warning py-2 mt-2 mb-2"><strong>More information requested:</strong> {application.infoRequest}</div>}
                                {application.infoResponse && <div className="alert alert-success py-2 mt-2 mb-2"><strong>Your response:</strong> {application.infoResponse}</div>}
                                <span className="badge text-bg-secondary">{application.status}</span>
                                {application.status === "Approved" && application.applicationType !== "Meet & Greet" && <div className="mt-3">
                                    {application.paymentStatus === "Paid" ? <div className="alert alert-success py-2 mb-0">Adoption fee paid: ${application.adoptionFee}</div> : <>
                                        <p className="small mb-2">Adoption fee: <strong>${adoptionFee ?? "not configured"}</strong></p>
                                        {adoptionFee !== undefined && <Button size="sm" variant="dark" onClick={() => handlePayment(application)} disabled={payingFor === application.id}>{payingFor === application.id ? "Processing..." : `Pay $${adoptionFee} adoption fee`}</Button>}
                                    </>}
                                </div>}
                                {application.applicationType === "Meet & Greet" && <div className="mt-3">
                                    {application.meetAndGreetPaymentStatus === "Paid" ? <div className="alert alert-success py-2 mb-0">Meet &amp; Greet fee paid: ${application.meetAndGreetFee}</div> : <>
                                        <p className="small mb-2">Meet &amp; Greet fee: <strong>${meetAndGreetFee ?? "not configured"}</strong></p>
                                        {meetAndGreetFee !== undefined && <Button size="sm" variant="dark" onClick={() => handleMeetAndGreetPayment(application)} disabled={payingFor === application.id}>{payingFor === application.id ? "Processing..." : `Pay $${meetAndGreetFee} Meet & Greet fee`}</Button>}
                                    </>}
                                </div>}
                                {paymentError && payingFor === null && application.status === "Approved" && <div className="text-danger small mt-2">{paymentError}</div>}
                                {application.status === "More Info Required" && <>
                                    {respondingTo === application.id ? <Form onSubmit={handleInfoResponse} className="mt-3">
                                        <Form.Control as="textarea" rows={3} value={responseText} onChange={event => setResponseText(event.target.value)} placeholder="Provide the requested information..." required />
                                        {responseError && <div className="text-danger small mt-2">{responseError}</div>}
                                        <div className="mt-2"><Button size="sm" variant="dark" type="submit" disabled={isResponding}>{isResponding ? "Sending..." : "Send response"}</Button><Button size="sm" variant="link" className="text-dark" type="button" onClick={() => setRespondingTo(null)}>Cancel</Button></div>
                                    </Form> : <Button size="sm" variant="outline-dark" className="mt-3" onClick={() => setRespondingTo(application.id)}>Provide information</Button>}
                                </>}
                            </Card.Body></Card>
                        </Col>;
                    })}
                </Row>
            )}
        </Container>
    );
}

function ApplicationReview() {
    const {
        applications,
        pets,
        fees = [],
        intakeRequests,
        updateIntakeRequestStatus,
        updateApplicationStatus,
        requestMoreInfo
    } = usePetAdoption();
    const adoptionFee = fees.find(fee => fee.type === "Adoption")?.amount;
    const meetAndGreetFee = fees.find(fee => fee.type === "Meet & Greet")?.amount;

    const [search, setSearch] = useState("");
    const [activeTab, setActiveTab] = useState("All");
    const [sortOrder, setSortOrder] = useState("newest");
    const [applicationType, setApplicationType] = useState("All Types");
    const [selectedApplication, setSelectedApplication] = useState(null);

    const getPet = useCallback((petId) => {
        return pets.find(
            pet => String(pet.id) === String(petId)
        );
    }, [pets]);

    // STATISTICS
    const total = applications.length;
    const pending = applications.filter(app => app.status === "Pending").length;
    const inReview = applications.filter(app => app.status === "In Review").length;
    const approved = applications.filter(app => app.status === "Approved").length;
    const rejected = applications.filter(app => app.status === "Rejected").length;

    // FILTER & SORT
    const filteredApplications = useMemo(() => {
        let result = [...applications];

        if (activeTab !== "All") {
            result = result.filter(app => app.status === activeTab);
        }

        if (applicationType !== "All Types") {
            result = result.filter(app => (app.applicationType || "Adoption") === applicationType);
        }

        if (search.trim() !== "") {
            const keyword = search.toLowerCase();
            result = result.filter(app => {
                const pet = getPet(app.petId);
                return (
                    app.applicationId.toLowerCase().includes(keyword) ||
                    app.applicantName.toLowerCase().includes(keyword) ||
                    app.applicantEmail.toLowerCase().includes(keyword) ||
                    pet?.name?.toLowerCase().includes(keyword)
                );
            });
        }

        result.sort((a, b) => {
            const dateA = new Date(a.submitted);
            const dateB = new Date(b.submitted);
            return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
        });

        return result;
    }, [applications, getPet, search, activeTab, sortOrder, applicationType]);

    const getStatusStyle = (status) => {
        switch (status) {
            case "Pending":
                return { bg: "#fef9c3", color: "#854d0e", border: "#fde047" };
            case "In Review":
                return { bg: "#eff6ff", color: "#1e40af", border: "#bfdbfe" };
            case "Approved":
                return { bg: "#f0fdf4", color: "#166534", border: "#bbf7d0" };
            case "Rejected":
                return { bg: "#fef2f2", color: "#991b1b", border: "#fecaca" };
            case "More Info Required":
                return { bg: "#fff7ed", color: "#c2410c", border: "#fed7aa" };
            default:
                return { bg: "#f3f4f6", color: "#374151", border: "#e5e7eb" };
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        });
    };

    const handleApprove = async (id) => {
        await updateApplicationStatus(id, "Approved");
        setSelectedApplication(prev =>
            prev ? { ...prev, status: "Approved" } : null
        );
    };

    const handleReject = async (id) => {
        await updateApplicationStatus(id, "Rejected");
        setSelectedApplication(prev =>
            prev ? { ...prev, status: "Rejected" } : null
        );
    };

    const handleRequestMoreInfo = async id => {
        const message = window.prompt("What information should the applicant provide?");
        if (!message?.trim()) return;
        await requestMoreInfo(id, message.trim());
        setSelectedApplication(prev => prev ? { ...prev, status: "More Info Required", infoRequest: message.trim() } : null);
    };

    const handleIntakeStatus = async (id, status) => {
        await updateIntakeRequestStatus(id, status);
    };

    const StatusBadge = ({ status }) => {
        const style = getStatusStyle(status);
        return (
            <span
                className="d-inline-flex align-items-center gap-1 px-3 py-1 rounded-pill"
                style={{
                    backgroundColor: style.bg,
                    color: style.color,
                    fontSize: "13px",
                    fontWeight: "500"
                }}
            >
                {status === "Pending" && <GoClock size={12} />}
                {status === "In Review" && <GoInfo size={12} />}
                {status === "Approved" && <GoCheck size={12} />}
                {status === "Rejected" && <GoX size={12} />}
                {status}
            </span>
        );
    };

    return (
        <Container
            className="py-4 px-4"
            style={{ minHeight: "100vh", fontFamily: "sans-serif" }}
        >
            {/* HEADER */}
            <Row className="align-items-center mb-4">
                <Col>
                    <h1 className="fw-bold mb-1" style={{ fontSize: "32px", color: "#1A1A1A", fontFamily: "serif" }}>
                        Applications
                    </h1>
                    <p className="text-muted mb-0" style={{ fontSize: "15px" }}>
                        Review and process adoption requests
                    </p>
                </Col>
            </Row>

            {/* STATISTICS CARDS */}
            <Row className="g-3 mb-4">
                <Col md={3}>
                    <Card border="0" className="h-100 shadow-sm" style={{ backgroundColor: "#F3EDE2", borderRadius: "16px" }}>
                        <Card.Body className="p-4">
                            <h2 className="fw-bold mb-1" style={{ fontSize: "28px", color: "#1A1A1A" }}>{total}</h2>
                            <span className="text-muted" style={{ fontSize: "14px" }}>Total</span>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card border="0" className="h-100 shadow-sm" style={{ backgroundColor: "#FEFCE8", borderRadius: "16px" }}>
                        <Card.Body className="p-4">
                            <h2 className="fw-bold mb-1" style={{ fontSize: "28px", color: "#A16207" }}>{pending}</h2>
                            <span className="text-muted" style={{ fontSize: "14px" }}>Pending</span>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card border="0" className="h-100 shadow-sm" style={{ backgroundColor: "#EFF6FF", borderRadius: "16px" }}>
                        <Card.Body className="p-4">
                            <h2 className="fw-bold mb-1" style={{ fontSize: "28px", color: "#1D4ED8" }}>{inReview}</h2>
                            <span className="text-muted" style={{ fontSize: "14px" }}>In Review</span>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card border="0" className="h-100 shadow-sm" style={{ backgroundColor: "#F0FDF4", borderRadius: "16px" }}>
                        <Card.Body className="p-4">
                            <h2 className="fw-bold mb-1" style={{ fontSize: "28px", color: "#15803D" }}>{approved}</h2>
                            <span className="text-muted" style={{ fontSize: "14px" }}>Approved</span>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Card border="0" className="shadow-sm mb-4" style={{ borderRadius: "16px", overflow: "hidden" }}>
                <Card.Header className="bg-white d-flex justify-content-between align-items-center py-3 px-4 border-bottom">
                    <div>
                        <h2 className="h5 fw-bold mb-1">Pet intake requests</h2>
                        <p className="text-muted mb-0" style={{ fontSize: "13px" }}>People who contacted the shelter about taking in a pet</p>
                    </div>
                    <span className="badge rounded-pill text-bg-warning">{intakeRequests.length} total</span>
                </Card.Header>
                {intakeRequests.length === 0 ? (
                    <div className="text-center text-muted p-4">No intake requests yet.</div>
                ) : (
                    <Table hover responsive className="mb-0 align-middle">
                        <thead className="bg-light text-muted" style={{ fontSize: "12px" }}>
                            <tr><th className="px-4 py-3">CONTACT</th><th>PET</th><th>DETAILS</th><th>SUBMITTED</th><th>STATUS</th><th className="text-end px-4">ACTIONS</th></tr>
                        </thead>
                        <tbody>
                            {intakeRequests.map(request => (
                                <tr key={request.id}>
                                    <td className="px-4"><div className="fw-medium">{request.contactName}</div><small className="text-muted">{request.email}<br />{request.phone}</small></td>
                                    <td><div className="fw-medium">{request.petName}</div><small className="text-muted">{request.species}{request.breed ? ` · ${request.breed}` : ""}</small></td>
                                    <td style={{ maxWidth: "260px" }}><small>{request.description}</small></td>
                                    <td><span style={{ fontSize: "13px" }}>{formatDate(request.submitted)}</span></td>
                                    <td><span className="badge rounded-pill text-bg-secondary">{request.status}</span></td>
                                    <td className="text-end px-4">
                                        {request.status === "Pending" ? <div className="d-flex justify-content-end gap-2"><Button size="sm" style={{ backgroundColor: "#10B981", border: "none", fontWeight: "500", borderRadius: "6px" }} onClick={() => handleIntakeStatus(request.id, "Approved")}>Approve</Button><Button size="sm" style={{ backgroundColor: "#EF4444", border: "none", fontWeight: "500", borderRadius: "6px" }} onClick={() => handleIntakeStatus(request.id, "Rejected")}>Reject</Button></div> : <span className="text-muted">Reviewed</span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                )}
            </Card>

            {/* CONTROLS (Search & Sort) */}
            <Row className="g-2 mb-3">
                <Col md={4}>
                    <InputGroup style={{ borderRadius: "10px", overflow: "hidden", border: "1px solid #E5E7EB" }}>
                        <InputGroup.Text className="bg-white border-0 text-muted">
                            <GoSearch />
                        </InputGroup.Text>
                        <Form.Control
                            type="text"
                            placeholder="Search applicant, pet, ID..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="border-0 shadow-none"
                        />
                    </InputGroup>
                </Col>
                <Col md={2}>
                    <Form.Select
                        value={sortOrder}
                        onChange={e => setSortOrder(e.target.value)}
                        style={{ borderRadius: "10px", border: "1px solid #E5E7EB", boxShadow: "none" }}
                    >
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                    </Form.Select>
                </Col>
                <Col md={3}>
                    <Form.Select
                        value={applicationType}
                        onChange={e => setApplicationType(e.target.value)}
                        style={{ borderRadius: "10px", border: "1px solid #E5E7EB", boxShadow: "none" }}
                        aria-label="Filter by application type"
                    >
                        {applicationTypes.map(type => <option key={type}>{type}</option>)}
                    </Form.Select>
                </Col>
            </Row>

            {/* FILTER TABS */}
            <div className="d-flex gap-2 border-bottom pb-0 mb-3" style={{ borderColor: "#E5E7EB" }}>
                {[
                    ["All", total],
                    ["Pending", pending],
                    ["In Review", inReview],
                    ["Approved", approved],
                    ["Rejected", rejected]
                ].map(([tab, count]) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className="btn d-flex align-items-center gap-2 pb-2 px-3 border-0 bg-transparent position-relative"
                        style={{
                            fontWeight: activeTab === tab ? "600" : "400",
                            color: activeTab === tab ? "#1A1A1A" : "#6B7280",
                            boxShadow: "none"
                        }}
                    >
                        {tab}
                        <span 
                            className="px-2 py-0.5 rounded-pill" 
                            style={{ 
                                backgroundColor: activeTab === tab ? "#E5E7EB" : "#F3F4F6", 
                                fontSize: "12px",
                                color: "#374151"
                            }}
                        >
                            {count}
                        </span>
                        {activeTab === tab && (
                            <div 
                                className="position-absolute bottom-0 start-0 w-100" 
                                style={{ height: "2px", backgroundColor: "#A0522D" }}
                            />
                        )}
                    </button>
                ))}
            </div>

            <Row className="g-3">
                {/* TABLE SECTION */}
                <Col lg={selectedApplication ? 8 : 12}>
                    <Card border="0" className="shadow-sm" style={{ borderRadius: "16px", overflow: "hidden" }}>
                        <Table hover responsive className="mb-0 align-middle">
                            <thead className="bg-light text-muted" style={{ fontSize: "12px", letterSpacing: "0.5px" }}>
                                <tr>
                                    <th className="px-4 py-3">ID</th>
                                    <th>PET</th>
                                    <th>APPLICANT</th>
                                    <th>SUBMITTED</th>
                                    <th>STATUS</th>
                                    <th className="text-end px-4">ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredApplications.map(application => {
                                    const pet = getPet(application.petId);
                                    const isSelected = selectedApplication?.id === application.id;

                                    return (
                                        <tr
                                            key={application.id}
                                            onClick={() => setSelectedApplication(application)}
                                            style={{
                                                cursor: "pointer",
                                                backgroundColor: isSelected ? "#FDF8F6" : "transparent"
                                            }}
                                        >
                                            <td className="px-4">
                                                <span className="text-muted" style={{ fontSize: "13px" }}>
                                                    {application.applicationId}
                                                </span>
                                                <small className="d-block"><span className="badge rounded-pill" style={applicationTypeStyle(application.applicationType)}>{application.applicationType || "Adoption"}</span></small>
                                            </td>
                                            <td>
                                                <div className="fw-medium text-dark">{pet?.name || "Unknown"}</div>
                                                <small className="text-muted">{pet?.species || "-"}</small>
                                            </td>
                                            <td>
                                                <div className="fw-medium text-dark">{application.applicantName}</div>
                                                <small className="text-muted">{application.applicantEmail}</small>
                                            </td>
                                            <td>
                                                <span style={{ fontSize: "13px", color: "#4B5563" }}>
                                                    {formatDate(application.submitted)}
                                                </span>
                                            </td>
                                            <td>
                                                <StatusBadge status={application.status} />
                                                {application.status === "Approved" && application.applicationType !== "Meet & Greet" && <small className={`d-block mt-1 ${application.paymentStatus === "Paid" ? "text-success" : "text-danger"}`}>
                                                    {application.paymentStatus === "Paid" ? `Fee paid ($${application.adoptionFee})` : `Fee unpaid ($${adoptionFee ?? "not configured"})`}
                                                </small>}
                                                {application.applicationType === "Meet & Greet" && <small className={`d-block mt-1 ${application.meetAndGreetPaymentStatus === "Paid" ? "text-success" : "text-danger"}`}>
                                                    {application.meetAndGreetPaymentStatus === "Paid" ? `M&G fee paid ($${application.meetAndGreetFee})` : `M&G fee unpaid ($${meetAndGreetFee ?? "not configured"})`}
                                                </small>}
                                            </td>
                                            <td className="text-end px-4" onClick={e => e.stopPropagation()}>
                                                {(application.status === "Pending" || application.status === "In Review") ? (
                                                    <div className="d-flex justify-content-end gap-2">
                                                        <Button
                                                            size="sm"
                                                            style={{ backgroundColor: "#10B981", border: "none", fontWeight: "500", borderRadius: "6px" }}
                                                            onClick={() => handleApprove(application.id)}
                                                        >
                                                            Approve
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            style={{ backgroundColor: "#EF4444", border: "none", fontWeight: "500", borderRadius: "6px" }}
                                                            onClick={() => handleReject(application.id)}
                                                        >
                                                            Reject
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <span className="text-muted">—</span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </Table>

                        {filteredApplications.length === 0 && (
                            <div className="text-center text-muted p-5">
                                No applications found.
                            </div>
                        )}
                    </Card>
                </Col>

                {/* DETAIL PANEL SIDEBAR */}
                {selectedApplication && (
                    <Col lg={4}>
                        <Card border="0" className="shadow-sm" style={{ borderRadius: "16px", overflow: "hidden" }}>
                            <Card.Header className="bg-white d-flex justify-content-between align-items-center py-3 px-4 border-bottom">
                                <span className="fw-bold" style={{ fontSize: "16px" }}>Application Detail</span>
                                <Button
                                    variant="link"
                                    className="text-dark text-decoration-none p-0 fs-5"
                                    onClick={() => setSelectedApplication(null)}
                                >
                                    ×
                                </Button>
                            </Card.Header>

                            <Card.Body className="p-4">
                                <div className="mb-4">
                                    <small className="text-muted d-block mb-2 fw-semibold" style={{ fontSize: "11px", letterSpacing: "0.5px" }}>STATUS</small>
                                    <StatusBadge status={selectedApplication.status} />
                                    {selectedApplication.infoRequest && <div className="alert alert-warning py-2 mt-3 mb-0"><strong>Requested:</strong> {selectedApplication.infoRequest}</div>}
                                    {selectedApplication.infoResponse && <div className="alert alert-success py-2 mt-2 mb-0"><strong>Applicant response:</strong> {selectedApplication.infoResponse}</div>}
                                </div>

                                <div className="mb-4">
                                    <small className="text-muted d-block mb-2 fw-semibold" style={{ fontSize: "11px", letterSpacing: "0.5px" }}>PET REQUESTED</small>
                                    <Card bg="light" border="0" style={{ borderRadius: "12px" }}>
                                        <Card.Body className="p-3">
                                            <div className="d-flex align-items-center gap-3">
                                                <div
                                                    className="rounded d-flex align-items-center justify-content-center"
                                                    style={{ width: 40, height: 40, backgroundColor: "#F0DFD3", color: "#A0522D" }}
                                                >
                                                    🐾
                                                </div>
                                                <div>
                                                    <div className="fw-medium">
                                                        {getPet(selectedApplication.petId)?.name}
                                                    </div>
                                                    <small className="text-muted">
                                                        {getPet(selectedApplication.petId)?.species} {" · ID #"} {selectedApplication.petId}
                                                    </small>
                                                </div>
                                            </div>
                                        </Card.Body>
                                    </Card>
                                </div>

                                <div className="mb-4">
                                    <small className="text-muted d-block mb-2 fw-semibold" style={{ fontSize: "11px", letterSpacing: "0.5px" }}>APPLICANT</small>
                                    <div className="d-flex align-items-center gap-3">
                                        <div
                                            className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                                            style={{ width: 40, height: 40, backgroundColor: "#F2D6CB", color: "#7A3315", fontSize: "13px" }}
                                        >
                                            {selectedApplication.applicantName.split(" ").map(w => w[0]).slice(0, 2).join("")}
                                        </div>
                                        <div>
                                            <div className="fw-medium">{selectedApplication.applicantName}</div>
                                            <small className="text-muted">{selectedApplication.applicantEmail}</small>
                                        </div>
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <small className="text-muted d-block mb-2 fw-semibold" style={{ fontSize: "11px", letterSpacing: "0.5px" }}>TIMELINE</small>
                                    <div className="d-flex justify-content-between mb-2" style={{ fontSize: "14px" }}>
                                        <span className="text-muted">Submitted</span>
                                        <span className="fw-medium">{formatDate(selectedApplication.submitted)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between" style={{ fontSize: "14px" }}>
                                        <span className="text-muted">Reference</span>
                                        <span className="fw-medium">{selectedApplication.applicationId}</span>
                                    </div>
                                    <div className="d-flex justify-content-between" style={{ fontSize: "14px" }}>
                                        <span className="text-muted">Type</span>
                                        <span className="badge rounded-pill" style={applicationTypeStyle(selectedApplication.applicationType)}>{selectedApplication.applicationType || "Adoption"}</span>
                                    </div>
                                    {selectedApplication.meetAndGreetDate && <div className="d-flex justify-content-between" style={{ fontSize: "14px" }}>
                                        <span className="text-muted">Meet &amp; Greet date</span>
                                        <span className="fw-medium">{formatDate(selectedApplication.meetAndGreetDate)}</span>
                                    </div>}
                                </div>

                                {(selectedApplication.status === "Pending" || selectedApplication.status === "In Review" || selectedApplication.status === "More Info Required") && (
                                    <>
                                        <Row className="g-2 mb-2">
                                            <Col>
                                                <Button
                                                    className="w-100"
                                                    style={{ backgroundColor: "#10B981", border: "none", fontWeight: "500", borderRadius: "10px" }}
                                                    onClick={() => handleApprove(selectedApplication.id)}
                                                >
                                                    Approve
                                                </Button>
                                            </Col>
                                            <Col>
                                                <Button
                                                    className="w-100"
                                                    style={{ backgroundColor: "#EF4444", border: "none", fontWeight: "500", borderRadius: "10px" }}
                                                    onClick={() => handleReject(selectedApplication.id)}
                                                >
                                                    Reject
                                                </Button>
                                            </Col>
                                        </Row>
                                        <Button
                                            variant="light"
                                            className="w-100 border-0"
                                            style={{ backgroundColor: "#F3EDE2", color: "#374151", fontWeight: "500", borderRadius: "10px" }}
                                            onClick={() => handleRequestMoreInfo(selectedApplication.id)}
                                        >
                                            Request More Info
                                        </Button>
                                    </>
                                )}
                            </Card.Body>
                        </Card>
                    </Col>
                )}
            </Row>
        </Container>
    );
}

function Applications() {
    const { currentAccount } = usePetAdoption();

    if (currentAccount?.role === "customer") {
        return <CustomerApplicationReview />;
    }

    return <ApplicationReview />;
}

export default Applications;