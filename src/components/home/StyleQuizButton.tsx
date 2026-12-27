
import React from 'react';
import { useNavigate } from '@/lib/router-compat';
import { Button } from '@/components/ui/button';
import { FileText } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

const StyleQuizButton = () => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  return (
    <section className="py-12 bg-white">
      <div className="container px-4 mx-auto text-center">
        <Button
          onClick={() => navigate('/test-formulaire')}
          className={`bg-wedding-olive hover:bg-wedding-olive/90 text-white text-lg font-medium rounded-lg ${
            isMobile ? 'px-4 py-4 w-full' : 'px-6 py-6'
          }`}
        >
          <FileText className="mr-2 h-5 w-5" />
          Découvrez votre style de mariage
        </Button>
      </div>
    </section>
  );
};

export default StyleQuizButton;
