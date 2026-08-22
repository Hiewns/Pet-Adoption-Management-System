import React, { useMemo, useState } from 'react'
import { Button, Card, Col, Container, Form, Row, Badge } from 'react-bootstrap'
import { GoSearch, GoHeart } from 'react-icons/go'
import { useNavigate, Link } from 'react-router-dom'
import { usePetAdoption } from '../hooks/usePetAdoption'

function Home() {
    const [searchTerm, setSearchTerm] = useState('')
    const navigate = useNavigate()
    const { pets } = usePetAdoption()
    const availablePets = useMemo(() => (pets || []).filter(pet => pet.status === 'Available'), [pets])

    const handleSearch = (e) => {
        e.preventDefault()
        navigate(`/pets?search=${encodeURIComponent(searchTerm.trim())}`)
    }

    const featuredPets = useMemo(() => availablePets
        .sort((firstPet, secondPet) => firstPet.ageMonths - secondPet.ageMonths)
        .slice(0, 3), [availablePets])

    const formatAge = ageMonths => {
        const years = Math.floor(ageMonths / 12)
        const months = ageMonths % 12
        if (years === 0) return `${months} mo${months === 1 ? '' : 's'}`
        return `${years} yr${years === 1 ? '' : 's'}${months ? ` ${months} mo` : ''}`
    }

    return (
        <div style={{ backgroundColor: '#FAF7F2', minHeight: '100vh', fontFamily: 'sans-serif' }}>
            <Container className="pt-4 pb-5">
                {/* Top Badge */}
                <Row className="mb-3">
                    <Col>
                        <span style={{
                            backgroundColor: '#F2D6CB',
                            color: '#7A3315',
                            padding: '6px 16px',
                            borderRadius: '20px',
                            fontSize: '14px',
                            fontWeight: '500',
                            display: 'inline-block'
                        }}>
                            ● {availablePets.length} pets available for adoption today
                        </span>
                    </Col>
                </Row>

                {/* Hero Section */}
                <Row className="align-items-center mb-5">
                    <Col lg={7}>
                        <h1 style={{ fontSize: '64px', fontWeight: 'bold', color: '#1A1A1A', lineHeight: '1.1', marginBottom: '20px' }}>
                            Every pet deserves <br />
                            <span style={{ color: '#A0522D', fontStyle: 'italic', fontFamily: 'serif' }}>a loving home.</span>
                        </h1>
                        <p style={{ color: '#666', fontSize: '16px', maxWidth: '520px', marginBottom: '30px' }}>
                            Manage shelter operations, track adoption applications, and connect animals with their perfect families — all from one place.
                        </p>

                        {/* Search Bar Form */}
                        <Form onSubmit={handleSearch} className="d-flex align-items-center gap-2" style={{ maxWidth: '520px' }}>
                            <div className="position-relative flex-grow-1">
                                <GoSearch className="position-absolute top-50 translate-middle-y ms-3 text-muted" />
                                <Form.Control
                                    type="text"
                                    placeholder="Search by name, breed, or ID..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{
                                        borderRadius: '12px',
                                        padding: '12px 12px 12px 40px',
                                        border: '1px solid #E0DCD5',
                                        backgroundColor: '#FFFFFF',
                                        boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                                    }}
                                />
                            </div>
                            <Button
                                type="submit"
                                style={{
                                    borderRadius: '12px',
                                    backgroundColor: '#A0522D',
                                    border: 'none',
                                    padding: '12px 24px',
                                    fontWeight: '500',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                Search &rarr;
                            </Button>
                        </Form>
                        {/* --- ADDED SECTION: Featured Pets Preview & View All Link --- */}
                        <hr className="my-5 text-muted" />
                        {/* Quick Stats Counter Row */}
                        <Row className="mt-5 text-center text-lg-start" style={{ maxWidth: '480px' }}>

                            <Col xs={4}>
                                <h3 style={{ fontWeight: 'bold', marginBottom: '0', color: '#1A1A1A' }}>8</h3>
                                <small style={{ color: '#777' }}>In care</small>
                            </Col>
                            <Col xs={4}>
                                <h3 style={{ fontWeight: 'bold', marginBottom: '0', color: '#1A1A1A' }}>23</h3>
                                <small style={{ color: '#777' }}>Adopted this month</small>
                            </Col>
                            <Col xs={4}>
                                <h3 style={{ fontWeight: 'bold', marginBottom: '0', color: '#1A1A1A' }}>6</h3>
                                <small style={{ color: '#777' }}>Awaiting review</small>
                            </Col>
                        </Row>
                    </Col>

                    {/* Right Images Collage */}
                    <Col lg={5} className="mt-4 mt-lg-0">
                        <div className="d-flex gap-3 justify-content-center justify-content-lg-end align-items-center">
                            <div style={{ width: '220px', height: '360px', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
                                <img src="https://images.unsplash.com/photo-1543466835-00a7907e9de1" alt="Dog" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                            <div className="d-flex flex-column gap-3">
                                <div style={{ width: '160px', height: '170px', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 6px 16px rgba(0,0,0,0.06)' }}>
                                    <img src="https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba" alt="Cat" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                                <div style={{ width: '160px', height: '170px', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 6px 16px rgba(0,0,0,0.06)' }}>
                                    <img src="https://images.unsplash.com/photo-1537151608828-ea2b11777ee8" alt="Puppy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                            </div>
                        </div>
                    </Col>
                </Row>

            </Container>

            {/* Bottom Full-Width Stats Banner */}
            <div style={{ backgroundColor: '#A0522D', color: '#FFFFFF', padding: '30px 0'}}>
                <Container>
                    <Row className="text-center text-md-start align-items-center gy-3">
                        <Col md={3} sm={6}>
                            <div className="d-flex flex-column">
                                <h4 style={{ fontWeight: 'bold', marginBottom: '2px' }}>1,284</h4>
                                <span style={{ fontSize: '14px', opacity: 0.9 }}>Animals Helped</span>
                                <small style={{ fontSize: '12px', opacity: 0.75 }}>+12 this week</small>
                            </div>
                        </Col>
                        <Col md={3} sm={6}>
                            <div className="d-flex flex-column">
                                <h4 style={{ fontWeight: 'bold', marginBottom: '2px' }}>891</h4>
                                <span style={{ fontSize: '14px', opacity: 0.9 }}>Successful Adoptions</span>
                                <small style={{ fontSize: '12px', opacity: 0.75 }}>+23 this month</small>
                            </div>
                        </Col>
                        <Col md={3} sm={6}>
                            <div className="d-flex flex-column">
                                <h4 style={{ fontWeight: 'bold', marginBottom: '2px' }}>14</h4>
                                <span style={{ fontSize: '14px', opacity: 0.9 }}>Partner Shelters</span>
                                <small style={{ fontSize: '12px', opacity: 0.75 }}>Across 3 cities</small>
                            </div>
                        </Col>
                        <Col md={3} sm={6}>
                            <div className="d-flex flex-column">
                                <h4 style={{ fontWeight: 'bold', marginBottom: '2px' }}>94%</h4>
                                <span style={{ fontSize: '14px', opacity: 0.9 }}>Adoption Rate</span>
                                <small style={{ fontSize: '12px', opacity: 0.75 }}>Above national avg</small>
                            </div>
                        </Col>
                    </Row>


                </Container>
            </div>

            <Container style={{ marginTop: '50px', marginBottom: '10px' }}>
                <div className="text-center mb-4">
                    <Link
                        to="/pets"
                        style={{ color: '#A0522D', fontWeight: '600', textDecoration: 'none', fontSize: '16px' }}
                    >
                        View all {availablePets.length} available pets &rarr;
                    </Link>
                </div>

                <Row xs={1} md={3} className="g-4" >
                    {featuredPets.map(pet => (
                        <Col key={pet.id}>
                            <Card className="h-100 shadow-sm" style={{ borderRadius: '15px', border: 'none' }}>
                                <div className="position-relative">
                                    <Card.Img
                                        variant="top"
                                        src={pet.image}
                                        style={{ height: '220px', objectFit: 'cover', borderTopLeftRadius: '15px', borderTopRightRadius: '15px' }}
                                    />
                                    <Badge
                                        bg="success"
                                        className="position-absolute top-0 start-0 m-3 px-3 py-2"
                                        style={{ borderRadius: '10px' }}
                                    >
                                        {pet.status}
                                    </Badge>
                                    <Button
                                        variant="light"
                                        className="position-absolute top-0 end-0 m-3 rounded-circle p-2 d-flex align-items-center justify-content-center shadow-sm"
                                        style={{ width: '35px', height: '35px' }}
                                    >
                                        <GoHeart />
                                    </Button>
                                </div>
                                <Card.Body className="d-flex flex-column">
                                    <div className="d-flex justify-content-between align-items-center mb-1">
                                        <Card.Title className="fw-bold mb-0">{pet.name}</Card.Title>
                                        <span className="text-muted small">{pet.gender}</span>
                                    </div>
                                    <Card.Text className="text-muted small mb-2">{pet.breed}</Card.Text>
                                    <Card.Text className="text-muted small mb-3">
                                        📅 {formatAge(pet.ageMonths)} &nbsp;&bull;&nbsp; 📍 {pet.shelter || 'North Shelter'}
                                    </Card.Text>
                                    <Button
                                        variant="light"
                                        className="mt-auto w-100 fw-semibold"
                                        style={{ backgroundColor: '#f5f0eb', borderRadius: '10px' }}
                                        onClick={() => navigate(`/pets/${pet.id}`)}
                                    >
                                        View Profile
                                    </Button>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
            </Container>
        </div>
    )
}

export default Home