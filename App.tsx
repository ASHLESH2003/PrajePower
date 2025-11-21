import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import type { Issue, User } from './types';
import { Status, View } from './types';
import IssueForm from './components/IssueForm';
import Sidebar from './components/Sidebar';
import IssueGrid from './components/IssueGrid';
import LoginPage from './components/LoginPage';
import UserProfile from './components/UserProfile';

// --- HELPER: Convert Camera Base64 to Image File ---
const base64ToBlob = (base64: string) => {
  const parts = base64.split(';base64,');
  const contentType = parts[0].split(':')[1];
  const raw = window.atob(parts[1]);
  const rawLength = raw.length;
  const uInt8Array = new Uint8Array(rawLength);
  for (let i = 0; i < rawLength; ++i) {
    uInt8Array[i] = raw.charCodeAt(i);
  }
  return new Blob([uInt8Array], { type: contentType });
};

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]); // Start with empty array, we load from DB
  const [currentView, setCurrentView] = useState<View>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isDesktopSidebarExpanded, setIsDesktopSidebarExpanded] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // 1. Listen for Supabase Auth Changes
  useEffect(() => {
    // Check active session on load (Runs once when page refreshes)
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setIsAuthenticated(true);
        fetchUserProfile(session.user.id);
        fetchIssues();
      }
    });

    // Listen for changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      
      // CASE 1: User explicitly logs in
      if (event === 'SIGNED_IN' && session) {
        setIsAuthenticated(true);
        fetchUserProfile(session.user.id);
        fetchIssues();
        // We DO NOT force the view here, to prevent resets
      } 
      // CASE 2: User logs out
      else if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
        setCurrentUser(null);
        setIssues([]);
        setCurrentView('all'); // Reset view only on logout
      }
      // CASE 3: Background updates (Alt+Tab, Token Refresh)
      // We deliberately DO NOTHING here.
      // This preserves your current state/view.
    });

    return () => subscription.unsubscribe();
  }, []);

  // 2. Helper to get user details from 'profiles' table
  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        return;
      }

      if (data) {
        setCurrentUser({
          name: `${data.first_name} ${data.last_name}`,
          firstName: data.first_name,
          lastName: data.last_name,
          email: data.email,
          phone: data.phone, 
          photoURL: data.avatar_url || `https://ui-avatars.com/api/?name=${data.first_name}+${data.last_name}&background=random&color=fff`
        });

        // --- THE FIX IS HERE ---
        // Only force navigation if the profile is incomplete.
        if (!data.phone) {
          setCurrentView('profile');
        } 
        // We REMOVED the 'else { setCurrentView('all') }' block.
        // This prevents the app from resetting your view when you Alt+Tab.
      }
    } catch (error) {
      console.error('Unexpected error fetching profile:', error);
    }
  };

  // 3. Helper to Fetch Issues from Database
  const fetchIssues = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // We select * from issues. RLS Policy ensures we only get our own issues.
      const { data, error } = await supabase
        .from('issues')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        // Map Database Columns (snake_case) to UI Types (camelCase)
        const loadedIssues: Issue[] = data.map(item => ({
          id: item.id,
          name: item.name,
          type: item.type,
          description: item.description,
          location: item.location,
          photo: item.photo_url, // Map photo_url -> photo
          status: item.status as Status,
          timestamp: new Date(item.created_at),
        }));
        setIssues(loadedIssues);
      }
    } catch (error) {
      console.error('Error loading issues:', error);
    }
  };

  // 4. Handlers
  const handleLoginSuccess = () => {
    setCurrentView('all');
  };

  const handleSignUpSuccess = () => {
    // Handled by Supabase Auth flow
  };
  
  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleUpdateUser = async (updatedData: Partial<User>) => {
    if (!currentUser) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert("No active session found.");
        return;
      }

      const updates = {
        first_name: updatedData.firstName,
        last_name: updatedData.lastName,
        phone: updatedData.phone,
        avatar_url: updatedData.photoURL,
        updated_at: new Date(),
      };

      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id);

      if (error) throw error;

      const updatedUser = {
        ...currentUser,
        ...updatedData,
        name: `${updatedData.firstName || currentUser.firstName} ${updatedData.lastName || currentUser.lastName}`,
      };
      setCurrentUser(updatedUser);
      alert("Profile updated successfully!");

    } catch (error: any) {
      console.error('Error updating profile:', error);
      alert('Failed to save changes: ' + error.message);
    }
  };

  // --- NEW: Handle Reporting Issue with Database & Storage ---
  const handleReportIssue = async (newIssue: Omit<Issue, 'id' | 'timestamp' | 'status'>) => {
    try {
      // A. Check User
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert("You must be logged in to report an issue.");
        return;
      }

      // B. Upload Photo
      const photoBlob = base64ToBlob(newIssue.photo);
      const fileName = `${user.id}/${Date.now()}.jpg`; 

      const { error: uploadError } = await supabase.storage
        .from('issue-photos')
        .upload(fileName, photoBlob);

      if (uploadError) throw uploadError;

      // C. Get Photo URL
      const { data: { publicUrl } } = supabase.storage
        .from('issue-photos')
        .getPublicUrl(fileName);

      // D. Save Data to Database
      const { data: issueData, error: dbError } = await supabase
        .from('issues')
        .insert([
          {
            user_id: user.id,
            name: newIssue.name,
            type: newIssue.type,
            description: newIssue.description,
            location: newIssue.location,
            photo_url: publicUrl, // Save the URL, not base64
            status: 'PENDING'
          }
        ])
        .select()
        .single();

      if (dbError) throw dbError;

      // E. Update Local State
      const formattedIssue: Issue = {
        id: issueData.id,
        name: issueData.name,
        type: issueData.type,
        description: issueData.description,
        location: issueData.location,
        photo: issueData.photo_url,
        status: issueData.status as Status,
        timestamp: new Date(issueData.created_at),
      };

      setIssues(prevIssues => [formattedIssue, ...prevIssues]);
      setCurrentView('all'); 
      setIsMobileSidebarOpen(false);
      alert("Issue reported successfully!");

    } catch (error: any) {
      console.error("Error reporting issue:", error);
      alert("Failed to report issue: " + error.message);
    }
  };

  const handleNavigate = (view: View) => {
    setCurrentView(view);
    setIsMobileSidebarOpen(false);
  };

  // 5. Filter Logic
  const filteredIssues = issues
    // Note: Supabase RLS already filters by user ID, 
    // but this double-checks the visual filter if you want strict name matching.
    // .filter(issue => currentUser && issue.name === currentUser.name) 
    .filter(issue => currentView === 'all' || issue.status === currentView)
    .filter(issue => 
      issue.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const filterTitles: { [key in View]: string } = {
    'report': 'Report a New Issue',
    [Status.PENDING]: 'Pending Issues',
    [Status.IN_PROGRESS]: 'In Progress Issues',
    [Status.RESOLVED]: 'Resolved Issues',
    'all': 'All Issues',
    'profile': 'My Profile',
  };

  const subtitles: { [key in View]?: string } = {
    'all': 'A centralized hub to view all community-reported issues.',
    [Status.PENDING]: 'Issues that have been reported and are awaiting review.',
    [Status.IN_PROGRESS]: 'Issues that are currently being worked on.',
    [Status.RESOLVED]: 'Issues that have been successfully resolved.',
    'profile': 'View and manage your personal information.',
  };
  const currentSubtitle = subtitles[currentView] ?? '';

  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} onSignUpSuccess={handleSignUpSuccess} />;
  }

  const renderContent = () => {
    if (currentView === 'report') {
      return <IssueForm onSubmit={handleReportIssue} currentUser={currentUser} />;
    }
    if (currentView === 'profile') {
      return currentUser ? <UserProfile user={currentUser} onUpdateUser={handleUpdateUser} /> : null;
    }
    return (
      <>
        <div className="mb-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
              </svg>
            </div>
            <input
              type="search"
              id="issue-search"
              placeholder="Search by reporter name, type, or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full max-w-lg bg-surface border-border rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm p-3 pl-10"
            />
          </div>
        </div>
        <IssueGrid issues={filteredIssues} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background text-text-primary font-sans flex antialiased">
      <Sidebar 
        isDesktopExpanded={isDesktopSidebarExpanded}
        onToggleDesktop={() => setIsDesktopSidebarExpanded(!isDesktopSidebarExpanded)}
        isMobileOpen={isMobileSidebarOpen}
        onNavigate={handleNavigate}
        currentView={currentView}
        currentUser={currentUser}
        onLogout={handleLogout}
      />
      
      <button
        onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        className={`md:hidden fixed top-4 left-4 z-50 p-2 rounded-md text-text-primary bg-surface/50 backdrop-blur-sm shadow-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary transition-transform duration-300 ease-in-out ${isMobileSidebarOpen ? 'translate-x-64' : 'translate-x-0'}`}
        aria-label={isMobileSidebarOpen ? "Close menu" : "Open menu"}
      >
        {isMobileSidebarOpen ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h7" />
          </svg>
        )}
      </button>

      {isMobileSidebarOpen && (
        <div 
          onClick={() => setIsMobileSidebarOpen(false)} 
          className="fixed inset-0 bg-black/60 z-20 md:hidden"
          aria-hidden="true"
        />
      )}

      <main className={`flex-1 flex flex-col overflow-y-auto md:transition-all md:duration-300 ${isDesktopSidebarExpanded ? 'md:ml-64' : 'md:ml-20'}`}>
        <header className="md:hidden flex items-center justify-center p-4 h-16 border-b border-border bg-surface sticky top-0 z-10">
          <h1 className="text-lg font-semibold text-text-primary whitespace-nowrap">
            {filterTitles[currentView]}
          </h1>
        </header>

        <div className="p-6 md:p-10 flex-grow">
          <div className="max-w-7xl mx-auto">
             <header className="mb-8 hidden md:block">
                  <div>
                    <h1 className="text-3xl font-bold text-text-primary tracking-tight">{filterTitles[currentView]}</h1>
                    <p className="text-text-secondary mt-1 text-base">
                      {currentSubtitle}
                    </p>
                  </div>
              </header>

            {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;