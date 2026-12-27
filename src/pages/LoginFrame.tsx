
import React, { useEffect } from 'react';
import { useNavigate } from '@/lib/router-compat';
import Header from '@/components/Header';
import ChatbotButton from '@/components/ChatbotButton';

const LoginFrame = () => {
  const navigate = useNavigate();
  
  useEffect(() => {
    // Redirect to the dashboard page
    navigate('/dashboard');
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      
      <main className="grow w-full flex items-center justify-center">
        <div className="text-center">
          <p>Redirection vers le tableau de bord...</p>
        </div>
      </main>
      
      <ChatbotButton />
    </div>
  );
};

export default LoginFrame;
