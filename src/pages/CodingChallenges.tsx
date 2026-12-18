
import React from 'react';
import { Helmet } from 'react-helmet';
import ChallengesList from '@/components/challenges/ChallengesList';
import Footer from '@/components/Footer';

const CodingChallenges = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>Coding Challenges | Rohan</title>
      </Helmet>
      
      <main className="container mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold mb-8 text-center">Interactive Coding Challenges</h1>
        <p className="text-lg text-muted-foreground mb-12 max-w-3xl mx-auto text-center">
          Test your coding skills with these interactive challenges. Write, run, and test your solutions directly in the browser.
        </p>
        
        <ChallengesList />
      </main>
      
      <Footer />
    </div>
  );
};

export default CodingChallenges;
