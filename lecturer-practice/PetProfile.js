import { useState } from "react";
import { Alert, Button, Card, Col, Container, Form, Row, Badge } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";
import { usePetAdoption } from "../src/hooks/usePetAdoption";

function formatAge(ageMonths) {
    if (ageMonths === undefined || ageMonths === null) return "Age not listed";
    const years = Math.floor(ageMonths / 12);
    const months = ageMonths % 12;
    if (years === 0) return `${months} month${months === 1 ? "" : "s"}`;
    return `${years} year${years === 1 ? "" : "s"}${months ? ` ${months} month${months === 1 ? "" : "s"}` : ""}`;
}

function PetProfile() {
    const { petId } = useParams();
    const navigate = useNavigate();
    const { pets, applications, currentAccount, createApplication } = usePetAdoption();
    const [showApplicationForm, setShowApplicationForm] = useState(false);
    const [applicationType, setApplicationType] = useState("Adoption");
    const [meetAndGreetDate, setMeetAndGreetDate] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const pet = pets.find(item => String(item.id) === petId);
    const bookedMeetAndGreetDates = applications
        .filter(application =>
            String(application.petId) === petId &&
            application.applicationType === "Meet & Greet" &&
            application.status !== "Rejected" &&
            application.meetAndGreetDate
        )
        .map(application => application.meetAndGreetDate);

    const handleApplicationSubmit = async event => {
        event.preventDefault();
        setError("");

        if (applicationType === "Meet & Greet" && bookedMeetAndGreetDates.includes(meetAndGreetDate)) {
            setError("This date has already been requested. Please choose another date.");
            return;
        }

        setIsSubmitting(true);
        const result = await createApplication({
            applicationId: `APP-${Date.now().toString().slice(-6)}`,
            petId: Number(pet.id),
            applicantName: currentAccount.name,
            applicantEmail: currentAccount.email,
            submitted: new Date().toISOString().slice(0, 10),
            applicationType,
            meetAndGreetDate: applicationType === "Meet & Greet" ? meetAndGreetDate : null,
            status: "Pending"
        });
        setIsSubmitting(false);
        if (result.success) {
            setSubmitted(true);
            setShowApplicationForm(false);
        } else {
            setError(result.error);
        }
    };

    if (!pet) {
        return (
            <Container className="py-5 text-center">
                <h1 className="h3">Pet profile not found</h1>
                <p className="text-muted">This pet may have been removed from the database.</p>
                <Button variant="dark" onClick={() => navigate("/pets")}>Back to pets</Button>
            </Container>
        );
    }

    return (
        <Container className="py-5">
            <Link to="/pets" className="text-dark text-decoration-none">&larr; Back to pets</Link>
            <Row className="g-4 mt-2 align-items-start">
                <Col md={6} lg={5}>
                    <Card className="border-0 shadow-sm overflow-hidden">
                        <Card.Img variant="top" src={pet.image || "https://via.placeholder.com/600"} alt={pet.name} style={{ height: "420px", objectFit: "cover" }} />
                    </Card>
                </Col>
                <Col md={6} lg={7}>
                    <div className="d-flex justify-content-between align-items-start gap-3">
                        <div>
                            <p className="text-muted mb-1">{pet.species} &bull; {pet.breed}</p>
                            <h1 className="display-5 fw-bold mb-2">{pet.name}</h1>
                        </div>
                        <Badge bg={pet.status === "Available" ? "success" : "secondary"} className="px-3 py-2">{pet.status}</Badge>
                    </div>
                    <p className="lead text-muted mt-3">{pet.description || `${pet.name} is looking for a loving home.`}</p>
                    <Row className="g-3 my-4">
                        <Col xs={6}><Card className="border-0 bg-light"><Card.Body><small className="text-muted d-block">Age</small><strong>{formatAge(pet.ageMonths)}</strong></Card.Body></Card></Col>
                        <Col xs={6}><Card className="border-0 bg-light"><Card.Body><small className="text-muted d-block">Gender</small><strong>{pet.gender || "Not listed"}</strong></Card.Body></Card></Col>
                        <Col xs={6}><Card className="border-0 bg-light"><Card.Body><small className="text-muted d-block">Color</small><strong>{pet.color || "Not listed"}</strong></Card.Body></Card></Col>
                        <Col xs={6}><Card className="border-0 bg-light"><Card.Body><small className="text-muted d-block">Pet ID</small><strong>#{pet.id}</strong></Card.Body></Card></Col>
                    </Row>
                    <Button variant="dark" disabled={pet.status !== "Available" || !currentAccount || submitted} onClick={() => { setApplicationType("Adoption"); setShowApplicationForm(true); }}>
                        {submitted ? "Application submitted" : pet.status === "Available" ? "Apply to adopt" : "Currently unavailable"}
                    </Button>
                    <Button variant="outline-dark" className="ms-2" disabled={pet.status !== "Available" || !currentAccount || submitted} onClick={() => { setApplicationType("Meet & Greet"); setShowApplicationForm(true); }}>
                        Request Meet & Greet
                    </Button>
                    {!currentAccount && pet.status === "Available" && <p className="text-muted small mt-2 mb-0">Please log in to apply.</p>}
                    {error && <Alert variant="danger" className="mt-3">{error}</Alert>}
                    {showApplicationForm && <Card className="border-0 bg-light mt-4"><Card.Body>
                        <h2 className="h5">{applicationType} for {pet.name}</h2>
                        <p className="text-muted small">Submitting as {currentAccount.email}</p>
                        <Form onSubmit={handleApplicationSubmit}>
                            {applicationType === "Meet & Greet" && <Form.Group className="mb-3">
                                <Form.Label>Preferred date</Form.Label>
                                <Form.Control type="date" min={new Date().toISOString().slice(0, 10)} value={meetAndGreetDate} onChange={event => setMeetAndGreetDate(event.target.value)} required />
                                {bookedMeetAndGreetDates.length > 0 && <Form.Text className="text-muted">Already requested dates: {bookedMeetAndGreetDates.join(", ")}. Please choose another date.</Form.Text>}
                            </Form.Group>}
                            <Button variant="dark" type="submit" disabled={isSubmitting}>{isSubmitting ? "Submitting..." : "Confirm application"}</Button>
                            <Button variant="link" type="button" className="text-dark" onClick={() => setShowApplicationForm(false)}>Cancel</Button>
                        </Form>
                    </Card.Body></Card>}
                </Col>
            </Row>
        </Container>
    );
}

export default PetProfile;
