import { startLandingAnalytics } from "./landingAnalytics";
import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/index.css';
import App from './App';
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

if (import.meta.env.PROD) {
  startLandingAnalytics(import.meta.env.VITE_GA_MEASUREMENT_ID);
}
