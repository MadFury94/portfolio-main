import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { BrowserRouter as Router } from "react-router-dom";
import { ContentProvider } from "./content/ContentProvider";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <div>
      <Router>
        <ContentProvider>
          <App />
        </ContentProvider>
      </Router>
    </div>
  </React.StrictMode>
);
