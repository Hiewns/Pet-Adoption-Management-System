import React from 'react'
import { Col, Container, Row } from 'react-bootstrap'

function Footer() {
    return (
        <footer className="bg-light text-dark pb-3">
            <hr className="mt-0 mb-3" />

            <Container>
                <Row className="align-items-center">
                    <Col>
                        <h5>PawPath</h5>
                        <p className="mb-0">
                            Helping pets find their forever homes.
                        </p>
                    </Col>

                    <Col className="text-end">
                        <p className="mb-1">Pet Adoption Management System</p>
                        <small>© 2026 PawPath. All rights reserved.</small>
                    </Col>
                </Row>
            </Container>
        </footer>
    )
}

export default Footer
