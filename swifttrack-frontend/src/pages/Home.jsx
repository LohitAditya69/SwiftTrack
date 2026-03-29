import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

function Home() {
  return (
    <div className="home">

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Fast. Reliable. <span>Trackable.</span></h1>
          <p>SwiftTrack delivers your packages with real-time updates every step of the way.</p>
          <div className="hero-buttons">
            <Link to="/register" className="btn-primary">Get Started</Link>
            <Link to="/track" className="btn-secondary">Track a Package</Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <h2>Why SwiftTrack?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📦</div>
            <h3>Easy Booking</h3>
            <p>Book a shipment in minutes with our simple and intuitive interface.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📍</div>
            <h3>Real-Time Tracking</h3>
            <p>Track your package at every stage from pickup to delivery.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🔒</div>
            <h3>Secure & Reliable</h3>
            <p>Your data and packages are safe with our encrypted platform.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Swift Delivery</h3>
            <p>Our network of agents ensures your package arrives on time.</p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <h2>How It Works</h2>
        <div className="steps">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Book a Shipment</h3>
            <p>Enter sender, receiver and package details.</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">2</div>
            <h3>We Pick It Up</h3>
            <p>Our agent collects the package from your location.</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">3</div>
            <h3>Track In Real Time</h3>
            <p>Follow your package every step of the way.</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">4</div>
            <h3>Delivered!</h3>
            <p>Your package arrives safe and on time.</p>
          </div>
        </div>
      </section>

    </div>
  );
}

export default Home;