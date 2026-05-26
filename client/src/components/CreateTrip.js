import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { tripAPI } from '../api/api';
import '../styles/CreateTrip.css';

const CreateTrip = () => {
  const { id } = useParams();
  const isEditing = !!id;
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    location: '',
    isPublic: true,
    isBookable: false,
    companyName: '',
    companyPhone: '',
    companyGmail: '',
    companyPan: '',
    companyLocation: '',
    totalBudget: '',
    groupSize: '',
    coverImage: null
  });
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Fetch trip data if editing
  useEffect(() => {
    if (isEditing) {
      const fetchTrip = async () => {
        try {
          const response = await tripAPI.getTripById(id);
          const trip = response.data;
          setFormData({
            title: trip.title,
            description: trip.description,
            startDate: trip.startDate.split('T')[0],
            endDate: trip.endDate.split('T')[0],
            location: trip.location,
            isPublic: trip.isPublic,
            isBookable: trip.isBookable || false,
            companyName: trip.companyName || '',
            companyPhone: trip.companyPhone || '',
            companyGmail: trip.companyGmail || '',
            companyPan: trip.companyPan || '',
            companyLocation: trip.companyLocation || '',
            totalBudget: trip.totalBudget || '',
            groupSize: trip.groupSize || '',
            coverImage: null
          });
        } catch (err) {
          setError('Failed to load trip data');
        }
      };
      fetchTrip();
    }
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleBookableChange = (isBookable) => {
    setFormData({
      ...formData,
      isBookable
    });
    // When editing and changing bookable status, reset step to show full form properly
    if (isEditing) {
      setStep(1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!isEditing && formData.isBookable && step === 1) {
      setLoading(false);
      setStep(2);
      return;
    }

    try {
      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('startDate', formData.startDate);
      submitData.append('endDate', formData.endDate);
      submitData.append('location', formData.location);
      submitData.append('isPublic', formData.isPublic);
      submitData.append('isBookable', formData.isBookable);
      submitData.append('companyName', formData.companyName);
      submitData.append('companyPhone', formData.companyPhone);
      submitData.append('companyGmail', formData.companyGmail);
      submitData.append('companyPan', formData.companyPan);
      submitData.append('companyLocation', formData.companyLocation);
      submitData.append('totalBudget', formData.totalBudget);
      submitData.append('groupSize', formData.groupSize);
      
      if (formData.coverImage) {
        submitData.append('coverImage', formData.coverImage);
      }

      if (isEditing) {
        // Update existing trip
        await tripAPI.updateTrip(id, submitData);
        navigate(`/trip/${id}`, { replace: true });
      } else {
        // Create new trip
        const response = await tripAPI.createTrip(submitData);
        navigate(`/trip/${response.data.trip._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || (isEditing ? 'Failed to update trip' : 'Failed to create trip'));
    } finally {
      setLoading(false);
    }
  };

  const isStepperEnabled = !isEditing && formData.isBookable;
  const showStep1 = isStepperEnabled && step === 1;
  const showStep2 = isStepperEnabled && step === 2;
  const showFullForm = (!isEditing && !formData.isBookable) || isEditing;
  const showCompanyDetails = formData.isBookable && (showStep2 || showFullForm);

  return (
    <div className="create-trip-container">
      <div className="create-trip-box">
        <h2>{isEditing ? 'Edit Trip' : 'Create a New Trip'}</h2>
        {error && <div className="error-message">{error}</div>}
        {isStepperEnabled && (
          <div className="step-indicator">
            <div className={`step ${step === 1 ? 'active' : ''}`}>
              <span>1</span>
              <p>Trip Info</p>
            </div>
            <div className={`step ${step === 2 ? 'active' : ''}`}>
              <span>2</span>
              <p>Company Details</p>
            </div>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          {(showStep1 || showFullForm) && (
            <>
              <div className="form-group">
                <label>Trip Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., Summer Vacation in Europe"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Tell us about your trip..."
                  rows="4"
                  required
                ></textarea>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Start Date</label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>End Date</label>
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g., Europe, Asia, USA"
                  required
                />
              </div>

              <div className="form-group">
                <label>Trip Type</label>
                <div className="radio-group">
                  <label>
                    <input
                      type="radio"
                      name="isBookable"
                      checked={!formData.isBookable}
                      onChange={() => handleBookableChange(false)}
                    />
                    Non-bookable Trip
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="isBookable"
                      checked={formData.isBookable}
                      onChange={() => handleBookableChange(true)}
                    />
                    Bookable Trip
                  </label>
                </div>
              </div>

              {/* <div className="form-group checkbox">
                <input
                  type="checkbox"
                  name="isPublic"
                  checked={formData.isPublic}
                  onChange={handleChange}
                />
                <label>Make this trip public (others can view)</label>
              </div> */}
            </>
          )}

          {showCompanyDetails && (
            <>
              {showFullForm && (
                <div className="form-section-divider">
                  <div className="form-section-title">🏢 Company Details</div>
                </div>
              )}
              <div className="form-group">
                <label>Company Name</label>
                <input
                  type="text"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  placeholder="e.g., Adventure Tours Ltd."
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Company Phone</label>
                  <input
                    type="tel"
                    name="companyPhone"
                    value={formData.companyPhone}
                    onChange={handleChange}
                    placeholder="e.g., +1-234-567-8900"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Company Gmail</label>
                  <input
                    type="email"
                    name="companyGmail"
                    value={formData.companyGmail}
                    onChange={handleChange}
                    placeholder="e.g., contact@company.com"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Company PAN Number</label>
                  <input
                    type="text"
                    name="companyPan"
                    value={formData.companyPan}
                    onChange={handleChange}
                    placeholder="e.g., ABCDE1234F"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Company Location</label>
                  <input
                    type="text"
                    name="companyLocation"
                    value={formData.companyLocation}
                    onChange={handleChange}
                    placeholder="e.g., New York, USA"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Total Budget ($)</label>
                  <input
                    type="number"
                    name="totalBudget"
                    value={formData.totalBudget}
                    onChange={handleChange}
                    placeholder="e.g., 5000"
                    min="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Group Size</label>
                  <input
                    type="number"
                    name="groupSize"
                    value={formData.groupSize}
                    onChange={handleChange}
                    placeholder="e.g., 10"
                    min="1"
                    required
                  />
                </div>
              </div>
            </>
          )}

          {showStep2 && (
            <div className="form-group">
              <label>Cover Image (Optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFormData({...formData, coverImage: e.target.files[0]})}
              />
              {formData.coverImage && (
                <p className="file-preview">
                  <span className="preview-icon">✓</span> Selected: {formData.coverImage.name}
                </p>
              )}
            </div>
          )}

          {showFullForm && (
            <div className="form-group">
              <label>Cover Image (Optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFormData({...formData, coverImage: e.target.files[0]})}
              />
              {formData.coverImage && (
                <p className="file-preview">
                  <span className="preview-icon">✓</span> Selected: {formData.coverImage.name}
                </p>
              )}
            </div>
          )}

          <div className="button-row">
            {isStepperEnabled && step === 2 && (
              <button type="button" className="back-btn" onClick={() => setStep(1)} disabled={loading}>
                Back
              </button>
            )}
            {isEditing && (
              <button type="button" className="cancel-btn" onClick={() => navigate(-1)} disabled={loading}>
                Cancel
              </button>
            )}
            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? (isEditing ? 'Updating Trip...' : 'Creating Trip...') : (isEditing ? 'Update Trip' : (isStepperEnabled && step === 1 ? 'Next: Company Details' : 'Create Trip'))}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTrip;
