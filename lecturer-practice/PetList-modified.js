import React, { useMemo, useState } from "react";
import { Button, Card, Col, Container, Form, Row } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { usePetAdoption } from "../src/hooks/usePetAdoption";

function PetListModified() {
    const { pets } = usePetAdoption();
    const navigate = useNavigate();
    const [searchText, setSearchText] = useState("");
    const [selectedGender, setSelectedGender] = useState("All Genders");

    const filteredPets = useMemo(() => {
        const query = searchText.trim().toLowerCase();
        return (pets || []).filter(pet => {
            const matchesSearch = !query || [pet.name, pet.breed, pet.species, pet.id]
                .filter(Boolean)
                .some(value => String(value).toLowerCase().includes(query));
            const matchesGender = selectedGender === "All Genders" || pet.gender === selectedGender;
            return matchesSearch && matchesGender;
        });
    }, [pets, searchText, selectedGender]);

    return (
        <Container className="py-4">
            <h1 className="h3">Pets</h1>
            <Row className="g-2 mb-4">
                <Col md={8}>
                    <Form.Control
                        placeholder="Search by name, breed, species, or ID"
                        value={searchText}
                        onChange={event => setSearchText(event.target.value)}
                    />
                </Col>
                <Col md={4}>
                    <Form.Select value={selectedGender} onChange={event => setSelectedGender(event.target.value)}>
                        <option>All Genders</option>
                        <option>Male</option>
                        <option>Female</option>
                    </Form.Select>
                </Col>
            </Row>
            {filteredPets.length === 0 ? (
                <p className="text-muted">No pets match your search.</p>
            ) : (
                <Row className="g-4">
                    {filteredPets.map(pet => (
                        <Col md={4} key={pet.id}>
                            <Card className="h-100">
                                <Card.Img variant="top" src={pet.image} alt={pet.name} />
                                <Card.Body>
                                    <Card.Title>{pet.name}</Card.Title>
                                    <Card.Text>{pet.breed} | {pet.gender || "Gender not listed"}</Card.Text>
                                    <Button onClick={() => navigate(`/pets/${pet.id}`)}>View Profile</Button>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}
        </Container>
    );
}

export default PetListModified;
