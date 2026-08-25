import { useState } from "react";
import { Alert, Button, Card, Container, Form } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { usePetAdoption } from "../src/hooks/usePetAdoption";

function AuthPageModified({ mode = "signup" }) {
    const navigate = useNavigate();
    const { login, signup } = usePetAdoption();
    const isSignup = mode === "signup";
    const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const updateField = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));

    const handleSubmit = async event => {
        event.preventDefault();
        setError("");
        if (isSignup && form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }
        setIsSubmitting(true);
        const result = isSignup ? await signup(form) : await login(form.email, form.password);
        setIsSubmitting(false);
        if (result.success) navigate("/home");
        else setError(result.error);
    };

    return (
        <Container className="py-5" style={{ maxWidth: "520px" }}>
            <Card><Card.Body>
                <h1 className="h3 mb-4">{isSignup ? "Create account" : "Log in"}</h1>
                {error && <Alert variant="danger">{error}</Alert>}
                <Form onSubmit={handleSubmit}>
                    {isSignup && <Form.Group className="mb-3"><Form.Label>Name</Form.Label><Form.Control name="name" value={form.name} onChange={updateField} required /></Form.Group>}
                    <Form.Group className="mb-3"><Form.Label>Email</Form.Label><Form.Control name="email" type="email" value={form.email} onChange={updateField} required /></Form.Group>
                    <Form.Group className="mb-3"><Form.Label>Password</Form.Label><Form.Control name="password" type="password" minLength={6} value={form.password} onChange={updateField} required /></Form.Group>
                    {isSignup && <Form.Group className="mb-3"><Form.Label>Confirm password</Form.Label><Form.Control name="confirmPassword" type="password" value={form.confirmPassword} onChange={updateField} required /></Form.Group>}
                    <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Please wait..." : "Submit"}</Button>
                </Form>
            </Card.Body></Card>
        </Container>
    );
}

export default AuthPageModified;
