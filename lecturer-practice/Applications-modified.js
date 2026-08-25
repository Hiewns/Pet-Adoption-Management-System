import { useMemo, useState } from "react";
import { Container, Form, Table } from "react-bootstrap";
import { usePetAdoption } from "../src/hooks/usePetAdoption";

function ApplicationsModified() {
    const { applications, pets } = usePetAdoption();
    const [statusFilter, setStatusFilter] = useState("All Statuses");

    const visibleApplications = useMemo(() => {
        if (statusFilter === "All Statuses") return applications;
        return applications.filter(application => application.status === statusFilter);
    }, [applications, statusFilter]);

    const getPetName = petId => pets.find(pet => String(pet.id) === String(petId))?.name || "Unknown pet";

    return (
        <Container className="py-5">
            <h1 className="h3 mb-3">Applications</h1>
            <Form.Select className="mb-3" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
                <option>All Statuses</option>
                <option>Pending</option>
                <option>In Review</option>
                <option>Approved</option>
                <option>Rejected</option>
            </Form.Select>
            {visibleApplications.length === 0 ? (
                <p className="text-muted">No applications match this status.</p>
            ) : (
                <Table responsive striped>
                    <thead><tr><th>Application</th><th>Pet</th><th>Applicant</th><th>Status</th></tr></thead>
                    <tbody>
                        {visibleApplications.map(application => (
                            <tr key={application.id}>
                                <td>{application.applicationId}</td>
                                <td>{getPetName(application.petId)}</td>
                                <td>{application.applicantName}</td>
                                <td>{application.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}
        </Container>
    );
}

export default ApplicationsModified;
