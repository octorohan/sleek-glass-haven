
import React from 'react';
import Editor from '@monaco-editor/react';
import { motion } from 'framer-motion';
import { ProgrammingLanguage } from '@/types/challenge';
import { languageOptions } from './LanguageSelector';

interface EditorPanelProps {
  code: string;
  onChange: (value: string | undefined) => void;
  language: ProgrammingLanguage;
  readOnly: boolean;
}

const EditorPanel: React.FC<EditorPanelProps> = ({
  code,
  onChange,
  language,
  readOnly
}) => {
  // Function to get current editor language
  const getCurrentEditorLanguage = () => {
    const lang = languageOptions.find(l => l.value === language);
    return lang ? lang.monacoLang : 'javascript';
  };

  return (
    <motion.div
      key={language}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="h-full"
    >
      <Editor
        height="100%"
        defaultLanguage={getCurrentEditorLanguage()}
        language={getCurrentEditorLanguage()}
        theme="vs-dark"
        value={code}
        onChange={onChange}
        options={{
          readOnly,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          fontSize: 14,
        }}
      />
    </motion.div>
  );
};

export default EditorPanel;
