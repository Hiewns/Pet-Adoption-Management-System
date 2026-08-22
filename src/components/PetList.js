import React, { useEffect, useMemo, useState } from 'react'
import { Card, Col, Container, Row, Button, Badge } from 'react-bootstrap'
import { usePetAdoption } from '../hooks/usePetAdoption'
import { GoHeart } from 'react-icons/go'
import { useSearchParams } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'

function PetList() {
    const { pets } = usePetAdoption()
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const [petList, setPetList] = useState(pets || [])
    const [searchText, setSearchText] = useState(() => searchParams.get('search') || '')
    const [selectedCategory, setSelectedCategory] = useState('All Pets')

    useEffect(() => {
        setPetList(pets || [])
    }, [pets])

    useEffect(() => {
        setSearchText(searchParams.get('search') || '')
    }, [searchParams])

    const categories = ['All Pets', 'Dogs', 'Cats', 'Rabbits']

    const filteredPets = useMemo(() => {
        const query = searchText.trim().toLowerCase()

        return petList.filter(pet => {
            const matchesCategory = 
                selectedCategory === 'All Pets' || 
                pet.species?.toLowerCase() === selectedCategory.toLowerCase().slice(0, -1) // e.g., "Dogs" -> "dog"

            const matchesSearch = !query || [pet.name, pet.species, pet.breed, pet.color, pet.description, pet.age]
                .filter(Boolean)
                .some(value => String(value).toLowerCase().includes(query))

            return matchesSearch && matchesCategory
        })
    }, [petList, searchText, selectedCategory])

    return (
        <Container className="py-4">
            <div className="mb-4">
                <h2>Available Pets</h2>
                <p className="text-muted">{filteredPets.length} animals ready for a new home</p>
                
                {/* Category Filter Buttons */}
                <div className="d-flex gap-2 my-3">
                    {categories.map(category => (
                        <Button
                            key={category}
                            variant={selectedCategory === category ? 'dark' : 'light'}
                            onClick={() => setSelectedCategory(category)}
                            style={{ borderRadius: '20px', padding: '6px 20px' }}
                        >
                            {category}
                        </Button>
                    ))}
                </div>
            </div>

            {/* Pet Grid */}
            <Row xs={1} md={2} lg={3} className="g-4">
                {filteredPets.map(pet => (
                    <Col key={pet.id}>
                        <Card className="h-100 shadow-sm" style={{ borderRadius: '15px', border: 'none' }}>
                            <div className="position-relative">
                                <Card.Img 
                                    variant="top" 
                                    src={pet.image || 'https://via.placeholder.com/300'} 
                                    style={{ height: '220px', objectFit: 'cover', borderTopLeftRadius: '15px', borderTopRightRadius: '15px' }} 
                                />
                                <Badge 
                                    bg={pet.status === 'Pending' ? 'warning' : 'success'} 
                                    className="position-absolute top-0 start-0 m-3 px-3 py-2"
                                    style={{ borderRadius: '10px' }}
                                >
                                    {pet.status || 'Available'}
                                </Badge>
                                <Button 
                                    variant="light" 
                                    className="position-absolute top-0 end-0 m-3 rounded-circle p-2 d-flex align-items-center justify-content-center"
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
                                    📅 {pet.age} &nbsp;&bull;&nbsp; 📍 {pet.shelter || 'North Shelter'}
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
    )
}

export default PetList