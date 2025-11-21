import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useGeolocation } from '../hooks/useGeolocation';
import type { Issue, GeolocationPosition, User } from '../types';
// Import the AI detector
import { loadModel, detectPothole } from '../utils/potholeDetector';
// 🔑 FIX: Correct Capacitor imports
import { Capacitor } from '@capacitor/core';
import { Camera, CameraResultType, CameraSource, CameraDirection } from '@capacitor/camera';


interface IssueFormProps {
  onSubmit: (issue: Omit<Issue, 'id' | 'timestamp' | 'status'>) => Promise<void> | void;
  currentUser: User | null;
}

const issueTypes = ['Pothole', 'Streetlight Out', 'Trash'];

const IssueForm: React.FC<IssueFormProps> = ({ onSubmit, currentUser }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState(issueTypes[0]);
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState<string>('');
  const [location, setLocation] = useState<GeolocationPosition | null>(null);
  
  // AI State
  const [potholeConfidence, setPotholeConfidence] = useState<number | null>(null);
  const [isCheckingAI, setIsCheckingAI] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    loading: geolocationLoading,
    error: geolocationError,
    position: currentPosition,
    getLocation,
  } = useGeolocation();
  
  useEffect(() => {
    loadModel();
  }, []);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
    }
  }, [currentUser]);

  useEffect(() => {
    getLocation();
  }, [getLocation]);
  
  useEffect(() => {
    if (currentPosition) {
      setLocation(currentPosition);
    }
  }, [currentPosition]);

  // 🔑 AI HELPER FUNCTION
  const runPotholeCheck = (base64Data: string) => {
    if (type !== 'Pothole') {
      setPotholeConfidence(null);
      return;
    }

    setIsCheckingAI(true);
    const img = new Image();
    img.src = base64Data;
    img.onload = async () => {
      const confidence = await detectPothole(img);
      setPotholeConfidence(confidence);
      setIsCheckingAI(false);
    };
  };

  useEffect(() => {
    if (type !== 'Pothole') {
        setPotholeConfidence(null);
    } else if (photo) {
        runPotholeCheck(photo);
    }
  }, [type, photo]);


  // 🔑 NEW: Function to handle photo capture using Capacitor
  // FILE: IssueForm.tsx (handleTakePhotoNative function)

