import React from 'react';
import './PatientCard.css';

export default function PatientCard({ patient, isSelected, onClick }) {
  return (
    <button className={`patient-card ${isSelected ? 'selected' : ''}`} onClick={onClick}>
      <div className="patient-info">
        <div className="patient-name">{patient.name}</div>
        <div className="patient-id">#{patient.id}</div>
      </div>
      <div className="patient-actions" aria-hidden>
        ?
      </div>
    </button>
  );
}
