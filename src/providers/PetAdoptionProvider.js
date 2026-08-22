import { useState, useEffect } from "react";
import axios from "axios";
import { PetAdoptionContext } from "../context/PetAdoptionContext";

const API_URL = "http://localhost:9999";

export default function PetAdoptionProvider({ children }) {
    const [pets, setPets] = useState([]);
    const [applications, setApplications] = useState([]);
    const [shelters, setShelters] = useState([]);
    const [reports, setReports] = useState(null);
    const [currentAccount, setCurrentAccount] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("pawpath-account")) || null;
        } catch {
            return null;
        }
    });

    const login = async (email, password) => {
        try {
            const response = await axios.get(`${API_URL}/accounts`, {
                params: { email, password, status: "Active" }
            });
            const account = response.data[0];
            if (!account) {
                return { success: false, error: "Email or password is incorrect." };
            }

            setCurrentAccount(account);
            localStorage.setItem("pawpath-account", JSON.stringify(account));
            return { success: true };
        } catch (err) {
            console.error("Failed to log in:", err);
            return { success: false, error: "Unable to connect to the account service." };
        }
    };

    const signup = async ({ name, email, password }) => {
        try {
            const existing = await axios.get(`${API_URL}/accounts`, { params: { email } });
            if (existing.data.length > 0) {
                return { success: false, error: "An account with this email already exists." };
            }

            const response = await axios.post(`${API_URL}/accounts`, {
                name, email, password, role: "customer", status: "Active"
            });
            setCurrentAccount(response.data);
            localStorage.setItem("pawpath-account", JSON.stringify(response.data));
            return { success: true };
        } catch (err) {
            console.error("Failed to create account:", err);
            return { success: false, error: "Unable to create the account right now." };
        }
    };

    const logout = () => {
        setCurrentAccount(null);
        localStorage.removeItem("pawpath-account");
    };

    //----------------------------------------------------------------------------------Pets
    const refreshPets = async () => {
        try {
            const response = await axios.get(`${API_URL}/pets`);
            setPets(response.data);
        } catch (err) {
            console.error("Failed to load pets:", err);
        }
    };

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

    //----------------------------------------------------------------------------------Applications

    const refreshApplications = async () => {
        try {
            const response = await axios.get(`${API_URL}/applications`);
            setApplications(response.data);
        } catch (err) {
            console.error("Failed to load applications:", err);
        }
    };

    const updateApplicationStatus = async (id, status) => {
        try {
            const response = await axios.patch(
                `${API_URL}/applications/${id}`,
                { status }
            );

            setApplications(current =>
                current.map(app =>
                    String(app.id) === String(id)
                        ? response.data
                        : app
                )
            );
        } catch (err) {
            console.error("Failed to update application:", err);
        }
    };

    const createApplication = async (application) => {
        try {
            const response = await axios.post(`${API_URL}/applications`, application);
            setApplications(current => [response.data, ...current]);
            return { success: true, application: response.data };
        } catch (err) {
            console.error("Failed to create application:", err);
            return { success: false, error: "Unable to submit the application right now." };
        }
    };

    //----------------------------------------------------------------------------------Shelters

    const refreshShelters = async () => {
        try {
            const response = await axios.get(`${API_URL}/shelters`);
            setShelters(response.data);
        } catch (err) {
            console.error("Failed to load shelters:", err);
        }
    };

    const addShelter = async (newShelter) => {
        try {
            const response = await axios.post(`${API_URL}/shelters`, newShelter);
            setShelters(current => [...current, response.data]);
        } catch (err) {
            console.error("Failed to add shelter:", err);
        }
    };
    //----------------------------------------------------------------------------------Reports
    const refreshReports = async () => {
        try {
            const response = await axios.get(`${API_URL}/reports`);
            setReports(response.data);
        } catch (err) {
            console.error("Failed to load reports:", err);
        }
    };

    useEffect(() => {
        refreshPets();
        refreshApplications();
        refreshShelters();
        refreshReports();
    }, []);

    return (
        <PetAdoptionContext.Provider
            value={{
                pets,
                refreshPets,
                updatePets,
                applications,
                refreshApplications,
                updateApplicationStatus,
                createApplication,
                shelters,
                refreshShelters,
                addShelter,
                refreshReports,
                reports,
                currentAccount,
                login,
                signup,
                logout
            }}
        >
            {children}
        </PetAdoptionContext.Provider>
    );
}