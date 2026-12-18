
import React from 'react';
import { ProgrammingLanguage } from '@/types/challenge';
import { Languages } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface LanguageSelectorProps {
  selectedLanguage: ProgrammingLanguage;
  onLanguageChange: (language: ProgrammingLanguage) => void;
}

const languageOptions: { value: ProgrammingLanguage; label: string; monacoLang: string }[] = [
  { value: 'javascript', label: 'JavaScript', monacoLang: 'javascript' },
  { value: 'python', label: 'Python', monacoLang: 'python' },
  { value: 'cpp', label: 'C++', monacoLang: 'cpp' }
];

const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  selectedLanguage,
  onLanguageChange
}) => {
  return (
    <Select 
      value={selectedLanguage} 
      onValueChange={(value) => onLanguageChange(value as ProgrammingLanguage)}
    >
      <SelectTrigger className="w-[180px] h-9">
        <div className="flex items-center gap-2">
          <Languages size={16} />
          <SelectValue placeholder="Select Language" />
        </div>
      </SelectTrigger>
      <SelectContent>
        {languageOptions.map((language) => (
          <SelectItem key={language.value} value={language.value}>
            {language.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export { languageOptions };
export default LanguageSelector;
