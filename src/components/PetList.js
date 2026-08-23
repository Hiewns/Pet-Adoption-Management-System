import React, { useEffect, useMemo, useState } from 'react'
import { Card, Col, Container, Row, Button, Badge, Form, Pagination, Modal } from 'react-bootstrap'
import { usePetAdoption } from '../hooks/usePetAdoption'
import { GoHeart } from 'react-icons/go'
import { useNavigate, useSearchParams } from 'react-router-dom'

const categories = ['All Pets', 'Dogs', 'Cats', 'Rabbits']
const statuses = ['All Statuses', 'Available', 'Adopted']
const petsPerPage = 9

function PetList() {
    const { pets, shelters, currentAccount, createPet, updatePets, deletePet } = usePetAdoption()
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const [searchText, setSearchText] = useState(() => searchParams.get('search') || '')
    const [selectedCategory, setSelectedCategory] = useState('All Pets')
    const [selectedStatus, setSelectedStatus] = useState('All Statuses')
    const [selectedShelter, setSelectedShelter] = useState('All Shelters')
    const [ageSort, setAgeSort] = useState('none')
    const [currentPage, setCurrentPage] = useState(1)
    const [showPetForm, setShowPetForm] = useState(false)
    const [editingPet, setEditingPet] = useState(null)
    const [petForm, setPetForm] = useState({ name: '', species: 'Dog', breed: '', ageMonths: '', gender: '', color: '', description: '', image: '', status: 'Available', shelterId: '' })
    const isAdmin = currentAccount?.role === 'admin'

    const filteredPets = useMemo(() => {
        const query = searchText.trim().toLowerCase()

        const matchingPets = (pets || []).filter(pet => {
            const matchesCategory = 
                selectedCategory === 'All Pets' || 
                pet.species?.toLowerCase() === selectedCategory.toLowerCase().slice(0, -1) // e.g., "Dogs" -> "dog"
            const matchesStatus = selectedStatus === 'All Statuses' || pet.status === selectedStatus
            const matchesShelter = selectedShelter === 'All Shelters' || String(pet.shelterId) === selectedShelter

            const matchesSearch = !query || [pet.id, pet.name, pet.species, pet.breed, pet.color, pet.description, pet.age, pet.ageMonths]
                .filter(Boolean)
                .some(value => String(value).toLowerCase().includes(query))

            return matchesSearch && matchesCategory && matchesStatus && matchesShelter
        })

        if (ageSort === 'none') return matchingPets
        return [...matchingPets].sort((firstPet, secondPet) => {
            const firstAge = Number(firstPet.ageMonths) || 0
            const secondAge = Number(secondPet.ageMonths) || 0
            return ageSort === 'youngest' ? firstAge - secondAge : secondAge - firstAge
        })
    }, [pets, searchText, selectedCategory, selectedStatus, selectedShelter, ageSort])

    const pageCount = Math.ceil(filteredPets.length / petsPerPage)
    const visiblePets = useMemo(() => {
        const start = (currentPage - 1) * petsPerPage
        return filteredPets.slice(start, start + petsPerPage)
    }, [filteredPets, currentPage])

    const openPetForm = pet => {
        setEditingPet(pet || null)
        setPetForm(pet ? { ...pet, ageMonths: String(pet.ageMonths || '') } : { name: '', species: 'Dog', breed: '', ageMonths: '', gender: '', color: '', description: '', image: '', status: 'Available', shelterId: shelters[0]?.id || '' })
        setShowPetForm(true)
    }

    const handlePetSubmit = async event => {
        event.preventDefault()
        const data = { ...petForm, ageMonths: Number(petForm.ageMonths), shelterId: String(petForm.shelterId) }
        const result = editingPet ? await updatePets({ ...data, id: editingPet.id }) : await createPet(data)
        if (result?.success !== false) setShowPetForm(false)
    }

    const handlePetDelete = async pet => {
        if (window.confirm(`Delete ${pet.name}?`)) await deletePet(pet.id)
    }

    useEffect(() => {
        setCurrentPage(1)
    }, [searchText, selectedCategory, selectedStatus, selectedShelter, ageSort])

    useEffect(() => {
        if (pageCount > 0 && currentPage > pageCount) {
            setCurrentPage(pageCount)
        }
    }, [currentPage, pageCount])

    return (
        <Container className="py-4">
            <div className="mb-4">
                <h2>Available Pets</h2>
                <div className="d-flex justify-content-between align-items-center">
                    <p className="text-muted">{filteredPets.length} animals ready for a new home</p>
                    {isAdmin && <Button variant="dark" onClick={() => openPetForm()}>Add pet</Button>}
                </div>

                <Row className="g-2 mb-3">
                    <Col md={8} lg={6}>
                        <Form.Control
                            type="search"
                            placeholder="Search by name, breed, color, or ID..."
                            value={searchText}
                            onChange={event => setSearchText(event.target.value)}
                            aria-label="Search pets"
                        />
                    </Col>
                    <Col md={4} lg={3}>
                        <Form.Select
                            value={selectedStatus}
                            onChange={event => setSelectedStatus(event.target.value)}
                            aria-label="Filter pets by status"
                        >
                            {statuses.map(status => <option key={status}>{status}</option>)}
                        </Form.Select>
                    </Col>
                    <Col md={4} lg={3}>
                        <Form.Select
                            value={selectedShelter}
                            onChange={event => setSelectedShelter(event.target.value)}
                            aria-label="Filter pets by shelter"
                        >
                            <option value="All Shelters">All Shelters</option>
                            {(shelters || []).map(shelter => (
                                <option key={shelter.id} value={shelter.id}>{shelter.name}</option>
                            ))}
                        </Form.Select>
                    </Col>
                </Row>
                
                {/* Category Filter Buttons */}
                <div className="d-flex gap-2 my-3">
                    <Button
                        variant={ageSort === 'none' ? 'light' : 'dark'}
                        onClick={() => setAgeSort(sort => sort === 'none' || sort === 'oldest' ? 'youngest' : 'oldest')}
                        style={{ borderRadius: '20px', padding: '6px 20px' }}
                    >
                        {ageSort === 'youngest' ? 'Youngest first' : ageSort === 'oldest' ? 'Oldest first' : 'Sort by age'}
                    </Button>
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
                {visiblePets.map(pet => (
                    <Col key={pet.id}>
                        <Card className="h-100 shadow-sm" style={{ borderRadius: '15px', border: 'none' }}>
                            <div className="position-relative">
                                <Card.Img 
                                    variant="top" 
                                    src={pet.image || 'https://via.placeholder.com/300'} 
                                    loading="lazy"
                                    decoding="async"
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
                                    📅 {pet.age} &nbsp;&bull;&nbsp; 📍 {(shelters || []).find(shelter => String(shelter.id) === String(pet.shelterId))?.name || 'Shelter not listed'}
                                </Card.Text>
                                <Button 
                                    variant="light" 
                                    className="mt-auto w-100 fw-semibold" 
                                    style={{ backgroundColor: '#f5f0eb', borderRadius: '10px' }}
                                    onClick={() => navigate(`/pets/${pet.id}`)}
                                >
                                    View Profile
                                </Button>
                                {isAdmin && <div className="d-flex gap-2 mt-2">
                                    <Button size="sm" variant="outline-secondary" className="flex-grow-1" onClick={() => openPetForm(pet)}>Edit</Button>
                                    <Button size="sm" variant="outline-danger" className="flex-grow-1" onClick={() => handlePetDelete(pet)}>Delete</Button>
                                </div>}
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>

            {pageCount > 1 && <Pagination className="justify-content-center mt-4">
                <Pagination.Prev
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(page => page - 1)}
                />
                {Array.from({ length: pageCount }, (_, index) => index + 1).map(page => (
                    <Pagination.Item
                        key={page}
                        active={page === currentPage}
                        onClick={() => setCurrentPage(page)}
                    >
                        {page}
                    </Pagination.Item>
                ))}
                <Pagination.Next
                    disabled={currentPage === pageCount}
                    onClick={() => setCurrentPage(page => page + 1)}
                />
            </Pagination>}

            <Modal show={showPetForm} onHide={() => setShowPetForm(false)} centered>
                <Modal.Header closeButton><Modal.Title>{editingPet ? 'Edit pet' : 'Add pet'}</Modal.Title></Modal.Header>
                <Form onSubmit={handlePetSubmit}>
                    <Modal.Body>
                        <Row className="g-2">
                            {['name', 'breed', 'ageMonths', 'gender', 'color', 'image'].map(field => <Col md={field === 'name' || field === 'breed' ? 6 : 4} key={field}>
                                <Form.Group><Form.Label>{field === 'ageMonths' ? 'Age (months)' : field[0].toUpperCase() + field.slice(1)}</Form.Label><Form.Control required={['name', 'breed', 'ageMonths'].includes(field)} type={field === 'ageMonths' ? 'number' : 'text'} value={petForm[field] || ''} onChange={event => setPetForm({ ...petForm, [field]: event.target.value })} /></Form.Group>
                            </Col>)}
                            <Col md={6}><Form.Group><Form.Label>Species</Form.Label><Form.Select value={petForm.species} onChange={event => setPetForm({ ...petForm, species: event.target.value })}><option>Dog</option><option>Cat</option><option>Rabbit</option></Form.Select></Form.Group></Col>
                            <Col md={6}><Form.Group><Form.Label>Status</Form.Label><Form.Select value={petForm.status} onChange={event => setPetForm({ ...petForm, status: event.target.value })}><option>Available</option><option>Adopted</option></Form.Select></Form.Group></Col>
                            <Col md={12}><Form.Group><Form.Label>Shelter</Form.Label><Form.Select value={petForm.shelterId} onChange={event => setPetForm({ ...petForm, shelterId: event.target.value })} required>{shelters.map(shelter => <option key={shelter.id} value={shelter.id}>{shelter.name}</option>)}</Form.Select></Form.Group></Col>
                            <Col md={12}><Form.Group><Form.Label>Description</Form.Label><Form.Control as="textarea" rows={2} value={petForm.description || ''} onChange={event => setPetForm({ ...petForm, description: event.target.value })} /></Form.Group></Col>
                        </Row>
                    </Modal.Body>
                    <Modal.Footer><Button variant="secondary" onClick={() => setShowPetForm(false)}>Cancel</Button><Button variant="dark" type="submit">Save</Button></Modal.Footer>
                </Form>
            </Modal>
        </Container>
    )
}

export default PetList