import React from 'react';
import { Status, View, User } from '../types';

interface SidebarProps {
    isDesktopExpanded: boolean;
    isMobileOpen: boolean;
    onNavigate: (view: View) => void;
    currentView: View;
    onToggleDesktop: () => void;
    currentUser: User | null;
    onLogout: () => void;
}

const NavLink: React.FC<{
    onClick: () => void;
    isActive: boolean;
    isDesktopExpanded: boolean;
    children: React.ReactNode;
    icon: React.ReactNode;
}> = ({ onClick, isActive, isDesktopExpanded, children, icon }) => {
    const baseClasses = "flex items-center space-x-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors duration-200 w-full";
    const activeClasses = "bg-primary text-white";
    const inactiveClasses = "text-text-secondary hover:bg-gray-100 hover:text-text-primary";

    return (
        <button onClick={onClick} className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}>
            {icon}
            <span className={`whitespace-nowrap transition-opacity duration-200 ${isDesktopExpanded ? 'opacity-100' : 'md:opacity-0'}`}>{children}</span>
        </button>
    );
};


const Sidebar: React.FC<SidebarProps> = ({ isDesktopExpanded, isMobileOpen, onNavigate, currentView, onToggleDesktop, currentUser, onLogout }) => {
    const filters: ('all' | Status.IN_PROGRESS | Status.RESOLVED)[] = ['all', Status.IN_PROGRESS, Status.RESOLVED];

    const filterIcons = {
        'all': (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
        ),
        [Status.IN_PROGRESS]: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h5M20 20v-5h-5M4 20h5v-5M20 4h-5v5" />
            </svg>
        ),
        [Status.RESOLVED]: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
        ),
    };

    return (
        <aside className={`fixed top-0 left-0 h-full bg-surface border-r border-border p-4 flex flex-col space-y-6 flex-shrink-0 w-64 transition-transform duration-300 ease-in-out z-30 md:transition-all md:duration-300 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 ${isDesktopExpanded ? 'md:w-64' : 'md:w-20'}`}>
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 px-2 overflow-hidden">
                    {/* // START OF LOGO REPLACEMENT 
                        // Replaced SVG with the image tag. 
                        // NOTE: h-8 is the height of the original SVG (32px).
                        // I'm using h-8 here to match the small collapsed icon size, 
                        // and I've kept the rounded-lg class for consistency with the login screen.
                    */}
                    <img
                        src="/CropLogo.png"
                        alt="App Logo"
                        className="h-8 w-8 text-primary flex-shrink-0 rounded-lg" // h-8 matches the original SVG size
                    />

                    <h1 className={`text-xl font-bold text-text-primary whitespace-nowrap transition-opacity duration-200 ${isDesktopExpanded ? 'opacity-100' : 'md:opacity-0'}`}>
                        {/* You can replace this H1 with the full logo image if preferred, 
                           but keeping the text maintains the dynamic behavior. */}
                        Praje Power
                    </h1>
                    {/* // END OF LOGO REPLACEMENT 
                    */}
                </div>
                <div className="flex justify-start">
                    <button
                        onClick={onToggleDesktop}
                        className="p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary hidden md:block"
                        aria-label="Toggle menu"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                </div>
            </div>

            <button
                onClick={() => onNavigate('report')}
                className={`w-full py-2.5 px-3 bg-primary hover:bg-primary-hover text-white font-bold rounded-md transition-all transform hover:scale-105 duration-300 flex items-center justify-center space-x-2 overflow-hidden`}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                <span className={`whitespace-nowrap transition-opacity duration-200 ${isDesktopExpanded ? 'opacity-100' : 'md:opacity-0'}`}>Report New Issue</span>
            </button>

            <nav className="flex-1 flex flex-col space-y-1 overflow-y-auto overflow-x-hidden">
                <div>
                    <p className={`px-3 text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2 transition-opacity duration-200 ${isDesktopExpanded ? 'opacity-100' : 'md:opacity-0'}`}>Track Issues</p>
                    {filters.map(filter => (
                        <NavLink
                            key={filter}
                            onClick={() => onNavigate(filter)}
                            isActive={currentView === filter}
                            isDesktopExpanded={isDesktopExpanded}
                            icon={filterIcons[filter]}
                        >
                            <span className="whitespace-nowrap">{filter === 'all' ? 'All Issues' : filter}</span>
                        </NavLink>
                    ))}
                </div>
            </nav>

            <div className="mt-auto pt-4 border-t border-border">
                {currentUser && (
                    <button
                        onClick={() => onNavigate('profile')}
                        className={`w-full flex items-center space-x-3 p-2 rounded-md transition-colors ${currentView === 'profile' ? 'bg-gray-100' : 'hover:bg-gray-100'}`}
                    >
                        <img src={currentUser.photoURL} alt="User" className="h-10 w-10 rounded-full flex-shrink-0" />
                        <div className={`flex-1 text-left overflow-hidden transition-opacity duration-200 ${isDesktopExpanded ? 'opacity-100' : 'md:opacity-0'}`}>
                            <p className="text-sm font-semibold text-text-primary truncate">{currentUser.name}</p>
                            <p className="text-xs text-text-secondary truncate">{currentUser.email}</p>
                        </div>
                        <div className={`transition-opacity duration-200 ${isDesktopExpanded ? 'opacity-100' : 'md:opacity-0'}`}>
                            <button onClick={(e) => { e.stopPropagation(); onLogout(); }} className="p-2 rounded-md hover:bg-gray-200" aria-label="Logout">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-text-secondary" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                    </button>
                )}
            </div>
        </aside>
    );
};

export default Sidebar;