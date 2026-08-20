import React, { useEffect, useMemo, useState } from 'react'
import { Card, Col, Container, Form, Nav, Navbar, Row } from 'react-bootstrap'
import { usePetAdoption } from '../hooks/usePetAdoption'
import '../Css/PetList.css'

function PetList() {
    const { pets, refreshPets } = usePetAdoption()
    const [petList, setPetList] = useState(pets || [])

    const [searchText, setSearchText] = useState('')
    const [isRefreshing, setIsRefreshing] = useState(false)

    useEffect(() => {
        setPetList(pets || [])
    }, [pets])

    const filteredPets = useMemo(() => {
        const query = searchText.trim().toLowerCase()

        return petList.filter(pet => {
            // const matchesSemester = !selectedSemester || course.semester === selectedSemester
            const matchesSearch = !query || [pet.name, pet.species, pet.breed, pet.color, pet.description, pet.age]
                .filter(Boolean)
                .some(value => value.toLowerCase().includes(query))

            return matchesSearch
            // && matchesSemester
        })
    }, [petList, searchText])

    return (
        <></>
    )
}

export default PetList
