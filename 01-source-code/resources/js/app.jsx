import React from 'react';
import { createRoot } from 'react-dom/client';

function App() {
    return <h1>React fonctionne dans Laravel</h1>;
}

createRoot(document.getElementById('app')).render(<App />);
