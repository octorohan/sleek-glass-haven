import React from 'react';
import { SITE_CONFIG } from '@/data/portfolio';

const Footer: React.FC = () => {
  return (
    <footer className="py-8 hairline-rule">
      <div className="editorial-container flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>{SITE_CONFIG.fullName} · IIT Kharagpur &apos;27</span>
        <span className="font-mono">{SITE_CONFIG.email}</span>
      </div>
    </footer>
  );
};

export default Footer;
