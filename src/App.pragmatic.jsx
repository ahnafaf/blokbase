import React from 'react';
import ProposalMachine from './components/ProposalMachine.pragmatic';
import './App.css';

// No need for @dnd-kit providers with Pragmatic Drag and Drop!
function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <ProposalMachine />
    </div>
  );
}

export default App;