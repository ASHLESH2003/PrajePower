import React, { useState } from 'react';
import type { Issue } from '../types';
import IssueCard from './IssueCard';
// Assuming ResolutionViewer is a direct sibling file in the same directory:
import ResolutionViewer from './ResolutionViewer'; 


interface IssueGridProps {
  issues: Issue[];
}

const IssueGrid: React.FC<IssueGridProps> = ({ issues }) => {
  // State to hold the issue object whose resolution is currently being viewed
  const [selectedResolution, setSelectedResolution] = useState<Issue | null>(null);

  // Function passed to IssueCard to open the viewer
  const handleViewResolution = (issue: Issue) => {
    setSelectedResolution(issue);
  };

  const handleCloseViewer = () => {
    setSelectedResolution(null);
  };

  return (
    <div>
      {/* --- ISSUE GRID RENDERING --- */}
      {issues.length === 0 ? (
        <div className="text-center py-16 px-6 bg-surface rounded-lg border border-border">
            <svg xmlns="http://www.w3c.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="mt-2 text-lg font-medium text-text-primary">No Issues Found</h3>
            <p className="mt-1 text-sm text-text-secondary">There are no issues that match the current filter and search criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {issues.map(issue => (
            <IssueCard 
              key={issue.id} 
              issue={issue} 
              onViewResolution={handleViewResolution} // Passed the handler here
            />
          ))}
        </div>
      )}
      
      {/* --- RESOLUTION VIEWER MODAL --- */}
      {selectedResolution && (
        <ResolutionViewer 
          issue={selectedResolution} 
          onClose={handleCloseViewer}
        />
      )}
    </div>
  );
};

export default IssueGrid;