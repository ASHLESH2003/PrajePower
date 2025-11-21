import React, { useState, useEffect, useRef } from 'react';
import type { User } from '../types';

interface UserProfileProps {
  user: User;
  onUpdateUser: (updatedData: Partial<User>) => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ user, onUpdateUser }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone || '',
    photoURL: user.photoURL || '',
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // This useEffect runs whenever the 'user' data changes or loads
  useEffect(() => {
    setFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone || '',
      photoURL: user.photoURL || '',
    });

    // --- NEW LOGIC: Auto-Open Edit Mode ---
    // If there is no phone number, force Edit Mode to open automatically
    if (!user.phone) {
      setIsEditing(true);
    }
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photoURL: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser(formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    // Reset form to original user data
    setFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone || '',
      photoURL: user.photoURL || '',
    });
    setIsEditing(false);
  };

  const commonInputClasses = "w-full bg-background border-border rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm p-3";
  const tableClasses = "min-w-full divide-y divide-border";
  const tdLabelClasses = "px-6 py-4 whitespace-nowrap text-sm font-medium text-text-secondary bg-gray-50/50 w-1/3";
  const tdValueClasses = "px-6 py-4 whitespace-nowrap text-sm text-text-primary";

  return (
    <div className="max-w-4xl w-full mx-auto">
      
      {/* --- NEW: Notification Banner --- */}
      {isEditing && !user.phone && (
        <div className="mb-6 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-md shadow-sm">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                <span className="font-bold">Registration Incomplete:</span> Please add your phone number to finish setting up your profile.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-surface p-8 rounded-lg shadow-md border border-border">
        {/* Header Section */}
        <div className="flex flex-col items-center sm:flex-row sm:items-start space-y-4 sm:space-y-0 sm:space-x-6 mb-8">
          <div className="relative">
            <img
              className="h-24 w-24 rounded-full object-cover ring-4 ring-primary/20"
              src={isEditing ? formData.photoURL : user.photoURL}
              alt="User avatar"
            />
            {isEditing && (
              <>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handlePhotoChange}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-1 -right-1 bg-white p-1.5 rounded-full shadow-md hover:bg-gray-100 transition-colors"
                  aria-label="Change photo"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-text-primary" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                    <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
                  </svg>
                </button>
              </>
            )}
          </div>
          <div className="text-center sm:text-left flex-grow">
            <h2 className="text-2xl font-bold text-text-primary">{user.name}</h2>
            <p className="text-text-secondary">{user.email}</p>
          </div>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="w-full sm:w-auto px-4 py-2 bg-primary text-white font-semibold rounded-md hover:bg-primary-hover transition-colors"
            >
              Edit Profile
            </button>
          )}
        </div>

        {isEditing ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-text-primary mb-1">First Name</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className={commonInputClasses}
                  required
                />
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-text-primary mb-1">Last Name</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className={commonInputClasses}
                  required
                />
              </div>
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-text-primary mb-1">Email Address</label>
              <input
                type="email"
                id="email"
                value={user.email}
                className={`${commonInputClasses} bg-gray-100 cursor-not-allowed opacity-70`}
                readOnly
                title="Email cannot be changed"
              />
              <p className="mt-1 text-xs text-text-secondary">Email address cannot be changed.</p>
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-text-primary mb-1">Phone Number <span className="text-red-500">*</span></label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className={`${commonInputClasses} ${!user.phone && 'ring-2 ring-yellow-400'}`}
                placeholder="+1 (555) 000-0000"
                required // Force HTML validation
              />
            </div>

            <div className="pt-4 flex flex-col sm:flex-row gap-4 border-t border-border mt-6">
              <button
                type="submit"
                className="w-full sm:w-auto flex-1 py-2 px-4 bg-primary hover:bg-primary-hover text-white font-bold rounded-md shadow-sm transition-colors"
              >
                Save Changes
              </button>
              {/* Only show Cancel if they ALREADY have a phone number. Otherwise, force them to save. */}
              {user.phone && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="w-full sm:w-auto flex-1 py-2 px-4 bg-surface hover:bg-gray-100 border border-border text-text-primary font-bold rounded-md shadow-sm transition-colors"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        ) : (
          // VIEW MODE: Display as a Table
          <div className="border border-border rounded-md overflow-hidden">
            <table className={tableClasses}>
              <tbody className="bg-surface divide-y divide-border">
                <tr>
                  <td className={tdLabelClasses}>Full Name</td>
                  <td className={tdValueClasses}>{user.name}</td>
                </tr>
                <tr>
                  <td className={tdLabelClasses}>Email Address</td>
                  <td className={tdValueClasses}>{user.email}</td>
                </tr>
                <tr>
                  <td className={tdLabelClasses}>Phone Number</td>
                  <td className={tdValueClasses}>{user.phone || 'Not provided'}</td>
                </tr>
                <tr>
                  <td className={tdLabelClasses}>Account Role</td>
                  <td className={tdValueClasses}>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                      User
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className={tdLabelClasses}>Member Since</td>
                  <td className={tdValueClasses}>
                    {new Date().toLocaleDateString()}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile;