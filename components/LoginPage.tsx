import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import type { User } from '../types';
// 🔑 IMPORT FIX: Import Capacitor for environment detection
import { Capacitor } from '@capacitor/core';

// We don't need the custom SignUpData type anymore because Supabase handles it
interface LoginPageProps {
  onLoginSuccess: () => void;
  // We keep this prop to maintain compatibility, but Supabase will handle the actual session
  onSignUpSuccess: (newUser: any) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [view, setView] = useState<'login' | 'signup'>('login');
  const [loading, setLoading] = useState(false);

  // Form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // 🔑 GOOGLE LOGIN FIX: Conditional Redirect for Capacitor
  const handleGoogleLogin = async () => {
    setLoading(true);

    // Check if the app is running natively (using the TypeScript fix)
    const isNative = (Capacitor as any).isNative;

    // Define the custom scheme URL for mobile deep linking
    const mobileRedirectTo = 'com.praje.power://login-callback';

    // Set redirectTo based on environment
    const redirectTo = isNative ? mobileRedirectTo : undefined;

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        // If on mobile, use the custom scheme; otherwise, use Supabase default (undefined)
        redirectTo: redirectTo,
      }
    });

    if (error) {
      alert(error.message);
    }
    setLoading(false);
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert(error.message);
    } else {
      // App.tsx will detect the session change automatically
    }
    setLoading(false);
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }
    if (!firstName || !lastName || !email || !password) {
      alert("Please fill in all required fields.");
      return;
    }

    setLoading(true);

    // Sign up with Supabase
    // We pass extra fields (name, phone) in 'options.data' 
    // so our Database Trigger can save them to the 'profiles' table.
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
          phone: phone,
          full_name: `${firstName} ${lastName}` // Helper for Google/Email parity
        },
      },
    });

    if (error) {
      alert(error.message);
    } else {
      alert("Registration successful! Check your email to confirm your account.");
      setView('login');
    }
    setLoading(false);
  };

  const commonInputClasses = "w-full bg-background border-border rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm p-3";

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <img
            src="/CropLogo.png"
            alt="Your Application Logo"
            // UPDATED CLASSES: Slightly larger height and added rounded corners
            className="mx-auto h-[150px] w-auto mb-4 rounded-lg"
          />
        </div>

        <div className="bg-surface p-8 rounded-lg shadow-md border border-border">
          {view === 'login' ? (
            <>
              <div className="text-center mb-6">
                <h2 className="text-xl font-semibold text-text-primary">Welcome Back!</h2>
                <p className="text-sm text-text-secondary mt-1">Sign in to continue reporting and tracking issues.</p>
              </div>

              <form onSubmit={handleEmailLogin} className="space-y-4 mb-4">
                <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required className={commonInputClasses} />
                <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required className={commonInputClasses} />
                <button disabled={loading} type="submit" className="w-full py-3 px-4 bg-primary hover:bg-primary-hover text-white font-bold rounded-md shadow-sm transition-all">
                  {loading ? 'Loading...' : 'Log In'}
                </button>
              </form>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-300"></div></div>
                <div className="relative flex justify-center text-sm"><span className="px-2 bg-surface text-text-secondary">Or continue with</span></div>
              </div>

              <button
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full flex items-center justify-center px-4 py-3 border border-border rounded-md shadow-sm text-sm font-medium text-text-primary bg-surface hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
              >
                <svg className="w-5 h-5 mr-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48px" height="48px">
                  <path fill="#4285F4" d="M43.611,20.083H24v8.994h10.963c-0.523,2.94-2.106,5.55-4.8,7.27v6.002h7.684C43.08,37.317,45.894,29.3,45.894,20.083z" />
                  <path fill="#34A853" d="M24,48c6.48,0,11.93-2.13,15.898-5.823l-7.684-6.002c-2.15,1.446-4.92,2.306-8.214,2.306c-6.3,0-11.613-4.24-13.5-9.924H3.014v6.234C6.95,43.076,14.86,48,24,48z" />
                  <path fill="#FBBC05" d="M10.5,28.083c-0.476-1.428-0.742-2.94-0.742-4.482s0.266-3.054,0.742-4.482V13.117H3.014C1.305,16.516,0,20.57,0,24.917s1.305,8.401,3.014,11.8l7.486-5.834V28.083z" />
                  <path fill="#EA4335" d="M24,9.817c3.484,0,6.48,1.186,8.964,3.59l6.78-6.78C35.923,2.23,30.473,0,24,0C14.86,0,6.95,4.924,3.014,13.117l7.486,5.834C12.387,14.057,17.7,9.817,24,9.817z" />
                </svg>
                Sign in with Google
              </button>
              <p className="text-center text-sm text-text-secondary mt-6">
                Don't have an account?{' '}
                <button onClick={() => setView('signup')} className="font-medium text-primary hover:underline">
                  Sign up
                </button>
              </p>
            </>
          ) : (
            <>
              <div className="text-center mb-6">
                <h2 className="text-xl font-semibold text-text-primary">Create an Account</h2>
                <p className="text-sm text-text-secondary mt-1">Join the community and start making a difference.</p>
              </div>
              <form onSubmit={handleSignUpSubmit} className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <input type="text" placeholder="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required className={commonInputClasses} />
                  <input type="text" placeholder="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} required className={commonInputClasses} />
                </div>
                <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required className={commonInputClasses} />
                <input type="tel" placeholder="Phone Number (Optional)" value={phone} onChange={(e) => setPhone(e.target.value)} className={commonInputClasses} />
                <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required className={commonInputClasses} />
                <input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className={commonInputClasses} />
                <button
                  disabled={loading}
                  type="submit"
                  className="w-full py-3 px-4 bg-primary hover:bg-primary-hover text-white font-bold rounded-md shadow-sm transition-all"
                >
                  {loading ? 'Creating Account...' : 'Sign Up'}
                </button>
              </form>
              <p className="text-center text-sm text-text-secondary mt-6">
                Already have an account?{' '}
                <button onClick={() => setView('login')} className="font-medium text-primary hover:underline">
                  Log in
                </button>
              </p>
            </>
          )}
        </div>

        <p className="text-center text-xs text-text-secondary mt-8 px-4">
          By signing in or creating an account, you agree to our Terms of Service.
        </p>
      </div>

    </div>
  );
};

export default LoginPage;