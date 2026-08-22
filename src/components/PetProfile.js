import { Button, Card, Col, Container, Row, Badge } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";
import { usePetAdoption } from "../hooks/usePetAdoption";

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
    const { pets } = usePetAdoption();
    const pet = pets.find(item => String(item.id) === petId);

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
                    <Button variant="dark" disabled={pet.status !== "Available"} onClick={() => navigate("/applications")}>
                        {pet.status === "Available" ? "Start adoption application" : "Currently unavailable"}
                    </Button>
                </Col>
            </Row>
        </Container>
    );
}

export default PetProfile;