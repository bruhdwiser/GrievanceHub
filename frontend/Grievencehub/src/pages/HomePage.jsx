import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LiquidButton } from '../components/LiquidButton';
import { LiquidCard } from '../components/LiquidCard';
import { ThemeToggle } from '../components/ThemeToggle';

export const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="page">
      <div className="hero">
        <div className="hero-orb hero-orb-primary" />
        <div className="hero-orb hero-orb-secondary" />
        <div className="hero-topbar">
          <div className="brand">GrievanceHub</div>
          <ThemeToggle />
        </div>
        <div className="hero-content">
          <span className="eyebrow">GrievanceHub Platform</span>
          <h1 className="hero-title">Resolution, elevated.</h1>
          <p className="hero-subtitle">
            A premium, secure grievance management portal designed for clarity,
            accountability, and faster outcomes.
          </p>
          <div className="hero-actions">
            <LiquidButton variant="primary" onClick={() => navigate('/auth')}>
              Sign in
            </LiquidButton>
            <LiquidButton onClick={() => navigate('/auth?mode=register')}>
              Create account
            </LiquidButton>
          </div>
        </div>
      </div>

      <div className="container grid-3">
        <LiquidCard>
          <h3 className="card-title">Structured intake</h3>
          <p className="muted">
            Capture critical context with guided, role-aware submissions.
          </p>
        </LiquidCard>
        <LiquidCard>
          <h3 className="card-title">Faculty-ready workflows</h3>
          <p className="muted">
            Route grievances to the right department with transparent status.
          </p>
        </LiquidCard>
        <LiquidCard>
          <h3 className="card-title">Admin visibility</h3>
          <p className="muted">
            Monitor escalations, approvals, and outcomes in one cockpit.
          </p>
        </LiquidCard>
      </div>
    </div>
  );
};