const handleTakePhotoNative = async () => {
  try {
    const image = await Camera.getPhoto({
      quality: 90,
      resultType: CameraResultType.DataUrl,
      allowEditing: false,
      source: CameraSource.Camera,

      // ⭐ Keep this — the intent will use it AFTER manifest fix
      direction: CameraDirection.Rear,
    });

    if (image.dataUrl) {
      setPhoto(image.dataUrl);
      runPotholeCheck(image.dataUrl);
    }

  } catch (error) {
    console.error("Camera error:", error);
    alert("Could not open camera. Check permissions.");
  }
};


  
  const handleChangePhoto = () => {
    setPhoto('');
    setPotholeConfidence(null); // Reset AI score
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPhoto(result);
        runPotholeCheck(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !description) {
      alert('Please fill out your name and a description of the issue.');
      return;
    }
    if (!photo) {
      alert('A photo of the issue is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({ name, type, description, photo, location });
    } catch (error) {
      console.error("Error submitting form:", error);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl w-full mx-auto bg-surface p-8 rounded-lg shadow-md border border-border">
      <div className="mb-8 text-center">
         <h2 id="modal-title" className="text-3xl font-bold text-text-primary tracking-tight">Report a Community Issue</h2>
         <p className="mt-2 text-text-secondary">Fill out the form below to submit a report.</p>
      </div>
     
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-text-primary mb-1">
            Your Name
          </label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            readOnly={!!currentUser}
            className="w-full bg-background border-border rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm p-3 read-only:bg-gray-100 read-only:cursor-not-allowed"
            placeholder="Jane Doe"
          />
        </div>

        <div>
          <label htmlFor="type" className="block text-sm font-medium text-text-primary mb-1">
            Issue Type
          </label>
          <select
            id="type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full bg-background border-border rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm p-3"
          >
            {issueTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-text-primary mb-1">
            Description
          </label>
          <textarea
            id="description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            className="w-full bg-background border-border rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm p-3"
            placeholder="Describe the issue in detail..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Photo</label>
          <div className="mt-1 flex flex-col items-center justify-center p-4 min-h-[16rem] bg-background rounded-md border-2 border-border border-dashed">
            {photo ? (
              <div className="space-y-4 text-center w-full">
                <img src={photo} alt="Issue preview" className="mx-auto max-h-48 w-auto object-contain rounded-md" />
                
                {/* AI RESULTS SECTION */}
                {type === 'Pothole' && (
                    <div className="mt-4">
                         {isCheckingAI ? (
                             <span className="text-sm text-gray-500 animate-pulse">🤖 AI is analyzing image...</span>
                         ) : potholeConfidence !== null ? (
                             potholeConfidence > 0.5 ? (
                                 <div className="inline-flex items-center px-4 py-2 rounded-md bg-green-50 border border-green-200 text-green-700">
                                     <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                     <span>Verified Pothole ({(potholeConfidence * 100).toFixed(0)}% confidence)</span>
                                 </div>
                             ) : (
                                 <div className="inline-flex items-center px-4 py-2 rounded-md bg-red-50 border border-red-200 text-red-700">
                                     <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                                     <span>Warning: AI does not detect a pothole here ({(potholeConfidence * 100).toFixed(0)}%)</span>
                                 </div>
                             )
                         ) : null}
                    </div>
                )}

                <div className="mt-4">
                    <button 
                    type="button" 
                    onClick={handleChangePhoto} 
                    className="px-4 py-2 bg-primary text-white font-semibold rounded-md hover:bg-primary-hover transition-colors"
                    >
                    Change Photo
                    </button>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <p className="text-text-secondary">A photo of the issue is required.</p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <button 
                        type="button" 
                        onClick={handleTakePhotoNative} 
                        className="w-full sm:w-auto flex items-center justify-center space-x-2 px-4 py-2 bg-primary text-white font-semibold rounded-md hover:bg-primary-hover transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M2 6a2 2 0 012-2h12a2 2 0 012 2v8a2 2 0 01-2-2H4a2 2 0 01-2-2V6zM6 10a2 2 0 100-4 2 2 0 000 4z" />
                            <path d="M14.06 14.856A.5.5 0 0113.5 15h-1a.5.5 0 01-.5-.5v-1.18c0-.285.112-.558.31-.758l1.438-1.438a.5.5 0 01.707 0l1.438 1.438c.198.2.31.473.31.758V14.5a.5.5 0 01-.5.5h-1a.5.5 0 01-.44-.144z" />
                        </svg>
                        <span>Take Photo</span>
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*" className="hidden" />
                    <button 
                        type="button" 
                        onClick={handleUploadClick} 
                        className="w-full sm:w-auto flex items-center justify-center space-x-2 px-4 py-2 bg-surface border border-border text-text-primary font-semibold rounded-md hover:bg-gray-50 transition-colors"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                        </svg>
                        <span>Upload from Gallery</span>
                    </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Location
          </label>
          <div className="flex items-center space-x-4 p-4 bg-background rounded-md border border-border">
            <button
              type="button"
              onClick={getLocation}
              disabled={geolocationLoading}
              className="px-4 py-2 bg-primary text-white font-semibold rounded-md hover:bg-primary-hover disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {geolocationLoading ? 'Fetching...' : 'Get Current Location'}
            </button>
            <div className="text-sm text-text-secondary">
              {location ? (
                <a 
                    href={`https://maps.google.com/?q=${location.lat},${location.lng}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="hover:text-primary transition-colors font-medium"
                >
                    Lat: {location.lat.toFixed(4)}, Lng: {location.lng.toFixed(4)} (View on map)
                </a>
              ) : geolocationError ? (
                <span className="text-red-500">{geolocationError.message}</span>
              ) : (
                <span>{geolocationLoading ? 'Fetching location...' : 'Please grant location permission.'}</span>
              )}
            </div>
          </div>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-3 px-4 bg-primary hover:bg-primary-hover text-white font-bold rounded-md shadow-sm transition-all transform hover:scale-[1.02] duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary ${isSubmitting ? 'opacity-75 cursor-not-allowed' : ''}`}
          >
             {isSubmitting ? (
               <span className="flex items-center justify-center">
                 <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                 </svg>
                 Uploading & Submitting...
               </span>
             ) : (
               'Submit Report'
             )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default IssueForm;