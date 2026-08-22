import { useState } from "react";
import { Alert, Button, Card, Col, Container, Form, Row } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { usePetAdoption } from "../hooks/usePetAdoption";

function AuthPage({ mode }) {
    const navigate = useNavigate();
    const { login, signup } = usePetAdoption();
    const isSignup = mode === "signup";
    const [form, setForm] = useState(
        { 
            name: "", 
            email: "", 
            password: "" 
        });
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const updateField = event => setForm({ ...form, [event.target.name]: event.target.value });

    const handleSubmit = async event => {
        event.preventDefault();
        setError("");
        setIsSubmitting(true);
        const result = isSignup ? await signup(form) : await login(form.email, form.password);
        setIsSubmitting(false);
        if (result.success) navigate("/home");
        else setError(result.error);
    };

    return (
        <Container className="py-5">
            <Row className="justify-content-center">
                <Col xs={12} md={8} lg={5}>
                    <Card className="border-0 shadow-sm">
                        <Card.Body className="p-4 p-md-5">
                            <div className="text-center mb-4">
                                <h1 className="h3 mb-2">{isSignup ? "Join PawPath" : "Welcome to PawPath"}</h1>
                                <p className="text-muted mb-0">{isSignup ? "Create an account to find your new companion." : "Sign in to manage your adoption journey."}</p>
                            </div>
                            <div className="d-flex border-bottom mb-4">
                                <Link to="/login" className={`btn btn-link flex-grow-1 text-decoration-none ${!isSignup ? "fw-bold text-dark border-bottom border-dark" : "text-muted"}`}>Log in</Link>
                                <Link to="/signup" className={`btn btn-link flex-grow-1 text-decoration-none ${isSignup ? "fw-bold text-dark border-bottom border-dark" : "text-muted"}`}>Sign up</Link>
                            </div>
                            {error && <Alert variant="danger">{error}</Alert>}
                            <Form onSubmit={handleSubmit}>
                                {isSignup && <Form.Group className="mb-3"><Form.Label>Full name</Form.Label><Form.Control name="name" value={form.name} onChange={updateField} required /></Form.Group>}
                                <Form.Group className="mb-3"><Form.Label>Email address</Form.Label><Form.Control name="email" type="email" value={form.email} onChange={updateField} required /></Form.Group>
                                <Form.Group className="mb-4"><Form.Label>Password</Form.Label><Form.Control name="password" type="password" minLength={6} value={form.password} onChange={updateField} required /></Form.Group>
                                <Button variant="dark" type="submit" className="w-100" disabled={isSubmitting}>{isSubmitting ? "Please wait..." : isSignup ? "Create account" : "Log in"}</Button>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}

export default AuthPage;