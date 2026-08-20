import React from 'react'
import { Card, Container, Nav, Navbar, Row } from 'react-bootstrap'

function Header() {
  return (
    <div>
      <Container fluid>
            <Row>
                <Navbar bg="light" variant="light" expand="lg">
                    <Container>
                        <Navbar.Brand href="/" className="d-flex align-items-center">
                            <Card className="d-inline-block" style={{borderRadius:'15px', borderWidth:'3px'}}>
                                <img
                                    src="/images/logo.png"
                                    alt="Pet Adoption"
                                    width="50"
                                    height="40"
                                />
                            </Card>

                            <span className="ms-2">PawPath</span>
                        </Navbar.Brand>

                        <Navbar.Toggle aria-controls="main-navbar" />

                        <Navbar.Collapse id="main-navbar">
                            <Nav className="ms-auto">
                                <Nav.Link href="/">Dashboard</Nav.Link>
                                <Nav.Link href="/pets">Pets</Nav.Link>
                                <Nav.Link href="/appilication">Application</Nav.Link>
                                <Nav.Link href="/shelters">Shelters</Nav.Link>
                                <Nav.Link href="/reports">Reports</Nav.Link>
                            </Nav>
                        </Navbar.Collapse>
                    </Container>
                </Navbar>
                <hr />
            </Row>
        </Container>
    </div>
  )
}

export default Header
