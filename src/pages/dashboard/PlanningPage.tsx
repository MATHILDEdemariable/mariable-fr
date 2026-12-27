
import React from 'react';
import { useNavigate } from '@/lib/router-compat';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const PlanningPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-serif">Quiz Mariage</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Commencez par répondre aux premières questions essentielles pour l'organisation de votre mariage. 
            Ce quiz vous aidera à identifier vos priorités et à structurer votre approche.
          </p>
          <Button 
            onClick={() => navigate('/planning-personnalise')}
            className="bg-wedding-olive hover:bg-wedding-olive/90"
          >
            Commencer le quiz mariage
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default PlanningPage;
