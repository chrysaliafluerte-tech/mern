import React, { useEffect, useState } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import { Container, Navbar, Nav, Button, Card, Row, Col, Form, Table, Badge } from "react-bootstrap";
import API from "./api";

function PropertiesPage({ user }) {
  const [properties, setProperties] = useState([]);
  const [address, setAddress] = useState("");
  const [propAdType, setPropAdType] = useState("All");
  const [propType, setPropType] = useState("All");
  const [bookingPropId, setBookingPropId] = useState("");
  const [phone, setPhone] = useState("");
  const [userName, setUserName] = useState(user?.name || "");
  const navigate = useNavigate();

  const loadProperties = async () => {
    try {
      const { data } = await API.get("/properties", {
        params: { address, propAdType, propType }
      });
      setProperties(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadProperties();
  }, [address, propAdType, propType]);

  const submitBooking = async (e) => {
    e.preventDefault();
    if (!localStorage.getItem("rentnest_token")) {
      alert("Please login first to request a property booking.");
      navigate("/login");
      return;
    }
    try {
      await API.post("/bookings", {
        propertyId: bookingPropId,
        userName: userName || user?.name || "Tenant",
        phone
      });
      alert("Booking request sent (status: pending)!");
      setBookingPropId("");
      setPhone("");
      navigate("/bookings");
    } catch (err) {
      alert(err.response?.data?.message || "Could not submit booking");
    }
  };

  return (
    <Container className="py-4">
      <div className="p-4 rounded bg-primary text-white mb-4">
        <h2>HOUSEHUNT / RentNest — Property Listings</h2>
        <p className="mb-0">Browse rental houses and apartments, filter by location or type, and send booking inquiries.</p>
      </div>

      <Row className="g-2 mb-4">
        <Col md={4}>
          <Form.Control
            placeholder="Filter by Address / Location..."
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </Col>
        <Col md={4}>
          <Form.Select value={propAdType} onChange={(e) => setPropAdType(e.target.value)}>
            <option value="All">All Ad Types</option>
            <option value="Rent">Rent</option>
            <option value="Sale">Sale</option>
          </Form.Select>
        </Col>
        <Col md={4}>
          <Form.Select value={propType} onChange={(e) => setPropType(e.target.value)}>
            <option value="All">All Types</option>
            <option value="Apartment">Apartment</option>
            <option value="House">House</option>
            <option value="Villa">Villa</option>
          </Form.Select>
        </Col>
      </Row>

      {bookingPropId && (
        <Card className="p-3 mb-4 border-primary shadow-sm">
          <h5>Request Property Booking</h5>
          <Form onSubmit={submitBooking} className="row g-2">
            <div className="col-md-4">
              <Form.Control
                placeholder="Your Name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                required
              />
            </div>
            <div className="col-md-4">
              <Form.Control
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
            <div className="col-md-4 d-flex gap-2">
              <Button type="submit" variant="success">Confirm Request</Button>
              <Button type="button" variant="secondary" onClick={() => setBookingPropId("")}>
                Cancel
              </Button>
            </div>
          </Form>
        </Card>
      )}

      <Row className="g-3">
        {properties.map((p) => (
          <Col md={4} key={p._id}>
            <Card className="h-100 p-3 shadow-sm">
              <h5>{p.propType} ({p.propAdType})</h5>
              <p className="text-muted small mb-1">{p.propAddress}</p>
              <p className="mb-1"><strong>Amount:</strong> {p.propAmt}</p>
              <p className="mb-1 small"><strong>Owner Contact:</strong> {p.ownerContact}</p>
              <p className="small text-muted">{p.adInfo}</p>
              <div className="mt-auto d-flex justify-content-between align-items-center">
                <Badge bg={p.isAvailable ? "success" : "secondary"}>
                  {p.isAvailable ? "Available" : "Unavailable"}
                </Badge>
                <Button
                  size="sm"
                  variant="primary"
                  disabled={!p.isAvailable}
                  onClick={() => setBookingPropId(p._id)}
                >
                  Get Info / Book
                </Button>
              </div>
            </Card>
          </Col>
        ))}
        {properties.length === 0 && (
          <Col>
            <Card className="p-4 text-center text-muted">
              No Properties available at the moment.
            </Card>
          </Col>
        )}
      </Row>
    </Container>
  );
}

function AuthPage({ setUser }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [type, setType] = useState("renter");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      const payload = isRegister ? { name, email, password, type } : { email, password };
      const { data } = await API.post(endpoint, payload);
      localStorage.setItem("rentnest_token", data.token);
      localStorage.setItem("rentnest_user", JSON.stringify(data.user));
      setUser(data.user);
      if (data.user.type === "admin") navigate("/admin");
      else if (data.user.type === "owner") navigate("/owner");
      else navigate("/");
    } catch (err) {
      alert(err.response?.data?.message || "Authentication failed");
    }
  };

  return (
    <Container className="py-4" style={{ maxWidth: "440px" }}>
      <Card className="p-4 shadow-sm">
        <h3 className="mb-3">{isRegister ? "Sign up — HOUSEHUNT" : "Sign In — HOUSEHUNT"}</h3>
        <Form onSubmit={handleSubmit}>
          {isRegister && (
            <Form.Group className="mb-3">
              <Form.Label>Renter Full Name / Owner Name</Form.Label>
              <Form.Control value={name} onChange={(e) => setName(e.target.value)} required />
            </Form.Group>
          )}
          <Form.Group className="mb-3">
            <Form.Label>Email Address</Form.Label>
            <Form.Control type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Form.Group>
          {isRegister && (
            <Form.Group className="mb-3">
              <Form.Label>User Type</Form.Label>
              <Form.Select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="renter">Renter / Tenant</option>
                <option value="owner">Property Owner</option>
                <option value="admin">Admin</option>
              </Form.Select>
            </Form.Group>
          )}
          <Button type="submit" variant="primary" className="w-100">
            {isRegister ? "SIGN UP" : "SIGN IN"}
          </Button>
        </Form>
        <Button variant="link" className="mt-2" onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? "Have an account? Sign In" : "Need an account? Sign Up"}
        </Button>
      </Card>
    </Container>
  );
}

