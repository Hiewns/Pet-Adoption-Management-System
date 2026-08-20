import { useState, useEffect } from "react";
import axios from "axios";
import { PetAdoptionContext } from "../context/PetAdoptionContext";

const API_URL = "http://localhost:9999";

export default function PetAdoptionProvider({ children }) {
    const [pets, setPets] = useState([]);

    // GET all pets
    const refreshPets = async () => {
        try {
            const response = await axios.get(`${API_URL}/pets`);
            setPets(response.data);
        } catch (err) {
            console.error("Failed to load pets:", err);
        }
    };

    // PUT - update pet
    const updatePets = async (updatedPet) => {
        try {
            const response = await axios.put(
                `${API_URL}/pets/${updatedPet.id}`,
                updatedPet
            );

            setPets(currentPets =>
                currentPets.map(pet =>
                    String(pet.id) === String(updatedPet.id)
                        ? response.data
                        : pet
                )
            );
        } catch (err) {
            console.error("Failed to update pet:", err);
        }
    };

    useEffect(() => {
        refreshPets();
    }, []);

    return (
        <PetAdoptionContext.Provider
            value={{
                pets,
                refreshPets,
                updatePets,
            }}
        >
            {children}
        </PetAdoptionContext.Provider>
    );
}