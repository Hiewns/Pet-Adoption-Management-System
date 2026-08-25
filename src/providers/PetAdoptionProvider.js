import { useState, useEffect } from "react";
import axios from "axios";
import { PetAdoptionContext } from "../context/PetAdoptionContext";

const API_URL = "http://localhost:9999";

export default function PetAdoptionProvider({ children }) {
    const [pets, setPets] = useState([]);
    const [applications, setApplications] = useState([]);
    const [adoptions, setAdoptions] = useState([]);
    const [fees, setFees] = useState([]);
    const [payments, setPayments] = useState([]);
    const [intakeRequests, setIntakeRequests] = useState([]);
    const [shelters, setShelters] = useState([]);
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

    const createPet = async (newPet) => {
        try {
            const response = await axios.post(`${API_URL}/pets`, newPet);
            setPets(current => [...current, response.data]);
            return { success: true, pet: response.data };
        } catch (err) {
            console.error("Failed to add pet:", err);
            return { success: false };
        }
    };

    const deletePet = async (id) => {
        try {
            await axios.delete(`${API_URL}/pets/${id}`);
            setPets(current => current.filter(pet => String(pet.id) !== String(id)));
            return { success: true };
        } catch (err) {
            console.error("Failed to delete pet:", err);
            return { success: false };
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

    const refreshAdoptions = async () => {
        try {
            const response = await axios.get(`${API_URL}/adoptions`);
            setAdoptions(response.data);
        } catch (err) {
            console.error("Failed to load adoptions:", err);
        }
    };

    const refreshIntakeRequests = async () => {
        try {
            const response = await axios.get(`${API_URL}/intakeRequests`);
            setIntakeRequests(response.data);
        } catch (err) {
            console.error("Failed to load intake requests:", err);
        }
    };

    const refreshFees = async () => {
        try {
            const response = await axios.get(`${API_URL}/fees`);
            setFees(response.data);
        } catch (err) {
            console.error("Failed to load fees:", err);
        }
    };

    const refreshPayments = async () => {
        try {
            const response = await axios.get(`${API_URL}/payments`);
            setPayments(response.data);
        } catch (err) {
            console.error("Failed to load payments:", err);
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

    const requestMoreInfo = async (id, message) => {
        try {
            const response = await axios.patch(`${API_URL}/applications/${id}`, {
                status: "More Info Required",
                infoRequest: message,
                notificationRead: false
            });
            setApplications(current => current.map(app => String(app.id) === String(id) ? response.data : app));
            return { success: true, application: response.data };
        } catch (err) {
            console.error("Failed to request more information:", err);
            return { success: false };
        }
    };

    const markNotificationRead = async id => {
        try {
            const response = await axios.patch(`${API_URL}/applications/${id}`, { notificationRead: true });
            setApplications(current => current.map(app => String(app.id) === String(id) ? response.data : app));
        } catch (err) {
            console.error("Failed to mark notification as read:", err);
        }
    };

    const respondToInfoRequest = async (id, responseText) => {
        try {
            const response = await axios.patch(`${API_URL}/applications/${id}`, {
                status: "In Review",
                infoResponse: responseText,
                notificationRead: true
            });
            setApplications(current => current.map(app => String(app.id) === String(id) ? response.data : app));
            return { success: true, application: response.data };
        } catch (err) {
            console.error("Failed to submit additional information:", err);
            return { success: false, error: "Unable to submit your information right now." };
        }
    };

    const createApplication = async (application) => {
        if (application.applicationType === "Meet & Greet") {
            const dateTaken = applications.some(existing =>
                String(existing.petId) === String(application.petId) &&
                existing.applicationType === "Meet & Greet" &&
                existing.meetAndGreetDate === application.meetAndGreetDate &&
                existing.status !== "Rejected"
            );
            if (dateTaken) {
                return { success: false, error: "That Meet & Greet date is already requested. Please choose another date." };
            }
        }

        try {
            const response = await axios.post(`${API_URL}/applications`, application);
            setApplications(current => [response.data, ...current]);
            return { success: true, application: response.data };
        } catch (err) {
            console.error("Failed to create application:", err);
            return { success: false, error: "Unable to submit the application right now." };
        }
    };

    const payAdoptionFee = async application => {
        try {
            const fee = fees.find(item => item.type === "Adoption");
            if (!fee) return { success: false, error: "The adoption fee is not configured." };
            const payment = await axios.post(`${API_URL}/payments`, {
                applicationId: application.id,
                applicantEmail: application.applicantEmail,
                type: "Adoption",
                amount: fee.amount,
                status: "Paid",
                paidDate: new Date().toISOString().slice(0, 10)
            });
            const response = await axios.patch(`${API_URL}/applications/${application.id}`, {
                paymentId: payment.data.id,
                adoptionFee: fee.amount,
                paymentStatus: "Paid",
                paymentDate: payment.data.paidDate
            });
            setPayments(current => [payment.data, ...current]);
            setApplications(current => current.map(item =>
                String(item.id) === String(application.id) ? response.data : item
            ));
            return { success: true, application: response.data };
        } catch (err) {
            console.error("Failed to process adoption fee:", err);
            return { success: false, error: "Unable to process the adoption fee right now." };
        }
    };

    const payMeetAndGreetFee = async application => {
        try {
            const fee = fees.find(item => item.type === "Meet & Greet");
            if (!fee) return { success: false, error: "The Meet & Greet fee is not configured." };
            const payment = await axios.post(`${API_URL}/payments`, {
                applicationId: application.id,
                applicantEmail: application.applicantEmail,
                type: "Meet & Greet",
                amount: fee.amount,
                status: "Paid",
                paidDate: new Date().toISOString().slice(0, 10)
            });
            const response = await axios.patch(`${API_URL}/applications/${application.id}`, {
                paymentId: payment.data.id,
                meetAndGreetFee: fee.amount,
                meetAndGreetPaymentStatus: "Paid",
                meetAndGreetPaymentDate: payment.data.paidDate
            });
            setPayments(current => [payment.data, ...current]);
            setApplications(current => current.map(item =>
                String(item.id) === String(application.id) ? response.data : item
            ));
            return { success: true, application: response.data };
        } catch (err) {
            console.error("Failed to process Meet & Greet fee:", err);
            return { success: false, error: "Unable to process the Meet & Greet fee right now." };
        }
    };

    const createIntakeRequest = async request => {
        try {
            const response = await axios.post(`${API_URL}/intakeRequests`, {
                ...request,
                submitted: new Date().toISOString().slice(0, 10),
                status: "Pending"
            });
            setIntakeRequests(current => [response.data, ...current]);
            return { success: true, request: response.data };
        } catch (err) {
            console.error("Failed to submit intake request:", err);
            return { success: false, error: "Unable to submit the intake request right now." };
        }
    };

    const updateIntakeRequestStatus = async (id, status) => {
        try {
            const response = await axios.patch(`${API_URL}/intakeRequests/${id}`, { status });
            setIntakeRequests(current => current.map(request =>
                String(request.id) === String(id) ? response.data : request
            ));
            return { success: true };
        } catch (err) {
            console.error("Failed to update intake request:", err);
            return { success: false };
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

    const updateShelter = async (updatedShelter) => {
        try {
            const response = await axios.put(`${API_URL}/shelters/${updatedShelter.id}`, updatedShelter);
            setShelters(current => current.map(shelter => String(shelter.id) === String(updatedShelter.id) ? response.data : shelter));
            return { success: true, shelter: response.data };
        } catch (err) {
            console.error("Failed to update shelter:", err);
            return { success: false };
        }
    };

    const deleteShelter = async (id) => {
        try {
            await axios.delete(`${API_URL}/shelters/${id}`);
            setShelters(current => current.filter(shelter => String(shelter.id) !== String(id)));
            return { success: true };
        } catch (err) {
            console.error("Failed to delete shelter:", err);
            return { success: false };
        }
    };
    useEffect(() => {
        const refreshLiveData = () => {
            refreshPets();
            refreshApplications();
            refreshAdoptions();
            refreshFees();
            refreshPayments();
            refreshIntakeRequests();
            refreshShelters();
        };

        refreshLiveData();
        const refreshTimer = window.setInterval(refreshLiveData, 5000);
        window.addEventListener("focus", refreshLiveData);

        return () => {
            window.clearInterval(refreshTimer);
            window.removeEventListener("focus", refreshLiveData);
        };
    }, []);

    return (
        <PetAdoptionContext.Provider
            value={{
                pets,
                refreshPets,
                updatePets,
                createPet,
                deletePet,
                applications,
                refreshApplications,
                adoptions,
                refreshAdoptions,
                fees,
                payments,
                refreshFees,
                refreshPayments,
                intakeRequests,
                refreshIntakeRequests,
                createIntakeRequest,
                updateIntakeRequestStatus,
                updateApplicationStatus,
                requestMoreInfo,
                markNotificationRead,
                respondToInfoRequest,
                createApplication,
                payAdoptionFee,
                payMeetAndGreetFee,
                shelters,
                refreshShelters,
                addShelter,
                updateShelter,
                deleteShelter,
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