function BookingsPage() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    API.get("/bookings/my").then((res) => setBookings(res.data)).catch(console.error);
  }, []);

  return (
    <Container className="py-4">
      <h3>Booking History</h3>
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Booking ID</th>
            <th>Property</th>
            <th>Tenant Name</th>
            <th>Phone</th>
            <th>Booking Status</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b._id}>
              <td>{b._id.slice(-8)}</td>
              <td>{b.propertyId?.propType || "Property"} — {b.propertyId?.propAddress || ""}</td>
              <td>{b.userName}</td>
              <td>{b.phone}</td>
              <td><Badge bg="info">{b.status}</Badge></td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
}

function OwnerPage() {
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [propType, setPropType] = useState("Apartment");
  const [propAdType, setPropAdType] = useState("Rent");
  const [propAddress, setPropAddress] = useState("");
  const [ownerContact, setOwnerContact] = useState("");
  const [propAmt, setPropAmt] = useState("");
  const [adInfo, setAdInfo] = useState("");

  const loadOwnerData = async () => {
    try {
      const [pRes, bRes] = await Promise.all([API.get("/owner/properties"), API.get("/owner/bookings")]);
      setProperties(pRes.data);
      setBookings(bRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadOwnerData();
  }, []);

  const addProperty = async (e) => {
    e.preventDefault();
    try {
      await API.post("/properties", {
        propType,
        propAdType,
        propAddress,
        ownerContact,
        propAmt: Number(propAmt),
        adInfo
      });
      setPropAddress("");
      setOwnerContact("");
      setPropAmt("");
      setAdInfo("");
      alert("Property listed!");
      loadOwnerData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add property");
    }
  };

  const toggleAvailability = async (p) => {
    await API.patch(`/properties/${p._id}/availability`, { isAvailable: !p.isAvailable });
    loadOwnerData();
  };

  const setBookingStatus = async (bookingId, status) => {
    await API.patch(`/bookings/${bookingId}/status`, { status });
    loadOwnerData();
  };

  return (
    <Container className="py-4">
      <h3>Owner Dashboard</h3>
      <Card className="p-3 mb-4 shadow-sm">
        <h5>Add Property</h5>
        <Form onSubmit={addProperty} className="row g-2">
          <div className="col-md-2">
            <Form.Select value={propType} onChange={(e) => setPropType(e.target.value)}>
              <option value="Apartment">Apartment</option>
              <option value="House">House</option>
              <option value="Villa">Villa</option>
            </Form.Select>
          </div>
          <div className="col-md-2">
            <Form.Select value={propAdType} onChange={(e) => setPropAdType(e.target.value)}>
              <option value="Rent">Rent</option>
              <option value="Sale">Sale</option>
            </Form.Select>
          </div>
          <div className="col-md-3">
            <Form.Control placeholder="Property Address" value={propAddress} onChange={(e) => setPropAddress(e.target.value)} required />
          </div>
          <div className="col-md-2">
            <Form.Control placeholder="Owner Contact" value={ownerContact} onChange={(e) => setOwnerContact(e.target.value)} required />
          </div>
          <div className="col-md-2">
            <Form.Control type="number" placeholder="Rent / Amount" value={propAmt} onChange={(e) => setPropAmt(e.target.value)} required />
          </div>
          <div className="col-md-1">
            <Button type="submit" variant="success" className="w-100">Add</Button>
          </div>
          <div className="col-md-12">
            <Form.Control placeholder="Additional Info (amenities, bedrooms, notes)" value={adInfo} onChange={(e) => setAdInfo(e.target.value)} />
          </div>
        </Form>
      </Card>

      <h5>My Properties</h5>
      <Table striped bordered hover className="mb-4">
        <thead>
          <tr>
            <th>Type</th>
            <th>Address</th>
            <th>Amount</th>
            <th>Availability</th>
            <th>Toggle</th>
          </tr>
        </thead>
        <tbody>
          {properties.map((p) => (
            <tr key={p._id}>
              <td>{p.propType} ({p.propAdType})</td>
              <td>{p.propAddress}</td>
              <td>{p.propAmt}</td>
              <td>{p.isAvailable ? "Available" : "Unavailable"}</td>
              <td>
                <Button size="sm" variant="outline-primary" onClick={() => toggleAvailability(p)}>
                  Toggle
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <h5>Tenant Booking Requests</h5>
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Tenant</th>
            <th>Phone</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b._id}>
              <td>{b.userName}</td>
              <td>{b.phone}</td>
              <td>{b.status}</td>
              <td className="d-flex gap-2">
                <Button size="sm" variant="success" onClick={() => setBookingStatus(b._id, "approved")}>Approve</Button>
                <Button size="sm" variant="danger" onClick={() => setBookingStatus(b._id, "rejected")}>Reject</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
}

function AdminPage() {
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);

  const loadAdmin = async () => {
    try {
      const [uRes, bRes] = await Promise.all([API.get("/admin/users"), API.get("/admin/bookings")]);
      setUsers(uRes.data);
      setBookings(bRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAdmin();
  }, []);

  const approveOwner = async (id) => {
    await API.patch(`/admin/users/${id}/approve`);
    loadAdmin();
  };

  return (
    <Container className="py-4">
      <h3>Admin Dashboard</h3>
      <h5>Users & Owners</h5>
      <Table striped bordered hover className="mb-4">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Type</th>
            <th>Approved</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.type}</td>
              <td>{u.isApproved ? "Yes" : "No"}</td>
              <td>
                {!u.isApproved && (
                  <Button size="sm" variant="success" onClick={() => approveOwner(u._id)}>
                    Approve
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <h5>All Bookings ({bookings.length})</h5>
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Tenant</th>
            <th>Phone</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b._id}>
              <td>{b.userName}</td>
              <td>{b.phone}</td>
              <td>{b.status}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("rentnest_user");
    return saved ? JSON.parse(saved) : null;
  });
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("rentnest_token");
    localStorage.removeItem("rentnest_user");
    setUser(null);
    navigate("/login");
  };

  return (
    <>
      <Navbar bg="dark" variant="dark" expand="lg">
        <Container>
          <Navbar.Brand as={Link} to="/">HOUSEHUNT</Navbar.Brand>
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">All Properties</Nav.Link>
            {user && <Nav.Link as={Link} to="/bookings">Booking History</Nav.Link>}
            {(user?.type === "owner" || user?.type === "admin") && (
              <Nav.Link as={Link} to="/owner">Owner</Nav.Link>
            )}
            {user?.type === "admin" && (
              <Nav.Link as={Link} to="/admin">Admin</Nav.Link>
            )}
          </Nav>
          <div className="d-flex align-items-center gap-2">
            {user && <span className="text-light small">Hi {user.name}</span>}
            {user ? (
              <Button variant="outline-light" size="sm" onClick={logout}>Log Out</Button>
            ) : (
              <Button as={Link} to="/login" variant="primary" size="sm">Login / Register</Button>
            )}
          </div>
        </Container>
      </Navbar>

      <Routes>
        <Route path="/" element={<PropertiesPage user={user} />} />
        <Route path="/login" element={<AuthPage setUser={setUser} />} />
        <Route path="/bookings" element={<BookingsPage />} />
        <Route path="/owner" element={<OwnerPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </>
  );
}
