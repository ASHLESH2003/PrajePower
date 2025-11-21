import React from 'react';
import { Issue, Status } from '../types';

interface IssueCardProps {
  issue: Issue;
}

const IssueCard: React.FC<IssueCardProps> = ({ issue }) => {
  const statusColors = {
    [Status.PENDING]: 'bg-status-pending-bg text-status-pending-text border-status-pending-border',
    [Status.IN_PROGRESS]: 'bg-status-inprogress-bg text-status-inprogress-text border-status-inprogress-border',
    [Status.RESOLVED]: 'bg-status-resolved-bg text-status-resolved-text border-status-resolved-border',
  };

  const statusLabels = {
    [Status.PENDING]: 'Pending',
    [Status.IN_PROGRESS]: 'In Progress',
    [Status.RESOLVED]: 'Resolved',
  };

  // 🔑 Helper function to safely format the date
  const formatDate = (timestamp: number | Date) => {
    try {
      return new Date(timestamp).toLocaleDateString();
    } catch {
      return 'N/A';
    }
  };

  // 🔑 Helper function to safely create the Google Maps URL
  const createMapUrl = (lat: number, lng: number): string => {
    // FIX: Corrected URL format to use the standard Google Maps query parameter 'q'.
    const coords = `${lat},${lng}`;
    // Using 'https://maps.google.com/?q=' is the universal way to drop a pin.
    return `https://maps.google.com/?q=${encodeURIComponent(coords)}`;
  };


  return (
    <div className="bg-surface rounded-lg shadow-sm border border-border overflow-hidden hover:shadow-md transition-shadow duration-200 flex flex-col h-full">
      <div className="relative h-48 bg-gray-200">
        <img
          src={issue.photo}
          alt={issue.type}
          className="w-full h-full object-cover"
          onError={(e) => {
            // Fallback image if the photo fails to load
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x200?text=No+Image';
          }}
        />
        <div className="absolute top-3 right-3">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusColors[issue.status]}`}>
            {statusLabels[issue.status]}
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <div>
            <p className="text-xs text-text-secondary font-medium uppercase tracking-wider">{issue.type}</p>
            <h3 className="text-lg font-bold text-text-primary mt-1 line-clamp-1">{issue.description}</h3>
          </div>
        </div>

        <p className="text-sm text-text-secondary mb-4 line-clamp-2 flex-grow">
          Reported by {issue.name}
        </p>

        <div className="mt-auto pt-4 border-t border-border flex items-center justify-between text-xs text-text-secondary">
          <div className="flex items-center">
            <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {formatDate(issue.timestamp)}
          </div>

          {/* LOCATION CHECK: Use the new createMapUrl helper function */}
          {issue.location ? (
            <a
              href={createMapUrl(issue.location.lat, issue.location.lng)} // FIX APPLIED HERE
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center hover:text-primary transition-colors"
            >
              <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Map
            </a>
          ) : (
            <span className="flex items-center text-gray-400 cursor-not-allowed">
              <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
              No Location
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default IssueCard;