import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import PetList from "./components/PetList";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./components/Home";
import Applications from "./components/Applications";
import Shelters from "./components/Shelters";
import Reports from "./components/Reports";
import AuthPage from "./components/AuthPage";
import PetProfile from "./components/PetProfile";
import IntakeRequest from "./components/IntakeRequest";
import { usePetAdoption } from "./hooks/usePetAdoption";

function AdminOnly({ children }) {
  const { currentAccount } = usePetAdoption();
  return currentAccount?.role === "admin" ? children : <Navigate to="/home" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <div className="d-flex flex-column min-vh-100">
        <Header />
        <main className="flex-grow-1">
          <Routes>
            <Route path="/home" element={<Home />} />
            <Route path="/pets" element={<PetList />} />
            <Route path="/shelters" element={<Shelters />} />
            <Route path="/reports" element={<AdminOnly><Reports /></AdminOnly>} />
            <Route path="/applications" element={<Applications />} />
            <Route path="/pets/:petId" element={<PetProfile />} />
            <Route path="/intake" element={<IntakeRequest />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/signup" element={<AuthPage mode="signup" />} />
            <Route path="/" element={<Navigate to="/home" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;