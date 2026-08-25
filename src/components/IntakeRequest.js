import { useState } from "react";
import { Alert, Button, Card, Col, Container, Form, Row } from "react-bootstrap";
import { usePetAdoption } from "../hooks/usePetAdoption";

const initialForm = {
    contactName: "",
    email: "",
    phone: "",
    petName: "",
    species: "Dog",
    breed: "",
    ageMonths: "",
    description: ""
};

export default function IntakeRequest() {
    const { createIntakeRequest } = usePetAdoption();
    const [form, setForm] = useState(initialForm);
    const [submitted, setSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    const updateField = event => {
        setForm(current => ({ ...current, [event.target.name]: event.target.value }));
    };

    const handleSubmit = async event => {
        event.preventDefault();
        setIsSubmitting(true);
        setError("");
        const result = await createIntakeRequest({
            ...form,
            ageMonths: form.ageMonths ? Number(form.ageMonths) : null
        });
        setIsSubmitting(false);
        if (result.success) {
            setForm(initialForm);
            setSubmitted(true);
        } else {
            setError(result.error);
        }
    };

    return (
        <Container className="py-5" style={{ maxWidth: "1100px" }}>
            <div className="mb-4">
                <h1 className="h2 fw-bold">Contact us about taking in a pet</h1>
                <p className="text-muted mb-0">Tell our team about the pet and we will contact you to discuss next steps.</p>
            </div>
            {submitted && <Alert variant="success" dismissible onClose={() => setSubmitted(false)}>
                Thanks. Your intake request was sent to the shelter team.
            </Alert>}
            {error && <Alert variant="danger">{error}</Alert>}
            <Row className="g-4 align-items-start">
                <Col lg={8}>
                    <Card className="border-0 shadow-sm">
                        <Card.Body className="p-4">
                    <Form onSubmit={handleSubmit}>
                        <h2 className="h5 mb-3">Your contact details</h2>
                        <Row className="g-3 mb-4">
                            <Col md={6}><Form.Group><Form.Label>Name</Form.Label><Form.Control name="contactName" value={form.contactName} onChange={updateField} required /></Form.Group></Col>
                            <Col md={6}><Form.Group><Form.Label>Email</Form.Label><Form.Control type="email" name="email" value={form.email} onChange={updateField} required /></Form.Group></Col>
                            <Col md={6}><Form.Group><Form.Label>Phone</Form.Label><Form.Control type="tel" name="phone" value={form.phone} onChange={updateField} required /></Form.Group></Col>
                        </Row>
                        <h2 className="h5 mb-3">Pet details</h2>
                        <Row className="g-3">
                            <Col md={6}><Form.Group><Form.Label>Pet name</Form.Label><Form.Control name="petName" value={form.petName} onChange={updateField} required /></Form.Group></Col>
                            <Col md={6}><Form.Group><Form.Label>Species</Form.Label><Form.Select name="species" value={form.species} onChange={updateField}><option>Dog</option><option>Cat</option><option>Rabbit</option><option>Bird</option><option>Other</option></Form.Select></Form.Group></Col>
                            <Col md={6}><Form.Group><Form.Label>Breed <span className="text-muted fw-normal">(optional)</span></Form.Label><Form.Control name="breed" value={form.breed} onChange={updateField} placeholder="Leave blank if unknown" /><Form.Text className="text-muted"></Form.Text></Form.Group></Col>
                            <Col md={6}><Form.Group><Form.Label>Approximate age (months) <span className="text-muted fw-normal">(optional)</span></Form.Label><Form.Control type="number" min="0" name="ageMonths" value={form.ageMonths} onChange={updateField} placeholder="Leave blank if unknown" /><Form.Text className="text-muted"></Form.Text></Form.Group></Col>
                            <Col xs={12}><Form.Group><Form.Label>Tell us about the pet and why intake is needed</Form.Label><Form.Control as="textarea" rows={4} name="description" value={form.description} onChange={updateField} required /></Form.Group></Col>
                        </Row>
                        <Button className="mt-4" variant="dark" type="submit" disabled={isSubmitting}>{isSubmitting ? "Sending..." : "Send intake request"}</Button>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
                <Col lg={4}>
                    <Card className="border-0 bg-light">
                        <Card.Body className="p-4">
                            <h2 className="h5 fw-bold">Need help first?</h2>
                            <p className="text-muted small">You can contact our intake team directly if you have questions or need help completing this form.</p>
                            <a href="mailto:hello@pawpath.com" className="d-block text-dark mb-2">hello@pawpath.com</a>
                            <a href="tel:+15125550182" className="d-block text-dark">(512) 555-0182</a>
                            <small className="text-muted d-block mt-3">Please include your name and the pet's location when contacting us.</small>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}
