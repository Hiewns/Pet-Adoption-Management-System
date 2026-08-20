import { useContext } from "react"
import { PetAdoptionContext } from "../context/PetAdoptionContext"

export const usePetAdoption = () => {
    const context = useContext(PetAdoptionContext)

    if(!context)
        throw new Error('usePetAdoption must be used inside PetAdoptionContext')
    return context
}