import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import PetList from "./components/PetList";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { Container } from "react-bootstrap";

function App() {
  return (
    <BrowserRouter>
      <div fluid className="d-flex flex-column min-vh-100">
        <Header />
        <main className="flex-grow-1">
          <Routes>
            <Route path="/home" element={<PetList />} />
            <Route path="/" element={<Navigate to="/home" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
