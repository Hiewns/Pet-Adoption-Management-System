import React from 'react'
import { Card, Container, Nav, Navbar } from 'react-bootstrap'
import { GoBell } from 'react-icons/go'
import { usePetAdoption } from '../hooks/usePetAdoption'
import { useLocation, useNavigate } from 'react-router-dom'

function Header() {
    const { currentAccount, applications, logout } = usePetAdoption()
    const { pathname } = useLocation()
    const navigate = useNavigate()
    const unreadNotifications = currentAccount?.role === 'customer'
        ? applications.filter(application => application.applicantEmail === currentAccount.email && application.status === 'More Info Required' && application.notificationRead !== true).length
        : 0
    const initials = currentAccount?.name?.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase() || 'GU'
    const isActive = path => path === '/' ? pathname === '/' || pathname === '/home' : pathname.startsWith(path)
    const linkStyle = path => ({
        backgroundColor: isActive(path) ? '#EFECE6' : 'transparent',
        color: isActive(path) ? '#1A1A1A' : '#6c757d',
        borderRadius: '20px',
        padding: '6px 16px',
        fontWeight: '500',
        fontSize: '14px'
    })
    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <div style={{ backgroundColor: '#FAF7F2', borderBottom: '1px solid #E0DCD5' }}>
            <Container fluid="lg" className="py-2">
                <Navbar expand="lg" className="py-0">
                    {/* Logo & Brand */}
                    <Navbar.Brand href="/" className="d-flex align-items-center gap-2 text-decoration-none">
                        <Card className="d-inline-block" style={{ borderRadius: '15px', borderWidth: '3px' }}>
                            <img
                                src="/images/logo.png"
                                alt="Pet Adoption"
                                width="50"
                                height="40"
                            />
                        </Card>
                        <span style={{ fontWeight: 'bold', fontSize: '20px', color: '#1A1A1A', fontFamily: 'serif' }}>
                            PawPath
                        </span>
                    </Navbar.Brand>

                    <Navbar.Toggle aria-controls="main-navbar" />

                    <Navbar.Collapse id="main-navbar">
                        {/* Center/Left Navigation Links */}
                        <Nav className="mx-auto align-items-center gap-1">
                            <Nav.Link
                                href="/"
                                style={linkStyle('/')}
                            >
                                Home
                            </Nav.Link>
                            <Nav.Link href="/pets" style={linkStyle('/pets')}>Pets</Nav.Link>
                            <Nav.Link href="/intake" style={linkStyle('/intake')}>Pet Intake</Nav.Link>
                            <Nav.Link href="/applications" style={linkStyle('/applications')}>Applications</Nav.Link>
                            <Nav.Link href="/shelters" style={linkStyle('/shelters')}>Shelters</Nav.Link>
                            {currentAccount?.role === 'admin' && <Nav.Link href="/reports" style={linkStyle('/reports')}>Reports</Nav.Link>}
                        </Nav>

                        {/* Right Side: Notification & User Profile */}
                        <Nav className="align-items-center gap-3">
                            {/* Notification Icon with Dot */}
                            <button type="button" className="position-relative border-0 bg-transparent p-0" onClick={() => navigate('/applications')} aria-label={`Notifications${unreadNotifications ? `, ${unreadNotifications} unread` : ''}`} style={{ cursor: 'pointer' }}>
                                <GoBell size={18} className="text-secondary" />
                                {unreadNotifications > 0 && <span
                                    className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle"
                                    style={{ width: '7px', height: '7px', backgroundColor: '#A0522D !important' }}
                                ></span>}
                            </button>

                            <div className="vr text-muted opacity-25" style={{ height: '24px' }}></div>

                            {/* User Profile Info */}
                            <div className="d-flex align-items-center gap-2">
                                <div
                                    className="d-flex align-items-center justify-content-center fw-bold"
                                    style={{
                                        width: '36px',
                                        height: '36px',
                                        backgroundColor: '#F2D6CB',
                                        borderRadius: '50%',
                                        fontSize: '13px',
                                        color: '#7A3315'
                                    }}
                                >
                                    {initials}
                                </div>
                                <div className="d-flex flex-column text-start">
                                    <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#1A1A1A', lineHeight: '1.2' }}>{currentAccount?.name || 'Guest'}</span>
                                    <span style={{ fontSize: '11px', color: '#777', lineHeight: '1.2' }}>{currentAccount?.role || 'Not signed in'}</span>
                                </div>
                                {currentAccount ? <button type="button" className="btn btn-sm btn-outline-secondary ms-1" onClick={handleLogout}>Log out</button> : <>
                                    <Nav.Link href="/signup" className="text-dark p-0" style={{ fontSize: '12px' }}>Sign up</Nav.Link>
                                </>}
                            </div>
                        </Nav>
                    </Navbar.Collapse>
                </Navbar>
            </Container>
        </div>
    )
}

export default Header