import { useState } from "react";
import { Alert, Button, Card, Container, Form } from "react-bootstrap";
import { usePetAdoption } from "../src/hooks/usePetAdoption";

const initialForm = { contactName: "", email: "", phone: "", petName: "", species: "Dog", description: "" };

function IntakeRequestModified() {
    const { createIntakeRequest } = usePetAdoption();
    const [form, setForm] = useState(initialForm);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const updateField = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));

    const handleSubmit = async event => {
        event.preventDefault();
        setError("");
        if (!/^\+?[0-9\s()-]{7,}$/.test(form.phone.trim())) {
            setError("Please enter a valid phone number.");
            return;
        }
        const result = await createIntakeRequest(form);
        if (result.success) {
            setForm(initialForm);
            setMessage("Your intake request was sent.");
        } else {
            setError(result.error);
        }
    };

    return (
        <Container className="py-5" style={{ maxWidth: "720px" }}>
            <Card><Card.Body>
                <h1 className="h3">Pet intake request</h1>
                {message && <Alert variant="success">{message}</Alert>}
                {error && <Alert variant="danger">{error}</Alert>}
                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3"><Form.Label>Contact name</Form.Label><Form.Control name="contactName" value={form.contactName} onChange={updateField} required /></Form.Group>
                    <Form.Group className="mb-3"><Form.Label>Email</Form.Label><Form.Control name="email" type="email" value={form.email} onChange={updateField} required /></Form.Group>
                    <Form.Group className="mb-3"><Form.Label>Phone</Form.Label><Form.Control name="phone" type="tel" value={form.phone} onChange={updateField} required /></Form.Group>
                    <Form.Group className="mb-3"><Form.Label>Pet name</Form.Label><Form.Control name="petName" value={form.petName} onChange={updateField} required /></Form.Group>
                    <Form.Group className="mb-3"><Form.Label>Description</Form.Label><Form.Control name="description" as="textarea" rows={4} value={form.description} onChange={updateField} required /></Form.Group>
                    <Button type="submit">Send request</Button>
                </Form>
            </Card.Body></Card>
        </Container>
    );
}

export default IntakeRequestModified;
