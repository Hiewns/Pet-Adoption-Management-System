import React from 'react'
import { Col, Container, Row } from 'react-bootstrap'

function Footer() {
    return (
        <footer className="bg-light text-dark pb-3">
            <hr className="mt-0 mb-3" />

            <Container>
                <Row className="align-items-start g-4">
                    <Col md={5}>
                        <h5>PawPath</h5>
                        <p className="mb-0">
                            Helping pets find their forever homes.
                        </p>
                    </Col>

                    <Col md={3}>
                        <h6>Contact</h6>
                        <a href="mailto:hello@pawpath.com" className="d-block text-dark">hello@pawpath.com</a>
                        <a href="tel:+15125550182" className="text-dark">(512) 555-0182</a>
                    </Col>

                    <Col md={4} className="text-md-end">
                        <p className="mb-1">Pet Adoption Management System</p>
                        <small>© 2026 PawPath. All rights reserved.</small>
                    </Col>
                </Row>
            </Container>
        </footer>
    )
}

export default Footer
