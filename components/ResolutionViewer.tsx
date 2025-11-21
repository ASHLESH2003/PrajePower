import React from 'react';
import type { Issue } from '../types';

interface ResolutionViewerProps {
    issue: Issue;
    onClose: () => void;
}

const ResolutionViewer: React.FC<ResolutionViewerProps> = ({ issue, onClose }) => {
    
    // Only show if we have proof
    const hasProof = issue.resolutionPhoto;

    if (!hasProof) return null; 

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 transition-opacity" onClick={onClose}>
            <div 
                className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col" 
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">✅ Resolution Proof: {issue.title}</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-900">
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                {/* Content - Scrollable */}
                <div className="p-4 overflow-y-auto flex-1">
                    
                    {/* Photo Viewer */}
                    <div className="mb-4">
                        <a href={issue.resolutionPhoto} target="_blank" rel="noopener noreferrer" className="block relative group">
                            <img 
                                src={issue.resolutionPhoto} 
                                alt="Repair Proof" 
                                className="w-full h-auto rounded-lg object-cover border border-gray-300 transition-opacity group-hover:opacity-80" 
                            />
                            <span className="absolute bottom-2 right-2 bg-black bg-opacity-60 text-white px-2 py-1 text-xs rounded">
                                View Full Size
                            </span>
                        </a>
                    </div>
                    
                    {/* Notes */}
                    <div>
                        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Resolution Notes:</p>
                        <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-400 text-sm">
                            {issue.resolution || "The administrator did not provide specific resolution notes."}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-3 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Close Viewer
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ResolutionViewer;